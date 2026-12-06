import type { ComponentType } from 'react';
import type { ResumeObject, TemplateId } from '@resumekit/schema';
import { EditableText } from './nodes/EditableText.js';
import { EditableBulletList } from './nodes/EditableBulletList.js';
import { EditableInlineList } from './nodes/EditableInlineList.js';
import { HarvardDocument } from './templates/harvard/HarvardDocument.js';
import { IvyDocument } from './templates/ivy/IvyDocument.js';
import { ClassicDocument } from './templates/classic/ClassicDocument.js';
import { CompactDocument } from './templates/compact/CompactDocument.js';
import { TimelineDocument } from './templates/timeline/TimelineDocument.js';
import { ModernDocument } from './templates/modern/ModernDocument.js';
import { StylishDocument } from './templates/stylish/StylishDocument.js';
import { CreativeDocument } from './templates/creative/CreativeDocument.js';
import { ContemporaryDocument } from './templates/contemporary/ContemporaryDocument.js';
import { DoubleColumnDocument } from './templates/double-column/DoubleColumnDocument.js';
import { DoubleColumnLogosDocument } from './templates/double-column-logos/DoubleColumnLogosDocument.js';
import { ElegantDocument } from './templates/elegant/ElegantDocument.js';
import { ElegantLogosDocument } from './templates/elegant-logos/ElegantLogosDocument.js';
import { PolishedDocument } from './templates/polished/PolishedDocument.js';
import { ExecutiveDocument } from './templates/executive/ExecutiveDocument.js';
import { MeridianDocument } from './templates/meridian/MeridianDocument.js';
import { CobaltDocument } from './templates/cobalt/CobaltDocument.js';
import { CrimsonDocument } from './templates/crimson/CrimsonDocument.js';
import { EngineerDocument } from './templates/engineer/EngineerDocument.js';
import { SplitDocument } from './templates/split/SplitDocument.js';
import { AcademicDocument } from './templates/academic/AcademicDocument.js';
import { AltaDocument } from './templates/alta/AltaDocument.js';
import { PrismDocument } from './templates/prism/PrismDocument.js';
import { HipsterDocument } from './templates/hipster/HipsterDocument.js';
import { ScholarDocument } from './templates/scholar/ScholarDocument.js';
import { PortraitDocument } from './templates/portrait/PortraitDocument.js';
import { CurveDocument } from './templates/curve/CurveDocument.js';
import { LedgerDocument } from './templates/ledger/LedgerDocument.js';
import { TerminalDocument } from './templates/terminal/TerminalDocument.js';
import { PosterDocument } from './templates/poster/PosterDocument.js';
import { TilesDocument } from './templates/tiles/TilesDocument.js';
import { RegentDocument } from './templates/regent/RegentDocument.js';
import { GazetteDocument } from './templates/gazette/GazetteDocument.js';
import { SandstoneDocument } from './templates/sandstone/SandstoneDocument.js';
import { ClinicDocument } from './templates/clinic/ClinicDocument.js';
import { IndexGridDocument } from './templates/index-grid/IndexGridDocument.js';
import { FacetDocument } from './templates/facet/FacetDocument.js';
import { NordDocument } from './templates/nord/NordDocument.js';
import { AtelierDocument } from './templates/atelier/AtelierDocument.js';
import { BlueprintDocument } from './templates/blueprint/BlueprintDocument.js';
import { RibbonDocument } from './templates/ribbon/RibbonDocument.js';
import './nodes/template-node.css';

/**
 * A template's renderer: the document component, plus the Craft.js resolver that
 * can reconstruct its node tree.
 *
 * Adding a template is one entry here and one document file — everything else
 * (the editor, the overlay, the save path, the print rules) is template-agnostic
 * by construction. `registry.spec.ts` asserts this map and `TEMPLATES` in
 * `@resumekit/schema` name exactly the same templates, so a catalog entry with no
 * renderer, or a renderer no catalog knows about, fails the suite.
 */
/**
 * What every template's document component accepts: the resume, and nothing
 * else. Presentation arrives by context, because Craft node props are frozen at
 * mount — see `presentation-context.tsx`.
 */
export interface TemplateDocumentProps {
  resume: ResumeObject;
}

export interface TemplateRenderer {
  Document: ComponentType<TemplateDocumentProps>;
}

export const TEMPLATE_RENDERERS: Record<TemplateId, TemplateRenderer> = {
  harvard: { Document: HarvardDocument },
  ivy: { Document: IvyDocument },
  classic: { Document: ClassicDocument },
  compact: { Document: CompactDocument },
  timeline: { Document: TimelineDocument },
  modern: { Document: ModernDocument },
  stylish: { Document: StylishDocument },
  creative: { Document: CreativeDocument },
  contemporary: { Document: ContemporaryDocument },
  'double-column': { Document: DoubleColumnDocument },
  'double-column-logos': { Document: DoubleColumnLogosDocument },
  elegant: { Document: ElegantDocument },
  'elegant-logos': { Document: ElegantLogosDocument },
  polished: { Document: PolishedDocument },
  executive: { Document: ExecutiveDocument },
  meridian: { Document: MeridianDocument },
  cobalt: { Document: CobaltDocument },
  crimson: { Document: CrimsonDocument },
  engineer: { Document: EngineerDocument },
  split: { Document: SplitDocument },
  academic: { Document: AcademicDocument },
  alta: { Document: AltaDocument },
  prism: { Document: PrismDocument },
  hipster: { Document: HipsterDocument },
  scholar: { Document: ScholarDocument },
  portrait: { Document: PortraitDocument },
  curve: { Document: CurveDocument },
  ledger: { Document: LedgerDocument },
  terminal: { Document: TerminalDocument },
  poster: { Document: PosterDocument },
  tiles: { Document: TilesDocument },
  regent: { Document: RegentDocument },
  gazette: { Document: GazetteDocument },
  sandstone: { Document: SandstoneDocument },
  clinic: { Document: ClinicDocument },
  'index-grid': { Document: IndexGridDocument },
  facet: { Document: FacetDocument },
  nord: { Document: NordDocument },
  atelier: { Document: AtelierDocument },
  blueprint: { Document: BlueprintDocument },
  ribbon: { Document: RibbonDocument },
};

/**
 * The editable field components, for the test that no field accepts a
 * presentational prop.
 *
 * A list rather than a resolver: there is no library to resolve a name for any
 * more (`retire-craftjs`), but the RULE those nodes are held to survives the
 * mechanism — a field may carry `bold`, `align`, `ink` and `href` from the
 * catalog, and never a style, a class or a dimension.
 */
export const REGISTERED_NODES: [string, unknown][] = [
  ['EditableText', EditableText],
  ['EditableBulletList', EditableBulletList],
  ['EditableInlineList', EditableInlineList],
];
