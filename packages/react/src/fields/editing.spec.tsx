import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { renderToStaticMarkup } from 'react-dom/server';
import type { EditValue, ResumeObject } from '@resumekit/schema';
import { FieldRegistryProvider } from './field-registry.js';
import { TEMPLATE_RENDERERS } from '../registry.js';
import { DocumentPresentationProvider } from '../presentation-context.js';
import { DocumentAuthoringProvider } from '../collections/authoring-context.js';
import { PagedSheet } from '../PagedSheet.js';
import { TemplateDocument } from '../TemplateDocument.js';

/**
 * Editing a resume with a keyboard and one press, as a candidate does: the
 * press that opens a field puts the caret in it, a list behaves like a list,
 * Tab walks the document, and the host hears about it.
 */

beforeAll(async () => {
  await import('../collections/AuthoredItems.js');
  await import('../nodes/AuthoredBullets.js');
});

const RESUME: ResumeObject = {
  name: 'Ada Lovelace',
  contact: { email: 'ada@example.com' },
  links: [],
  custom_sections: [],
  section_headings: {},
  achievements: [],
  courses: [],
  passions: [],
  languages: [],
  summary: 'Engineer.',
  skills: [],
  experience: [
    {
      company: 'Acme',
      title: 'Engineer',
      start: '2022-02',
      end: 'Present',
      bullets: ['Shipped the parser.', 'Cut build time in half.'],
      tech: [],
    },
  ],
  education: [],
  certifications: [],
};

function draw(
  events: {
    onSelectionChange?: (path: string | null) => void;
    onFieldChange?: (path: string, value: EditValue) => void;
  } = {},
  template: keyof typeof TEMPLATE_RENDERERS = 'harvard',
) {
  const { Document } = TEMPLATE_RENDERERS[template];
  return render(
    <DocumentAuthoringProvider
      value={{ base: RESUME, edits: [], onEditsChange: () => undefined }}
    >
      <DocumentPresentationProvider>
        <FieldRegistryProvider enabled {...events}>
          <Document resume={RESUME} />
        </FieldRegistryProvider>
      </DocumentPresentationProvider>
    </DocumentAuthoringProvider>,
  );
}

const at = (container: HTMLElement, path: string) =>
  container.querySelector(`[data-path="${path}"]`) as HTMLElement;

/** The bullets of the first role, as their fields hold them. */
const bullets = () =>
  screen
    .getAllByRole('textbox')
    .filter((el) =>
      el.getAttribute('aria-label')?.startsWith('experience.0.bullets.'),
    )
    .map((el) => (el as HTMLTextAreaElement).value);

async function openBullet(container: HTMLElement, index: number) {
  await waitFor(() =>
    expect(
      container.querySelector('.tpl-bullet[data-authored]'),
    ).not.toBeNull(),
  );
  const row = container.querySelectorAll(
    '[data-path="experience.0.bullets"] > .tpl-bullet .tpl-text',
  )[index] as HTMLElement;
  fireEvent.mouseDown(row);
  const field = await screen.findByLabelText(`experience.0.bullets.${index}`);
  await waitFor(() => expect(document.activeElement).toBe(field));
  return field as HTMLTextAreaElement;
}

describe('one press opens a field', () => {
  /*
   * The two-click defect: a name drawn in two spans (first and last) was
   * replaced by its editor DURING the press, and the browser's own focus
   * handling — which runs after — found the pressed span detached and left
   * the focus on <body>. The press is now taken over, so the browser never
   * gets to move the focus at all.
   */
  it('takes the caret on the first press, however the text is drawn', async () => {
    const { container } = draw({}, 'prism');
    const surname = at(container, 'name').querySelector('span') as HTMLElement;

    const allowed = fireEvent.mouseDown(surname);

    expect(allowed, 'the browser must not move the focus itself').toBe(false);
    const field = await screen.findByRole('textbox', { name: 'name' });
    expect(document.activeElement).toBe(field);
  });
});

