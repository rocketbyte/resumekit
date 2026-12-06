import { describe, expect, it } from 'vitest';
import { isSafePhotoSource, MAX_PHOTO_DATA_URL_LENGTH } from './photo.js';

/*
 * A photo address is drawn as an `<img>` in a document that is exported,
 * mailed and reopened elsewhere, so what it may be is a security boundary.
 */
describe('a photo source', () => {
  it.each([
    'https://cdn.example.com/u/1/photo.webp',
    'http://localhost:9000/photo.jpg',
    'data:image/webp;base64,UklGRhIAAABXRUJQ',
    'data:image/png;base64,iVBORw0KGgo=',
  ])('draws %s', (source) => {
    expect(isSafePhotoSource(source)).toBe(true);
  });

  it.each([
    ['a script', 'javascript:alert(1)'],
    ['a script past the parser', 'java\tscript:alert(1)'],
    ['an SVG, which can carry scripts', 'data:image/svg+xml;base64,PHN2Zz4='],
    ['a page', 'data:text/html;base64,PGgxPg=='],
    ['an address that dies with its tab', 'blob:https://app.example/1-2'],
    ['a relative path', '/photo.jpg'],
    ['nothing', ''],
    [
      'a raw camera file inlined',
      `data:image/jpeg;base64,${'A'.repeat(MAX_PHOTO_DATA_URL_LENGTH)}`,
    ],
  ])('refuses %s', (_, source) => {
    expect(isSafePhotoSource(source)).toBe(false);
  });
});
