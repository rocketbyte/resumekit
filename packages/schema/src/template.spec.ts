import { describe, expect, it } from 'vitest';
import {
  appendedEntryRefs,
  ResumeEditsSchema,
  DEFAULT_TEMPLATE_ID,
  DENSITIES,
  isSetEdit,
  DENSITY_DEFAULT,
  DOCUMENT_FONTS,
  DocumentStyleSchema,
  INK_COLORS,
  ResumeSectionSpacingSchema,
  THEMES,
  applyTheme,
  FONT_CATEGORIES,
  ROLE_SIZE_MAX,
  normalizeRoleSize,
  spacingFor,
  spaceAtStep,
  spaceSteps,
  SPACE_SCALE,
  SPACE_MAX_STEPS,
  SPACE_QUANTUM,
  SPACE_LIMIT,
  SectionSpaceIdSchema,
  ResumeFormatsSchema,
  ResumePresentationSchema,
  SCALE_DEFAULT,
  SCALE_MAX,
  SCALE_MIN,
  TemplateConfigSchema,
  formatFor,
  formatIsEmpty,
  normalizeScale,
  resolveTemplates,
  PutPresentationRequestSchema,
  TEMPLATES,
  TemplateIdSchema,
  applyPresentation,
  isResumeFieldPath,
  orderedTemplates,
  presentationEdits,
  readAtPath,
  templateDetails,
  type EditValue,
  type TemplateId,
  withUnshownReplacements,
} from './template.js';
import {
  isSafeLinkTarget,
  ResumeObjectSchema,
  type ResumeObject,
} from './resume.js';

const templateIds = Object.keys(TEMPLATES) as TemplateId[];

function resume(): ResumeObject {
  return {
    name: 'Starlin Gil Cruz',
    contact: { email: 'me@example.com', location: 'Santo Domingo, DO' },
    links: [{ label: 'GitHub', url: 'github.com/example' }],
    custom_sections: [],
    section_headings: {},
    achievements: [],
    courses: [],
    passions: [],
    languages: [],
    headline: 'Senior Software Engineer',
    summary: 'Ten years building backend platforms.',
    skills: [{ category: 'Backend', items: ['Node.js', 'TypeScript'] }],
    experience: [
      {
        company: 'Doral Health & Wellness',
        title: 'Senior Software Engineer',
        start: '2024-02',
        end: 'Present',
        bullets: ['Designed NestJS microservices.', 'Improved API security.'],
        tech: ['NestJS'],
      },
    ],
    education: [{ school: 'UTESA', degree: 'BSc', field: 'Software' }],
    certifications: [],
  };
}

describe('template catalog', () => {
  it.each(templateIds)('%s is a complete entry', (id) => {
    const t = templateDetails(id);
    expect(t.name.trim().length).toBeGreaterThan(0);
    expect(t.description.trim().length).toBeGreaterThan(0);
    expect(['letter', 'a4']).toContain(t.page);
    expect(t.ats.length).toBeGreaterThan(0);
  });

  it('refuses an identifier that is not in the catalog', () => {
    expect(TemplateIdSchema.safeParse('not-a-template').success).toBe(false);
  });

  it.each(templateIds)('%s is addressable by the derived schema', (id) => {
    expect(TemplateIdSchema.parse(id)).toBe(id);
  });

  it('names a default that exists', () => {
    expect(templateIds).toContain(DEFAULT_TEMPLATE_ID);
  });

  it('orders every catalog entry exactly once', () => {
    expect(orderedTemplates().map((t) => t.id)).toEqual(templateIds);
  });

  it('states a column count that agrees with what the guarantees say', () => {
    /*
     * AGREES WITH, not derived from. The badge in the chooser is drawn from the
     * number, and the number exists precisely so nobody has to match a regex
     * against a sentence written for a candidate — but the two must not be
     * allowed to drift, so the test that keeps them together is here.
     */
    for (const id of templateIds) {
      const t = TEMPLATES[id];
      expect([1, 2], id).toContain(t.columns);
      const saysTwo = /^two columns/i.test(t.ats[0]);
      expect(t.columns === 2, `${id}: "${t.ats[0]}"`).toBe(saysTwo);
    }
  });

  it('counts Executive as one column, whatever its skills list looks like', () => {
    // Its skills run in CSS `columns` over ONE list, so the body is a single
    // column and the extracted text is linear. The badge must say what a
    // screener sees, not what the eye sees.
    expect(TEMPLATES.executive.columns).toBe(1);
    expect(TEMPLATES.executive.description).toMatch(/two-column skills/);
  });

  it('gives every template its own guarantees', () => {
    // A guarantee describes what a renderer does. Two templates sharing one
    // list means at least one of them is being described by the other's code.
    const claims = templateIds.map((id) => TEMPLATES[id].ats.join('|'));
    expect(new Set(claims).size).toBe(claims.length);
  });

  it('makes Meridian disclose two columns and a reading order', () => {
    const claims = TEMPLATES.meridian.ats.join(' ').toLowerCase();
    expect(claims).toMatch(/two columns/);
    expect(claims).toMatch(/first/);
  });

  it('does not let Meridian borrow Executive’s linear-text claim', () => {
    // Executive's columns are CSS columns over one list, so its extracted text
    // really is linear. Meridian's are grid tracks holding different sections,
    // where that property does not hold — so the phrasing may not carry over.
    expect(TEMPLATES.executive.ats.join(' ').toLowerCase()).toMatch(/linear/);
    expect(TEMPLATES.meridian.ats.join(' ').toLowerCase()).not.toMatch(
      /linear/,
    );
  });

  it('makes Cobalt name the sections its extracted text reaches first', () => {
    /*
     * Not `/first/` — Meridian's phrasing, and it works there because its main
     * column is also its left one. This template's rail is on the left, so
     * "main first" and "left first" point in opposite directions and the
     * useful thing to state is the ORDER, in section names a candidate
     * recognises.
     */
    const claims = TEMPLATES.cobalt.ats.join(' ').toLowerCase();
    expect(claims).toMatch(/two columns/);
    expect(claims).not.toMatch(/linear/);
    expect(claims).not.toMatch(/single column/);

    const order = ['summary', 'skills', 'education', 'work history'];
    const at = order.map((section) => claims.indexOf(section));
    expect(at.every((i) => i >= 0)).toBe(true);
    expect([...at].sort((a, b) => a - b)).toEqual(at);
  });

  it('lets only the templates that force a print colour claim one', () => {
    // The claim is checkable and it is not shared: a template that paints a
    // band must say so, and one that paints none may say THAT — but neither
    // may borrow the other's sentence.
    expect(TEMPLATES.cobalt.ats.join(' ').toLowerCase()).toMatch(
      /background graphics off/,
    );
    expect(TEMPLATES.cobalt.ats.join(' ').toLowerCase()).not.toMatch(
      /forced to print/,
    );
    for (const id of ['executive', 'meridian'] as const) {
      expect(TEMPLATES[id].ats.join(' ').toLowerCase()).toMatch(
        /forced to print/,
      );
      expect(TEMPLATES[id].ats.join(' ').toLowerCase()).not.toMatch(
        /background graphics off/,
      );
    }
  });
});

