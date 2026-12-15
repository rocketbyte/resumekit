import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { ResumeObject } from '@resumekit/schema';
import { TEMPLATE_RENDERERS } from '../../registry.js';
import { DocumentPresentationProvider } from '../../presentation-context.js';

const css = readFileSync(
  join(dirname(fileURLToPath(import.meta.url)), 'passport.css'),
  'utf8',
);

const RESUME: ResumeObject = {
  name: 'Ada Passport',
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
      <TEMPLATE_RENDERERS.passport.Document resume={RESUME} />
    </DocumentPresentationProvider>,
  ).container;

describe('the Passport document', () => {
  it('draws the chevron band as a mask, not as characters', () => {
    expect(css).toMatch(
      /\.tpl-passport__head::after \{[^}]*content: '';[^}]*mask: url\(['"]data:image\/svg\+xml,/,
    );
  });

  it('brings the languages up under the summary', () => {
    const text = draw().textContent ?? '';
    expect(text.indexOf('French')).toBeLessThan(text.indexOf('Northwind'));
    expect(text.indexOf('Strategist.')).toBeLessThan(text.indexOf('French'));
  });

  /* ats: the claims in the catalog, checked against the rendered page. */
  it('prints its framed photo over the kit avatar in any stylesheet order', () => {
    expect(css).toMatch(/\.tpl-avatar\.tpl-passport__avatar \{/);
  });

  it('keeps its ats claims', () => {
    const container = draw();
    expect(container.querySelector('table')).toBeNull();
    expect(
      container.querySelector('.tpl-passport__entry')?.textContent,
    ).toMatch(/^Strategist2021-07 – PresentNorthwind · London/);
    // Every mark is drawn: no generated text a parser could pick up.
    expect(css).not.toMatch(/content: '[^']+'/);
    const skills = [
      ...container.querySelectorAll('.tpl-skill-grid__group .tpl-bullet'),
    ].map((li) => li.textContent);
    expect(skills).toEqual(['Positioning', 'Naming']);
  });
});
