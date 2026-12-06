import type { CSSProperties } from 'react';
import {
  DENSITIES,
  DOCUMENT_FONTS,
  HEADING_WEIGHTS,
  INK_COLORS,
  LETTER_SPACINGS,
  LINE_HEIGHTS,
  type DocumentStyle,
} from '@resumekit/schema';

/**
 * The candidate's document style as custom properties on a template's root,
 * named with the template's own prefix (`--h-font`, `--c-ink`, …) so its
 * stylesheet stays the only definition of how it looks.
 *
 * Accent and density are written only when chosen: `document-styling` (#36)
 * requires a document that sets neither to render as the template defines it.
 */
export function documentStyle(
  prefix: string,
  style: DocumentStyle | undefined,
): CSSProperties {
  if (!style) return {};
  return {
    [`--${prefix}-font`]: DOCUMENT_FONTS[style.font].stack,
    [`--${prefix}-ink`]: INK_COLORS[style.ink].hex,
    [`--${prefix}-scale`]: String(style.scale),
    ...(style.accent
      ? { [`--${prefix}-accent`]: INK_COLORS[style.accent].hex }
      : {}),
    ...(style.density
      ? { [`--${prefix}-density`]: String(DENSITIES[style.density].factor) }
      : {}),
    /*
     * The typographic presets, under one shared prefix rather than the
     * template's: `typography.css` applies them the same way in every
     * template, keyed on the `data-rk-*` attributes below, so a template's
     * stylesheet never has to know they exist.
     */
    ...(style.tracking
      ? { '--rk-tracking': `${LETTER_SPACINGS[style.tracking].em}em` }
      : {}),
    ...(style.leading
      ? { '--rk-leading': String(LINE_HEIGHTS[style.leading].value) }
      : {}),
    ...(style.headingFont
      ? { '--rk-heading-font': DOCUMENT_FONTS[style.headingFont].stack }
      : {}),
    ...(style.headingWeight
      ? {
          '--rk-heading-weight': String(
            HEADING_WEIGHTS[style.headingWeight].weight,
          ),
        }
      : {}),
    ...(style.nameSize ? { '--rk-name-size': String(style.nameSize) } : {}),
    ...(style.headingSize
      ? { '--rk-heading-size': String(style.headingSize) }
      : {}),
    ...(style.bodySize ? { '--rk-body-size': String(style.bodySize) } : {}),
  } as CSSProperties;
}

/**
 * Which typographic presets the document chose, as attributes on the template's
 * root. Only a chosen preset is written: `typography.css` keys every rule on
 * the attribute's presence, so a document that chose none is drawn by the
 * template's stylesheet alone — the same guarantee `documentStyle` keeps for
 * accent and density.
 */
export function documentStyleAttributes(
  style: DocumentStyle | undefined,
): Record<`data-rk-${string}`, string> {
  if (!style) return {};
  return {
    ...(style.tracking && { 'data-rk-tracking': style.tracking }),
    ...(style.leading && { 'data-rk-leading': style.leading }),
    ...(style.headingFont && { 'data-rk-heading-font': style.headingFont }),
    ...(style.headingCase && { 'data-rk-heading-case': style.headingCase }),
    ...(style.headingWeight && {
      'data-rk-heading-weight': style.headingWeight,
    }),
    ...(style.nameSize && { 'data-rk-name-size': '' }),
    ...(style.headingSize && { 'data-rk-heading-size': '' }),
    ...(style.bodySize && { 'data-rk-body-size': '' }),
  };
}
