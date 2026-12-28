import presetClassicCard, {
	classicCardStyles,
} from './presets/presetClassicCard';
import presetModernOverlay, {
	modernOverlayStyles,
} from './presets/presetModernOverlay';
import presetEditorialSplit, {
	editorialSplitStyles,
} from './presets/presetEditorialSplit';
import presetCinematicHero, {
	cinematicHeroStyles,
} from './presets/presetCinematicHero';
import presetMinimalTypo, {
	minimalTypoStyles,
} from './presets/presetMinimalTypo';
import presetSpotlightCenter, {
	spotlightCenterStyles,
} from './presets/presetSpotlightCenter';
import presetNewsroomStage, {
	newsroomStageStyles,
} from './presets/presetNewsroomStage';
import presetChangelogTimeline, {
	changelogTimelineStyles,
} from './presets/presetChangelogTimeline';
import presetOverlayGrid, {
	overlayGridStyles,
} from './presets/presetOverlayGrid';
import presetMarqueeRow, { marqueeRowStyles } from './presets/presetMarqueeRow';
import presetSplitHero, { splitHeroStyles } from './presets/presetSplitHero';
import presetCoverflow, { coverflowStyles } from './presets/presetCoverflow';
import presetResponsiveGrid, {
	responsiveGridStyles,
} from './presets/presetResponsiveGrid';
import type { Preset, PresetStyles } from './types';

/**
 * Post Carousel Block — Preset Styles Data Object
 *
 * Maps preset slugs to their attribute override objects (used by MCP schema extraction).
 */
export const presetStyles: Record< string, PresetStyles > = {
	'classic-card': classicCardStyles,
	'cinematic-hero': cinematicHeroStyles,
	'modern-overlay': modernOverlayStyles,
	'editorial-split': editorialSplitStyles,
	'split-hero': splitHeroStyles,
	coverflow: coverflowStyles,
	'newsroom-stage': newsroomStageStyles,
	'overlay-grid': overlayGridStyles,
	'spotlight-center': spotlightCenterStyles,
	'marquee-row': marqueeRowStyles,
	'minimal-typo': minimalTypoStyles,
	'changelog-timeline': changelogTimelineStyles,
	'responsive-grid': responsiveGridStyles,
};

/**
 * Post Carousel Block Presets
 *
 * Consumed by @Components/preset-selector in LayoutModePanel and by the
 * toolbar "Card Preset" menu, in this order. The default comes first, and the
 * two-column picker pairs a card design with a photo design in each row, so
 * look-alike presets never sit next to or above each other. Everything else
 * looks presets up by slug, so the order only affects what users see.
 */
export const POST_CAROUSEL_PRESETS: Preset[] = [
	presetClassicCard,
	presetCinematicHero,
	presetModernOverlay,
	presetEditorialSplit,
	presetSplitHero,
	presetCoverflow,
	presetNewsroomStage,
	presetOverlayGrid,
	presetSpotlightCenter,
	presetMarqueeRow,
	presetMinimalTypo,
	presetChangelogTimeline,
	presetResponsiveGrid,
];

export default POST_CAROUSEL_PRESETS;
