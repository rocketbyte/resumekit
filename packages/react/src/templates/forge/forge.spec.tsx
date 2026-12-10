import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { ResumeObject } from '@resumekit/schema';
import { TEMPLATE_RENDERERS } from '../../registry.js';
import { DocumentPresentationProvider } from '../../presentation-context.js';

const css = readFileSync(
  join(dirname(fileURLToPath(import.meta.url)), 'forge.css'),
  'utf8',
);

const RESUME: ResumeObject = {
  name: 'Ada Forge',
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
      <TEMPLATE_RENDERERS.forge.Document resume={RESUME} />
    </DocumentPresentationProvider>,
  ).container;

describe('the Forge document', () => {
  it('lays a hazard stripe across the top edge of the paper', () => {
    expect(css).toMatch(
      /\.tpl-forge__head::before \{[^}]*content: '';[^}]*repeating-linear-gradient\(/,
    );
  });

  it('draws each heading as a charcoal tag with an orange edge', () => {
    expect(css).toMatch(
      /\.tpl-forge__heading > \* \{[^}]*border-left: calc\(5pt \* var\(--fg-scale\)\) solid var\(--fg-accent\);[^}]*background: var\(--fg-steel\);/,
    );
  });

  it('brings licences and certifications up ahead of the work history', () => {
    const text = draw().textContent ?? '';
    expect(text.indexOf('OSHA 30')).toBeGreaterThan(-1);
    expect(text.indexOf('OSHA 30')).toBeLessThan(
      text.indexOf('Relaunched the brand.'),
    );
  });

  /* ats: the claims in the catalog, checked against the rendered page. */
  it('keeps its ats claims', () => {
    const container = draw();
    expect(container.querySelector('table, img')).toBeNull();
    expect(container.querySelector('.tpl-forge__entry')?.textContent).toMatch(
      /^Strategist2021-07 – PresentNorthwind — London/,
    );
    // Every mark is drawn: no generated text a parser could pick up.
    expect(css).not.toMatch(/content: '[^']+'/);
    const skills = [
      ...container.querySelectorAll('.tpl-skill-grid__group .tpl-bullet'),
    ].map((li) => li.textContent);
    expect(skills).toEqual(['Positioning', 'Naming']);
  });
});
