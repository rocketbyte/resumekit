import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { ResumeObject } from '@resumekit/schema';
import { TEMPLATE_RENDERERS } from '../../registry.js';
import { DocumentPresentationProvider } from '../../presentation-context.js';

const css = readFileSync(
  join(dirname(fileURLToPath(import.meta.url)), 'reel.css'),
  'utf8',
);

const RESUME: ResumeObject = {
  name: 'Ada Reel',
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
      <TEMPLATE_RENDERERS.reel.Document resume={RESUME} />
    </DocumentPresentationProvider>,
  ).container;

describe('the Reel document', () => {
  it('sets every word in one typewriter weight', () => {
    expect(css).toMatch(/--re-font: 'Latin Modern Mono'/);
    expect(css).toMatch(/font-weight: 400 !important;/);
  });

  it('writes each role as a cue with its parenthetical line', () => {
    const entry = draw().querySelector('.tpl-reel__entry');
    expect(entry?.querySelector('.tpl-reel__title')?.textContent).toBe(
      'Strategist',
    );
    expect(entry?.querySelector('.tpl-reel__org')?.textContent).toBe(
      'Northwind, London — 2021-07 – Present',
    );
    expect(css).toMatch(/\.tpl-reel__title \{[^}]*text-transform: uppercase;/);
  });

  /* ats: the claims in the catalog, checked against the rendered page. */
  it('keeps its ats claims', () => {
    const container = draw();
    expect(container.querySelector('table')).toBeNull();
    expect(container.querySelector('.tpl-reel__entry')?.textContent).toMatch(
      /^StrategistNorthwind, London — 2021-07 – Present/,
    );
    // Every mark is drawn: no generated text a parser could pick up.
    expect(css).not.toMatch(/content: '[^']+'/);
    const skills = [
      ...container.querySelectorAll('.tpl-skill-grid__group .tpl-bullet'),
    ].map((li) => li.textContent);
    expect(skills).toEqual(['Positioning', 'Naming']);
  });
});
