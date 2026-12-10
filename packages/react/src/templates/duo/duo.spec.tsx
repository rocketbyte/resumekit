import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { ResumeObject } from '@resumekit/schema';
import { TEMPLATE_RENDERERS } from '../../registry.js';
import { DocumentPresentationProvider } from '../../presentation-context.js';

const css = readFileSync(
  join(dirname(fileURLToPath(import.meta.url)), 'duo.css'),
  'utf8',
);

const RESUME: ResumeObject = {
  name: 'Ada Duo',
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
      <TEMPLATE_RENDERERS.duo.Document resume={RESUME} />
    </DocumentPresentationProvider>,
  ).container;

describe('the Duo document', () => {
  it('reverses the name out of a navy block beside a pale contact block', () => {
    expect(css).toMatch(
      /\.tpl-duo__brand \{[^}]*background: var\(--du-accent\);[\s\S]*\.tpl-duo__contact \{[^}]*background: var\(--du-pale\);/,
    );
  });

  it('underlines each heading in two weights', () => {
    expect(css).toMatch(
      /\.tpl-duo__heading \{[^}]*background: linear-gradient\(var\(--du-accent\), var\(--du-accent\)\) left bottom \/[^}]*box-shadow: inset/,
    );
  });

  /* ats: the claims in the catalog, checked against the rendered page. */
  it('keeps its ats claims', () => {
    const container = draw();
    expect(container.querySelector('table, img')).toBeNull();
    expect(container.querySelector('.tpl-duo__entry')?.textContent).toMatch(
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
