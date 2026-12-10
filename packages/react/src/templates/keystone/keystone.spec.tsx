import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { ResumeObject } from '@resumekit/schema';
import { TEMPLATE_RENDERERS } from '../../registry.js';
import { DocumentPresentationProvider } from '../../presentation-context.js';

const css = readFileSync(
  join(dirname(fileURLToPath(import.meta.url)), 'keystone.css'),
  'utf8',
);

const RESUME: ResumeObject = {
  name: 'Ada Keystone',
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
      <TEMPLATE_RENDERERS.keystone.Document resume={RESUME} />
    </DocumentPresentationProvider>,
  ).container;

describe('the Keystone document', () => {
  it('heads every section with bold capitals over a short drawn teal bar', () => {
    expect(css).toMatch(
      /\.tpl-keystone__heading::after \{[^}]*content: '';[^}]*background: var\(--ks-accent\);/,
    );
  });

  it('checks the core competencies off in three even columns', () => {
    expect(css).toMatch(
      /\.tpl-keystone__competencies \{[^}]*grid-template-columns: repeat\(3, minmax\(0, 1fr\)\);/,
    );
  });

  it('leads with the competencies, ahead of the work history', () => {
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
    expect(
      container.querySelector('.tpl-keystone__entry')?.textContent,
    ).toMatch(/^Strategist2021-07 – PresentNorthwind \| London/);
    // Every mark is drawn: no generated text a parser could pick up.
    expect(css).not.toMatch(/content: '[^']+'/);
    const skills = [
      ...container.querySelectorAll('.tpl-keystone__competencies .tpl-bullet'),
    ].map((li) => li.textContent);
    expect(skills).toEqual(['Positioning', 'Naming']);
  });
});
