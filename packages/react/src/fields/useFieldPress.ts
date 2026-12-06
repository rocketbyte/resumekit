import type { MouseEvent } from 'react';
import { useFieldRegistry } from './field-registry.js';
import { offsetAtPoint, type CaretRequest } from './caret.js';

/**
 * The press that opens a field at rest — one press, caret where it landed.
 *
 * The browser's default is PREVENTED, and that is the fix rather than a side
 * effect. Left alone, it moves the focus after this handler has run — by
 * which time React has swapped the pressed text for the editor, so the node
 * the browser aims at is detached and the focus falls to `<body>`. That was
 * every field drawn in more than one span (a two-tone name, an accented
 * heading): the first click selected it, the second typed into it. Now the
 * offset is read from the text at rest and handed to the editor, which places
 * the caret itself.
 *
 * `undefined` when the press should do nothing special — a document that is
 * not being edited, or a field that is already open, where the browser's own
 * caret placement inside the editor is exactly right.
 */
export function useFieldPress(
  path: string,
  active: boolean,
  request?: Omit<CaretRequest, 'at'>,
): ((event: MouseEvent<HTMLElement>) => void) | undefined {
  const registry = useFieldRegistry();
  if (!active || !registry?.enabled) return undefined;
  return (event) => {
    if (event.button !== 0) return;
    event.preventDefault();
    const at = offsetAtPoint(event.currentTarget, event.clientX, event.clientY);
    registry.focus(path, { ...request, at: at ?? 'end' });
  };
}
