import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { ResumeObject } from '@resumekit/schema';
import { TEMPLATE_RENDERERS } from '../../registry.js';
import { DocumentPresentationProvider } from '../../presentation-context.js';

const css = readFileSync(
  join(dirname(fileURLToPath(import.meta.url)), 'frame.css'),
  'utf8',
);

const RESUME: ResumeObject = {
  name: 'Ada Frame',
  headline: 'Operations Lead',
  contact: { email: 'ada@example.org' },
  links: [],
  custom_sections: [],
  section_headings: {},
  achievements: [],
  courses: [],
  passions: [],
  languages: [{ name: 'French', level: 'advanced' }],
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
  education: [
    {
      school: 'Riverside College',
      degree: 'BA',
      field: 'Economics',
      location: 'Leeds',
      start: '2017-09',
      end: '2020-06',
    },
  ],
  certifications: ['OSHA 30'],
};

const draw = () =>
  render(
    <DocumentPresentationProvider>
      <TEMPLATE_RENDERERS.frame.Document resume={RESUME} />
    </DocumentPresentationProvider>,
  ).container;

describe('the Frame document', () => {
  it('frames every sheet, tiled once per page height', () => {
    expect(css).toMatch(
      /--fr-tile: calc\(var\(--page-h, 11in\) \+ var\(--page-gap, 0px\)\)/,
    );
    expect(css).toMatch(
      /\.tpl-frame__sheet \{[^}]*background-repeat: repeat-y;/,
    );
    expect(
      draw().querySelector('.tpl-frame__sheet.tpl-sheet-tall'),
    ).not.toBeNull();
  });

  it('cuts the name into the top of the frame', () => {
    expect(css).toMatch(/\.tpl-frame__name \{[^}]*background: #ffffff;/);
  });

  /* ats: the claims in the catalog, checked against the rendered page. */
  it('keeps its ats claims', () => {
    const container = draw();
    expect(container.querySelector('table')).toBeNull();
    expect(container.querySelector('.tpl-frame__entry')?.textContent).toMatch(
      /^Strategist2021-07 – PresentNorthwind · London/,
    );
    // Every mark is drawn: no generated text a parser could pick up.
    expect(css).not.toMatch(/content: '[^']+'/);
    const skills = [
      ...container.querySelectorAll('.tpl-skill-grid__group .tpl-bullet'),
    ].map((li) => li.textContent);
    expect(skills).toEqual(['Positioning', 'Naming']);
  });
});
