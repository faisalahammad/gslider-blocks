/**
 * Image Slider Block - the presets
 *
 * The schema of the MCP server is made from this file. It and the files in
 * presets/ import `@wordpress/i18n` and files of the block, nothing else.
 */

import type { Preset, PresetStyles } from './presets/baseStyles';
import presetArches, { archesStyles } from './presets/presetArches';
import presetClassic, { classicStyles } from './presets/presetClassic';
import presetCoverflow, { coverflowStyles } from './presets/presetCoverflow';
import presetFilmstrip, { filmstripStyles } from './presets/presetFilmstrip';
import presetFramed, { framedStyles } from './presets/presetFramed';
import presetGalleryGrid, {
	galleryGridStyles,
} from './presets/presetGalleryGrid';
import presetHero, { heroStyles } from './presets/presetHero';
import presetNextUp, { nextUpStyles } from './presets/presetNextUp';
import presetPanorama, { panoramaStyles } from './presets/presetPanorama';
import presetStack, { stackStyles } from './presets/presetStack';
import presetStandard, { standardStyles } from './presets/presetStandard';
import presetThumbnails, { thumbnailsStyles } from './presets/presetThumbnails';
import presetUnfold, { unfoldStyles } from './presets/presetUnfold';

/** The look of a new slider, and what the reset button of the picker sets. */
export const DEFAULT_PRESET = 'standard';

/** The values of each preset by its slug. Slugs never change: posts save them. */
export const presetStyles: Record< string, PresetStyles > = {
	standard: standardStyles,
	classic: classicStyles,
	hero: heroStyles,
	thumbnails: thumbnailsStyles,
	'gallery-grid': galleryGridStyles,
	arches: archesStyles,
	framed: framedStyles,
	stack: stackStyles,
	coverflow: coverflowStyles,
	filmstrip: filmstripStyles,
	panorama: panoramaStyles,
	'next-up': nextUpStyles,
	unfold: unfoldStyles,
};

/**
 * The presets in the order of the picker: the default, those that look least
 * like any other slider, the everyday ones, then those for a special subject.
 * Two that look alike are never side by side or one above the other.
 */
export const IMAGE_SLIDER_PRESETS: Preset[] = [
	presetStandard,
	presetHero,
	presetNextUp,
	presetUnfold,
	presetClassic,
	presetThumbnails,
	presetCoverflow,
	presetArches,
	presetFramed,
	presetGalleryGrid,
	presetStack,
	presetPanorama,
	presetFilmstrip,
];
