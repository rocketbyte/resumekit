import { isSafePhotoSource } from '@resumekit/schema';
import { monogram } from './monogram.js';
import { useDocumentPhoto } from '../presentation-context.js';
import { useFieldRegistry } from '../fields/field-registry.js';
import { usePhotoUpload } from '../photo/PhotoUploadProvider.js';
import { PhotoSlot } from '../photo/PhotoSlot.js';
import './avatar.css';

/**
 * The candidate's photo, where a design shows a portrait — or their initials,
 * where there is no photo to show.
 *
 * The slot is part of the design either way, and leaving it empty is a hole in
 * the page; the initials are derived from the name printed beside them, so
 * they can never disagree with it.
 *
 * The photo is drawn INSIDE the slot's own element rather than in place of it,
 * so everything a template sets on the slot — its size, its shape, its ring,
 * the decoration behind it — frames the photo exactly as it framed the
 * initials, and no template needs a second rule for it.
 *
 * `aria-hidden` and `alt=""` at rest: the name is real text a few millimetres
 * away, and neither an extracted "IW" nor a description of a face beside it
 * tells a reader or a screening system anything the name does not.
 */
export function Avatar({
  name,
  className,
}: {
  name: string;
  className?: string;
}) {
  const given = useDocumentPhoto();
  const photo = given && isSafePhotoSource(given) ? given : undefined;
  const upload = usePhotoUpload();
  const editing = useFieldRegistry()?.enabled === true;
  const classes = ['tpl-avatar', className];

  if (upload && editing) {
    return (
      <PhotoSlot
        name={name}
        photo={photo}
        upload={upload}
        className={classes}
      />
    );
  }
  if (photo) classes.push('tpl-avatar--photo');
  return (
    <p className={classes.filter(Boolean).join(' ')} aria-hidden="true">
      {photo ? <PhotoImage src={photo} /> : monogram(name)}
    </p>
  );
}

function PhotoImage({ src }: { src: string }) {
  return <img className="tpl-avatar__img" src={src} alt="" />;
}
