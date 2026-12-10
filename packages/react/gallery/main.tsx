/**
 * A dev harness: every template, drawn with a résumé that populates all nine
 * sections, beside a link to the reference it was built from.
 *
 * Not shipped and not tested — `pnpm nx run resume-templates:gallery` and look.
 * It exists because the four supporting sections can only be judged by eye,
 * and `renderToStaticMarkup` of this library renders empty résumés.
 */
import {
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';
import { createRoot } from 'react-dom/client';
import {
  TEMPLATES,
  WATERMARK_OPACITY_MAX,
  WATERMARK_OPACITY_MIN,
  WATERMARK_POSITIONS,
  WatermarkSchema,
  documentShapeKey,
  formatIsEmpty,
  presentationEdits,
  type EditValue,
  type ResumeEdits,
  type ResumeFormats,
  type ResumeSectionSpacing,
  type TemplateId,
  type Watermark,
} from '@resumekit/schema';
import { TemplateDocument } from '../src/TemplateDocument.js';
import { TEMPLATE_RENDERERS } from '../src/registry.js';
import { DocumentAuthoringProvider } from '../src/collections/authoring-context.js';
import { DocumentSpacingProvider } from '../src/spacing/spacing-context.js';
import { DocumentPresentationProvider } from '../src/presentation-context.js';
import { PhotoUploadProvider } from '../src/photo/PhotoUploadProvider.js';
import { DocumentAutosaveProvider } from '../src/autosave-context.js';
import { DateIssuesProvider } from '../src/fields/date-issues-context.js';
import {
  FieldRegistryProvider,
  useFieldRegistry,
} from '../src/fields/field-registry.js';
import { PagedSheet, useRepaginate } from '../src/PagedSheet.js';
import { presentedResume } from '../src/presented.js';
import { ZOOM_MIN } from '../src/useFitZoom.js';
import { RESUME } from './fixture.js';
import '../src/document.css';
import './gallery.css';

/**
 * What the document reported, newest first — the library's output events, so
 * the gallery shows what a host would receive. An external store, so a
 * keystroke logged here never re-renders the document being typed into.
 */
const events = (() => {
  let list: string[] = [];
  const listeners = new Set<() => void>();
  return {
    push(line: string) {
      const stamp = new Date().toLocaleTimeString([], { hour12: false });
      list = [`${stamp} ${line}`, ...list].slice(0, 12);
      listeners.forEach((l) => l());
    },
    get: () => list,
    subscribe(l: () => void) {
      listeners.add(l);
      return () => listeners.delete(l);
    },
  };
})();

function EventLog() {
  const list = useSyncExternalStore(events.subscribe, events.get);
  return (
    <ol className="g__events" aria-label="Editor events">
      {list.map((line, i) => (
        <li key={`${i}:${line}`}>{line}</li>
      ))}
    </ol>
  );
}

/* Repaginate as text changes, as a host does: a bullet that wraps to a new
   line can push a block onto the next sheet. */
/**
 * A host's upload, without a server: the prepared file becomes a data URL
 * after a pause the size of a real request. A host sends it to its own
 * storage and resolves the address it is served from.
 */
function uploadToMemory(
  file: File,
  { signal }: { signal: AbortSignal },
): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    const timer = setTimeout(() => reader.readAsDataURL(file), 600);
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(reader.error);
    signal.addEventListener('abort', () => {
      clearTimeout(timer);
      reject(signal.reason);
    });
  });
}

function RepaginateOnChange() {
  const repaginate = useRepaginate();
  const registry = useFieldRegistry();
  const revision = useSyncExternalStore(
    registry?.revision.subscribe ?? (() => () => undefined),
    () => registry?.revision.get() ?? 0,
  );
  useLayoutEffect(repaginate, [revision, repaginate]);
  return null;
}

/**
 * The document as a BUILDER mounts it — the reference integration.
 *
 * Every provider a real host mounts, wired the way a host wires them: the
 * paged sheet with its zoom and readiness, authoring that STORES structural
 * edits, spacing, autosave, date checks, and the field registry's events.
 * Typed values are kept and saved through `presentationEdits` exactly as a
 * host saves them, so adding or reordering an entry (which remounts the
 * fields under new paths) keeps what was typed. Check the editing kit here,
 * in a browser, before it reaches an application.
 */
