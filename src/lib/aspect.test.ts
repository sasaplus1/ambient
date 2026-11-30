import { describe, expect, it } from 'vitest';

import { isNearSquare } from './aspect';

describe('isNearSquare', () => {
  it.each([
    [480, 480, true],
    [400, 500, true],
    [500, 400, true],
    [399, 500, false],
    [501, 400, false],
    [960, 480, false],
    [390, 844, false],
  ])('answers %d×%d with %s', (width, height, expected) => {
    expect(isNearSquare(width, height)).toBe(expected);
  });
});
