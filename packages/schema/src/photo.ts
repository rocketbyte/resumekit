import { z } from 'zod';

/**
 * The candidate's photograph, as a document draws it.
 *
 * A REFERENCE, never the image: the host stores the file wherever it stores
 * files and hands the document an address. The resume itself has no photo
 * field, deliberately — `ResumeObjectSchema` is also the structured output a
 * model writes, and a model has no photograph to give. The photo lives in the
 * presentation overlay instead, next to the candidate's other choices about how
 * the document looks, which no model call ever sees.
 *
 * @pii A photograph identifies a person. Hosts state where it is stored and
 * delete it with the account.
 */

/** Image types a browser decodes everywhere and a PDF renderer can embed. */
export const PHOTO_TYPES = ['image/jpeg', 'image/png', 'image/webp'] as const;
export type PhotoType = (typeof PHOTO_TYPES)[number];

/** The address-bar ceiling, as for a link target. */
const MAX_PHOTO_URL_LENGTH = 2048;

/**
 * A ceiling on an inlined photo. A 512 px square in WebP is about 40 KB, so a
 * megabyte is room for any honest photo and a refusal of a raw camera file
 * pasted into a document that is synced and re-parsed on every render.
 */
export const MAX_PHOTO_DATA_URL_LENGTH = 1_000_000;

const DATA_URL = /^data:(image\/(?:jpeg|png|webp));base64,[a-z0-9+/]+=*$/i;

/**
 * Whether a string may be drawn as the candidate's photo.
 *
 * An `https:` or `http:` address, or a base64 `data:` URL of a raster type —
 * for a host with no file storage of its own. Never `javascript:`, never an
 * SVG (a document with scripts in it), never `blob:` (an address that dies with
 * the tab it was made in, so a stored one draws nothing tomorrow).
 *
 * PARSED, never prefix-matched, for the reason `isSafeLinkTarget` gives.
 */
export function isSafePhotoSource(value: string): boolean {
  if (value.startsWith('data:')) {
    return value.length <= MAX_PHOTO_DATA_URL_LENGTH && DATA_URL.test(value);
  }
  if (value.length === 0 || value.length > MAX_PHOTO_URL_LENGTH) return false;
  let parsed: URL;
  try {
    parsed = new URL(value);
  } catch {
    return false;
  }
  return parsed.protocol === 'https:' || parsed.protocol === 'http:';
}

export const PhotoSourceSchema = z
  .string()
  .refine(isSafePhotoSource, {
    message:
      'Not a photo address (expected an https: URL, or a data: URL of a JPEG, PNG or WebP image).',
  })
  .describe("The address of the candidate's photo.");
