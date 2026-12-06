import {
  useEffect,
  useRef,
  useState,
  type ClipboardEvent,
  type KeyboardEvent,
} from 'react';
import { GripIcon, PlusIcon, TrashIcon } from '../collections/icons.js';
import type { CollectionHandle } from '../collections/useCollection.js';
import { SortableItems, useDragHandle } from '../collections/SortableItems.js';
import { useEditorText } from '../i18n/index.js';
import { useFieldRegistry } from '../fields/field-registry.js';
import { resolveCaret, type CaretAt } from '../fields/caret.js';
import { useFieldPress } from '../fields/useFieldPress.js';

/**
 * A bullet list the candidate can act on.
 *
 * Split from `EditableBulletList` for the reason `AuthoredItems` is split from
 * `CollectionItems`: this module reaches the drag-and-drop library, and the
 * read-only document — the saved-résumé view, and the renderer that produces the
 * PDF — must not load it. The split is what makes that a fact about the bundle
 * rather than a promise about the render.
 */

export interface AuthoredBulletsProps {
  path: string;
  items: readonly string[];
  bullets: CollectionHandle<string>;
  /** Whether the list is the field being typed into. */
  editing: boolean;
  onEdit: (index: number, next: string) => void;
  /**
   * Replace `remove` bullets from `start` with `insert`, under the collection's
   * rules; `false` when refused. See `EditableBulletList`.
   */
  onSplice: (start: number, remove: number, insert: string[]) => boolean;
  /** What an empty row says it wants — see `EditableBulletList`. */
  placeholder: string;
}

/**
 * Where the caret is wanted: a bullet, and — when the move CHOSE a place, as
 * Enter, Backspace and Tab do — a character in it. A pointer press names only
 * the bullet: the browser has already put the caret under the pointer.
 */
interface Caret {
  index: number;
  at?: CaretAt;
}

/** A pasted bullet's own marker, which the template draws already. */
const MARKER = /^\s*(?:[•●▪◦‣∙·*\-–—]|\d+[.)])\s+/;

/**
 * A paste of several lines, spliced into the bullet at the caret: the first
 * line joins the text before the caret and the last the text after it, as in
 * every editor; markers are dropped and blank lines between are skipped. A
 * paste that starts or ends with a line break therefore starts or ends a
 * bullet. Returns the bullets and where the caret goes — after the pasted
 * text, before what followed it.
 */
function pastedBullets(
  text: string,
  before: string,
  after: string,
): { bullets: string[]; caret: { index: number; at: number } } {
  const lines = text
    .split(/\r?\n/)
    .map((line) => line.replace(MARKER, '').trim());
  const first = before + (lines[0] ?? '');
  const lastLine = lines.length > 1 ? (lines[lines.length - 1] ?? '') : '';
  const middle = lines.slice(1, -1).filter((line) => line.length > 0);
  const bullets = [first, ...middle, lastLine + after];
  let index = bullets.length - 1;
  let at = lastLine.length;
  /* An empty bullet at either end is the line break that was pasted, not a
     bullet anybody wrote. */
  if (bullets.length > 1 && bullets[bullets.length - 1] === '') {
    bullets.pop();
    index = bullets.length - 1;
    at = (bullets[index] as string).length;
  }
  if (bullets.length > 1 && bullets[0] === '') {
    bullets.shift();
    index -= 1;
  }
  return { bullets, caret: { index, at } };
}

/**
 * One bullet: its text, its grip, and its two controls.
 *
 * The grip stands **in the marker's column**. A bullet's first column is the
 * marker gutter — every template draws a `•` there — and on hover the marker
 * gives that space up to the handle rather than the handle finding space of its
 * own. So the row does not grow, nothing to the right of it shifts, and the
 * affordance appears exactly where the eye already is.
 *
 * Vertically it is centred on the whole bullet rather than sitting on the first
 * baseline where the marker sits: it is the handle for the row, and on a bullet
 * that wraps to three lines a top-aligned handle reads as belonging to the first
 * of them.
 *
 * Add and remove sit in the page's right margin, out of the document's flow,
 * and appear on the same hover. Both were previously shown whenever the list was
 * selected, which meant a candidate had to click a bullet before learning it
 * could be added to.
 */
