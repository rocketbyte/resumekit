import { describe, expect, it } from 'vitest';
import { documentStyle, documentStyleAttributes } from './documentStyle.js';

const base = { font: 'georgia', ink: 'navy', scale: 1 } as const;

describe('the typographic presets on a template root', () => {
  it('writes nothing for a document that chose none', () => {
    expect(documentStyleAttributes(base)).toEqual({});
    expect(
      Object.keys(documentStyle('x', base)).filter((k) =>
        k.startsWith('--rk-'),
      ),
    ).toEqual([]);
  });

  it('writes an attribute and its value for each preset chosen', () => {
    const style = {
      ...base,
      tracking: 'tight',
      leading: 'airy',
      headingFont: 'garamond',
      headingCase: 'upper',
      headingWeight: 'regular',
    } as const;
    expect(documentStyleAttributes(style)).toEqual({
      'data-rk-tracking': 'tight',
      'data-rk-leading': 'airy',
      'data-rk-heading-font': 'garamond',
      'data-rk-heading-case': 'upper',
      'data-rk-heading-weight': 'regular',
    });
    expect(documentStyle('x', style)).toMatchObject({
      '--rk-tracking': '-0.01em',
      '--rk-leading': '1.55',
      '--rk-heading-weight': '400',
    });
  });

  it('sizes each role only when it was chosen', () => {
    const style = { ...base, headingSize: 1.15 } as const;
    expect(documentStyleAttributes(style)).toEqual({
      'data-rk-heading-size': '',
    });
    expect(documentStyle('x', style)).toMatchObject({
      '--rk-heading-size': '1.15',
    });
    expect(documentStyle('x', style)).not.toHaveProperty('--rk-body-size');
  });
});