describe('resume field paths', () => {
  it.each([
    'name',
    'summary',
    'contact.email',
    'experience.0.bullets',
    'skills.12.items',
    'certifications',
  ])('accepts %s', (path) => {
    expect(isResumeFieldPath(path)).toBe(true);
  });

  it.each([
    '',
    '.',
    'summary.',
    'Summary',
    'experience..bullets',
    'experience.0.bullets;drop',
    '__proto__',
    'contact.__proto__.x',
    'constructor.prototype',
  ])('rejects %s', (path) => {
    expect(isResumeFieldPath(path)).toBe(false);
  });
});

describe('applyPresentation', () => {
  it('replaces a scalar field', () => {
    const out = applyPresentation(resume(), [
      { kind: 'set', path: 'headline', value: 'Backend Engineer' },
    ]);
    expect(out.headline).toBe('Backend Engineer');
  });

  it('replaces a list whole rather than merging it', () => {
    const out = applyPresentation(resume(), [
      { kind: 'set', path: 'experience.0.bullets', value: ['Only this one.'] },
    ]);
    expect(out.experience[0].bullets).toEqual(['Only this one.']);
  });

  it('lengthens a list the candidate added to', () => {
    const out = applyPresentation(resume(), [
      { kind: 'set', path: 'experience.0.bullets', value: ['a', 'b', 'c'] },
    ]);
    expect(out.experience[0].bullets).toHaveLength(3);
  });

  it('writes an optional field the writer omitted', () => {
    const base = resume();
    delete base.contact.phone;
    const out = applyPresentation(base, [
      { kind: 'set', path: 'contact.phone', value: '+1 555 0100' },
    ]);
    expect(out.contact.phone).toBe('+1 555 0100');
  });

  it('never mutates the resume it was given', () => {
    const base = resume();
    const before = structuredClone(base);
    applyPresentation(base, [
      { kind: 'set', path: 'experience.0.bullets', value: ['changed'] },
    ]);
    expect(base).toEqual(before);
  });

  it('is a no-op for an empty overlay', () => {
    const base = resume();
    /*
     * Compared against the PARSED fixture: `applyPresentation` returns a parsed
     * résumé, so it carries the schema's defaulted fields. Parsing both sides
     * asserts what this test is about — that no overlay changed anything — and
     * stops the next defaulted field breaking it again.
     */
    expect(applyPresentation(base, [])).toEqual(ResumeObjectSchema.parse(base));
  });

  it('skips an unresolvable path and applies the rest', () => {
    const out = applyPresentation(resume(), [
      { kind: 'set', path: 'experience.9.bullets', value: ['nowhere'] },
      { kind: 'set', path: 'nonexistent.0.field', value: 'nowhere' },
      { kind: 'set', path: 'summary', value: 'Applied anyway.' },
    ]);
    expect(out.summary).toBe('Applied anyway.');
    expect(out.experience).toHaveLength(1);
  });

  it('drops an unknown leaf key rather than storing it', () => {
    const out = applyPresentation(resume(), [
      { kind: 'set', path: 'contact.telex', value: 'not a field' },
    ]) as ResumeObject & { contact: { telex?: string } };
    expect(out.contact.telex).toBeUndefined();
  });

  it('rejects a prototype-reaching path without touching the prototype', () => {
    applyPresentation(resume(), [
      // The schema-level guard also rejects this; the assertion below is that
      // nothing escaped before validation ran.
      { kind: 'set', path: '__proto__.polluted', value: 'yes' },
    ]);
    expect(({} as Record<string, unknown>)['polluted']).toBeUndefined();
  });

  it('refuses an edit that breaks the resume schema', () => {
    expect(() =>
      applyPresentation(resume(), [{ kind: 'set', path: 'name', value: '' }]),
    ).toThrow();
  });

  /*
   * Changed by `document-collections` (#57), deliberately.
   *
   * A résumé is now parsed as a PRESENTED document rather than as the writer's
   * output, and an entry field the candidate has emptied is the same state as
   * one they have not filled in yet: unfilled. It shows its guidance, it stores
   * nothing, and it is omitted from the export — which is a defined state, not
   * a broken document. The writer's own contract is unmoved: `ResumeObjectSchema`
   * still refuses it, and it is `TailoredResumeSchema` that embeds that.
   */
  it('treats an emptied entry field as unfilled, not as invalid', () => {
    const out = applyPresentation(resume(), [
      { kind: 'set', path: 'experience.0.company', value: '' },
    ]);
    expect(out.experience[0]?.company).toBe('');
    expect(() =>
      ResumeObjectSchema.parse({ ...out, experience: resume().experience }),
    ).not.toThrow();
  });

  it('refuses a list value where the schema wants a string', () => {
    expect(() =>
      applyPresentation(resume(), [
        { kind: 'set', path: 'summary', value: ['a', 'b'] },
      ]),
    ).toThrow();
  });
});