describe('a bullet list behaves like a list', () => {
  it('splits at the caret on Enter, and joins back on Backspace', async () => {
    const { container } = draw();
    const first = await openBullet(container, 0);
    first.setSelectionRange(8, 8); // "Shipped |the parser."

    fireEvent.keyDown(first, { key: 'Enter' });

    await waitFor(() =>
      expect(bullets()).toEqual([
        'Shipped ',
        'the parser.',
        'Cut build time in half.',
      ]),
    );
    const second = screen.getByLabelText('experience.0.bullets.1');
    await waitFor(() => expect(document.activeElement).toBe(second));
    expect((second as HTMLTextAreaElement).selectionStart).toBe(0);

    fireEvent.keyDown(second, { key: 'Backspace' });

    await waitFor(() =>
      expect(bullets()).toEqual([
        'Shipped the parser.',
        'Cut build time in half.',
      ]),
    );
    const joined = screen.getByLabelText(
      'experience.0.bullets.0',
    ) as HTMLTextAreaElement;
    await waitFor(() => expect(document.activeElement).toBe(joined));
    expect(joined.selectionStart).toBe(8);
  });

  it('turns a pasted list into bullets, without their markers', async () => {
    const { container } = draw();
    const last = await openBullet(container, 1);
    last.setSelectionRange(last.value.length, last.value.length);
    const clipboardData = {
      getData: () => '\n• Wrote the docs\n- Ran the tests\n\n',
    };

    fireEvent.paste(last, { clipboardData });

    await waitFor(() =>
      expect(bullets()).toEqual([
        'Shipped the parser.',
        'Cut build time in half.',
        'Wrote the docs',
        'Ran the tests',
      ]),
    );
  });
});

describe('Tab walks the document', () => {
  it('moves to the next field and back, without a pointer', async () => {
    const { container } = draw();
    fireEvent.mouseDown(at(container, 'experience.0.title'));
    const title = await screen.findByRole('textbox', {
      name: 'experience.0.title',
    });

    const moved = !fireEvent.keyDown(title, { key: 'Tab' });

    expect(moved).toBe(true);
    const next = document.activeElement as HTMLElement;
    expect(next.getAttribute('role')).toBe('textbox');
    expect(next.getAttribute('aria-label')).not.toBe('experience.0.title');

    fireEvent.keyDown(next, { key: 'Tab', shiftKey: true });

    await waitFor(() =>
      expect(document.activeElement).toBe(
        screen.getByRole('textbox', { name: 'experience.0.title' }),
      ),
    );
  });
});

describe('the host hears what the candidate did', () => {
  it('reports the field opened and the text typed into it', async () => {
    const onSelectionChange = vi.fn();
    const onFieldChange = vi.fn();
    const { container } = draw({ onSelectionChange, onFieldChange });

    fireEvent.mouseDown(at(container, 'experience.0.company'));
    const field = await screen.findByRole('textbox', {
      name: 'experience.0.company',
    });
    field.textContent = 'Acme Labs';
    fireEvent.input(field);

    expect(onSelectionChange).toHaveBeenCalledWith(
      'experience.0.company',
      null,
    );
    expect(onFieldChange).toHaveBeenCalledWith(
      'experience.0.company',
      'Acme Labs',
    );
  });
});

describe('the page is shown once it is ready', () => {
  it('holds the page back, then reveals it and says so once', async () => {
    const onReady = vi.fn();
    const { container } = render(
      <PagedSheet measureKey="k" onReady={onReady}>
        <p>Content</p>
      </PagedSheet>,
    );
    const pages = container.querySelector('.tpl-pages') as HTMLElement;
    expect(pages.hasAttribute('data-pending')).toBe(true);
    expect(pages.getAttribute('aria-busy')).toBe('true');

    await waitFor(() => expect(onReady).toHaveBeenCalledTimes(1));
    expect(pages.hasAttribute('data-pending')).toBe(false);
    expect(pages.hasAttribute('aria-busy')).toBe(false);
  });

  it('never hides markup that is rendered on a server', () => {
    const html = renderToStaticMarkup(<TemplateDocument resume={RESUME} />);
    expect(html).toContain('Ada Lovelace');
    expect(html).not.toContain('data-pending');
  });
});
