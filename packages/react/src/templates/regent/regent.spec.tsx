import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { ResumeObject } from '@resumekit/schema';
import { TEMPLATE_RENDERERS } from '../../registry.js';
import { DocumentPresentationProvider } from '../../presentation-context.js';

const css = readFileSync(
  join(dirname(fileURLToPath(import.meta.url)), 'regent.css'),
  'utf8',
);

const RESUME: ResumeObject = {
  name: 'Ada Regent',
  headline: 'Financial Analyst',
  contact: { email: 'ada@example.org', phone: '555-0100' },
  links: [],
  custom_sections: [],
  section_headings: {},
  achievements: [],
  courses: [],
  passions: [],
  languages: [],
  summary: 'Analyst.',
  skills: [{ category: 'Modelling', items: ['DCF', 'LBO'] }],
  experience: [
    {
      company: 'Northwind Capital',
      title: 'Analyst',
      location: 'New York',
      start: '2021-07',
      end: 'Present',
      bullets: ['Built models.'],
      tech: [],
    },
  ],
  education: [
    {
      school: 'State University',
      degree: 'BSc',
      field: 'Finance',
      start: '2017',
      end: '2021',
    },
  ],
  certifications: ['CFA Level II'],
};

const draw = () =>
  render(
    <DocumentPresentationProvider>
      <TEMPLATE_RENDERERS.regent.Document resume={RESUME} />
    </DocumentPresentationProvider>,
  ).container;

describe('the Regent document', () => {
  it('heads the page with the initials in a drawn ring, and centres its headings between hairlines', () => {
    const mark = draw().querySelector('.tpl-regent__monogram');
    expect(mark?.getAttribute('aria-hidden')).toBe('true');
    expect(mark?.textContent).toBe('AR');
    expect(css).toMatch(
      /\.tpl-regent__heading::before,\s*\.tpl-regent__heading::after \{[^}]*border-top/,
    );
  });

  /* ats: one column; an entry reads role, dates, organisation, place. */
  it('keeps its ats claims', () => {
    const container = draw();
    expect(container.querySelector('table, img, aside')).toBeNull();
    const entry = container.querySelector('.tpl-regent__entry');
    expect(entry?.textContent).toMatch(
      /^Analyst2021-07 – PresentNorthwind CapitalNew York/,
    );
    const education = container.querySelectorAll('.tpl-regent__entry')[1];
    expect(education?.textContent).toMatch(
      /^BSc in Finance2017 – 2021State University/,
    );
    expect(css).not.toMatch(/\.tpl-bullet::before \{[^}]*content: '[^']+'/);
  });
});
