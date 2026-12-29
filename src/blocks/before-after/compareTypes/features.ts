/**
 * What each type of comparison uses. The inspector hides the settings of the
 * rest, and the page has no class for them; their stored values stay.
 *
 * PHP has the same list in includes/Blocks/BeforeAfter/CompareType.php. Both are
 * tested against `test/fixtures/compareTypes.json`.
 */

/**
 * `hover`: the comparison follows the mouse, one way of `moveOn`.
 * `labelPlace`: when and where the labels show on the picture.
 * `expand`: a button opens the comparison large. Side by Side has two pictures and
 * nothing to move: on a phone they would hardly get larger.
 * `hero`: the content of a case can lie over the picture. The other types have
 * buttons or a track around it, two pictures, two handles, or a lens that goes
 * everywhere.
 * `video`: two video files can take the place of the images. Only where the two
 * images share one frame that the divider cuts or blends: nothing else is needed.
 */
export const FEATURES = [
	'startPosition',
	'direction',
	'swapSides',
	'handle',
	'moveOn',
	'hover',
	'movement',
	'labelPlace',
	'expand',
	'hero',
	'video',
] as const;

type Feature = ( typeof FEATURES )[ number ];

export type CompareType =
	| 'wipe'
	| 'fade'
	| 'switch'
	| 'diagonal'
	| 'curve'
	| 'three'
	| 'sideBySide'
	| 'spotlight'
	| 'filter';

const USES: Record< CompareType, readonly Feature[] > = {
	wipe: FEATURES,
	fade: [ 'startPosition', 'moveOn', 'hover', 'movement', 'expand', 'video' ],
	switch: [ 'labelPlace', 'expand' ],
	diagonal: FEATURES,
	curve: FEATURES,
	three: [
		'direction',
		'swapSides',
		'handle',
		'moveOn',
		'labelPlace',
		'expand',
	],
	sideBySide: [ 'swapSides' ],
	spotlight: [ 'expand' ],
	// The before side is made from the after image.
	filter: FEATURES.filter( ( feature ) => feature !== 'video' ),
};

/** The names of all types. */
export const COMPARE_TYPES = Object.keys( USES ) as CompareType[];

/** `sideBySide` becomes `side-by-side`. */
type Kebab< Name extends string > =
	Name extends `${ infer First }${ infer Rest }`
		? `${ First extends Lowercase< First >
				? First
				: `-${ Lowercase< First > }` }${ Kebab< Rest > }`
		: Name;

/** The class of each type, for lists that must not leave one out. */
export type TypeClass = `is-type-${ Kebab< CompareType > }`;

/**
 * The type of a block.
 *
 * @param stored The attribute `compareType`.
 * @return The type, `wipe` for a value that is none.
 */
export const compareTypeOf = ( stored: unknown ): CompareType =>
	COMPARE_TYPES.find( ( type ) => type === stored ) ?? 'wipe';

/**
 * The class of the wrapper, by which the script and the stylesheet know the type.
 *
 * @param type Name of a type.
 * @return Class name.
 */
export const typeClass = ( type: string ) =>
	`is-type-${ type.replace(
		/[A-Z]/g,
		( letter ) => `-${ letter.toLowerCase() }`
	) }`;

/**
 * Whether a block uses a setting.
 *
 * @param stored  The attribute `compareType`.
 * @param feature Name of the setting.
 * @return False when its type leaves the setting out.
 */
export const usesFeature = ( stored: unknown, feature: Feature ) =>
	USES[ compareTypeOf( stored ) ].includes( feature );

/**
 * Whether a block shows the labels. In a Spotlight, a label in a corner would
 * name the wrong image.
 *
 * @param stored The attribute `compareType`.
 * @return False for a type without labels.
 */
export const hasLabels = ( stored: unknown ) =>
	compareTypeOf( stored ) !== 'spotlight';
