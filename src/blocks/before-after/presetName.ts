import type { BeforeAfterAttributes } from './types';

/**
 * A stored name, or the fallback for one that is empty or has other signs than
 * lower-case letters, digits and hyphens.
 *
 * @param name     Stored name.
 * @param fallback Name of a block without one.
 * @return The name.
 */
const nameOr = ( name: string | undefined, fallback: string ) =>
	name && /^[a-z0-9-]+$/.test( name ) ? name : fallback;

/**
 * The names of the preset and of the layout of a block. They stay when the preset
 * left the list. Mirrors BeforeAfterRenderer::preset_classes().
 *
 * @param attributes              Block attributes.
 * @param attributes.presetStyle  Stored name of the preset.
 * @param attributes.presetLayout Stored name of the layout.
 * @return The two names.
 */
const presetName = ( {
	presetStyle,
	presetLayout,
}: Partial<
	Pick< BeforeAfterAttributes, 'presetStyle' | 'presetLayout' >
> ) => ( {
	preset: nameOr( presetStyle, 'slider' ),
	layout: nameOr( presetLayout, 'classic' ),
} );

export default presetName;
