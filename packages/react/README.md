# @resumekit/react

Editable, paginated resume templates for React. Every template is drawn on real page
geometry (Letter or A4), split across sheets by a paginator, and editable in place.

```sh
pnpm add @resumekit/react @resumekit/schema react react-dom zod
```

Requires React 19 and zod 4. The package is ESM-only and is meant to be consumed through a
bundler (Vite, Next.js, webpack) that handles CSS imports.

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

## Entry points

| Import                               | What                                                                              |
| ------------------------------------ | --------------------------------------------------------------------------------- |
| `@resumekit/react`                   | Components, editing kit, paginator, locale catalogs                               |
| `@resumekit/react/document.css`      | The document and editor styles                                                    |
| `@resumekit/react/fonts.css`         | `@font-face` rules for the bundled typefaces                                      |
| `@resumekit/react/static`            | `renderStatic(templateId, resume, options)` → HTML string, for Node at build time |
| `@resumekit/react/static.css`        | Shared CSS for static pages, pruned and minified                                  |
| `@resumekit/react/static/<id>.css`   | One template's CSS for static pages                                               |
| `@resumekit/react/export/bundle.js`  | A self-contained IIFE (React and fonts inlined) for headless PDF rendering        |
| `@resumekit/react/export/bundle.css` | Its stylesheet                                                                    |

### Static rendering

```ts
import { renderStatic } from '@resumekit/react/static';

const html = renderStatic('harvard', resume, { language: 'en', picture: true });
```

`picture: true` draws the page as an image of itself: inert links, headings out of the host
page's outline, no editor attributes.

### PDF export

The export bundle runs in a headless browser with no network. Build one HTML page that holds:

1. `export/bundle.css` inlined in a `<style>`,
2. `<div id="cvgs-export-root"></div>`,
3. a script that sets `window[EXPORT_PAYLOAD_GLOBAL] = { resume, presentation }`,
4. `export/bundle.js` inlined in a `<script>` after it.

Wait for `window[EXPORT_STATE_GLOBAL]` to become `'ready'` (or `'failed'`), then print.
`window[EXPORT_PAGES_GLOBAL]` holds the page count. The constants and payload types are exported
from `@resumekit/schema`.

## License

MIT. Bundled fonts are under the SIL Open Font License 1.1 (`dist/fonts/licenses/`).
