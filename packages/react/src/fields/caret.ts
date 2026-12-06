/**
 * Where the caret goes when a field opens, and how the keyboard moves between
 * fields.
 *
 * A field at rest is document text; it becomes an editor only once it is
 * selected. That swap is why a press used to need two clicks on some fields:
 * the browser's own focus handling ran AFTER React had replaced the node that
 * was pressed, found it detached, and left the focus on `<body>`. So the
 * editing kit takes the press over: it reads the character under the pointer
 * from the text at rest, asks for the field, and the field puts the caret at
 * that character once it is mounted. One press, the caret where the candidate
 * pointed, on every kind of field.
 */

/** A character offset, or one end of the text. */
export type CaretAt = number | 'start' | 'end';

/** What a field is asked for as it opens. */
export interface CaretRequest {
  /** For a list field: which item. Ignored by a single-text field. */
  index?: number;
  at: CaretAt;
}

interface CaretPositionLike {
  offsetNode: Node;
  offset: number;
}

type PointDocument = Document & {
  caretPositionFromPoint?: (x: number, y: number) => CaretPositionLike | null;
  caretRangeFromPoint?: (x: number, y: number) => Range | null;
};

/**
 * The character offset under a point, counted in `root`'s text.
 *
 * Counted in TEXT rather than in nodes, because the text at rest may be split
 * into spans a stylesheet sets apart (a surname in bold, a heading's first
 * letters in the accent) while the editor holds the same characters as one
 * run. `undefined` where the browser cannot say (jsdom), or the point is
 * outside the field: the field then opens with the caret at the end.
 */
export function offsetAtPoint(
  root: Element,
  x: number,
  y: number,
): number | undefined {
  const doc = root.ownerDocument as PointDocument;
  let node: Node | null = null;
  let offset = 0;
  const position = doc.caretPositionFromPoint?.(x, y);
  if (position) {
    node = position.offsetNode;
    offset = position.offset;
  } else {
    const range = doc.caretRangeFromPoint?.(x, y);
    if (range) {
      node = range.startContainer;
      offset = range.startOffset;
    }
  }
  if (!node || !root.contains(node)) return undefined;
  const before = doc.createRange();
  before.selectNodeContents(root);
  try {
    before.setEnd(node, offset);
  } catch {
    return undefined;
  }
  return before.toString().length;
}

/** `at` as a number, within a text of `length` characters. */
export function resolveCaret(at: CaretAt, length: number): number {
  if (at === 'start') return 0;
  if (at === 'end') return length;
  return Math.max(0, Math.min(at, length));
}

/** Put the caret in an editable element, at a character offset of its text. */
export function placeCaret(el: HTMLElement, at: CaretAt): void {
  const selection = el.ownerDocument.defaultView?.getSelection?.();
  if (!selection) return;
  const total = el.textContent?.length ?? 0;
  let remaining = resolveCaret(at, total);
  const range = el.ownerDocument.createRange();
  const walker = el.ownerDocument.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  let placed = false;
  for (let text = walker.nextNode(); text; text = walker.nextNode()) {
    const length = text.textContent?.length ?? 0;
    if (remaining <= length) {
      range.setStart(text, remaining);
      placed = true;
      break;
    }
    remaining -= length;
  }
  if (!placed) {
    range.selectNodeContents(el);
    range.collapse(false);
  } else {
    range.collapse(true);
  }
  selection.removeAllRanges();
  selection.addRange(range);
}

/** One place the keyboard can stop: a field, or one item of a list field. */
export interface FieldStop {
  path: string;
  index?: number;
}

/**
 * Every place Tab stops, in reading order.
 *
 * Read from the DOM rather than declared by each template, so a template added
 * later is covered without being told: a field is an element carrying
 * `data-path`, and a bullet list is a stop per bullet. A link is not a stop:
 * its text and address are edited in its own popover (`LinkField`), which the
 * keyboard reaches through the link's trigger, and its stored address is
 * hidden chrome.
 */
export function fieldStops(root: ParentNode): FieldStop[] {
  const stops: FieldStop[] = [];
  for (const el of Array.from(
    root.querySelectorAll<HTMLElement>('[data-path]'),
  )) {
    if (el.closest('.tpl-link, [data-chrome]')) continue;
    /* A field inside another field's element is drawn twice by the DOM walk;
       only the outermost one is a stop. */
    if (el.parentElement?.closest('[data-path]')) continue;
    const path = el.getAttribute('data-path') as string;
    if (el.tagName === 'UL') {
      const items = el.querySelectorAll(':scope > .tpl-bullet').length;
      for (let index = 0; index < items; index++) stops.push({ path, index });
    } else {
      stops.push({ path });
    }
  }
  return stops;
}

/** The stop `step` places away from `from`, or `undefined` past either end. */
export function neighbourStop(
  stops: readonly FieldStop[],
  from: FieldStop,
  step: 1 | -1,
): FieldStop | undefined {
  const at = stops.findIndex(
    (stop) =>
      stop.path === from.path && (stop.index ?? 0) === (from.index ?? 0),
  );
  if (at === -1) return undefined;
  return stops[at + step];
}

/** The element a field's stops are counted within: the document it is in. */
export function documentRoot(el: Element): ParentNode {
  return (
    el.closest('.tpl-pages__flow') ??
    el.closest('.tpl-editor') ??
    el.ownerDocument
  );
}
