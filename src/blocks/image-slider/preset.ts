/**
 * Image Slider Block - the presets
 *
 * The schema of the MCP server is made from this file. It and the files in
 * presets/ import `@wordpress/i18n` and files of the block, nothing else.
 */

import type { Preset, PresetStyles } from './presets/baseStyles';
import presetArches, { archesStyles } from './presets/presetArches';
import presetClassic, { classicStyles } from './presets/presetClassic';
import presetContents, { contentsStyles } from './presets/presetContents';
import presetCoverflow, { coverflowStyles } from './presets/presetCoverflow';
import presetFilmstrip, { filmstripStyles } from './presets/presetFilmstrip';
import presetFramed, { framedStyles } from './presets/presetFramed';
import presetGalleryGrid, {
	galleryGridStyles,
} from './presets/presetGalleryGrid';
import presetHero, { heroStyles } from './presets/presetHero';
import presetHorizon, { horizonStyles } from './presets/presetHorizon';
import presetMarquee, { marqueeStyles } from './presets/presetMarquee';
import presetNextUp, { nextUpStyles } from './presets/presetNextUp';
import presetSplit, { splitStyles } from './presets/presetSplit';
import presetStack, { stackStyles } from './presets/presetStack';
import presetStandard, { standardStyles } from './presets/presetStandard';
import presetTheatre, { theatreStyles } from './presets/presetTheatre';
import presetThumbnails, { thumbnailsStyles } from './presets/presetThumbnails';
import presetUnfold, { unfoldStyles } from './presets/presetUnfold';

/** The look of a new slider, and what the reset button of the picker sets. */
export const DEFAULT_PRESET = 'standard';

/** The values of each preset by its slug. Slugs never change: posts save them. */
export const presetStyles: Record< string, PresetStyles > = {
	standard: standardStyles,
	classic: classicStyles,
	hero: heroStyles,
	theatre: theatreStyles,
	split: splitStyles,
	thumbnails: thumbnailsStyles,
	'gallery-grid': galleryGridStyles,
	arches: archesStyles,
	framed: framedStyles,
	stack: stackStyles,
	coverflow: coverflowStyles,
	filmstrip: filmstripStyles,
	marquee: marqueeStyles,
	horizon: horizonStyles,
	'next-up': nextUpStyles,
	contents: contentsStyles,
	unfold: unfoldStyles,
};

/** The presets in the order of the picker. The default comes first. */
export const IMAGE_SLIDER_PRESETS: Preset[] = [
	presetStandard,
	presetClassic,
	presetHero,
	presetTheatre,
	presetSplit,
	presetThumbnails,
	presetGalleryGrid,
	presetArches,
	presetFramed,
	presetStack,
	presetCoverflow,
	presetFilmstrip,
	presetMarquee,
	presetHorizon,
	presetNextUp,
	presetContents,
	presetUnfold,
];
