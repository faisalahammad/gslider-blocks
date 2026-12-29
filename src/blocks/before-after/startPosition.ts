import { START_POSITION } from './position';
import { compareTypeOf, usesFeature } from './compareTypes/features';
import type { BeforeAfterAttributes } from './types';

type Stored = BeforeAfterAttributes[ 'startPosition' ];

/**
 * The start position of one device. The control stores a number as a string.
 *
 * @param stored What the block stores for the device.
 * @param larger Position of the next larger device, for an empty value.
 * @return Whole number from 0 to 100.
 */
const toPosition = ( stored: unknown, larger: number ) => {
	if ( stored === undefined || stored === null || stored === '' ) {
		return larger;
	}
	const isNumber =
		typeof stored === 'number' ||
		( typeof stored === 'string' && /^\d+(\.\d+)?$/.test( stored ) );
	return isNumber && Number( stored ) >= 0 && Number( stored ) <= 100
		? Math.round( Number( stored ) )
		: START_POSITION;
};

/**
 * Where the divider stands at first: the share of the before image on each
 * device, in percent. BeforeAfterRenderer::start_positions() decides the same.
 *
 * @param stored The attribute `startPosition`.
 * @return Whole numbers from 0 to 100.
 */
const startPositions = ( stored?: Partial< Stored > ) => {
	const desktop = toPosition( stored?.Desktop, START_POSITION );
	const tablet = toPosition( stored?.Tablet, desktop );
	const mobile = toPosition( stored?.Mobile, tablet );
	return { desktop, tablet, mobile };
};

/** The dividers of three images: each image has a third of the frame. */
export const THREE_STARTS = { first: 33, second: 67 };

/**
 * The custom properties of the wrapper that hold the start.
 *
 * @param compareType The attribute `compareType`.
 * @param stored      The attribute `startPosition`.
 * @return Name and value of each, or nothing for a type without a start.
 */
export const startProperties = (
	compareType: unknown,
	stored?: Partial< Stored >
): Record< string, string > | undefined => {
	const isThree = compareTypeOf( compareType ) === 'three';
	if ( ! isThree && ! usesFeature( compareType, 'startPosition' ) ) {
		return undefined;
	}
	const { first, second } = THREE_STARTS;
	const { desktop, tablet, mobile } = isThree
		? { desktop: first, tablet: first, mobile: first }
		: startPositions( stored );
	return {
		'--gslider-ba-start-desktop': `${ desktop }%`,
		'--gslider-ba-start-tablet': `${ tablet }%`,
		'--gslider-ba-start-mobile': `${ mobile }%`,
		...( isThree && { '--gslider-ba-position-2': `${ second }%` } ),
	};
};

export default startPositions;
