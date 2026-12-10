import type { Watermark } from '@resumekit/schema';
import { PAGE_HEIGHT, PAGE_WIDTH } from '../pagination.js';

/**
 * A watermark as a picture, ready to be laid over a page as a background.
 *
 * Drawn on a canvas rather than written as text, which is the one property that
 * matters: Chromium prints a text node — or a pseudo-element's `content`, or the
 * `<text>` of an SVG background — into the PDF's text layer, so a mark written
 * as text is read by every applicant tracking system, scrambled by its rotation
 * and in the middle of the candidate's experience. A raster has no text layer.
 */
export interface PaintedMark {
  /** A `data:image/png` URL. */
  url: string;
  /** `background-size` for the layer that draws it. */
  size: string;
  /** `background-position`. */
  position: string;
  /** `background-repeat`. */
  repeat: 'repeat' | 'no-repeat';
}

/**
 * A stack the export's Chromium has as well as every desktop: the mark must not
 * depend on a template's web font having loaded before it was painted, and a
 * canvas does not wait for one.
 */
const FONT_STACK =
  '"Helvetica Neue", Helvetica, Arial, "Liberation Sans", "DejaVu Sans", sans-serif';

/** Device pixels per CSS pixel: 288 dpi, sharp in print at any zoom. */
const RESOLUTION = 3;

/** The repeat of a tiled mark: two staggered copies per tile. */
const TILE_WIDTH = 320;
const TILE_HEIGHT = 240;
const TILE_ANGLE = (25 * Math.PI) / 180;

/** A margin line's strip: the page's edge to the start of its text area. */
const STRIP_HEIGHT = 0.6 * 96;

const cache = new Map<string, PaintedMark | null>();
const CACHE_LIMIT = 16;

/**
 * The picture for one mark, or `null` where nothing can paint it — on a server
 * render, or in a test environment with no canvas. A document then draws no
 * mark at all rather than a broken image.
 */
export function paintWatermark(mark: Watermark): PaintedMark | null {
  const key = JSON.stringify([
    mark.text,
    mark.position,
    mark.color,
    mark.opacity,
  ]);
  const known = cache.get(key);
  if (known !== undefined) return known;
  const painted = paint(mark);
  // A mark only changes while someone is editing it; keep the last few.
  if (cache.size >= CACHE_LIMIT) cache.clear();
  cache.set(key, painted);
  return painted;
}

/** Forget every painted mark. For tests, which swap the canvas underneath. */
export function clearPaintedMarks(): void {
  cache.clear();
}

function paint(mark: Watermark): PaintedMark | null {
  const tiled = mark.position === 'tiled';
  const strip = mark.position === 'top' || mark.position === 'bottom';
  const width = tiled ? TILE_WIDTH : PAGE_WIDTH;
  const height = tiled ? TILE_HEIGHT : strip ? STRIP_HEIGHT : PAGE_HEIGHT;

  const ctx = context(width, height);
  if (!ctx) return null;

  ctx.globalAlpha = mark.opacity;
  ctx.fillStyle = mark.color;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  /** Set the largest size that keeps the text within `room`, bounded. */
  const fit = (weight: number, room: number, min: number, max: number) => {
    ctx.font = `${weight} 100px ${FONT_STACK}`;
    const measured = ctx.measureText(mark.text).width || 1;
    const size = Math.min(max, Math.max(min, (100 * room) / measured));
    ctx.font = `${weight} ${size.toFixed(2)}px ${FONT_STACK}`;
  };

  switch (mark.position) {
    case 'diagonal': {
      // Corner to corner, so the mark crosses every column of every layout.
      fit(700, Math.hypot(width, height) * 0.62, 24, 150);
      ctx.translate(width / 2, height / 2);
      ctx.rotate(-Math.atan2(height, width));
      ctx.fillText(mark.text, 0, 0);
      break;
    }
    case 'center':
      fit(700, width * 0.72, 20, 120);
      ctx.fillText(mark.text, width / 2, height / 2);
      break;
    case 'tiled': {
      fit(600, width * 0.44, 8, 20);
      for (const [x, y] of [
        [width / 4, height / 4],
        [(3 * width) / 4, (3 * height) / 4],
      ] as const) {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(-TILE_ANGLE);
        ctx.fillText(mark.text, 0, 0);
        ctx.restore();
      }
      break;
    }
    case 'top':
    case 'bottom':
      fit(600, width * 0.8, 6, 10);
      ctx.fillText(mark.text, width / 2, height / 2);
      break;
  }

  return {
    url: ctx.canvas.toDataURL('image/png'),
    size: tiled ? `${width}px ${height}px` : strip ? '100% auto' : 'contain',
    position:
      mark.position === 'top'
        ? 'center top'
        : mark.position === 'bottom'
          ? 'center bottom'
          : tiled
            ? '0 0'
            : 'center',
    repeat: tiled ? 'repeat' : 'no-repeat',
  };
}

function context(
  width: number,
  height: number,
): CanvasRenderingContext2D | null {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(width * RESOLUTION);
  canvas.height = Math.round(height * RESOLUTION);
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  ctx.scale(RESOLUTION, RESOLUTION);
  return ctx;
}
