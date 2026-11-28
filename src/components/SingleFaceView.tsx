import type { ComponentChildren } from 'preact';

import type { FaceId } from '../lib/faces';

import './SingleFaceView.css';

export type Face = {
  id: FaceId;
  content: ComponentChildren;
};

type SingleFaceViewProps = {
  faces: readonly Face[];
  current: FaceId;
};

export function SingleFaceView({ faces, current }: SingleFaceViewProps) {
  return (
    <div class="single-face">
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
