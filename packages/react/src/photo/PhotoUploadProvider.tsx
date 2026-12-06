import { createContext, useContext, useMemo, useRef } from 'react';
import type { ReactNode } from 'react';
import { PHOTO_TYPES, type PhotoType } from '@resumekit/schema';
import type { PreparePhotoOptions } from './prepare.js';

/**
 * Why a photo did not become the document's photo.
 *
 * - `type` — the file is not one of `accept`.
 * - `size` — the file is larger than `maxBytes`.
 * - `decode` — the file could not be read as an image.
 * - `upload` — the host's `upload` rejected.
 * - `source` — `upload` resolved an address the document cannot draw
 *   (`isSafePhotoSource`).
 */
export type PhotoErrorCode = 'type' | 'size' | 'decode' | 'upload' | 'source';

export class PhotoError extends Error {
  readonly code: PhotoErrorCode;

  constructor(code: PhotoErrorCode, options?: { cause?: unknown }) {
    super(`Photo refused: ${code}`, options);
    this.name = 'PhotoError';
    this.code = code;
  }
}

/** What the host does with a photo the candidate chose. */
export interface PhotoUploadOptions {
  /**
   * Store the file and resolve the address the document will draw it from.
   *
   * The file is already prepared (`prepare`): square, upright, re-encoded and
   * stripped of its metadata. `signal` aborts when the candidate chooses
   * another photo or the document unmounts — pass it to `fetch`.
   */
  upload: (file: File, context: { signal: AbortSignal }) => Promise<string>;
  /**
   * The document's photo changed: the uploaded address, or `null` when the
   * candidate removed it. Store it as `presentation.photo` and pass it back to
   * `DocumentPresentationProvider`; until then the editor shows the photo it
   * uploaded.
   */
  onChange: (photo: string | null) => void;
  /** A photo was refused or failed. The editor says so too; this is for logging or a toast. */
  onError?: (error: PhotoError) => void;
  /** The types a candidate may choose. Default JPEG, PNG and WebP. */
  accept?: readonly PhotoType[];
  /** The largest file a candidate may choose, before it is prepared. Default 10 MB. */
  maxBytes?: number;
  /**
   * How the file is prepared before `upload` sees it (`preparePhoto`), or
   * `false` to upload the original as chosen.
   */
  prepare?: PreparePhotoOptions | false;
}

export interface PhotoUpload extends Required<
  Pick<PhotoUploadOptions, 'accept' | 'maxBytes' | 'prepare'>
> {
  upload: PhotoUploadOptions['upload'];
  onChange: PhotoUploadOptions['onChange'];
  onError: NonNullable<PhotoUploadOptions['onError']>;
}

export const DEFAULT_PHOTO_MAX_BYTES = 10 * 1024 * 1024;

const PhotoUploadContext = createContext<PhotoUpload | null>(null);

/**
 * Lets the candidate add, change and remove the document's photo, in the slot
 * the template draws it in.
 *
 * The library never sends a file anywhere: it hands the prepared file to
 * `upload`, and the address that resolves to `onChange`. Where the photo is
 * stored, who may read it and when it is deleted are the host's to decide —
 * which is the only arrangement under which a host can keep its promises
 * about personal data.
 *
 * Without this provider, or in a document that is not being edited, the slot
 * draws the photo (or the initials) and offers no control.
 */
export function PhotoUploadProvider({
  children,
  ...options
}: PhotoUploadOptions & { children: ReactNode }) {
  /* The callbacks are read through a ref, so a host passing inline functions
     does not re-render every avatar on each of its own renders. */
  const latest = useRef(options);
  latest.current = options;
  const { accept = PHOTO_TYPES, maxBytes = DEFAULT_PHOTO_MAX_BYTES } = options;
  const prepare = options.prepare ?? {};
  const prepareKey = JSON.stringify(prepare);

  const value = useMemo<PhotoUpload>(
    () => ({
      accept,
      maxBytes,
      prepare: JSON.parse(prepareKey) as PreparePhotoOptions | false,
      upload: (file, context) => latest.current.upload(file, context),
      onChange: (photo) => latest.current.onChange(photo),
      onError: (error) => latest.current.onError?.(error),
    }),
    // `accept` by its contents: a literal array is a new array every render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [accept.join(','), maxBytes, prepareKey],
  );

  return (
    <PhotoUploadContext.Provider value={value}>
      {children}
    </PhotoUploadContext.Provider>
  );
}

/** The host's photo handling, or `null` when the photo cannot be changed here. */
export function usePhotoUpload(): PhotoUpload | null {
  return useContext(PhotoUploadContext);
}
