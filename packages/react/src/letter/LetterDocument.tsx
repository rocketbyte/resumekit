import type { Letter, Watermark } from '@resumekit/schema';
import { useDocumentText } from '../i18n/index.js';
import { markLayers } from '../watermark/WatermarkLayer.js';
import './letter.css';

export interface LetterDocumentProps {
  letter: Letter;
  /** The date line, already written — see `letterDate`. */
  date: string;
  /** Marks laid over the page, drawn as pictures (`watermark/paint.ts`). */
  watermarks?: readonly Watermark[];
}

/**
 * A cover letter as the page it is sent as: US Letter, one-inch margins,
 * business block format. The one definition the letter view on screen and the
 * exported file both draw.
 */
export function LetterDocument({
  letter,
  date,
  watermarks,
}: LetterDocumentProps) {
  const doc = useDocumentText();
  const layers = markLayers(watermarks);
  return (
    <article className="tpl-letter" aria-label={doc.t.letter} lang={doc.locale}>
      {layers && (
        <>
          <div
            className="tpl-watermark tpl-letter__mark"
            aria-hidden="true"
            style={layers}
          />
          <div
            className="tpl-watermark tpl-watermark--print"
            aria-hidden="true"
            style={layers}
          />
        </>
      )}
      <p className="tpl-letter__sender">{letter.signature}</p>
      <p className="tpl-letter__date">{date}</p>
      {letter.recipient && (
        <p className="tpl-letter__recipient">{letter.recipient}</p>
      )}
      <p>{letter.greeting}</p>
      {letter.paragraphs.map((paragraph, i) => (
        <p key={i}>{paragraph}</p>
      ))}
      <p className="tpl-letter__closing">{letter.closing}</p>
      <p className="tpl-letter__signature">{letter.signature}</p>
    </article>
  );
}
