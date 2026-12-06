import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { ResumeObject } from '@resumekit/schema';
import { TEMPLATE_RENDERERS } from '../../registry.js';
import { DocumentPresentationProvider } from '../../presentation-context.js';

const css = readFileSync(
  join(dirname(fileURLToPath(import.meta.url)), 'ledger.css'),
  'utf8',
);

const RESUME: ResumeObject = {
  name: 'Ada Ledger',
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
      <TEMPLATE_RENDERERS.ledger.Document resume={RESUME} />
    </DocumentPresentationProvider>,
  ).container;

describe('the Ledger document', () => {
  it('reverses every heading out of a solid bar of the accent', () => {
    expect(css).toMatch(
      /\.tpl-ledger__heading \{[^}]*background: var\(--lg-accent\);[^}]*color: #ffffff;/,
    );
    expect(css).toMatch(/print-color-adjust: exact;/);
  });

  /* ats: one column; an entry reads organisation, place, role, dates. */
  it('keeps its ats claims', () => {
    const container = draw();
    expect(container.querySelector('table, img, aside')).toBeNull();
    const entry = container.querySelector('.tpl-ledger__entry');
    expect(entry?.textContent).toMatch(
      /^Northwind CapitalNew YorkAnalyst2021-07 – Present/,
    );
    const education = container.querySelectorAll('.tpl-ledger__entry')[1];
    expect(education?.textContent).toMatch(
      /^State UniversityBSc in Finance2017 – 2021/,
    );
    expect(css).not.toMatch(/\.tpl-bullet::before \{[^}]*content: '[^']+'/);
  });
});
