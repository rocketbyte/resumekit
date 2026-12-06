import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { ResumeObject } from '@resumekit/schema';
import { TEMPLATE_RENDERERS } from '../../registry.js';
import { DocumentPresentationProvider } from '../../presentation-context.js';

const css = readFileSync(
  join(dirname(fileURLToPath(import.meta.url)), 'terminal.css'),
  'utf8',
);

const RESUME: ResumeObject = {
  name: 'Ada Terminal',
  headline: 'Backend Engineer',
  contact: { email: 'ada@example.org' },
  links: [],
  custom_sections: [],
  section_headings: {},
  achievements: [],
  courses: [],
  passions: [],
  languages: [],
  summary: 'Engineer.',
  skills: [{ category: 'Languages', items: ['TypeScript', 'Go'] }],
  experience: [
    {
      company: 'Northwind Labs',
      title: 'Backend Engineer',
      location: 'Remote',
      start: '2021-07',
      end: 'Present',
      bullets: ['Cut p99 latency by 40%.'],
      tech: ['Go', 'PostgreSQL'],
    },
    {
      company: 'Contoso',
      title: 'Intern',
      start: '2020-06',
      end: '2020-09',
      bullets: [],
      tech: [],
    },
  ],
  education: [],
  certifications: [],
};

const draw = () =>
  render(
    <DocumentPresentationProvider>
      <TEMPLATE_RENDERERS.terminal.Document resume={RESUME} />
    </DocumentPresentationProvider>,
  ).container;

describe('the Terminal document', () => {
  it('ends a role with its stack, and prints nothing for a role without one', () => {
    const stacks = draw().querySelectorAll('.tpl-terminal__stack');
    expect([...stacks].map((s) => s.textContent)).toEqual(['Go, PostgreSQL']);
  });

  it('sets its voice in a monospace face, every motif drawn', () => {
    expect(css).toMatch(/--tm-mono: 'Inconsolata'/);
    expect(css).toMatch(
      /\.tpl-terminal__heading \{[^}]*text-transform: lowercase;/,
    );
    // The prompt, cursor, chevrons and bullets carry no text of their own.
    expect(css).not.toMatch(/content: '[^']+'/);
  });

  /* ats: one column; an entry reads role, organisation, dates; one skill per unit. */
  it('keeps its ats claims', () => {
    const container = draw();
    expect(container.querySelector('table, img, aside')).toBeNull();
    expect(
      container.querySelector('.tpl-terminal__entry')?.textContent,
    ).toMatch(/^Backend Engineer · Northwind Labs2021-07 – PresentRemote/);
    const skills = [
      ...container.querySelectorAll('.tpl-skill-tags__group .tpl-bullet'),
    ].map((li) => li.textContent);
    expect(skills).toEqual(['TypeScript', 'Go']);
  });
});
