import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { ResumeObject } from '@resumekit/schema';
import { TEMPLATE_RENDERERS } from '../../registry.js';
import { DocumentPresentationProvider } from '../../presentation-context.js';

const css = readFileSync(
  join(dirname(fileURLToPath(import.meta.url)), 'haven.css'),
  'utf8',
);

const RESUME: ResumeObject = {
  name: 'Ada Haven',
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
      <TEMPLATE_RENDERERS.haven.Document resume={RESUME} />
    </DocumentPresentationProvider>,
  ).container;

describe('the Haven document', () => {
  it('paints the supporting column pale, its top corner rounded', () => {
    expect(css).toMatch(
      /\.tpl-haven__aside \{[^}]*border-radius: calc\(28pt \* var\(--hv-scale\)\) 0 0 0;[^}]*background: var\(--hv-pale\);/,
    );
  });

  it('writes the work history before the supporting column', () => {
    const container = draw();
    const text = container.textContent ?? '';
    expect(text.indexOf('Northwind')).toBeLessThan(text.indexOf('Positioning'));
    expect(
      container.querySelector('.tpl-haven__aside .tpl-haven__avatar')
        ?.textContent,
    ).toBe('AH');
  });

  /* ats: the claims in the catalog, checked against the rendered page. */
  it('prints its rounded photo over the kit avatar in any stylesheet order', () => {
    expect(css).toMatch(/\.tpl-avatar\.tpl-haven__avatar \{/);
  });

  it('keeps its ats claims', () => {
    const container = draw();
    expect(container.querySelector('table')).toBeNull();
    expect(container.querySelector('.tpl-haven__entry')?.textContent).toMatch(
      /^Strategist2021-07 – PresentNorthwind · London/,
    );
    // Every mark is drawn: no generated text a parser could pick up.
    expect(css).not.toMatch(/content: '[^']+'/);
    const skills = [
      ...container.querySelectorAll('.tpl-skill-grid__group .tpl-bullet'),
    ].map((li) => li.textContent);
    expect(skills).toEqual(['Positioning', 'Naming']);
    expect(container.querySelector('img')).toBeNull();
  });
});
