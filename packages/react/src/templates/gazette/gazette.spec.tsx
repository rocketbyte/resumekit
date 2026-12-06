import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { ResumeObject } from '@resumekit/schema';
import { TEMPLATE_RENDERERS } from '../../registry.js';
import { DocumentPresentationProvider } from '../../presentation-context.js';

const css = readFileSync(
  join(dirname(fileURLToPath(import.meta.url)), 'gazette.css'),
  'utf8',
);

const RESUME: ResumeObject = {
  name: 'Ada Gazette',
  headline: 'Reporter',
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
      <TEMPLATE_RENDERERS.gazette.Document resume={RESUME} />
    </DocumentPresentationProvider>,
  ).container;

describe('the Gazette document', () => {
  it('sets the summary as a lede with a drop cap of its own first letter', () => {
    const lede = draw().querySelector('.tpl-gazette__lede');
    expect(lede?.textContent).toBe('Strategist.');
    expect(css).toMatch(
      /\.tpl-gazette__lede::first-letter \{[^}]*float: left;/,
    );
  });

  /* ats: the wide column first; drawn marks; one skill per unit. */
  it('keeps its ats claims', () => {
    const container = draw();
    expect(container.querySelector('table, img')).toBeNull();
    const text = container.textContent ?? '';
    expect(text.indexOf('Strategist.')).toBeLessThan(
      text.indexOf('Positioning'),
    );
    expect(container.querySelector('.tpl-gazette__story')?.textContent).toMatch(
      /^2021-07 – PresentStrategistNorthwind — London/,
    );
    expect(css).not.toMatch(/content: '[^']+'/);
    const skills = [
      ...container.querySelectorAll('.tpl-skill-grid__group .tpl-bullet'),
    ].map((li) => li.textContent);
    expect(skills).toEqual(['Positioning', 'Naming']);
  });
});
