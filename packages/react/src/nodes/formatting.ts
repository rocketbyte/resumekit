import type { CSSProperties } from 'react';
import {
  INK_COLORS,
  type FieldAlign,
  type FieldStepId,
  type InkId,
} from '@resumekit/schema';

/**
 * The formatting a node may carry.
 *
 * Bounded on purpose. A node accepts a boolean, a named alignment and a named
 * ink — never a style object, a class name or a raw colour — so the values a
 * caller can express are exactly the ones the catalog defines, and what they MEAN
 * is decided by the template's stylesheet. See `design.md`, decision 6.
 */
export interface FieldFormatting {
  bold?: boolean;
  italic?: boolean;
  underline?: boolean;
  /** One step smaller or larger than the template sets the line. */
  step?: FieldStepId;
  align?: FieldAlign;
  ink?: InkId;
  /*
   * Where the field points. Typed to the domain's validated target rather than
   * to `string`, for the same reason `align` is typed to the catalog: a free
   * string here would be a hole through which anything could be expressed —
   * including a `javascript:` URL in a document that gets exported and
   * reopened elsewhere.
   */
  href?: LinkTarget;
}

/**
 * A validated `http`/`https` address.
 *
 * An alias, not a re-declaration: `isSafeLinkTarget` in `@resumekit/schema` is the only
 * definition of what makes one valid, and this names the type those values
 * carry so the node's prop surface can be checked against it.
 */
export type LinkTarget = string;

/** Class names the template stylesheet gives meaning to. */
export function formatClass(format: FieldFormatting, base: string): string {
  return [
    base,
    format.bold ? 'is-bold' : '',
    format.italic ? 'is-italic' : '',
    format.underline ? 'is-underline' : '',
    format.step ? `is-step-${format.step}` : '',
    format.align ? `is-${format.align}` : '',
  ]
    .filter(Boolean)
    .join(' ');
}

/**
 * The one custom property a formatted node sets. Not a style prop: the value is
 * looked up from the catalog, so an arbitrary colour cannot be passed through it.
 */
export function formatInk(format: FieldFormatting): CSSProperties | undefined {
  if (!format.ink) return undefined;
  return { '--f-ink': INK_COLORS[format.ink].hex } as CSSProperties;
}

/** Marks the element as carrying its own ink, which the stylesheet keys off. */
export function inkAttr(format: FieldFormatting): string | undefined {
  return format.ink ? '' : undefined;
}
