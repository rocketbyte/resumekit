import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { ResumeObject } from '@resumekit/schema';
import { TEMPLATE_RENDERERS } from '../../registry.js';
import { DocumentPresentationProvider } from '../../presentation-context.js';

const css = readFileSync(
  join(dirname(fileURLToPath(import.meta.url)), 'matrix.css'),
  'utf8',
);

const RESUME: ResumeObject = {
  name: 'Ada Matrix',
  headline: 'Operations Lead',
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
      <TEMPLATE_RENDERERS.matrix.Document resume={RESUME} />
    </DocumentPresentationProvider>,
  ).container;

describe('the Matrix document', () => {
  it('bands the skills matrix row by row', () => {
    expect(css).toMatch(
      /\.tpl-skill-grid__group:nth-child\(odd of \.tpl-skill-grid__group\) \{[^}]*background: var\(--mx-band\);/,
    );
  });

  it('sets a heavy accent rule under the header', () => {
    expect(css).toMatch(
      /\.tpl-matrix__head \{[^}]*border-bottom: calc\(4pt \* var\(--mx-scale\)\) solid var\(--mx-accent\);/,
    );
  });

  it('brings the technical skills up ahead of the work history', () => {
    const text = draw().textContent ?? '';
    expect(text.indexOf('Positioning')).toBeGreaterThan(-1);
    expect(text.indexOf('Positioning')).toBeLessThan(
      text.indexOf('Relaunched the brand.'),
    );
  });

  /* ats: the claims in the catalog, checked against the rendered page. */
  it('keeps its ats claims', () => {
    const container = draw();
    expect(container.querySelector('table, img')).toBeNull();
    expect(container.querySelector('.tpl-matrix__entry')?.textContent).toMatch(
      /^Strategist, Northwind2021-07 – PresentLondon/,
    );
    // Every mark is drawn: no generated text a parser could pick up.
    expect(css).not.toMatch(/content: '[^']+'/);
    const skills = [
      ...container.querySelectorAll('.tpl-skill-grid__group .tpl-bullet'),
    ].map((li) => li.textContent);
    expect(skills).toEqual(['Positioning', 'Naming']);
  });
});
