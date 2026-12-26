import type { ImageSliderAttributes } from './types';

type Values = Partial< ImageSliderAttributes >;

/** The positions where the text stands beside or below the image, not on it. */
const OFF_IMAGE = [ 'below', 'split' ];

/**
 * What each caption position starts with. A group changes with the position as
 * long as it is still at the values the other position gave it.
 */
const GROUPS: { overlay: Values; below: Values }[] = [
	// Light text on a dark bar, or dark text on whatever is behind the slider.
	{
		overlay: {
			imageCaptionColor: '#ffffff',
			imageCaptionNormalBackgroundType: 'classic',
			imageCaptionNormalClassicColor: '#00000075',
		},
		below: {
			imageCaptionColor: '#1e1e1e',
			imageCaptionNormalBackgroundType: 'classic',
			imageCaptionNormalClassicColor: '#00000000',
		},
	},
	// Without Cover there is empty room between a low image and its caption.
	{
		overlay: { imageFit: { Desktop: '', Tablet: '', Mobile: '' } },
		below: { imageFit: { Desktop: 'cover', Tablet: '', Mobile: '' } },
	},
];

/**
 * Whether two values of an attribute are the same.
 *
 * @param one   A string, or an object with one string per device.
 * @param other The value to compare it with.
 * @return True when they are the same.
 */
const isSame = ( one: unknown, other: unknown ): boolean =>
	one && other && typeof one === 'object' && typeof other === 'object'
		? Object.entries( { ...one, ...other } ).every( ( [ key ] ) =>
				isSame(
					( one as Record< string, unknown > )[ key ],
					( other as Record< string, unknown > )[ key ]
				)
		  )
		: one === other;

/**
 * The attributes that change with the caption position, apart from the position
 * itself. What somebody picked stays.
 *
 * @param attributes Block attributes.
 * @param position   The new position.
 * @return The attributes to set, if any.
 */
const captionPositionUpdates = (
	attributes: Values,
	position: string
): Values => {
	const groupOf = ( value?: string ) =>
		OFF_IMAGE.includes( value ?? '' ) ? 'below' : 'overlay';
	const from = groupOf( attributes.imageCaptionPosition );
	const to = groupOf( position );
	if ( from === to ) {
		return {};
	}
	const untouched = GROUPS.filter( ( group ) =>
		Object.entries( group[ from ] ).every( ( [ name, value ] ) =>
			isSame( attributes[ name as keyof Values ], value )
		)
	);
	return Object.assign( {}, ...untouched.map( ( group ) => group[ to ] ) );
};

export default captionPositionUpdates;
