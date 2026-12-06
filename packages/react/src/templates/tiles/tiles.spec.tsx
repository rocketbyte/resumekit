import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { ResumeObject } from '@resumekit/schema';
import { TEMPLATE_RENDERERS } from '../../registry.js';
import { DocumentPresentationProvider } from '../../presentation-context.js';

const css = readFileSync(
  join(dirname(fileURLToPath(import.meta.url)), 'tiles.css'),
  'utf8',
);

const RESUME: ResumeObject = {
  name: 'Ada Tiles',
  headline: 'Product Manager',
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
      tech: ['Figma', 'Jira'],
    },
  ],
  education: [],
  certifications: [],
};

const draw = () =>
  render(
    <DocumentPresentationProvider>
      <TEMPLATE_RENDERERS.tiles.Document resume={RESUME} />
    </DocumentPresentationProvider>,
  ).container;

describe('the Tiles document', () => {
  it('draws every entry on a card of its own, the role closing with its tools', () => {
    const card = draw().querySelector('.tpl-tiles__card');
    expect(card?.hasAttribute('data-block')).toBe(true);
    expect(card?.querySelector('.tpl-tiles__tools')?.textContent).toBe(
      'Figma, Jira',
    );
    expect(css).toMatch(
      /\.tpl-tiles__card,[^{]*\{[^}]*background: var\(--ti-card\);/,
    );
  });

  /* ats: the main column first; drawn marks; one skill per unit. */
  it('keeps its ats claims', () => {
    const container = draw();
    expect(container.querySelector('table, img')).toBeNull();
    const text = container.textContent ?? '';
    expect(text.indexOf('Strategist.')).toBeLessThan(
      text.indexOf('Positioning'),
    );
    expect(container.querySelector('.tpl-tiles__card')?.textContent).toMatch(
      /^Strategist2021-07 – PresentNorthwind · London/,
    );
    expect(css).not.toMatch(/content: '[^']+'/);
    const skills = [
      ...container.querySelectorAll('.tpl-skill-tags__group .tpl-bullet'),
    ].map((li) => li.textContent);
    expect(skills).toEqual(['Positioning', 'Naming']);
  });
});
