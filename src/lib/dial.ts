/** Degrees clockwise from twelve o'clock, where the first option sits. */
export function optionAngle(index: number, count: number): number {
  return count > 0 ? (index * 360) / count : 0;
}

/** The option nearest a point, given relative to the centre of the dial. */
export function optionAt(dx: number, dy: number, count: number): number {
  if (count <= 0) {
    return -1;
  }

  const degrees = (Math.atan2(dx, -dy) * 180) / Math.PI;
  const clockwise = (degrees + 360) % 360;

  return Math.round(clockwise / (360 / count)) % count;
}