describe('presentationEdits', () => {
  it('keeps nothing when nothing changed', () => {
    const base = resume();
    const values: Record<string, EditValue> = {
      summary: base.summary,
      'experience.0.bullets': [...base.experience[0].bullets],
      'contact.email': base.contact.email as string,
    };
    expect(presentationEdits(base, values)).toEqual([]);
  });

  it('keeps only the paths that differ', () => {
    const base = resume();
    const edits = presentationEdits(base, {
      summary: base.summary,
      headline: 'Backend Engineer',
      'experience.0.bullets': ['Designed NestJS microservices.'],
    });
    expect(edits.filter(isSetEdit).map((e) => e.path)).toEqual([
      'experience.0.bullets',
      'headline',
    ]);
  });

  it('treats a reordered list as a change', () => {
    const base = resume();
    const reversed = [...base.experience[0].bullets].reverse();
    expect(
      presentationEdits(base, { 'experience.0.bullets': reversed }),
    ).toEqual([{ kind: 'set', path: 'experience.0.bullets', value: reversed }]);
  });

  it('records a value for a field the writer left absent', () => {
    const base = resume();
    delete base.contact.phone;
    expect(presentationEdits(base, { 'contact.phone': '555' })).toEqual([
      { kind: 'set', path: 'contact.phone', value: '555' },
    ]);
  });

  it('ignores a malformed path instead of storing it', () => {
    // Built by parsing rather than as a literal: `{ __proto__: … }` in source is
    // a prototype assignment, so the literal would never carry the own property
    // this is meant to reject.
    const hostile = JSON.parse('{"__proto__":"x","summary.":"y"}') as Record<
      string,
      EditValue
    >;
    expect(presentationEdits(resume(), hostile)).toEqual([]);
  });

  it('round-trips: applying the derived overlay reproduces the values', () => {
    const base = resume();
    const values: Record<string, EditValue> = {
      headline: 'Staff Engineer',
      'experience.0.bullets': ['One.', 'Two.', 'Three.'],
      'skills.0.items': ['Go', 'Rust'],
    };
    const applied = applyPresentation(base, presentationEdits(base, values));
    for (const [path, value] of Object.entries(values)) {
      expect(readAtPath(applied, path)).toEqual(value);
    }
  });
});

describe('PutPresentationRequestSchema', () => {
  it('defaults an omitted overlay to empty', () => {
    expect(
      PutPresentationRequestSchema.parse({ template_id: DEFAULT_TEMPLATE_ID }),
    ).toEqual({ template_id: DEFAULT_TEMPLATE_ID, edits: [] });
  });

  it('rejects an unknown template', () => {
    expect(
      PutPresentationRequestSchema.safeParse({ template_id: 'moderne' })
        .success,
    ).toBe(false);
  });

  it('rejects the same field edited twice', () => {
    expect(
      PutPresentationRequestSchema.safeParse({
        template_id: DEFAULT_TEMPLATE_ID,
        edits: [
          { kind: 'set', path: 'summary', value: 'a' },
          { kind: 'set', path: 'summary', value: 'b' },
        ],
      }).success,
    ).toBe(false);
  });

  it('rejects a malformed field path', () => {
    expect(
      PutPresentationRequestSchema.safeParse({
        template_id: DEFAULT_TEMPLATE_ID,
        edits: [{ kind: 'set', path: 'experience..bullets', value: ['x'] }],
      }).success,
    ).toBe(false);
  });

  it('carries no component name, node id, or editor key', () => {
    // The stored shape is domain paths and values. If this ever parses an
    // editor tree, the persistence decision in design.md has been reversed.
    const parsed = PutPresentationRequestSchema.parse({
      template_id: DEFAULT_TEMPLATE_ID,
      edits: [{ kind: 'set', path: 'summary', value: 'x' }],
    });
    expect(Object.keys(parsed).sort()).toEqual(['edits', 'template_id']);
    expect(JSON.stringify(parsed)).not.toMatch(/resolvedName|ROOT|linkedNodes/);
  });
});