function Bullet({
  index,
  item,
  path,
  bullets,
  editing,
  onEdit,
  onKeyDown,
  onPaste,
  sortable,
  placeholder,
  onActivate,
  fieldRef,
}: {
  index: number;
  item: string;
  path: string;
  bullets: CollectionHandle<string>;
  editing: boolean;
  onEdit: (index: number, next: string) => void;
  onKeyDown: (index: number, event: KeyboardEvent<HTMLTextAreaElement>) => void;
  onPaste: (index: number, event: ClipboardEvent<HTMLTextAreaElement>) => void;
  sortable: boolean;
  placeholder: string;
  onActivate: (index: number) => void;
  fieldRef: (index: number, el: HTMLTextAreaElement | null) => void;
}) {
  const { handleProps, setNodeRef, style } = useDragHandle(
    `${path}:${index}`,
    !sortable,
  );
  const refusal = bullets.removeReason(index);
  const { t, format } = useEditorText();
  const position = { position: index + 1 };
  /* At rest, a press opens the list at the character pressed — one press,
     as on every other field. */
  const press = useFieldPress(path, !editing, { index });

  return (
    <li
      className="tpl-bullet"
      data-authored
      /*
       * Which bullet the caret belongs in. A bullet list is ONE editor node, so
       * selecting it turns every bullet into a field in the same render — and
       * without this, which of them ends up focused is left to the order the
       * browser happens to deliver the events in.
       */
      onPointerDown={() => onActivate(index)}
      ref={sortable ? setNodeRef : undefined}
      style={sortable ? style : undefined}
    >
      {/*
       * `aria-hidden` on the glyph, never on the control: the button carries the
       * label, and dnd-kit's keyboard sensor makes it a real way to reorder —
       * Space picks the bullet up, the arrow keys move it, Space puts it down,
       * Escape cancels. That is why the ↑/↓ buttons this replaces are not
       * missed: the handle is the keyboard route as well as the pointer one,
       * which is the only basis on which replacing them was allowed.
       */}
      <button
        type="button"
        className="tpl-bullet__grip"
        data-chrome
        title={t.bullets.drag}
        aria-label={format(t.bullets.moveLabel, position)}
        {...(sortable ? handleProps : {})}
      >
        <GripIcon />
      </button>

      {editing ? (
        <span className="tpl-text tpl-grow" data-value={item}>
          <textarea
            className="tpl-input"
            ref={(el) => fieldRef(index, el)}
            value={item}
            rows={1}
            aria-label={`${path}.${index}`}
            /*
             * The guidance survives the click into the field.
             *
             * The row draws it while the bullet is at rest, and this is the
             * same sentence for the state where that drawing is replaced by a
             * control — otherwise clicking an empty bullet to find out what
             * goes in it removes the only thing that said. A textarea's own
             * `placeholder` is painted by the browser and is never part of the
             * value, so it stays out of the résumé exactly as the drawn one
             * does.
             */
            placeholder={placeholder}
            onChange={(e) => onEdit(index, e.target.value)}
            onKeyDown={(e) => onKeyDown(index, e)}
            onPaste={(e) => onPaste(index, e)}
          />
        </span>
      ) : (
        /* Not being typed into, so it says what belongs in it — the same
           guidance the read-only list draws, and for the same reason: an empty
           bullet with no text has no width, and the row's controls hang off a
           row a candidate cannot see. */
        <span
          className="tpl-text"
          onMouseDown={press}
          data-empty={item.length === 0 || undefined}
          data-placeholder={placeholder}
        >
          {item}
        </span>
      )}

      <span className="tpl-bullet__tools" data-chrome contentEditable={false}>
        <button
          type="button"
          className="tpl-tool"
          title={t.bullets.addBelow}
          aria-label={format(t.bullets.addAfterLabel, position)}
          onClick={() => bullets.add(index)}
        >
          <PlusIcon />
        </button>
        <button
          type="button"
          className="tpl-tool"
          data-tone="danger"
          disabled={refusal !== undefined}
          /*
           * Disabled and explained rather than hidden: a rule the candidate
           * cannot see is a rule they run into. The words are the collection's,
           * not this component's.
           */
          title={refusal ?? t.bullets.remove}
          aria-label={format(t.bullets.removeLabel, position)}
          onClick={() => bullets.remove(index)}
        >
          <TrashIcon />
        </button>
      </span>
    </li>
  );
}

