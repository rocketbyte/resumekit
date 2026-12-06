/**
 * Where the pages break — as arithmetic, with no DOM in it.
 *
 * Separated from `PagedSheet` because the two halves fail for different reasons
 * and are checked by different means. Reading the layout is a browser question
 * that jsdom cannot answer (every measurement there is zero). Deciding where a
 * sheet ends is a model, and a model can be handed measurements and held to its
 * answer — which is what `pagination.spec.ts` does, and what no test could do
 * while this lived inside a `useCallback` closed over a ref.
 */

/** Letter at 96dpi, and the document's own vertical margin, both in CSS pixels. */
export const PAGE_HEIGHT = 11 * 96;
/** Letter's other dimension, which is what a view zoom has to fit into. */
export const PAGE_WIDTH = 8.5 * 96;
export const PAGE_MARGIN = 0.5 * 96;
/**
 * The gap drawn between sheets on screen. Presentation only — never printed.
 *
 * It is the DEFAULT rather than the law, because the export renders the same
 * document onto real paper, where sheets are contiguous. That is the single
 * parameter separating the two renderings: pass `0` and the pitch becomes the
 * page height, so sheet `k` starts exactly where printed page `k` starts.
 */
export const SHEET_GAP = 28;

/**
 * One block as the browser reported it, tagged with the column it flows down.
 *
 * `flow` is opaque here on purpose: the model only ever compares flows for
 * identity, so it does not need to know they are elements, and a test can label
 * them `'main'` and `'aside'`.
 */
export interface MeasuredBlock<TFlow> {
  flow: TFlow;
  /** Natural position in flow coordinates, before any push. */
  top: number;
  height: number;
  /** A heading, which must not be the last thing on a sheet. */
  keepWithNext: boolean;
  /**
   * Space the candidate recorded above this block. Absent means none.
   *
   * When the block is moved to a new sheet it keeps only the part of this
   * space that was NOT needed to move it there. The space that fitted on the
   * sheet it came from is spent. So a block starts its new sheet on the first
   * line, and each further step moves it down from there.
   *
   * Without it a moved block was placed with its top edge on the sheet's first
   * line, whatever gap it carried: the push is measured from the block's
   * natural position, which already includes that gap, so every extra step of
   * space shortened the push by exactly as much. The spacer's number rose and
   * nothing on the page moved.
   *
   * Only the RECORDED space. The template's own rhythm above a block is space
   * between two things, and at the top of a sheet there is nothing above it.
   */
  lead?: number;
  /**
   * The flow this block's flow sits inside: the document for a top-level
   * column, the main column for a pair of columns set within it (Hipster's
   * certifications beside its skills). Absent for a block of the document's
   * own flow.
   *
   * A nested flow starts where its enclosing flow has got to: on that flow's
   * sheet, carrying its offset. Started from nothing it measured its first
   * block against the first sheet whatever had been pushed above it, found it
   * past that sheet's foot, and pushed it to a sheet it was already on — in
   * print a forced break, and a page left two-thirds empty.
   */
  within?: TFlow;
}

export interface PaginationPlan {
  /** Block index → how far down it must be pushed. Absent means "not pushed". */
  pushes: Map<number, number>;
  /** Block index → where a pushed block is SUPPOSED to start. */
  targets: Map<number, number>;
  /**
   * Block index → the recorded space a pushed block keeps above it on its new
   * sheet, after capping. Absent means none. Printing needs it on its own,
   * because it places the block with a page break rather than by position.
   */
  leads: Map<number, number>;
  /** How many sheets the document occupies. Never below one. */
  pages: number;
}

/**
 * Sheet `k` occupies `[pitch*k, pitch*k + PAGE_HEIGHT)`, where the pitch is the
 * page plus whatever gap is drawn between sheets.
 *
 * Derived per call rather than fixed at module scope: the editor draws a gap and
 * the printed document does not, and those are the same document paginated with
 * one number changed. Holding the screen's gap in a constant here is what would
 * make the file and the screen break in different places.
 */
function geometry(gap: number) {
  const pitch = PAGE_HEIGHT + gap;
  return {
    pitch,
    textTop: (k: number) => pitch * k + PAGE_MARGIN,
    textBottom: (k: number) => pitch * k + PAGE_HEIGHT - PAGE_MARGIN,
    /** Independent of the gap: a sheet holds what a sheet holds. */
    usable: PAGE_HEIGHT - PAGE_MARGIN * 2,
  };
}

/**
 * Plan the breaks: which blocks move down, how far, and how many sheets result.
 *
 * Every push is derived arithmetically from ONE reading of the natural layout,
 * rather than by measuring, pushing, and measuring again — that costs a reflow
 * per block on every keystroke. Pushing a block down by `p` shifts everything
 * after it **in the same flow** by exactly `p`, so a running offset per flow is
 * all the later blocks need.
 *
 * **Per flow**, and that is the load-bearing word. A template that sets regions
 * side by side has more than one column, and a push in one of them does not move
 * the other. Carrying a single running offset across both — which is what this
 * did while every template was one column — would measure every block of the
 * second column against a position it never occupied, and the sidebar would walk
 * off the sheet on the first break.
 *
 * A document with no declared flow puts every block in the same one, so the maps
 * below hold a single entry and the arithmetic is the single running offset it
 * replaced. Single-column templates are not paginated by a new code path.
 */
