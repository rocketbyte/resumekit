import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { ResumeObject } from '@resumekit/schema';
import { TEMPLATE_RENDERERS } from '../../registry.js';
import { DocumentPresentationProvider } from '../../presentation-context.js';

const css = readFileSync(
  join(dirname(fileURLToPath(import.meta.url)), 'sandstone.css'),
  'utf8',
);

const RESUME: ResumeObject = {
  name: 'Ada Sandstone',
  headline: 'People Partner',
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
      <TEMPLATE_RENDERERS.sandstone.Document resume={RESUME} />
    </DocumentPresentationProvider>,
  ).container;

describe('the Sandstone document', () => {
  it('frames the photo slot as an arch, the initials standing in it', () => {
    const slot = draw().querySelector('.tpl-sandstone__avatar');
    expect(slot?.textContent).toBe('AS');
    expect(slot?.getAttribute('aria-hidden')).toBe('true');
    expect(css).toMatch(/\.tpl-sandstone__avatar \{[^}]*height: calc\(108pt/);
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
      container.querySelector('.tpl-sandstone__entry')?.textContent,
    ).toMatch(/^Strategist2021-07 – PresentNorthwind, London/);
    expect(css).not.toMatch(/content: '[^']+'/);
    const skills = [
      ...container.querySelectorAll('.tpl-skill-grid__group .tpl-bullet'),
    ].map((li) => li.textContent);
    expect(skills).toEqual(['Positioning', 'Naming']);
  });
});
