# Roadmap

What is planned for the editing kit, in the order it should be built. Versions and the
changelog come from commit titles (release-please), never from this file: when an item ships,
its row moves to **Done** with the release it went out in.

## Next

| #   | Item                                    | Why                                                                                                                                                                                                                                        |
| --- | --------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 1   | Editing check in a real browser, in CI  | jsdom cannot reproduce focus races, `display: contents` lists or controls covering text. Every defect fixed in "one press, keyboard, readiness" was found by pressing every field of every template in Chromium. Make that run on each PR. |
| 2   | `ResumeEditor`: one component for hosts | A host wires seven providers plus repagination, selection and save reporting by hand (about 200 lines in a real application). Compose them behind one component whose props are the events, with the providers still exported.             |
| 3   | Undo and redo across the document       | Split, join and paste rewrite a bullet list as one operation, which the browser's own undo cannot see. A history in the field registry, with structural edits in it, makes Cmd+Z mean what the person expects.                             |
| 4   | Fields as Tab stops from outside        | Tab moves between fields once one is open. Reaching the first field from the page's own controls still needs a pointer: fields at rest should be focusable, as textboxes, in edit mode.                                                    |
| 5   | A warning for two fields on one path    | Two `useField` calls on one path are two owners of one value (`useFieldValue` exists to prevent it). Detect it in development, where a template author can see it.                                                                         |
| 6   | Visual baselines per template           | A screenshot per template in reading and editing mode, compared on each PR, so a change to the kit that moves one template's layout is seen before release.                                                                                |

## Done

| Item                                                                                                                                                                                                                                         | Release            |
| -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------ |
| One press opens any field, caret where it landed; Tab and Shift+Tab walk the fields; Enter, Backspace, Delete, arrows and multi-line paste in bullet lists; `onSelectionChange`, `onFieldChange`, `onReady`; readiness gate                  | 0.5.0              |
| A candidate's photo in every template with a portrait slot: `PhotoUploadProvider` (`upload`, `onChange`, `onError`), `presentation.photo`, client-side preparation (square, upright, EXIF stripped), readiness and export wait for it        | next minor release |
| Watermarks: `presentation.watermark` for the candidate, `watermarks` for a host (`TemplateDocument`, `PagedSheet`, `LetterDocument`, export payload); text, position, colour, opacity; painted as pictures so no PDF text layer carries them | next minor release |