export function planPagination<TFlow>(
  blocks: readonly MeasuredBlock<TFlow>[],
  sheetGap: number = SHEET_GAP,
): PaginationPlan {
  const { pitch, textTop, textBottom, usable } = geometry(sheetGap);
  const pushes = new Map<number, number>();
  const targets = new Map<number, number>();
  const leads = new Map<number, number>();
  if (blocks.length === 0) return { pushes, targets, leads, pages: 1 };

  /*
   * The next block in the SAME flow, for `keepWithNext`.
   *
   * Resolved in one backward pass rather than by searching forward per block: a
   * heading is kept with what follows it *in its own column*, and the block that
   * happens to come next in the document can be the top of the other one.
   */
  const nextInFlow = new Array<number>(blocks.length).fill(-1);
  const lastSeen = new Map<TFlow, number>();
  for (let i = blocks.length - 1; i >= 0; i--) {
    nextInFlow[i] = lastSeen.get(blocks[i].flow) ?? -1;
    lastSeen.set(blocks[i].flow, i);
  }

  /** Per flow: how far its content has been pushed, and the sheet it is on. */
  const shifts = new Map<TFlow, number>();
  const sheets = new Map<TFlow, number>();
  /** Per enclosing flow: the nested flows started inside it so far. */
  const nested = new Map<TFlow, Set<TFlow>>();
  /** How far down the document reaches once every push is applied. */
  let bottom = 0;

  for (const [index, block] of blocks.entries()) {
    const { within } = block;
    if (within !== undefined && !shifts.has(block.flow)) {
      // A nested flow begins where the flow around it has got to.
      shifts.set(block.flow, shifts.get(within) ?? 0);
      sheets.set(block.flow, sheets.get(within) ?? 0);
      nested.set(within, (nested.get(within) ?? new Set()).add(block.flow));
    }
    const inner = nested.get(block.flow);
    if (inner) {
      // Back in an enclosing flow: what follows the nested columns starts
      // below the furthest of them, so it carries the furthest offset and sheet.
      for (const flow of inner) {
        shifts.set(
          block.flow,
          Math.max(shifts.get(block.flow) ?? 0, shifts.get(flow) ?? 0),
        );
        sheets.set(
          block.flow,
          Math.max(sheets.get(block.flow) ?? 0, sheets.get(flow) ?? 0),
        );
      }
      nested.delete(block.flow);
    }
    const shift = shifts.get(block.flow) ?? 0;
    let sheet = sheets.get(block.flow) ?? 0;
    let top = block.top + shift;

    // A block taller than a whole sheet cannot be rescued by pushing it; let it
    // run, and count the sheets it spans.
    if (block.height > usable) {
      sheets.set(
        block.flow,
        Math.max(sheet, Math.floor((top + block.height) / pitch)),
      );
      bottom = Math.max(bottom, top + block.height);
      continue;
    }

    /*
     * A section heading must not be the last thing on a sheet. It is measured
     * together with whatever follows it — the same intent as the stylesheet's
     * `break-after: avoid`, which the printer applies to this very document.
     *
     * UNLESS what follows cannot fit on a sheet by itself. Holding a heading
     * against a block that overflows wherever it starts buys nothing and costs a
     * page: the heading is pushed to a fresh sheet, the block still overruns,
     * and the sheet the heading came from is left empty. That is exactly how a
     * 56-item keyword rail emptied its own first page — the list is one block,
     * taller than the paper, so its heading was moved every single time.
     */
    const next = nextInFlow[index];
    const nextHeight = next === -1 ? 0 : blocks[next].height;
    /*
     * The gap to what follows counts too. Measured on the height alone, a
     * heading whose first entry fitted only WITHOUT the margin between them
     * stayed at the foot of the sheet while the entry moved on — the very
     * orphan this rule exists to prevent. Both tops are unshifted positions in
     * one flow, so their difference is the gap as laid out.
     */
    const gapToNext =
      next === -1
        ? 0
        : Math.max(0, blocks[next].top - (block.top + block.height));
    const withNext =
      block.keepWithNext && nextHeight <= usable ? gapToNext + nextHeight : 0;

    if (top + block.height + withNext > textBottom(sheet)) {
      sheet += 1;
      /*
       * How much of the recorded space carries over to the new sheet.
       *
       * `room` is the space the block could have had and still stayed on the
       * sheet it came from. That much is spent there, so only the remainder
       * goes above the block on its new sheet. A block that crosses because of
       * its space therefore lands on the first line and moves down one step at
       * a time from there, rather than arriving with the whole gap again.
       *
       * A block that would not have fitted even with no space spent none of
       * it, so it keeps all of it.
       *
       * Capped so the block, and whatever it is kept with, still fits on its
       * new sheet. A gap taller than that would only push it off again.
       */
      const recorded = Math.max(0, block.lead ?? 0);
      const room = Math.max(
        0,
        textBottom(sheet - 1) - (top - recorded) - block.height - withNext,
      );
      const lead = Math.min(
        Math.max(0, recorded - room),
        Math.max(0, usable - block.height - withNext),
      );
      const target = textTop(sheet) + lead;
      const push = target - top;
      pushes.set(index, push);
      targets.set(index, target);
      if (lead > 0) leads.set(index, lead);
      shifts.set(block.flow, shift + push);
      sheets.set(block.flow, sheet);
      top = target;
    }

    // Accumulated as the loop goes, with the offset that was in force for THIS
    // block — a flow's final offset belongs to its last block, not to every
    // block that preceded the pushes making it up.
    bottom = Math.max(bottom, top + block.height);
  }

  /*
   * The deepest sheet ANY flow reaches decides the count.
   *
   * Per flow rather than "the last block in the document", because the last
   * block of a two-column page is the foot of the sidebar, which is routinely
   * the shorter column — trusting it would drop the sheet the main column is
   * still running onto.
   */
  let deepest = 0;
  for (const sheet of sheets.values()) deepest = Math.max(deepest, sheet);

  return {
    pushes,
    targets,
    leads,
    pages: Math.max(deepest + 1, Math.ceil(bottom / pitch) || 1),
  };
}
