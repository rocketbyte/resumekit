import { useEffect, useRef, useState } from 'react';
import type { DragEvent } from 'react';
import { isSafePhotoSource } from '@resumekit/schema';
import { monogram } from '../kit/monogram.js';
import { useEditorText } from '../i18n/locale-context.js';
import {
  PhotoError,
  type PhotoErrorCode,
  type PhotoUpload,
} from './PhotoUploadProvider.js';
import { preparePhoto } from './prepare.js';

/** A photo on its way: drawn from the file itself until the host has stored it. */
interface Pending {
  preview: string;
  /** The photo the document had when this upload started. */
  from: string | undefined;
}

/**
 * The photo slot while the document is edited: press it (or drop a file on it)
 * to choose a photo, and remove the one there.
 *
 * The slot's own element and classes, so it measures exactly as it prints;
 * every control is `data-chrome` and absolutely positioned within it.
 */
export function PhotoSlot({
  name,
  photo,
  upload,
  className,
}: {
  name: string;
  photo: string | undefined;
  upload: PhotoUpload;
  className: (string | undefined)[];
}) {
  const { t, format } = useEditorText();
  const input = useRef<HTMLInputElement>(null);
  const inFlight = useRef<AbortController | null>(null);
  const [pending, setPending] = useState<Pending | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<PhotoErrorCode | null>(null);
  const [dropping, setDropping] = useState(false);

  /* The preview stands in until the host passes the new photo back — any
     change to the document's photo means it has, or has chosen otherwise. */
  useEffect(() => {
    if (pending && photo !== pending.from) setPending(null);
  }, [photo, pending]);

  useEffect(() => {
    if (!pending) return;
    return () => URL.revokeObjectURL?.(pending.preview);
  }, [pending]);

  useEffect(() => () => inFlight.current?.abort(), []);

  const fail = (code: PhotoErrorCode, cause?: unknown) => {
    setError(code);
    setPending(null);
    upload.onError(new PhotoError(code, { cause }));
  };

  const choose = async (file: File | undefined) => {
    if (!file) return;
    setError(null);
    if (!(upload.accept as readonly string[]).includes(file.type)) {
      return fail('type');
    }
    if (file.size > upload.maxBytes) return fail('size');

    inFlight.current?.abort();
    const controller = new AbortController();
    inFlight.current = controller;
    setBusy(true);
    try {
      let prepared: File;
      try {
        prepared =
          upload.prepare === false
            ? file
            : await preparePhoto(file, upload.prepare);
      } catch (cause) {
        return fail('decode', cause);
      }
      if (controller.signal.aborted) return;
      /* Drawn from the file while it uploads, where the browser can. */
      const preview = URL.createObjectURL?.(prepared);
      if (preview) setPending({ preview, from: photo });

      let address: string;
      try {
        address = await upload.upload(prepared, { signal: controller.signal });
      } catch (cause) {
        if (!controller.signal.aborted) fail('upload', cause);
        return;
      }
      if (controller.signal.aborted) return;
      if (!isSafePhotoSource(address)) return fail('source');
      upload.onChange(address);
    } finally {
      if (inFlight.current === controller) {
        inFlight.current = null;
        setBusy(false);
      }
    }
  };

  const remove = () => {
    inFlight.current?.abort();
    setError(null);
    setPending(null);
    upload.onChange(null);
  };

  const onDragOver = (event: DragEvent) => {
    if (!event.dataTransfer.types.includes('Files')) return;
    event.preventDefault();
    event.dataTransfer.dropEffect = 'copy';
    setDropping(true);
  };

  const onDrop = (event: DragEvent) => {
    if (!event.dataTransfer.types.includes('Files')) return;
    event.preventDefault();
    setDropping(false);
    void choose(event.dataTransfer.files[0]);
  };

  const shown = pending?.preview ?? photo;
  const classes = [
    ...className,
    shown && 'tpl-avatar--photo',
    'tpl-avatar--editable',
  ];
  const message =
    error &&
    (error === 'size'
      ? format(t.photo.errors.size, {
          size: `${Math.round(upload.maxBytes / (1024 * 1024))} MB`,
        })
      : t.photo.errors[error]);

  return (
    <p
      className={classes.filter(Boolean).join(' ')}
      aria-busy={busy || undefined}
      data-dropping={dropping || undefined}
      onDragOver={onDragOver}
      onDragLeave={() => setDropping(false)}
      onDrop={onDrop}
    >
      {shown ? (
        <img className="tpl-avatar__img" src={shown} alt="" />
      ) : (
        <span aria-hidden="true">{monogram(name)}</span>
      )}
      <button
        type="button"
        className="tpl-avatar__pick"
        data-chrome
        aria-label={shown ? t.photo.change : t.photo.add}
        title={shown ? t.photo.change : t.photo.add}
        onClick={() => input.current?.click()}
      >
        <span aria-hidden="true">
          {busy ? t.photo.uploading : t.photo.pick}
        </span>
      </button>
      {photo && !busy && (
        <button
          type="button"
          className="tpl-avatar__remove"
          data-chrome
          aria-label={t.photo.remove}
          title={t.photo.remove}
          onClick={remove}
        >
          <span aria-hidden="true">×</span>
        </button>
      )}
      <input
        ref={input}
        type="file"
        accept={upload.accept.join(',')}
        hidden
        tabIndex={-1}
        aria-label={t.photo.add}
        onChange={(event) => {
          const file = event.currentTarget.files?.[0];
          /* Cleared, so choosing the same file again is still a change. */
          event.currentTarget.value = '';
          void choose(file);
        }}
      />
      {message && (
        <span className="tpl-avatar__error" data-chrome role="alert">
          {message}
        </span>
      )}
    </p>
  );
}
