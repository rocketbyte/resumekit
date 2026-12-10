import { describe, expect, it } from 'vitest';
import {
  MAX_WATERMARKS,
  WatermarkSchema,
  WatermarksSchema,
  WATERMARK_TEXT_MAX,
} from './watermark.js';
import { PutPresentationRequestSchema } from './template.js';

/*
 * A watermark is drawn over a document that is mailed to employers, so what it
 * may be bounds what a stored presentation can do to the page.
 */
describe('a watermark', () => {
  it('needs only its text, and is a faint diagonal otherwise', () => {
    expect(WatermarkSchema.parse({ text: '  Draft ' })).toEqual({
      text: 'Draft',
      position: 'diagonal',
      color: '#64748b',
      opacity: 0.14,
    });
  });

  it.each([
    ['no text', { text: '   ' }],
    ['a paragraph', { text: 'x'.repeat(WATERMARK_TEXT_MAX + 1) }],
    ['two lines', { text: 'Draft\nCopy' }],
    ['a colour name', { text: 'Draft', color: 'red' }],
    ['a colour with alpha', { text: 'Draft', color: '#ff000080' }],
    ['an invisible mark', { text: 'Draft', opacity: 0 }],
    ['a mark over the text', { text: 'Draft', opacity: 0.9 }],
    [
      'a position the document cannot draw',
      { text: 'Draft', position: 'left' },
    ],
  ])('refuses %s', (_, input) => {
    expect(WatermarkSchema.safeParse(input).success).toBe(false);
  });

  it('allows at most the candidate’s mark and a host’s on one page', () => {
    const mark = { text: 'Draft' };
    expect(
      WatermarksSchema.safeParse(Array(MAX_WATERMARKS).fill(mark)).success,
    ).toBe(true);
    expect(
      WatermarksSchema.safeParse(Array(MAX_WATERMARKS + 1).fill(mark)).success,
    ).toBe(false);
  });

  it('is saved with the presentation, as the candidate’s own choice', () => {
    const saved = PutPresentationRequestSchema.parse({
      template_id: 'modern',
      watermark: { text: 'Confidential', position: 'tiled' },
    });
    expect(saved.watermark?.position).toBe('tiled');
  });
});
