import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { ResumeObject } from '@resumekit/schema';
import { TEMPLATE_RENDERERS } from '../../registry.js';
import { DocumentPresentationProvider } from '../../presentation-context.js';

const css = readFileSync(
  join(dirname(fileURLToPath(import.meta.url)), 'plate.css'),
  'utf8',
);

const RESUME: ResumeObject = {
  name: 'Ada Plate',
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
      <TEMPLATE_RENDERERS.plate.Document resume={RESUME} />
    </DocumentPresentationProvider>,
  ).container;

describe('the Plate document', () => {
  it('sets the name inside a ruled plate, and every heading in a smaller one', () => {
    expect(css).toMatch(
      /\.tpl-plate__name \{[^}]*border: calc\(2\.2pt \* var\(--pl-scale\)\) solid var\(--pl-accent\);[\s\S]*\.tpl-plate__heading \{[^}]*border: calc\(1\.1pt \* var\(--pl-scale\)\) solid var\(--pl-accent\);/,
    );
  });

  it('parts the narrow column from the wide one with a hairline', () => {
    expect(css).toMatch(
      /\.tpl-plate__side \{[^}]*border-left: 0\.75pt solid var\(--pl-line\);/,
    );
  });

  it('writes the wide column first, so the work history extracts before the skills', () => {
    const text = draw().textContent ?? '';
    expect(text.indexOf('Relaunched the brand.')).toBeGreaterThan(-1);
    expect(text.indexOf('Relaunched the brand.')).toBeLessThan(
      text.indexOf('Positioning'),
    );
  });

  /* ats: the claims in the catalog, checked against the rendered page. */
  it('keeps its ats claims', () => {
    const container = draw();
    expect(container.querySelector('table, img')).toBeNull();
    expect(container.querySelector('.tpl-plate__entry')?.textContent).toMatch(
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