export default function AuthoredBullets({
  path,
  items,
  bullets,
  editing,
  onEdit,
  onSplice,
  placeholder,
}: AuthoredBulletsProps) {
  const sortable = bullets.canMove;
  const ids = items.map((_, index) => `${path}:${index}`);
  const registry = useFieldRegistry();

  /* The bullet the caret belongs in, and the fields to put it in. */
  const [caret, setCaret] = useState<Caret | null>(null);
  const fields = useRef<Record<number, HTMLTextAreaElement | null>>({});
  /* Read by the ref callback below, which runs during a commit and would
     otherwise close over the caret this render happened to start with. */
  const wanted = useRef(caret);
  wanted.current = caret;

  /*
   * `preventScroll`, for the reason `PlainTextField` gives: the bullet was
   * pointed at, so it is already on screen, and focusing it must not move the
   * page. Inside the sheet's `zoom` the browser's own idea of where it is
   * scrolling to is wrong by a factor of it, so "reveal the focused element"
   * threw the line the candidate had just clicked out of view.
   *
   * The caret is MOVED only when the request chose a place; a pointer press
   * already put it under the pointer, and a re-render must never move it.
   */
  const putCaretIn = (
    field: HTMLTextAreaElement | null | undefined,
    at: CaretAt | undefined,
  ) => {
    if (!field) return;
    field.focus({ preventScroll: true });
    if (at === undefined) return;
    const offset = resolveCaret(at, field.value.length);
    field.setSelectionRange(offset, offset);
  };

  /* A request made before the list opened — the bullet pressed at rest, or
     where Tab landed — is read as it opens; one made while it is open (Tab
     from one bullet to the next) arrives through the listener. */
  useEffect(() => {
    if (!editing || !registry) return;
    const request = registry.takeCaret(path);
    if (request) setCaret({ index: request.index ?? 0, at: request.at });
    return registry.onCaret(path, (next) =>
      setCaret({ index: next.index ?? 0, at: next.at }),
    );
  }, [editing, registry, path]);

  useEffect(() => {
    if (!editing || caret === null) return;
    putCaretIn(fields.current[caret.index], caret.at);
  }, [editing, caret]);

  /*
   * The keyboard of a list, as every editor has it.
   *
   * Enter splits the bullet at the caret and carries the rest onto a new one
   * below; Backspace at the start of a bullet joins it to the one above, and
   * Delete at its end pulls the one below up. Arrow keys leave a bullet at its
   * first or last character; Tab and Shift+Tab walk every field in the
   * document. Each refused by the collection's rules leaves the caret alone.
   */
  const onKeyDown = (
    index: number,
    event: KeyboardEvent<HTMLTextAreaElement>,
  ) => {
    if (event.nativeEvent.isComposing) return;
    const field = event.currentTarget;
    const { selectionStart: from, selectionEnd: to, value } = field;
    const collapsed = from === to;
    const last = items.length - 1;
    const plain = !event.altKey && !event.ctrlKey && !event.metaKey;

    if (event.key === 'Enter' && plain) {
      /* A bullet is one line on paper, so Shift+Enter is refused too. */
      event.preventDefault();
      if (event.shiftKey) return;
      if (onSplice(index, 1, [value.slice(0, from), value.slice(to)])) {
        setCaret({ index: index + 1, at: 'start' });
      }
    } else if (event.key === 'Backspace' && collapsed && from === 0) {
      if (index === 0) return;
      event.preventDefault();
      const above = items[index - 1] ?? '';
      if (onSplice(index - 1, 2, [above + value])) {
        setCaret({ index: index - 1, at: above.length });
      }
    } else if (event.key === 'Delete' && collapsed && from === value.length) {
      if (index === last) return;
      event.preventDefault();
      if (onSplice(index, 2, [value + (items[index + 1] ?? '')])) {
        setCaret({ index, at: value.length });
      }
    } else if (event.key === 'ArrowUp' && plain && collapsed && from === 0) {
      if (index === 0) return;
      event.preventDefault();
      setCaret({ index: index - 1, at: 'end' });
    } else if (
      event.key === 'ArrowDown' &&
      plain &&
      collapsed &&
      from === value.length
    ) {
      if (index === last) return;
      event.preventDefault();
      setCaret({ index: index + 1, at: 'start' });
    } else if (event.key === 'Tab' && plain && registry) {
      if (registry.move({ path, index }, event.shiftKey ? -1 : 1, field)) {
        event.preventDefault();
      }
    } else if (event.key === 'Escape') {
      registry?.selection.set(null);
    }
  };

  /*
   * A paste of several lines is several bullets — a list copied from another
   * resume, a document or an email arrives as the list it was, its own
   * markers dropped because the template draws them. One line pastes as text.
   */
  const onPaste = (
    index: number,
    event: ClipboardEvent<HTMLTextAreaElement>,
  ) => {
    const text = event.clipboardData.getData('text/plain');
    if (!/\r?\n/.test(text)) return;
    event.preventDefault();
    const {
      selectionStart: from,
      selectionEnd: to,
      value,
    } = event.currentTarget;
    const { bullets: added, caret } = pastedBullets(
      text,
      value.slice(0, from),
      value.slice(to),
    );
    if (onSplice(index, 1, added)) {
      setCaret({ index: index + caret.index, at: caret.at });
    }
  };

  const rows = items.map((item, index) => (
    <Bullet
      // Bullets have no identity of their own — they are strings the candidate
      // reorders and deletes — so the index is the only honest key.
      key={index}
      index={index}
      item={item}
      path={path}
      bullets={bullets}
      editing={editing}
      onEdit={onEdit}
      onKeyDown={onKeyDown}
      onPaste={onPaste}
      placeholder={placeholder}
      sortable={sortable}
      onActivate={(at) => setCaret({ index: at })}
      fieldRef={(i, el) => {
        fields.current[i] = el;
        /*
         * And focused as it ARRIVES, not only when the caret moves.
         *
         * A click both selects the list and names the bullet, so the field is
         * mounted by the same commit that sets the caret — but the row can be
         * mounted again straight after, when the click that revealed it also
         * selects the entry around it. The effect above does not run a second
         * time (the caret has not changed), so the focus it placed went out
         * with the old element and the candidate typed into nothing. Only a
         * field that does not already hold the focus is touched, so a
         * re-render never moves a caret the candidate is typing at.
         */
        const want = wanted.current;
        if (
          el &&
          want &&
          i === want.index &&
          el !== el.ownerDocument.activeElement
        ) {
          putCaretIn(el, want.at);
        }
      }}
    />
  ));

  return sortable ? (
    <SortableItems ids={ids} onMove={bullets.move}>
      {rows}
    </SortableItems>
  ) : (
    <>{rows}</>
  );
}
