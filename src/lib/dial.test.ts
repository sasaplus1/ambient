import { describe, expect, it } from 'vitest';

import { optionAngle, optionAt } from './dial';

describe('optionAngle', () => {
  it('starts at twelve and spreads the options evenly clockwise', () => {
    expect(optionAngle(0, 4)).toBe(0);
    expect(optionAngle(1, 4)).toBe(90);
    expect(optionAngle(3, 4)).toBe(270);
  });
});

describe('optionAt', () => {
  it('reads the four quarters with screen coordinates, y pointing down', () => {
    expect(optionAt(0, -100, 4)).toBe(0);
    expect(optionAt(100, 0, 4)).toBe(1);
    expect(optionAt(0, 100, 4)).toBe(2);
    expect(optionAt(-100, 0, 4)).toBe(3);
  });

  it('picks the nearer option between two', () => {
    expect(optionAt(30, -100, 4)).toBe(0);
    expect(optionAt(100, -30, 4)).toBe(1);
  });

  it('wraps just left of twelve back to the first option', () => {
    expect(optionAt(-10, -100, 4)).toBe(0);
  });

  it('round-trips every option of a long list', () => {
    const count = 21;

    for (let index = 0; index < count; index += 1) {
      const radians = (optionAngle(index, count) * Math.PI) / 180;

      expect(optionAt(Math.sin(radians), -Math.cos(radians), count)).toBe(index);
    }
  });

  it('has nothing to pick from an empty dial', () => {
    expect(optionAt(0, -1, 0)).toBe(-1);
  });
});
