import type { CSSProperties } from 'react';
import type { Watermark } from '@resumekit/schema';
import { PAGE_HEIGHT } from '../pagination.js';
import { paintWatermark, type PaintedMark } from './paint.js';
import './watermark.css';

/** Every mark as the layers of one background, the first drawn on top. */
export function markLayers(
  marks: readonly Watermark[] | undefined,
): CSSProperties | null {
  const painted = (marks ?? [])
    .map(paintWatermark)
    .filter((m): m is PaintedMark => m !== null);
  if (painted.length === 0) return null;
  return {
    backgroundImage: painted.map((m) => `url("${m.url}")`).join(', '),
    backgroundSize: painted.map((m) => m.size).join(', '),
    backgroundPosition: painted.map((m) => m.position).join(', '),
    backgroundRepeat: painted.map((m) => m.repeat).join(', '),
  };
}

export interface WatermarkLayerProps {
  marks: readonly Watermark[] | undefined;
  /** How many sheets the document has on screen. */
  pages: number;
  /** The gap between sheets on screen, in CSS pixels. */
  gap: number;
}

/**
 * The marks over a paged document: one per sheet on screen, and one layer on
 * paper that the browser repeats on every printed page.
 *
 * Two layers because the two media count pages differently. On screen the
 * sheets are ours, so each mark is placed on its sheet. On paper the pages are
 * the browser's — a `position: fixed` element is printed on every one of them,
 * which is the only placement that stays right however the browser breaks.
 *
 * Above the document, not behind it: a template that paints a header band or a
 * side column would otherwise hide the mark exactly where it shows most. It
 * takes no pointer events, so nothing under it stops being editable.
 */
export function WatermarkLayer({ marks, pages, gap }: WatermarkLayerProps) {
  const layers = markLayers(marks);
  if (!layers) return null;
  return (
    <>
      <div className="tpl-pages__marks" aria-hidden="true">
        {Array.from({ length: pages }, (_, i) => (
          <div
            key={i}
            className="tpl-watermark"
            style={{ ...layers, top: `${i * (PAGE_HEIGHT + gap)}px` }}
          />
        ))}
      </div>
      <div
        className="tpl-watermark tpl-watermark--print"
        aria-hidden="true"
        style={layers}
      />
    </>
  );
}
