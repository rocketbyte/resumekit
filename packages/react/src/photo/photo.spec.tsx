import { useState } from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { renderToStaticMarkup } from 'react-dom/server';
import type { ResumeObject } from '@resumekit/schema';
import { FieldRegistryProvider } from '../fields/field-registry.js';
import { DocumentPresentationProvider } from '../presentation-context.js';
import { TEMPLATE_RENDERERS } from '../registry.js';
import { TemplateDocument } from '../TemplateDocument.js';
import { PhotoUploadProvider, type PhotoError } from './PhotoUploadProvider.js';

/**
 * The candidate's photo: the host stores it and the document draws it. The
 * library hands over a file and takes back an address — nothing else.
 */

const RESUME: ResumeObject = {
  name: 'Ada Lovelace',
  contact: {},
  links: [],
  custom_sections: [],
  section_headings: {},
  achievements: [],
  courses: [],
  passions: [],
  languages: [],
  summary: 'Engineer.',
  skills: [],
  experience: [],
  education: [],
  certifications: [],
};

const STORED = 'https://cdn.example.com/photos/ada.webp';

function Host({
  upload,
  onError,
}: {
  upload: (file: File, context: { signal: AbortSignal }) => Promise<string>;
  onError?: (error: PhotoError) => void;
}) {
  const [photo, setPhoto] = useState<string | undefined>();
  const { Document } = TEMPLATE_RENDERERS.portrait;
  return (
    <DocumentPresentationProvider photo={photo}>
      <PhotoUploadProvider
        upload={upload}
        onChange={(next) => setPhoto(next ?? undefined)}
        onError={onError}
      >
        <FieldRegistryProvider enabled>
          <Document resume={RESUME} />
        </FieldRegistryProvider>
      </PhotoUploadProvider>
    </DocumentPresentationProvider>
  );
}

const choose = (file: File) =>
  fireEvent.change(
    screen.getByLabelText('Add a photo', { selector: 'input' }),
    {
      target: { files: [file] },
    },
  );

const photoIn = (container: HTMLElement) =>
  container.querySelector('.tpl-avatar img')?.getAttribute('src');

describe('a candidate adds a photo', () => {
  it('hands the file to the host, draws the address it returns, and removes it', async () => {
    const upload = vi.fn(async () => STORED);
    const { container } = render(<Host upload={upload} />);
    const file = new File(['jpeg'], 'me.jpg', { type: 'image/jpeg' });

    choose(file);

    await waitFor(() => expect(photoIn(container)).toBe(STORED));
    expect(upload).toHaveBeenCalledWith(file, {
      signal: expect.any(AbortSignal),
    });

    fireEvent.click(screen.getByRole('button', { name: 'Remove photo' }));

    expect(photoIn(container)).toBeUndefined();
    expect(screen.getByRole('button', { name: 'Add a photo' })).toBeTruthy();
  });

  it('refuses a file that is not a photo before anything is uploaded', () => {
    const upload = vi.fn(async () => STORED);
    const onError = vi.fn();
    render(<Host upload={upload} onError={onError} />);

    choose(new File(['%PDF'], 'cv.pdf', { type: 'application/pdf' }));

    expect(upload).not.toHaveBeenCalled();
    expect(onError).toHaveBeenCalledWith(
      expect.objectContaining({ code: 'type' }),
    );
    expect(screen.getByRole('alert').textContent).toMatch(/JPEG, PNG or WebP/);
  });

  it('draws nothing the host returned that a document cannot safely show', async () => {
    const onError = vi.fn();
    const { container } = render(
      <Host upload={async () => 'javascript:alert(1)'} onError={onError} />,
    );

    choose(new File(['png'], 'me.png', { type: 'image/png' }));

    await waitFor(() =>
      expect(onError).toHaveBeenCalledWith(
        expect.objectContaining({ code: 'source' }),
      ),
    );
    expect(photoIn(container)).toBeUndefined();
  });
});

describe('a saved photo', () => {
  it('prints in the slot, server-rendered, and never as an unsafe address', () => {
    const page = (photo: string) =>
      renderToStaticMarkup(
        <TemplateDocument
          resume={RESUME}
          presentation={{
            template_id: 'portrait',
            edits: [],
            photo,
            updated_at: '2026-12-06T00:00:00Z',
          }}
        />,
      );

    expect(page(STORED)).toContain(`src="${STORED}"`);
    const unsafe = page('javascript:alert(1)');
    expect(unsafe).not.toContain('<img');
    expect(unsafe).toContain('AL');
  });
});