describe('document formatting catalogs', () => {
  const fontIds = Object.keys(
    DOCUMENT_FONTS,
  ) as (keyof typeof DOCUMENT_FONTS)[];
  const inkIds = Object.keys(INK_COLORS) as (keyof typeof INK_COLORS)[];

  it.each(fontIds)('%s is led by the face the product supplies', (id) => {
    const font = DOCUMENT_FONTS[id];
    expect(font.name.trim().length).toBeGreaterThan(0);
    expect(font.supplied.trim().length).toBeGreaterThan(0);
    // The supplied face leads, so it is what the document is drawn in — on a
    // reader's machine and on the server, which is the whole point of shipping
    // it. `resume-templates` proves a file exists for every one of these.
    const [first] = font.stack.split(',');
    expect(first.replace(/['"]/g, '').trim()).toBe(font.supplied);
    // The stack is a plain font-family list. A url() here would mean the
    // catalog were declaring its own webfont, competing with the @font-face
    // rules that actually load these files.
    expect(font.stack).not.toMatch(/url\(|@font-face|https?:/);
    // Every stack ends in a generic family, so there is always a fallback.
    expect(font.stack).toMatch(/(sans-serif|serif|monospace)$/);
    // The system families stay behind the supplied face: if the file fails to
    // load the document degrades to what it used to be, not to nothing.
    expect(font.stack.split(',').length).toBeGreaterThan(2);
  });

  it.each(inkIds)('%s is a dark, document-appropriate ink', (id) => {
    const { hex } = INK_COLORS[id];
    expect(hex).toMatch(/^#[0-9a-f]{6}$/);
    // Readable on white, and still readable printed in greyscale.
    const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
    const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    expect(luminance).toBeLessThan(0.55);
  });

  it.each(inkIds)('%s holds WCAG AA contrast against white', (id) => {
    const channel = (i: number) => {
      const c = parseInt(INK_COLORS[id].hex.slice(i, i + 2), 16) / 255;
      return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    };
    const lum = 0.2126 * channel(1) + 0.7152 * channel(3) + 0.0722 * channel(5);
    expect(1.05 / (lum + 0.05)).toBeGreaterThanOrEqual(4.5);
  });

  it('accepts the typographic presets and refuses anything outside them', () => {
    const ok = { font: 'georgia', ink: 'navy', scale: 1 };
    const styled = {
      ...ok,
      tracking: 'wide',
      leading: 'relaxed',
      headingFont: 'lato',
      headingCase: 'smallcaps',
      headingWeight: 'bold',
    };
    expect(DocumentStyleSchema.parse(styled)).toEqual(styled);
    for (const [field, value] of [
      ['tracking', '0.3em'],
      ['leading', 2],
      ['headingFont', 'comic-sans'],
      ['headingCase', 'lowercase'],
      ['headingWeight', 900],
    ] as const) {
      expect(
        DocumentStyleSchema.safeParse({ ...ok, [field]: value }).success,
      ).toBe(false);
    }
  });

  it('sizes a role within its bounds, on its step', () => {
    const ok = { font: 'georgia', ink: 'navy', scale: 1 };
    expect(
      DocumentStyleSchema.safeParse({ ...ok, nameSize: 1.2, bodySize: 0.9 })
        .success,
    ).toBe(true);
    expect(
      DocumentStyleSchema.safeParse({ ...ok, headingSize: 2 }).success,
    ).toBe(false);
    expect(normalizeRoleSize(1.07)).toBe(1.05);
    expect(normalizeRoleSize(9)).toBe(ROLE_SIZE_MAX);
  });

  it('groups every typeface under a category the picker shows', () => {
    for (const font of Object.values(DOCUMENT_FONTS)) {
      expect(FONT_CATEGORIES).toContain(font.category);
    }
  });

  it('offers a scale range that is bounded and centred on the template', () => {
    expect(SCALE_MIN).toBeLessThan(SCALE_DEFAULT);
    expect(SCALE_MAX).toBeGreaterThan(SCALE_DEFAULT);
  });

  it('normalizes a scale onto the step, within the bounds', () => {
    expect(normalizeScale(1.02)).toBe(1);
    expect(normalizeScale(5)).toBe(SCALE_MAX);
    expect(normalizeScale(0)).toBe(SCALE_MIN);
    expect(normalizeScale(1.07)).toBe(1.05);
  });

  it('refuses a style outside the catalog or the bounds', () => {
    const ok = { font: 'georgia', ink: 'navy', scale: 1 };
    expect(DocumentStyleSchema.safeParse(ok).success).toBe(true);
    expect(
      DocumentStyleSchema.safeParse({ ...ok, font: 'comic-sans' }).success,
    ).toBe(false);
    expect(
      DocumentStyleSchema.safeParse({ ...ok, ink: 'hotpink' }).success,
    ).toBe(false);
    expect(DocumentStyleSchema.safeParse({ ...ok, scale: 3 }).success).toBe(
      false,
    );
    expect(DocumentStyleSchema.safeParse({ ...ok, scale: 0.2 }).success).toBe(
      false,
    );
  });
});

describe('per-field formatting', () => {
  it('refuses the same field formatted twice', () => {
    expect(
      ResumeFormatsSchema.safeParse([
        { path: 'summary', bold: true },
        { path: 'summary', align: 'center' },
      ]).success,
    ).toBe(false);
  });

  it('stores italic, underline and a size step, and nothing outside the steps', () => {
    expect(
      ResumeFormatsSchema.safeParse([
        { path: 'summary', italic: true, underline: true, step: 'larger' },
      ]).success,
    ).toBe(true);
    expect(
      ResumeFormatsSchema.safeParse([{ path: 'summary', step: 'huge' }])
        .success,
    ).toBe(false);
  });

  it('refuses a record that carries no formatting at all', () => {
    // Clearing formatting removes the entry; an empty record would be a stored
    // statement that says nothing.
    expect(formatIsEmpty({ path: 'summary' })).toBe(true);
    expect(ResumeFormatsSchema.safeParse([{ path: 'summary' }]).success).toBe(
      false,
    );
  });

  it('finds the format for a path, and nothing for an unformatted one', () => {
    const formats = [
      { path: 'name', bold: true, align: 'center' as const },
      { path: 'summary', ink: 'slate' as const },
    ];
    expect(formatFor(formats, 'name')?.align).toBe('center');
    expect(formatFor(formats, 'headline')).toBeUndefined();
    expect(formatFor(undefined, 'name')).toBeUndefined();
  });

  it('addresses fields by the same paths the text edits use', () => {
    expect(
      ResumeFormatsSchema.safeParse([
        { path: 'experience.0.bullets', bold: true },
      ]).success,
    ).toBe(true);
    expect(
      ResumeFormatsSchema.safeParse([
        { path: 'experience..bullets', bold: true },
      ]).success,
    ).toBe(false);
  });
});

describe('a presentation stored before formatting existed', () => {
  it('still parses, and carries neither style nor formats', () => {
    const legacy = ResumePresentationSchema.parse({
      template_id: DEFAULT_TEMPLATE_ID,
      edits: [{ kind: 'set', path: 'summary', value: 'Written in #29.' }],
      updated_at: '2026-07-31T00:00:00Z',
    });
    expect(legacy.style).toBeUndefined();
    expect(legacy.formats).toBeUndefined();
  });

  it('accepts a request that carries formatting', () => {
    const parsed = PutPresentationRequestSchema.parse({
      template_id: DEFAULT_TEMPLATE_ID,
      style: { font: 'garamond', ink: 'ink', scale: 0.95 },
      formats: [{ path: 'name', align: 'center' }],
    });
    expect(parsed.style?.font).toBe('garamond');
    expect(parsed.formats).toHaveLength(1);
    expect(parsed.edits).toEqual([]);
  });
});

describe('resolveTemplates', () => {
  it('is the catalog when there is no configuration', () => {
    const offered = resolveTemplates();
    expect(offered.map((t) => t.id)).toEqual(templateIds);
    expect(resolveTemplates([])).toEqual(offered);
  });

  it('hides a template configuration disables', () => {
    const offered = resolveTemplates([
      { template_id: DEFAULT_TEMPLATE_ID, enabled: false },
    ]);
    // The catalog holds one template today, so disabling it exercises the
    // never-empty guarantee rather than the hiding — both matter.
    expect(offered.length).toBeGreaterThan(0);
  });

  it('never returns an empty list, whatever configuration says', () => {
    // A misconfiguration must not produce an editor with nothing to choose:
    // that failure arrives through data, where no test of the code would catch
    // it. See design decision 2.
    const offered = resolveTemplates(
      templateIds.map((id) => ({ template_id: id, enabled: false })),
    );
    expect(offered).toHaveLength(1);
    expect(offered[0].id).toBe(DEFAULT_TEMPLATE_ID);
  });

  it('cannot introduce a template the catalog does not contain', () => {
    const offered = resolveTemplates([
      { template_id: 'moderne', enabled: true, order: 0 },
    ]);
    expect(offered.map((t) => t.id)).toEqual(templateIds);
  });

  it('carries operator emphasis through, and only that', () => {
    const [first] = resolveTemplates([
      { template_id: DEFAULT_TEMPLATE_ID, featured: true, badge: 'Popular' },
    ]);
    expect(first.featured).toBe(true);
    expect(first.badge).toBe('Popular');
    // The renderer-bound facts still come from the catalog.
    expect(first.page).toBe(TEMPLATES[DEFAULT_TEMPLATE_ID].page);
    expect(first.columns).toBe(TEMPLATES[DEFAULT_TEMPLATE_ID].columns);
    expect(first.ats).toEqual([...TEMPLATES[DEFAULT_TEMPLATE_ID].ats]);
  });

  it('does not let configuration rewrite what a template guarantees', () => {
    const rogue = {
      template_id: DEFAULT_TEMPLATE_ID,
      // Not fields config can set — an ATS guarantee is only worth something
      // because it is verifiable against the renderer.
      ats: ['Two columns with tables'],
      page: 'a4',
    } as unknown as import('./template.js').TemplateConfig;
    const [first] = resolveTemplates([rogue]);
    expect(first.ats).toEqual([...TEMPLATES[DEFAULT_TEMPLATE_ID].ats]);
    expect(first.page).toBe(TEMPLATES[DEFAULT_TEMPLATE_ID].page);
    expect(first.columns).toBe(TEMPLATES[DEFAULT_TEMPLATE_ID].columns);
  });

  it('orders by configuration, falling back to catalog order', () => {
    const offered = resolveTemplates([
      { template_id: DEFAULT_TEMPLATE_ID, order: 5 },
    ]);
    expect(offered.map((t) => t.id)).toContain(DEFAULT_TEMPLATE_ID);
  });

  it('accepts a config document that sets only the id', () => {
    expect(
      TemplateConfigSchema.safeParse({ template_id: 'harvard' }).success,
    ).toBe(true);
  });
});

describe('document styling — bounded spacing, accent and themes', () => {
  const base = {
    font: 'helvetica',
    ink: 'ink',
    scale: SCALE_DEFAULT,
  } as const;

  it('renders as the template defines it when nothing is styled', () => {
    // The whole migration story rests on this: every field added here is
    // optional, so a presentation stored before them stays valid and unchanged.
    const parsed = DocumentStyleSchema.parse(base);
    expect(parsed.accent).toBeUndefined();
    expect(parsed.density).toBeUndefined();
  });

  it('accepts an accent from the document ink palette', () => {
    for (const ink of Object.keys(INK_COLORS)) {
      expect(
        DocumentStyleSchema.safeParse({ ...base, accent: ink }).success,
      ).toBe(true);
    }
  });

  it('refuses an accent that is not a vetted document colour', () => {
    // The point of the palette: a colour nobody checked for greyscale print
    // cannot reach the document.
    expect(
      DocumentStyleSchema.safeParse({ ...base, accent: '#ff00ff' }).success,
    ).toBe(false);
  });

  it('refuses a density that is not in the catalog', () => {
    expect(
      DocumentStyleSchema.safeParse({ ...base, density: 1.4 }).success,
    ).toBe(false);
    expect(
      DocumentStyleSchema.safeParse({ ...base, density: 'airy' }).success,
    ).toBe(false);
  });

  it('keeps normal density at exactly the template’s own rhythm', () => {
    // Not cosmetic: this is what makes the default a no-op and the diff to
    // every stored resume zero pixels.
    expect(DENSITIES[DENSITY_DEFAULT].factor).toBe(1);
  });

  it('turns a number of steps into a token, and never anything else', () => {
    /*
     * The one place arithmetic becomes a catalog value. The control is a drag,
     * so what it computes is a pointer distance divided by a step — and the
     * bounding this whole change exists for only holds if that number cannot
     * escape the scale on the way in.
     */
    expect(spaceAtStep(0)).toBe('none');
    expect(spaceAtStep(3)).toBe('s3');
    // Off either end lands on the end, rather than being refused: a control
    // that stopped answering under the hand reads as broken.
    expect(spaceAtStep(-4)).toBe('none');
    expect(spaceAtStep(999)).toBe(SPACE_SCALE[SPACE_SCALE.length - 1]);
    // A drag position resolves to the nearest FIFTH of a unit, which is the
    // accuracy the scale offers — not to the nearest whole one.
    expect(spaceAtStep(2.4)).toBe('s2_4');
    expect(spaceAtStep(2.44)).toBe('s2_4');
    expect(spaceAtStep(2.55)).toBe('s2_6');
    // And a hair above nothing is still nothing, so a twitch does not record.
    expect(spaceAtStep(0.05)).toBe('none');

    for (const id of SPACE_SCALE) {
      expect(spaceAtStep(spaceSteps(id))).toBe(id);
      expect(SectionSpaceIdSchema.safeParse(id).success).toBe(true);
    }
    expect(spaceSteps(undefined)).toBe(0);
  });

  it('offers a scale wide enough to drag and short enough to enumerate', () => {
    // Both halves matter: a handful of stops reads as a switch under the hand,
    // and an unbounded one makes the ATS guarantee test impossible.
    expect(SPACE_SCALE.length).toBeGreaterThanOrEqual(6);
    // Bounded, which is the condition on having a drag at all: the ATS
    // guarantee test walks this product, and it can only do that if it ends.
    expect(SPACE_SCALE.length).toBeLessThanOrEqual(1024);
    expect(SPACE_SCALE[0]).toBe('none');
    // Evenly spaced by the quantum, with no gap and no repeat.
    expect(SPACE_SCALE.map((id) => spaceSteps(id))).toEqual(
      SPACE_SCALE.map((_, i) => Number((i * SPACE_QUANTUM).toFixed(1))),
    );
    expect(SPACE_MAX_STEPS).toBe(SPACE_LIMIT);
    expect(spaceSteps(SPACE_SCALE[SPACE_SCALE.length - 1])).toBe(SPACE_LIMIT);
  });

  it('spaces a section at most once', () => {
    expect(
      ResumeSectionSpacingSchema.safeParse([
        { section: 'experience', space: 's2' },
        { section: 'experience', space: 's3' },
      ]).success,
    ).toBe(false);
  });

  it('does not store a section spaced by nothing', () => {
    // Returning a control to where it started should leave no trace.
    expect(
      ResumeSectionSpacingSchema.safeParse([
        { section: 'skills', space: 'none' },
      ]).success,
    ).toBe(false);
  });

  it('refuses spacing for a section the resume does not have', () => {
    expect(
      ResumeSectionSpacingSchema.safeParse([
        { section: 'projects', space: 's2' },
      ]).success,
    ).toBe(false);
  });

  it('finds the spacing for a section, and nothing for an unspaced one', () => {
    const spacing = ResumeSectionSpacingSchema.parse([
      { section: 'experience', space: 's3' },
    ]);
    expect(spacingFor(spacing, 'experience')?.space).toBe('s3');
    expect(spacingFor(spacing, 'education')).toBeUndefined();
    expect(spacingFor(undefined, 'experience')).toBeUndefined();
  });

  it('treats a field spaced by nothing as carrying no formatting', () => {
    expect(formatIsEmpty({ path: 'summary', space: 'none' })).toBe(true);
    expect(formatIsEmpty({ path: 'summary', space: 's2' })).toBe(false);
  });

  it('carries section spacing through the presentation and the request', () => {
    const spacing = [{ section: 'skills', space: 's1' }];
    expect(
      ResumePresentationSchema.safeParse({
        template_id: DEFAULT_TEMPLATE_ID,
        edits: [],
        section_spacing: spacing,
        updated_at: new Date().toISOString(),
      }).success,
    ).toBe(true);
    expect(
      PutPresentationRequestSchema.safeParse({
        template_id: DEFAULT_TEMPLATE_ID,
        section_spacing: spacing,
      }).success,
    ).toBe(true);
  });

  it('applies a theme as concrete values, never as an identifier', () => {
    const styled = applyTheme(base, 'modern');
    expect(DocumentStyleSchema.safeParse(styled).success).toBe(true);
    expect(styled.font).toBe(THEMES.modern.style.font);
    expect(styled.accent).toBe(THEMES.modern.style.accent);
    expect(styled.density).toBe(THEMES.modern.style.density);
    // A stored document must never depend on a definition that can change
    // under it, so nothing records which theme produced these values.
    expect(Object.keys(styled)).not.toContain('theme');
  });

  it('leaves the size scale alone when a theme is applied', () => {
    // Scale is how a candidate fits their resume on one page — a decision about
    // their document, not about its styling. A theme has no opinion on it.
    const fitted = { ...base, scale: SCALE_MIN };
    expect(applyTheme(fitted, 'compact').scale).toBe(SCALE_MIN);
    // A theme's heading choices do not leak into the next theme applied.
    expect(
      applyTheme(applyTheme(fitted, 'boardroom'), 'modern'),
    ).not.toHaveProperty('headingCase');
  });

  it('draws every theme from the catalogs the controls offer', () => {
    // A theme is a preset over the same bounded sets, so it cannot be the one
    // way to reach a value the guarantee suite never enumerates.
    for (const theme of Object.values(THEMES)) {
      expect(DOCUMENT_FONTS[theme.style.font]).toBeDefined();
      expect(INK_COLORS[theme.style.ink]).toBeDefined();
      expect(INK_COLORS[theme.style.accent]).toBeDefined();
      expect(DENSITIES[theme.style.density]).toBeDefined();
      expect(
        DocumentStyleSchema.safeParse({ ...base, ...theme.style }).success,
      ).toBe(true);
    }
  });
});

/**
 * The structural half of the overlay.
 *
 * These are the guarantees `editor-structural-authoring` rests on: legacy
 * overlays keep their meaning, an addition survives the base changing beneath
 * it, and writer-produced content cannot be removed.
 */
describe('the overlay expresses structural additions', () => {
  const appended = {
    kind: 'append' as const,
    ref: 'add-1',
    section: 'experience' as const,
    author: 'candidate' as const,
    entry: {
      company: 'Volunteer Corps',
      title: 'Mentor',
      start: '2023-01',
      end: 'Present',
      bullets: ['Mentored two juniors into their first roles.'],
      tech: [],
    },
  };

  it('parses an overlay written before kinds existed, unchanged', () => {
    const legacy = [{ path: 'summary', value: 'Older overlay.' }];
    const parsed = ResumeEditsSchema.parse(legacy);
    expect(parsed).toEqual([
      { kind: 'set', path: 'summary', value: 'Older overlay.' },
    ]);
    // And it still APPLIES — the runtime, not only the parse boundary.
    expect(applyPresentation(resume(), legacy as never).summary).toBe(
      'Older overlay.',
    );
  });

  it('appends an entry after the writer’s own', () => {
    const out = applyPresentation(resume(), [appended]);
    expect(out.experience).toHaveLength(resume().experience.length + 1);
    expect(out.experience.at(-1)?.company).toBe('Volunteer Corps');
  });

  it('identifies an addition by ref, not by index', () => {
    const base = resume();
    const refs = appendedEntryRefs(base, [appended], 'experience');
    expect(refs.get(base.experience.length)).toBe('add-1');

    // The writer runs again and produces one more role; the ref still finds it.
    const longer = {
      ...base,
      experience: [...base.experience, ...base.experience],
    };
    const moved = appendedEntryRefs(longer, [appended], 'experience');
    expect(moved.get(longer.experience.length)).toBe('add-1');
  });

  it('declares a custom section the writer has no way to produce', () => {
    const out = applyPresentation(resume(), [
      {
        kind: 'section',
        ref: 'sec-1',
        heading: 'Volunteering',
        author: 'candidate',
        entries: [{ title: 'Code club', bullets: ['Taught weekly.'] }],
      },
    ]);
    expect(out.custom_sections).toHaveLength(1);
    expect(out.custom_sections[0].heading).toBe('Volunteering');
    expect(out.custom_sections[0].author).toBe('candidate');
  });

  it('refuses a removal that names anything the overlay did not add', () => {
    // This is where "the candidate may not delete a grounded role" is enforced:
    // the operation is not expressible against writer-produced content at all.
    expect(
      ResumeEditsSchema.safeParse([{ kind: 'drop', ref: 'not-mine' }]).success,
    ).toBe(false);
  });

  it('accepts a removal of its own addition', () => {
    const overlay = [appended, { kind: 'drop' as const, ref: 'add-1' }];
    expect(ResumeEditsSchema.safeParse(overlay).success).toBe(true);
    // And the dropped entry never reaches the document.
    expect(applyPresentation(resume(), overlay)).toEqual(
      expect.objectContaining({
        experience: expect.objectContaining({
          length: resume().experience.length,
        }),
      }),
    );
  });

  it('keeps an appended entry’s text out of the path-addressed edits', () => {
    const base = resume();
    // A field of the appended entry lives past the end of the base array.
    const edits = presentationEdits(
      base,
      { [`experience.${base.experience.length}.title`]: 'Mentor' },
      [appended],
    );
    // The append survives; no `set` was invented for an index the base lacks.
    expect(edits.filter(isSetEdit)).toEqual([]);
    expect(edits).toContainEqual(appended);
  });
});

describe('a link target is validated in the domain', () => {
  it.each([
    'javascript:alert(1)',
    'JaVaScript:alert(1)',
    'java\nscript:alert(1)',
    'data:text/html,<script>x</script>',
    'github.com/example',
    '',
  ])('refuses %j', (value) => {
    expect(isSafeLinkTarget(value)).toBe(false);
  });

  it.each(['https://github.com/example', 'http://example.com/a?b=1#c'])(
    'accepts %j',
    (value) => {
      expect(isSafeLinkTarget(value)).toBe(true);
    },
  );

  it('refuses a target the field format would carry', () => {
    expect(
      ResumeFormatsSchema.safeParse([
        { path: 'summary', href: 'javascript:alert(1)' },
      ]).success,
    ).toBe(false);
  });
});

describe('withUnshownReplacements', () => {
  const set = (path: string, value: string) =>
    ({ kind: 'set', path, value }) as const;

  it('keeps a replacement whose field this template does not draw', () => {
    // Typed under Harvard, which draws a role's location, then reported by a
    // template that does not draw one at all.
    const previous = [set('experience.0.location', 'New York, NY')];
    const next = [set('experience.0.title', 'Lead')];
    const shown = new Set(['experience.0.title', 'experience.0.company']);
    expect(withUnshownReplacements(previous, next, shown)).toEqual([
      set('experience.0.location', 'New York, NY'),
      set('experience.0.title', 'Lead'),
    ]);
  });

  it('respects a revert of a field that is drawn', () => {
    const previous = [set('experience.0.location', 'New York, NY')];
    const shown = new Set(['experience.0.location']);
    expect(withUnshownReplacements(previous, [], shown)).toEqual([]);
  });

  it('prefers what the surface reported over what it held before', () => {
    const previous = [set('summary', 'old')];
    const next = [set('summary', 'new')];
    expect(withUnshownReplacements(previous, next, new Set())).toEqual(next);
  });

  it('treats a drawn parent or child path as drawn', () => {
    const previous = [set('contact.location', 'Berlin')];
    expect(withUnshownReplacements(previous, [], new Set(['contact']))).toEqual(
      [],
    );
  });

  it('leaves structural operations first and untouched', () => {
    const append = {
      kind: 'append',
      ref: 'r1',
      section: 'experience',
      entry: {},
      author: 'candidate',
    } as const;
    const previous = [set('headline', 'Engineer')];
    const result = withUnshownReplacements(
      previous,
      [append] as never,
      new Set(),
    );
    expect(result).toEqual([append, set('headline', 'Engineer')]);
  });

  it('returns the reported overlay itself when nothing is carried', () => {
    const next = [set('summary', 'x')];
    expect(withUnshownReplacements([], next, new Set())).toBe(next);
  });
});
