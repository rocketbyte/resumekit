import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { ResumeObject } from '@resumekit/schema';
import { TEMPLATE_RENDERERS } from '../../registry.js';
import { DocumentPresentationProvider } from '../../presentation-context.js';

const css = readFileSync(
  join(dirname(fileURLToPath(import.meta.url)), 'atelier.css'),
  'utf8',
);

const RESUME: ResumeObject = {
  name: 'Ada Atelier',
  headline: 'Creative Director',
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
      <TEMPLATE_RENDERERS.atelier.Document resume={RESUME} />
    </DocumentPresentationProvider>,
  ).container;

describe('the Atelier document', () => {
  it('writes the name first as plain text, set up the spine by style alone', () => {
    const container = draw();
    expect(container.querySelector('.tpl-atelier__name')?.textContent).toBe(
      'Ada Atelier',
    );
    expect((container.textContent ?? '').indexOf('Ada Atelier')).toBe(0);
    expect(css).toMatch(
      /\.tpl-atelier__name \{[^}]*writing-mode: vertical-rl;/,
    );
  });

  /* ats: one column; drawn marks; one skill per unit. */
  it('keeps its ats claims', () => {
    const container = draw();
    expect(container.querySelector('table, img')).toBeNull();
    const text = container.textContent ?? '';
    expect(text.indexOf('Strategist.')).toBeLessThan(
      text.indexOf('Positioning'),
    );
    expect(container.querySelector('.tpl-atelier__entry')?.textContent).toMatch(
      /^Strategist2021-07 – PresentNorthwind \/ London/,
    );
    expect(css).not.toMatch(/content: '[^']+'/);
    const skills = [
      ...container.querySelectorAll('.tpl-skill-tags__group .tpl-bullet'),
    ].map((li) => li.textContent);
    expect(skills).toEqual(['Positioning', 'Naming']);
  });
});
