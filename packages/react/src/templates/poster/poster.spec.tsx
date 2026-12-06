import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { ResumeObject } from '@resumekit/schema';
import { TEMPLATE_RENDERERS } from '../../registry.js';
import { DocumentPresentationProvider } from '../../presentation-context.js';

const css = readFileSync(
  join(dirname(fileURLToPath(import.meta.url)), 'poster.css'),
  'utf8',
);

const RESUME: ResumeObject = {
  name: 'Ada Poster',
  headline: 'Brand Strategist',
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

const draw = () =>
  render(
    <DocumentPresentationProvider>
      <TEMPLATE_RENDERERS.poster.Document resume={RESUME} />
    </DocumentPresentationProvider>,
  ).container;

describe('the Poster document', () => {
  it('sets the name huge in two lines from one field, the surname in the accent', () => {
    const name = draw().querySelector('.tpl-poster__name');
    expect(name?.textContent).toBe('Ada Poster');
    expect(name?.querySelector('.tpl-poster__name-last')?.textContent).toBe(
      'Poster',
    );
    expect(css).toMatch(/\.tpl-poster__name-last \{[^}]*var\(--ps-accent\)/);
  });

  /* ats: the main column first; drawn marks; one skill per unit. */
  it('keeps its ats claims', () => {
    const container = draw();
    expect(container.querySelector('table, img')).toBeNull();
    const text = container.textContent ?? '';
    expect(text.indexOf('Strategist.')).toBeLessThan(
      text.indexOf('Positioning'),
    );
    expect(container.querySelector('.tpl-poster__entry')?.textContent).toMatch(
      /^2021-07 – PresentStrategistNorthwind, London/,
    );
    expect(css).not.toMatch(/content: '[^']+'/);
    const skills = [
      ...container.querySelectorAll('.tpl-skill-tags__group .tpl-bullet'),
    ].map((li) => li.textContent);
    expect(skills).toEqual(['Positioning', 'Naming']);
  });
});
