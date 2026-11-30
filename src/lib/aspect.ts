export function isNearSquare(width: number, height: number): boolean {
  return width * 5 >= height * 4 && width * 4 <= height * 5;
}