function Authored({ id, mark }: { id: TemplateId; mark?: Watermark }) {
  const { Document } = TEMPLATE_RENDERERS[id];
  const [structural, setStructural] = useState<ResumeEdits>([]);
  const [spacing, setSpacing] = useState<ResumeSectionSpacing>([]);
  /* An entry's space rides on its path's format, as a host stores it. */
  const [formats, setFormats] = useState<ResumeFormats>([]);
  const [photo, setPhoto] = useState<string | undefined>();
  const typed = useRef<Record<string, EditValue>>({});
  const shape = documentShapeKey(structural);

  /* Re-derived only when the document's SHAPE changes — the moment the
     fields remount — so typing never rebuilds the tree it is typing into. */
  const presented = useMemo(
    () =>
      presentedResume(
        RESUME,
        presentationEdits(RESUME, typed.current, structural),
      ),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [shape],
  );

  const autosave = useMemo(
    () => ({
      saveNow: () => events.push('save now'),
      saveSoon: () => undefined,
    }),
    [],
  );

  return (
    <DocumentAuthoringProvider
      value={{
        base: RESUME,
        edits: structural,
        onEditsChange: (next) => {
          events.push(`structure: ${next.length} edit(s)`);
          setStructural(next);
        },
      }}
    >
      <DocumentAutosaveProvider value={autosave}>
        <DocumentPresentationProvider photo={photo} formats={formats}>
          <PhotoUploadProvider
            upload={(file, context) => {
              events.push(
                `photo upload ${file.type} ${Math.round(file.size / 1024)} KB`,
              );
              return uploadToMemory(file, context);
            }}
            onChange={(next) => {
              events.push(next ? 'photo changed' : 'photo removed');
              setPhoto(next ?? undefined);
            }}
            onError={(error) => events.push(`photo refused: ${error.code}`)}
          >
            <DocumentSpacingProvider
              value={{
                sections: spacing,
                onChange: (target, space) => {
                  events.push(`space ${JSON.stringify(target)} → ${space}`);
                  if ('section' in target) {
                    setSpacing((all) => [
                      ...all.filter((s) => s.section !== target.section),
                      ...(space === 'none'
                        ? []
                        : [{ section: target.section, space }]),
                    ]);
                  } else {
                    setFormats((all) => {
                      const own = all.find((f) => f.path === target.path);
                      const next = { ...own, path: target.path, space };
                      return [
                        ...all.filter((f) => f.path !== target.path),
                        ...(formatIsEmpty(next) ? [] : [next]),
                      ];
                    });
                  }
                },
              }}
            >
              <div className="tpl-editor">
                <PagedSheet
                  measureKey={`${id}:${JSON.stringify(spacing)}:${JSON.stringify(formats)}`}
                  maxZoom={1.15}
                  watermarks={mark ? [mark] : undefined}
                  minZoom={ZOOM_MIN}
                  onReady={() => events.push(`ready (${id})`)}
                >
                  <FieldRegistryProvider
                    key={`${id}:${shape}`}
                    enabled
                    onSelectionChange={(path) =>
                      events.push(`select ${path ?? '—'}`)
                    }
                    onFieldChange={(path, value) => {
                      typed.current[path] = value;
                      events.push(`change ${path}`);
                    }}
                  >
                    <DateIssuesProvider>
                      <Document resume={presented} />
                    </DateIssuesProvider>
                    <RepaginateOnChange />
                  </FieldRegistryProvider>
                </PagedSheet>
              </div>
            </DocumentSpacingProvider>
          </PhotoUploadProvider>
        </DocumentPresentationProvider>
      </DocumentAutosaveProvider>
    </DocumentAuthoringProvider>
  );
}

const IDS = Object.keys(TEMPLATES) as TemplateId[];

/** A watermark to try on every template, as a host's settings panel offers it. */
function WatermarkControls({
  mark,
  onChange,
}: {
  mark: Watermark | undefined;
  onChange: (next: Watermark | undefined) => void;
}) {
  const [draft, setDraft] = useState<Watermark>(() =>
    WatermarkSchema.parse({ text: 'Draft' }),
  );
  const update = (patch: Partial<Watermark>) => {
    const next = { ...draft, ...patch };
    setDraft(next);
    // Only a mark the schema accepts is drawn, as a host would store it.
    const parsed = WatermarkSchema.safeParse(next);
    if (mark && parsed.success) onChange(parsed.data);
  };
  return (
    <fieldset className="g__mark">
      <label className="g__toggle">
        <input
          type="checkbox"
          checked={mark !== undefined}
          onChange={(e) => onChange(e.target.checked ? draft : undefined)}
        />{' '}
        Watermark
      </label>
      {mark && (
        <>
          <input
            aria-label="Watermark text"
            value={draft.text}
            onChange={(e) => update({ text: e.target.value })}
          />
          <select
            aria-label="Watermark position"
            value={draft.position}
            onChange={(e) =>
              update({ position: e.target.value as Watermark['position'] })
            }
          >
            {WATERMARK_POSITIONS.map((p) => (
              <option key={p}>{p}</option>
            ))}
          </select>
          <input
            type="color"
            aria-label="Watermark colour"
            value={draft.color}
            onChange={(e) => update({ color: e.target.value })}
          />
          <input
            type="range"
            aria-label="Watermark opacity"
            min={WATERMARK_OPACITY_MIN}
            max={WATERMARK_OPACITY_MAX}
            step={0.01}
            value={draft.opacity}
            onChange={(e) => update({ opacity: Number(e.target.value) })}
          />
        </>
      )}
    </fieldset>
  );
}

function Gallery() {
  const [id, setId] = useState<TemplateId>('modern');
  const [editing, setEditing] = useState(false);
  const [mark, setMark] = useState<Watermark | undefined>();
  return (
    <div className="g">
      <nav className="g__nav">
        <p className="g__title">Templates</p>
        {IDS.map((t) => (
          <button
            key={t}
            className={t === id ? 'g__pick g__pick--on' : 'g__pick'}
            onClick={() => setId(t)}
          >
            {TEMPLATES[t].name}
          </button>
        ))}
        <label className="g__toggle">
          <input
            type="checkbox"
            checked={editing}
            onChange={(e) => setEditing(e.target.checked)}
          />{' '}
          Editing — the full builder: click, type, Enter, Tab
        </label>
        <WatermarkControls mark={mark} onChange={setMark} />
        {editing && <EventLog />}
        <p className="g__note">
          Reference:{' '}
          <a href={`/refs/${id}.png`} target="_blank" rel="noreferrer">
            {id}.png
          </a>
        </p>
      </nav>
      <main className="g__stage">
        {editing ? (
          <Authored key={id} id={id} mark={mark} />
        ) : (
          <TemplateDocument
            key={id}
            resume={RESUME}
            presentation={{
              template_id: id,
              edits: [],
              watermark: mark,
              updated_at: '',
            }}
            onReady={() => events.push(`ready (${id}, read)`)}
          />
        )}
      </main>
    </div>
  );
}

createRoot(document.getElementById('root')!).render(<Gallery />);
