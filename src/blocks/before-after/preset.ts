/**
 * Before/After Block - the presets
 *
 * The schema of the MCP server is made from this file. It and the files in
 * presets/ import `@wordpress/i18n` and files of the block, nothing else.
 */

import type { Preset, PresetStyles } from './presets/baseStyles';
import presetCase from './presets/presetCase';
import presetCollection from './presets/presetCollection';
import presetFade from './presets/presetFade';
import presetSideBySide from './presets/presetSideBySide';
import presetSlider from './presets/presetSlider';
import presetSpotlight from './presets/presetSpotlight';

/** The preset of a new block, and what the reset button of the picker sets. */
export const DEFAULT_PRESET = 'slider';

/** The presets in the order of the picker and of the toolbar menu, the default first. */
export const BEFORE_AFTER_PRESETS: Preset[] = [
	presetSlider,
	presetFade,
	presetSpotlight,
	presetSideBySide,
	presetCase,
	presetCollection,
];

/** The values of each preset by its name: those of its first layout. */
export const presetStyles: Record< string, PresetStyles > = Object.fromEntries(
	BEFORE_AFTER_PRESETS.map( ( { value, styles } ) => [ value, styles ] )
);
