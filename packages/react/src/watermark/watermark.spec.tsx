import { render, screen } from '@testing-library/react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  WatermarkSchema,
  type ResumeObject,
  type Watermark,
} from '@resumekit/schema';
import { TemplateDocument } from '../TemplateDocument.js';
import { LetterDocument } from '../letter/LetterDocument.js';
import { clearPaintedMarks } from './paint.js';

/**
 * A watermark is laid over every page as a PICTURE of its text. The property
 * that matters is that it never becomes text: a mark in the text layer would be
 * read by every applicant tracking system the file is sent to.
 *
 * jsdom has no canvas, so these install a recording one.
 */

const RESUME: ResumeObject = {
  name: 'Ada Lovelace',
  contact: {},
  links: [],
  custom_sections: [],
  section_headings: {},
  achievements: [],
  courses: [],
  passions: [],
  languages: [],
  summary: 'Engineer.',
  skills: [],
  experience: [],
  education: [],
  certifications: [],
} as unknown as ResumeObject;

const mark = (input: Partial<Watermark> & { text: string }) =>
  WatermarkSchema.parse(input);

interface Drawn {
  text: string;
  fill: string;
  alpha: number;
  font: string;
}

let drawn: Drawn[] = [];

beforeEach(() => {
  drawn = [];
  clearPaintedMarks();
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(
    function (this: HTMLCanvasElement) {
      const ctx = {
        canvas: this,
        font: '',
        fillStyle: '',
        globalAlpha: 1,
        textAlign: 'start',
        textBaseline: 'alphabetic',
        scale() {},
        translate() {},
        rotate() {},
        save() {},
        restore() {},
        measureText: (text: string) => ({ width: text.length * 50 }),
        fillText(text: string) {
          drawn.push({
            text,
            fill: ctx.fillStyle,
            alpha: ctx.globalAlpha,
            font: ctx.font,
          });
        },
      };
      return ctx as unknown as CanvasRenderingContext2D;
    } as never,
  );
  vi.spyOn(HTMLCanvasElement.prototype, 'toDataURL').mockImplementation(
    () => `data:image/png;base64,${btoa(String(drawn.length))}`,
  );
});

afterEach(() => {
  vi.restoreAllMocks();
  clearPaintedMarks();
});

const layers = (root: ParentNode) =>
  Array.from(root.querySelectorAll<HTMLElement>('.tpl-watermark'));

describe('a watermarked resume', () => {
  it('lays the candidate’s mark and the host’s over the page, as pictures', async () => {
    const { container } = render(
      <TemplateDocument
        resume={RESUME}
        presentation={{
          template_id: 'modern',
          edits: [],
          updated_at: '',
          watermark: mark({ text: 'Confidential', color: '#b42318' }),
        }}
        watermarks={[
          mark({ text: 'Made with Resume Graph', position: 'bottom' }),
        ]}
      />,
    );
    await screen.findByText('Ada Lovelace');

    // Both texts were painted, each in its own colour and opacity…
    expect(drawn.map((d) => d.text)).toEqual([
      'Confidential',
      'Made with Resume Graph',
    ]);
    expect(drawn[0]).toMatchObject({ fill: '#b42318', alpha: 0.14 });

    // …and the page carries the pictures, never the words.
    const [onScreen, onPaper] = [
      layers(container.querySelector('.tpl-pages__marks')!),
      layers(container).filter((l) =>
        l.classList.contains('tpl-watermark--print'),
      ),
    ];
    expect(onScreen).toHaveLength(1);
    expect(onPaper).toHaveLength(1);
    for (const layer of [...onScreen, ...onPaper]) {
      expect(layer.style.backgroundImage.match(/url\(/g)).toHaveLength(2);
      expect(layer.closest('[aria-hidden="true"]')).not.toBeNull();
    }
    expect(container.textContent).not.toMatch(/Confidential|Made with/);
  });

  it('draws no mark when none is asked for', async () => {
    const { container } = render(
      <TemplateDocument
        resume={RESUME}
        presentation={{ template_id: 'modern', edits: [], updated_at: '' }}
      />,
    );
    await screen.findByText('Ada Lovelace');
    expect(layers(container)).toHaveLength(0);
    expect(drawn).toHaveLength(0);
  });

  it('repaints when the candidate changes the mark', async () => {
    const view = (m: Watermark) => (
      <TemplateDocument
        resume={RESUME}
        presentation={{
          template_id: 'modern',
          edits: [],
          updated_at: '',
          watermark: m,
        }}
      />
    );
    const { rerender } = render(view(mark({ text: 'Draft' })));
    await screen.findByText('Ada Lovelace');
    rerender(view(mark({ text: 'Draft', opacity: 0.3 })));
    expect(drawn.map((d) => d.alpha)).toEqual([0.14, 0.3]);
  });
});

describe('a watermarked cover letter', () => {
  it('lays the host’s mark over the page as a picture', () => {
    const { container } = render(
      <LetterDocument
        letter={{
          greeting: 'Dear team,',
          paragraphs: ['Hello.'],
          closing: 'Best,',
          signature: 'Ada',
        }}
        date="9 December 2026"
        watermarks={[mark({ text: 'Made with Resume Graph' })]}
      />,
    );
    expect(drawn.map((d) => d.text)).toEqual(['Made with Resume Graph']);
    expect(layers(container).length).toBeGreaterThan(0);
    expect(container.textContent).not.toMatch(/Made with/);
  });
});

describe('where nothing can paint', () => {
  it('renders the document without a mark rather than failing', () => {
    // A renderer with no 2D canvas to paint with.
    vi.mocked(HTMLCanvasElement.prototype.getContext).mockReturnValue(null);
    const html = renderToStaticMarkup(
      <LetterDocument
        letter={{
          greeting: 'Dear team,',
          paragraphs: ['Hello.'],
          closing: 'Best,',
          signature: 'Ada',
        }}
        date="9 December 2026"
        watermarks={[mark({ text: 'Draft' })]}
      />,
    );
    expect(html).toContain('Hello.');
  });
});
