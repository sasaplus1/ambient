/** Degrees clockwise from twelve o'clock, where the first option sits. */
export function optionAngle(index: number, count: number): number {
  return count > 0 ? (index * 360) / count : 0;
}
