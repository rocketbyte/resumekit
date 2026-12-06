import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { ResumeObject } from '@resumekit/schema';
import { TEMPLATE_RENDERERS } from '../../registry.js';
import { DocumentPresentationProvider } from '../../presentation-context.js';

const css = readFileSync(
  join(dirname(fileURLToPath(import.meta.url)), 'index-grid.css'),
  'utf8',
);

const RESUME: ResumeObject = {
  name: 'Ada Index',
  headline: 'Architect',
  contact: { email: 'ada@example.org' },
  links: [],
  custom_sections: [],
  section_headings: {},
  achievements: [],
  courses: [],
  passions: [],
  languages: [],
  summary: 'Strategist.',
  skills: [{ category: 'Brand', items: ['Positioning', 'Naming'] }],
  experience: [
    {
      company: 'Northwind',
      title: 'Strategist',
      location: 'London',
      start: '2021-07',
      end: 'Present',
      bullets: ['Relaunched the brand.'],
      tech: [],
    },
  ],
  education: [],
  certifications: [],
};

const IndexGrid = TEMPLATE_RENDERERS['index-grid'].Document;

const draw = () =>
  render(
    <DocumentPresentationProvider>
      <IndexGrid resume={RESUME} />
    </DocumentPresentationProvider>,
  ).container;

describe('the Index document', () => {
  it('hangs each heading in the narrow column, written before its section', () => {
    const section = draw().querySelector('.tpl-index__section');
    expect(section?.firstElementChild?.className).toContain(
      'tpl-index__heading',
    );
    // In the flow, never floated: a page break moves a float alone, and the
    // heading printed on the page after the entries it labels.
    expect(css).not.toMatch(/\.tpl-index__heading \{[^}]*float:/);
  });

  /* ats: one column; drawn marks; one skill per unit. */
  it('keeps its ats claims', () => {
    const container = draw();
    expect(container.querySelector('table, img')).toBeNull();
    const text = container.textContent ?? '';
    expect(text.indexOf('Strategist.')).toBeLessThan(
      text.indexOf('Positioning'),
    );
    expect(container.querySelector('.tpl-index__entry')?.textContent).toMatch(
      /^Strategist2021-07 – PresentNorthwind, London/,
    );
    expect(css).not.toMatch(/content: '[^']+'/);
    const skills = [
      ...container.querySelectorAll('.tpl-skill-grid__group .tpl-bullet'),
    ].map((li) => li.textContent);
    expect(skills).toEqual(['Positioning', 'Naming']);
  });
});
