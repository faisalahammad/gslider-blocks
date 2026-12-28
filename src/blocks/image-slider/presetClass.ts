import type { ImageSliderAttributes } from './types';

const isSlug = ( value?: string ) => /^[a-z0-9-]+$/.test( value ?? '' );

/**
 * The classes of the chosen preset and its layout, for the few rules they have of
 * their own. They are saved, always at the very end of the class string.
 *
 * @param attributes              Block attributes.
 * @param attributes.presetStyle  Slug, empty without a preset.
 * @param attributes.presetLayout Slug, empty for a preset with one layout.
 * @return Each class with a space before it, or an empty string.
 */
const presetClass = ( {
	presetStyle,
	presetLayout,
}: Pick< ImageSliderAttributes, 'presetStyle' > &
	Partial< Pick< ImageSliderAttributes, 'presetLayout' > > ): string => {
	if ( ! isSlug( presetStyle ) ) {
		return '';
	}
	const layout = isSlug( presetLayout )
		? ` has-layout-${ presetLayout }`
		: '';
	return `${ layout } is-preset-${ presetStyle }`;
};

export default presetClass;
