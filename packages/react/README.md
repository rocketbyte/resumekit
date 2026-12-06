# @resumekit/react

Editable, paginated resume templates for React. Every template is drawn on real US Letter page
geometry, split across sheets by a paginator, and editable in place.

```sh
pnpm add @resumekit/react @resumekit/schema react react-dom zod
```

Requires React 19 and zod 4. The package is ESM-only and is meant to be consumed through a
bundler (Vite, Next.js, webpack) that handles CSS imports and code splitting.

## Drawing a resume

```tsx
import { TemplateDocument, TemplateLocaleProvider } from '@resumekit/react';
import '@resumekit/react/fonts.css';
import '@resumekit/react/document.css';

export function Preview({ resume }) {
  return (
    <TemplateLocaleProvider locale="en">
      <TemplateDocument
        resume={resume}
        presentation={{ template_id: 'harvard', edits: [], updated_at: '' }}
        shrinkToFit
      />
    </TemplateLocaleProvider>
  );
}
```

`resume` is a `ResumeObject` from `@resumekit/schema`. `presentation` chooses the template and
carries the person's edits, typography and spacing; omit it for the default template.

## Editing a resume

Mount the providers an editor needs around the template's `Document`. The gallery's edit mode
(`packages/react/gallery/main.tsx`, `pnpm gallery`) is a complete, working integration:
structural edits, spacing, autosave, date checks and the events below.

```tsx
<DocumentAuthoringProvider value={{ base, edits, onEditsChange }}>
  <DocumentPresentationProvider style={style}>
    <PagedSheet
      measureKey={templateId}
      maxZoom={1.15}
      onReady={() => track('ready')}
    >
      <FieldRegistryProvider
        enabled
        onSelectionChange={(path) => showFormattingFor(path)}
        onFieldChange={(path, value) => scheduleSave(path, value)}
      >
        <Document resume={presented} />
      </FieldRegistryProvider>
    </PagedSheet>
  </DocumentPresentationProvider>
</DocumentAuthoringProvider>
```

| Event                                          | When                                                                                                 |
| ---------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| `onSelectionChange(path, previous)`            | The field being edited changed; `null` when none is.                                                 |
| `onFieldChange(path, value)`                   | The person changed a field (typing, a bullet split or joined, a paste). Not for values set upstream. |
| `onReady()` (`PagedSheet`, `TemplateDocument`) | Typefaces loaded, editing layer arrived, pagination settled. Once per mount.                         |

Until it is ready the sheet is laid out but not painted (`data-pending`, `aria-busy`), for at
most `READY_TIMEOUT_MS`, so nobody sees the page restyle or jump. Markup rendered on a server
or by `/static` is never held back, and print always shows the page.

**Keyboard.** One press opens any field with the caret where it landed. Tab and Shift+Tab move
through the fields in reading order, and leave the document past either end. In a bullet list,
Enter splits a bullet at the caret, Backspace at its start joins it to the one above, Delete at
its end pulls up the one below, the arrow keys cross bullets at their edges, and a pasted list
becomes one bullet per line. Escape closes the field.

## A photo

Templates with a portrait slot draw the candidate's photo there, and their initials when there
is none. The photo is an **address** in the presentation (`presentation.photo`), never part of
the resume: a model writes the resume and has no photo to give. The library never sends a
file anywhere. It gives the file to your `upload` and draws the address that returns.

```tsx
import {
  DocumentPresentationProvider,
  PhotoUploadProvider,
} from '@resumekit/react';

<DocumentPresentationProvider photo={presentation.photo}>
  <PhotoUploadProvider
    upload={async (file, { signal }) => {
      const res = await fetch('/api/photo', {
        method: 'PUT',
        body: file,
        signal,
      });
      return (await res.json()).url; // the address the photo is served from
    }}
    onChange={(photo) => save({ ...presentation, photo: photo ?? undefined })}
    onError={(error) => toast(error.code)}
  >
    {/* the editor, as above */}
  </PhotoUploadProvider>
</DocumentPresentationProvider>;
```

- **Input:** `photo` on `DocumentPresentationProvider`, or `presentation.photo` for
  `TemplateDocument`, the PDF export and `renderStatic(…, { photo })`. Only an `https:`/`http:`
  address or a base64 `data:` URL of a JPEG, PNG or WebP is drawn (`isSafePhotoSource`). Any
  other value draws the initials.
- **Output:** `upload(file, { signal })` stores the file and resolves its address. `onChange(photo)`
  reports the new address, or `null` when the candidate removed it. `onError(error)` reports
  `error.code`: one of `type`, `size`, `decode`, `upload` or `source`. The editor also shows the
  message by the slot.
- **The file you receive** is already prepared (`preparePhoto`). It is cropped to a centred
  square, turned upright, at most 512 px a side and re-encoded as WebP. Re-encoding also drops
  the EXIF block, which includes where the photo was taken. Tune or turn this off with `prepare`.
  `accept` and `maxBytes` (10 MB) bound what can be chosen.
- The candidate presses the slot, or drops a file onto it, to choose a photo, and removes it with
  ×. The new photo shows at once from the file itself while it uploads. A second choice aborts
  the first upload through `signal`.
- Readiness waits for the photo to decode, and the PDF export waits for it to load. If a page
  sets a CSP, your `img-src` must allow where photos are served from (and `data:` if you inline
  them).
- A photo is personal data. Store it where you store the rest of the resume, and delete it with
  the account.

## Templates load on demand

Each template, with its stylesheet, is a separate chunk that loads the first time it is drawn,
so an application ships only the templates it uses. `TemplateDocument` shows nothing until the
template has arrived (it holds its own `Suspense` boundary).

- **No wait:** call `preloadTemplate(id)` as soon as the template is known, e.g. a saved resume's
  template, or the one under the pointer in a chooser.
- **Rendering `TEMPLATE_RENDERERS[id].Document` yourself:** wrap it in `<Suspense>`, or preload
  it first.
- **Everything at once:** server-side rendering, print pipelines and test suites can
  `import '@resumekit/react/all-templates'`, which makes every template render synchronously.
  `preloadTemplates()` does the same asynchronously.

## Testing with Vitest or Jest

The modules import their own stylesheets, which a bundler handles but Node cannot load. Let your
test runner transform the package, and load every template up front so documents render
synchronously:

```ts
// vitest.config.ts
export default defineConfig({
  test: {
    server: { deps: { inline: ['@resumekit/react'] } },
    setupFiles: ['./test-setup.ts'], // containing: import '@resumekit/react/all-templates';
  },
});
```

With Jest, exempt the package from `transformIgnorePatterns` and map `\.css$` to a stub in
`moduleNameMapper`.

## Entry points

| Import                           | What                                                                        |
| -------------------------------- | --------------------------------------------------------------------------- |
| `@resumekit/react`               | Components, editing kit, paginator, locale catalogs, `preloadTemplate(s)`   |
| `@resumekit/react/all-templates` | Side-effect import: every template loaded now (SSR, print, tests)           |
| `@resumekit/react/document.css`  | The document and editor styles (each template brings its own when it loads) |
| `@resumekit/react/fonts.css`     | `@font-face` rules for the bundled typefaces; a face downloads when used    |

Rendering outside a React application lives in its own packages:

- [`@resumekit/static`](../static#readme): read-only pages as static HTML, for Node at build time.
- [`@resumekit/export`](../export#readme): a self-contained browser bundle for headless PDF
  rendering.

## License

MIT. Bundled fonts are under the SIL Open Font License 1.1 (`dist/fonts/licenses/`).
