import type { ComponentChildren } from 'preact';
import { useRef, useState } from 'preact/hooks';

import { stepFace, type FaceId } from '../lib/faces';

import './SingleFaceView.css';

export type Face = {
  id: FaceId;
  content: ComponentChildren;
};

type SingleFaceViewProps = {
  faces: readonly Face[];
  home: FaceId;
};

/** Short enough for a flick, long enough that a tap that drifts is not one. */
const SWIPE_MIN_PX = 40;

export function SingleFaceView({ faces, home }: SingleFaceViewProps) {
  const [selected, setSelected] = useState<FaceId>(home);
  const swipeStart = useRef<{ x: number; y: number } | null>(null);

  const ids = faces.map((face) => face.id);
  const current = ids.includes(selected) ? selected : home;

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

    if (Math.abs(dx) < SWIPE_MIN_PX || Math.abs(dx) < Math.abs(dy)) {
      return;
    }

    setSelected(stepFace(ids, current, dx < 0 ? 1 : -1));
  };

  return (
    <div
      class="single-face"
      onPointerDown={onPointerDown}
      onPointerUp={onPointerUp}
      onPointerCancel={() => {
        swipeStart.current = null;
      }}
    >
      {faces.map(({ id, content }) => {
        const active = id === current;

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
  );
}
