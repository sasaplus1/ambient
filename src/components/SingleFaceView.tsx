import type { ComponentChildren } from 'preact';
import { useEffect, useRef, useState } from 'preact/hooks';

import { nextVisitor, stepFace, type FaceId } from '../lib/faces';

import './SingleFaceView.css';

export type Face = {
  id: FaceId;
  content: ComponentChildren;
};

type SingleFaceViewProps = {
  faces: readonly Face[];
  home: FaceId;
  paused: boolean;
  /** Shown in place of whatever the rotation and swipes have chosen, while set */
  shown?: FaceId | undefined;
  onTap: () => void;
};

/** Short enough for a flick, long enough that a tap that drifts is not one. */
const SWIPE_MIN_PX = 40;
const TAP_MAX_PX = 10;

const VISIT_EVERY_MS = 3 * 60_000;
const VISIT_FOR_MS = 10_000;
/** Longer than a visit: someone who swiped there wanted to read it. */
const SWIPED_RETURN_MS = 30_000;

type Selection = {
  face: FaceId;
  swiped: boolean;
};

export function SingleFaceView({
  faces,
  home,
  paused,
  shown,
  onTap,
}: SingleFaceViewProps) {
  const [selected, setSelected] = useState<Selection>({
    face: home,
    swiped: false,
  });
  const swipeStart = useRef<{ x: number; y: number } | null>(null);
  const lastVisitor = useRef<FaceId | undefined>(undefined);

  const ids = faces.map((face) => face.id);
  const current = ids.includes(selected.face) ? selected.face : home;
  const idsKey = ids.join();
  const visible = shown && ids.includes(shown) ? shown : current;

  useEffect(() => {
    if (paused) {
      return;
    }

    if (current === home) {
      const visitor = nextVisitor(ids, home, lastVisitor.current);

      if (!visitor) {
        return;
      }

      const timer = window.setTimeout(() => {
        lastVisitor.current = visitor;
        setSelected({ face: visitor, swiped: false });
      }, VISIT_EVERY_MS);

      return () => window.clearTimeout(timer);
    }

    const timer = window.setTimeout(
      () => setSelected({ face: home, swiped: false }),
      selected.swiped ? SWIPED_RETURN_MS : VISIT_FOR_MS,
    );

    return () => window.clearTimeout(timer);
    // ids is rebuilt every render; idsKey stands for its contents
  }, [current, home, selected, idsKey, paused]);

  const onPointerDown = (event: PointerEvent) => {
    swipeStart.current = { x: event.clientX, y: event.clientY };
  };

  const onPointerUp = (event: PointerEvent) => {
    const start = swipeStart.current;

    swipeStart.current = null;

    if (!start) {
      return;
    }

    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;

    if (Math.abs(dx) <= TAP_MAX_PX && Math.abs(dy) <= TAP_MAX_PX) {
      onTap();

      return;
    }

    if (Math.abs(dx) < SWIPE_MIN_PX || Math.abs(dx) < Math.abs(dy)) {
      return;
    }

    setSelected({ face: stepFace(ids, current, dx < 0 ? 1 : -1), swiped: true });
  };

  return (
    <div
      class="single-face-area"
      onPointerDown={onPointerDown}
      onPointerUp={onPointerUp}
      onPointerCancel={() => {
        swipeStart.current = null;
      }}
    >
      <div class="single-face">
        {faces.map(({ id, content }) => {
          const active = id === visible;

          return (
            <section
              key={id}
              class="single-face__face"
              data-face={id}
              data-active={active}
              aria-hidden={!active}
              inert={!active}
            >
              {content}
            </section>
          );
        })}
      </div>
    </div>
  );
}
