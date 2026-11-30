import { describe, expect, it } from 'vitest';

import { nextVisitor, stepFace, type FaceId } from './faces';

const ALL: readonly FaceId[] = ['clock', 'calendar', 'weather'];

describe('stepFace', () => {
  it('moves to the neighbour in either direction', () => {
    expect(stepFace(ALL, 'clock', 1)).toBe('calendar');
    expect(stepFace(ALL, 'calendar', -1)).toBe('clock');
  });

  it('wraps around both ends', () => {
    expect(stepFace(ALL, 'weather', 1)).toBe('clock');
    expect(stepFace(ALL, 'clock', -1)).toBe('weather');
  });

  it('stays put when there is only one face', () => {
    expect(stepFace(['clock'], 'clock', 1)).toBe('clock');
  });

  it('falls back to the first face when the current one has gone', () => {
    expect(stepFace(['calendar', 'weather'], 'clock', 1)).toBe('calendar');
  });
});

describe('nextVisitor', () => {
  it('never visits home', () => {
    expect(nextVisitor(ALL, 'clock', undefined)).toBe('calendar');
    expect(nextVisitor(ALL, 'clock', 'calendar')).toBe('weather');
    expect(nextVisitor(ALL, 'clock', 'weather')).toBe('calendar');
  });

  it('has nobody to send when home is the only face', () => {
    expect(nextVisitor(['clock'], 'clock', undefined)).toBeUndefined();
  });

  it('starts over when the previous visitor is no longer shown', () => {
    expect(nextVisitor(['clock', 'weather'], 'clock', 'calendar')).toBe(
      'weather',
    );
  });
});
