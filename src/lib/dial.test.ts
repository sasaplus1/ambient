import { describe, expect, it } from 'vitest';

import { optionAngle } from './dial';

describe('optionAngle', () => {
  it('starts at twelve and spreads the options evenly clockwise', () => {
    expect(optionAngle(0, 4)).toBe(0);
    expect(optionAngle(1, 4)).toBe(90);
    expect(optionAngle(3, 4)).toBe(270);
  });
});
