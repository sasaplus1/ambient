export const FACE_IDS = ['clock', 'calendar', 'weather'] as const;
export type FaceId = (typeof FACE_IDS)[number];

export function stepFace(
  faces: readonly FaceId[],
  current: FaceId,
  delta: 1 | -1,
): FaceId {
  const index = faces.indexOf(current);

  if (index === -1) {
    return faces[0] ?? current;
  }

  return faces[(index + delta + faces.length) % faces.length] ?? current;
}

export function nextVisitor(
  faces: readonly FaceId[],
  home: FaceId,
  previous: FaceId | undefined,
): FaceId | undefined {
  const visitors = faces.filter((face) => face !== home);

  if (visitors.length === 0) {
    return undefined;
  }

  const index = previous === undefined ? -1 : visitors.indexOf(previous);

  return visitors[(index + 1) % visitors.length];
}
