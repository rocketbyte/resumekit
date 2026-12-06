import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { ResumeObject } from '@resumekit/schema';
import { TEMPLATE_RENDERERS } from '../../registry.js';
import { DocumentPresentationProvider } from '../../presentation-context.js';

const css = readFileSync(
  join(dirname(fileURLToPath(import.meta.url)), 'clinic.css'),
  'utf8',
);

const RESUME: ResumeObject = {
  name: 'Ada Clinic',
  headline: 'Registered Nurse',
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
  certifications: ['RN Licence'],
};

const draw = () =>
  render(
    <DocumentPresentationProvider>
      <TEMPLATE_RENDERERS.clinic.Document resume={RESUME} />
    </DocumentPresentationProvider>,
  ).container;

describe('the Clinic document', () => {
  it('brings the credentials up between the summary and the work history, each a badge with a drawn check', () => {
    const text = draw().textContent ?? '';
    expect(text.indexOf('Strategist.')).toBeLessThan(
      text.indexOf('RN Licence'),
    );
    expect(text.indexOf('RN Licence')).toBeLessThan(text.indexOf('Northwind'));
    expect(css).toMatch(
      /\.tpl-clinic__badges \.tpl-bullet::before \{[^}]*transform: rotate\(45deg\);/,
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
    expect(container.querySelector('.tpl-clinic__entry')?.textContent).toMatch(
      /^Strategist2021-07 – PresentNorthwind \| London/,
    );
    expect(css).not.toMatch(/content: '[^']+'/);
    const skills = [
      ...container.querySelectorAll('.tpl-skill-tags__group .tpl-bullet'),
    ].map((li) => li.textContent);
    expect(skills).toEqual(['Positioning', 'Naming']);
  });
});
