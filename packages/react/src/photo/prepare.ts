import type { PhotoType } from '@resumekit/schema';

/** How a chosen photo is made ready to upload. */
export interface PreparePhotoOptions {
  /** The side of the square, in pixels. Default 512: sharp at any slot size a template prints. */
  size?: number;
  /** The encoding. Default WebP, which is a quarter the size of a JPEG of the same photo. */
  type?: PhotoType;
  /** 0–1, for the lossy types. Default 0.88. */
  quality?: number;
}

/**
 * The photo a candidate chose, as the document needs it: a centred square,
 * upright, at most `size` pixels a side, and re-encoded.
 *
 * Re-encoding is the privacy step as much as the size one: a phone photo
 * carries its EXIF block — the place it was taken, the device, the time — and
 * drawing it onto a canvas keeps the pixels and nothing else. `from-image`
 * applies the EXIF rotation first, so a portrait taken sideways stays upright.
 *
 * Resolves the file unchanged where the browser cannot decode or encode it
 * here (no `createImageBitmap`, no canvas encoder): an upload of the original
 * beats no upload. Rejects only when the image cannot be decoded at all, which
 * is a file that is not the image it claims to be.
 */
export async function preparePhoto(
  file: File,
  { size = 512, type = 'image/webp', quality = 0.88 }: PreparePhotoOptions = {},
): Promise<File> {
  if (typeof createImageBitmap !== 'function') return file;
  const bitmap = await createImageBitmap(file, {
    imageOrientation: 'from-image',
  });
  try {
    const side = Math.min(bitmap.width, bitmap.height);
    const target = Math.min(size, side);
    const canvas = document.createElement('canvas');
    canvas.width = target;
    canvas.height = target;
    const context = canvas.getContext('2d');
    if (!context) return file;
    context.imageSmoothingQuality = 'high';
    context.drawImage(
      bitmap,
      (bitmap.width - side) / 2,
      (bitmap.height - side) / 2,
      side,
      side,
      0,
      0,
      target,
      target,
    );
    const encode = (as: string) =>
      new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, as, quality),
      );
    /* A browser with no encoder for `type` hands back a PNG, which for a
       photo is several times the size. JPEG every browser encodes. */
    let blob = await encode(type);
    if (blob && blob.type !== type && type !== 'image/png') {
      blob = await encode('image/jpeg');
    }
    if (!blob) return file;
    const extension = blob.type.split('/')[1] ?? 'png';
    const name = `${file.name.replace(/\.[^.]*$/, '') || 'photo'}.${extension}`;
    return new File([blob], name, { type: blob.type });
  } finally {
    bitmap.close();
  }
}
