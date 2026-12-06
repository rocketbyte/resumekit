import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { ResumeObject } from '@resumekit/schema';
import { TEMPLATE_RENDERERS } from '../../registry.js';
import { DocumentPresentationProvider } from '../../presentation-context.js';

const css = readFileSync(
  join(dirname(fileURLToPath(import.meta.url)), 'blueprint.css'),
  'utf8',
);

const RESUME: ResumeObject = {
  name: 'Ada Blueprint',
  headline: 'Site Engineer',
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
      tech: ['AutoCAD', 'Revit'],
    },
  ],
  education: [],
  certifications: [],
};

const draw = () =>
  render(
    <DocumentPresentationProvider>
      <TEMPLATE_RENDERERS.blueprint.Document resume={RESUME} />
    </DocumentPresentationProvider>,
  ).container;

describe('the Blueprint document', () => {
  it("rules a role's tools off as one plain line under its bullets", () => {
    expect(draw().querySelector('.tpl-blueprint__stack')?.textContent).toBe(
      'AutoCAD, Revit',
    );
  });

  it("heads the page with a title block ruled into cells, and ticks each heading's dimension line", () => {
    expect(css).toMatch(
      /\.tpl-blueprint__contact-item \+ \.tpl-blueprint__contact-item \{[^}]*border-left/,
    );
    expect(css).toMatch(
      /\.tpl-blueprint__heading::after \{[^}]*border-right[^}]*border-left/,
    );
  });

  /* ats: the summary and main column first; drawn marks; one skill per unit. */
  it('keeps its ats claims', () => {
    const container = draw();
    expect(container.querySelector('table, img')).toBeNull();
    const text = container.textContent ?? '';
    expect(text.indexOf('Strategist.')).toBeLessThan(
      text.indexOf('Positioning'),
    );
    expect(
      container.querySelector('.tpl-blueprint__entry')?.textContent,
    ).toMatch(/^Strategist2021-07 – PresentNorthwind — London/);
    expect(css).not.toMatch(/content: '[^']+'/);
    const skills = [
      ...container.querySelectorAll('.tpl-skill-grid__group .tpl-bullet'),
    ].map((li) => li.textContent);
    expect(skills).toEqual(['Positioning', 'Naming']);
  });
});
