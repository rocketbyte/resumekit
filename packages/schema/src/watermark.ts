import { z } from 'zod';

/**
 * A line of text laid faintly over every page of a document.
 *
 * Two hosts' reasons share one shape. A candidate marks a copy "Draft" or
 * "Confidential" — their own choice, stored on the presentation beside the
 * template and style. A HOST marks a file it rendered for an account that has
 * not paid for a clean one — not the candidate's choice, so it never lives on
 * the presentation, where the candidate's own client writes. It arrives on the
 * export payload instead, from the server that decided it (see
 * `ResumeExportPayload.watermarks`).
 *
 * The document DRAWS it as a picture of the text, never as text: a watermark in
 * the text layer would be read by every applicant tracking system the file is
 * sent to, in the middle of the candidate's experience, scrambled by its own
 * rotation. Nothing here can be copied, searched or extracted.
 *
 * A watermark is a deterrent, not a lock. Anyone with a PDF editor can cover a
 * picture; what a host actually controls is which file its server renders, for
 * whom. Decide entitlement there.
 */

/**
 * Where the text sits on each page.
 *
 * - `diagonal` — large, corner to corner across the middle of the page.
 * - `center` — large, level, across the middle.
 * - `tiled` — small, slanted, repeated over the whole page.
 * - `top` / `bottom` — one small level line in the page's top or bottom margin.
 */
export const WATERMARK_POSITIONS = [
  'diagonal',
  'center',
  'tiled',
  'top',
  'bottom',
] as const;
export const WatermarkPositionSchema = z.enum(WATERMARK_POSITIONS);
export type WatermarkPosition = z.infer<typeof WatermarkPositionSchema>;

/** Room for "Confidential — prepared for Acme" and no paragraph. */
export const WATERMARK_TEXT_MAX = 60;

/**
 * Opacity bounds. Below the floor a mark is invisible on paper, which is a
 * mark nobody chose; above the ceiling it competes with the text it lies on,
 * and a resume nobody can read is not one anybody sends.
 */
export const WATERMARK_OPACITY_MIN = 0.04;
export const WATERMARK_OPACITY_MAX = 0.5;

/** A `#rrggbb` colour. No names, no alpha: opacity is its own control. */
export const WatermarkColorSchema = z
  .string()
  .regex(/^#[0-9a-f]{6}$/i, 'A watermark colour is a #rrggbb hex colour.');

export const WatermarkSchema = z.object({
  text: z
    .string()
    .trim()
    .min(1, 'A watermark needs text.')
    .max(WATERMARK_TEXT_MAX)
    // One line: a newline or tab would draw as nothing a reader could see.
    .regex(/^[^\p{Cc}]*$/u, 'A watermark is one line of text.'),
  position: WatermarkPositionSchema.default('diagonal'),
  color: WatermarkColorSchema.default('#64748b'),
  opacity: z
    .number()
    .min(WATERMARK_OPACITY_MIN)
    .max(WATERMARK_OPACITY_MAX)
    .default(0.14),
});
export type Watermark = z.infer<typeof WatermarkSchema>;
export type WatermarkInput = z.input<typeof WatermarkSchema>;

/**
 * At most this many marks on one page: the candidate's own and a host's. More
 * would be a page of watermarks with a resume behind it.
 */
export const MAX_WATERMARKS = 2;
export const WatermarksSchema = z.array(WatermarkSchema).max(MAX_WATERMARKS);
