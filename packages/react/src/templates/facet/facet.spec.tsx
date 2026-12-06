import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { ResumeObject } from '@resumekit/schema';
import { TEMPLATE_RENDERERS } from '../../registry.js';
import { DocumentPresentationProvider } from '../../presentation-context.js';

const css = readFileSync(
  join(dirname(fileURLToPath(import.meta.url)), 'facet.css'),
  'utf8',
);

const RESUME: ResumeObject = {
  name: 'Ada Facet',
  headline: 'Account Executive',
  contact: { email: 'ada@example.org' },
  links: [],
  custom_sections: [],
  section_headings: {},
  achievements: [
    { title: 'Quota 140%', description: 'Beat the annual target.' },
  ],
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

const draw = () =>
  render(
    <DocumentPresentationProvider>
      <TEMPLATE_RENDERERS.facet.Document resume={RESUME} />
    </DocumentPresentationProvider>,
  ).container;

describe('the Facet document', () => {
  it('brings the wins up between the summary and the work history, two to a row', () => {
    const container = draw();
    const text = container.textContent ?? '';
    expect(text.indexOf('Strategist.')).toBeLessThan(
      text.indexOf('Quota 140%'),
    );
    expect(text.indexOf('Quota 140%')).toBeLessThan(text.indexOf('Northwind'));
    expect(container.querySelector('.tpl-described--grid')).not.toBeNull();
  });

  /* ats: one column; drawn marks; one skill per unit. */
  it('keeps its ats claims', () => {
    const container = draw();
    expect(container.querySelector('table, img')).toBeNull();
    const text = container.textContent ?? '';
    expect(text.indexOf('Strategist.')).toBeLessThan(
      text.indexOf('Positioning'),
    );
    expect(container.querySelector('.tpl-facet__entry')?.textContent).toMatch(
      /^Strategist2021-07 – PresentNorthwind · London/,
    );
    expect(css).not.toMatch(/content: '[^']+'/);
    const skills = [
      ...container.querySelectorAll('.tpl-skill-tags__group .tpl-bullet'),
    ].map((li) => li.textContent);
    expect(skills).toEqual(['Positioning', 'Naming']);
  });
});
