/**
 * `@resumekit/react/all-templates`: every template, loaded now.
 *
 * Import it once where a template must render without waiting — server-side
 * rendering, a print bundle, a test suite. In a browser application leave it
 * out: templates load on first use, each with its own stylesheet.
 */
import { registerTemplates } from './registry.js';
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
import { KeystoneDocument } from './templates/keystone/KeystoneDocument.js';
import { MarkerDocument } from './templates/marker/MarkerDocument.js';
import { PlateDocument } from './templates/plate/PlateDocument.js';
import { AuroraDocument } from './templates/aurora/AuroraDocument.js';
import { ForgeDocument } from './templates/forge/ForgeDocument.js';
import { BistroDocument } from './templates/bistro/BistroDocument.js';
import { MatrixDocument } from './templates/matrix/MatrixDocument.js';
import { CampusDocument } from './templates/campus/CampusDocument.js';
import { CivicDocument } from './templates/civic/CivicDocument.js';
import { DuoDocument } from './templates/duo/DuoDocument.js';
import { FrameDocument } from './templates/frame/FrameDocument.js';
import { HaloDocument } from './templates/halo/HaloDocument.js';
import { ReelDocument } from './templates/reel/ReelDocument.js';
import { FernDocument } from './templates/fern/FernDocument.js';
import { BalanceDocument } from './templates/balance/BalanceDocument.js';
import { PassportDocument } from './templates/passport/PassportDocument.js';
import { BlockDocument } from './templates/block/BlockDocument.js';
import { LabDocument } from './templates/lab/LabDocument.js';
import { HavenDocument } from './templates/haven/HavenDocument.js';
import { FoldDocument } from './templates/fold/FoldDocument.js';

registerTemplates({
  harvard: HarvardDocument,
  ivy: IvyDocument,
  classic: ClassicDocument,
  compact: CompactDocument,
  timeline: TimelineDocument,
  modern: ModernDocument,
  stylish: StylishDocument,
  creative: CreativeDocument,
  contemporary: ContemporaryDocument,
  'double-column': DoubleColumnDocument,
  'double-column-logos': DoubleColumnLogosDocument,
  elegant: ElegantDocument,
  'elegant-logos': ElegantLogosDocument,
  polished: PolishedDocument,
  executive: ExecutiveDocument,
  meridian: MeridianDocument,
  cobalt: CobaltDocument,
  crimson: CrimsonDocument,
  engineer: EngineerDocument,
  split: SplitDocument,
  academic: AcademicDocument,
  alta: AltaDocument,
  prism: PrismDocument,
  hipster: HipsterDocument,
  scholar: ScholarDocument,
  portrait: PortraitDocument,
  curve: CurveDocument,
  ledger: LedgerDocument,
  terminal: TerminalDocument,
  poster: PosterDocument,
  tiles: TilesDocument,
  regent: RegentDocument,
  gazette: GazetteDocument,
  sandstone: SandstoneDocument,
  clinic: ClinicDocument,
  'index-grid': IndexGridDocument,
  facet: FacetDocument,
  nord: NordDocument,
  atelier: AtelierDocument,
  blueprint: BlueprintDocument,
  ribbon: RibbonDocument,
  keystone: KeystoneDocument,
  marker: MarkerDocument,
  plate: PlateDocument,
  aurora: AuroraDocument,
  forge: ForgeDocument,
  bistro: BistroDocument,
  matrix: MatrixDocument,
  campus: CampusDocument,
  civic: CivicDocument,
  duo: DuoDocument,
  frame: FrameDocument,
  halo: HaloDocument,
  reel: ReelDocument,
  fern: FernDocument,
  balance: BalanceDocument,
  passport: PassportDocument,
  block: BlockDocument,
  lab: LabDocument,
  haven: HavenDocument,
  fold: FoldDocument,
});
