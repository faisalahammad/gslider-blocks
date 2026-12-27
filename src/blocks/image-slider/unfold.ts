import captionPositionUpdates from './captionPosition';
import type { Device, ImageSliderAttributes } from './types';

// One object for each, so that the editor does not take it for a changed setting.
const NO_DEVICE = { Desktop: false, Tablet: false, Mobile: false };
const ONE = { Desktop: 1, Tablet: 1, Mobile: 1 };
const NO_RATIO = { Desktop: 'none', Tablet: 'none', Mobile: 'none' };

/** Doors in view, the open one counts. */
export const DOORS = { min: 2, max: 8, default: 6 };

/** A closed door in pixels: its width, or its height where the doors lie. */
export const CLOSED_SIZE = { min: 48, max: 160, default: 86 };

/** How far a door is open and how much of it is in the row, from 0 to 1. */
export interface DoorState {
	open: number;
	shown: number;
}

/**
 * Whether one picture is open and the others stand beside it as narrow doors.
 * It counts for all devices. The only place of this rule in the block.
 * BlockParser.php and SlideImages.php have the same one.
 *
 * @param attributes              Block attributes.
 * @param attributes.carouselMode Not set in sliders saved before 1.2.5.
 * @return True for the Unfold layout.
 */
export const isUnfold = ( {
	carouselMode,
}: Partial< Pick< ImageSliderAttributes, 'carouselMode' > > ): boolean =>
	carouselMode === 'unfold';

/**
 * The settings the Unfold layout is saved with: those of a slider with one
 * column that rewinds. It is that slider in a version of the plugin without the
 * layout.
 *
 * Columns, rows, effects, a ratio, thumbnails, free drag and a caption beside or
 * below the image have no place in a row of doors. The stored settings stay, for
 * the way back. Call it before the other rules of this kind.
 *
 * @param attributes Block attributes.
 * @return The same object for any other slider.
 */
export const withUnfold = <
	Attributes extends Partial< ImageSliderAttributes >,
>(
	attributes: Attributes
): Attributes => {
	if ( ! isUnfold( attributes ) ) {
		return attributes;
	}
	const { imageCaptionPosition, imageFit, infiniteLoop, rewind } = attributes;
	const isOffImage =
		imageCaptionPosition === 'below' || imageCaptionPosition === 'split';
	return {
		...attributes,
		...( isOffImage && {
			...captionPositionUpdates( attributes, '' ),
			imageCaptionPosition: '',
		} ),
		carouselPerColumn: ONE,
		carouselAutoWidth: NO_DEVICE,
		carouselRows: ONE,
		slidesPerStep: ONE,
		centeredSlides: false,
		centerFewSlides: false,
		carouselEffect: 'slide',
		kenBurnsEffect: 'none',
		freeMode: false,
		carouselDirection: 'horizontal',
		showThumbnails: NO_DEVICE,
		imageAspectRatio: NO_RATIO,
		// A picture that leaves a part of its door empty is no door.
		imageFit: imageFit?.Desktop
			? imageFit
			: { Tablet: '', Mobile: '', ...imageFit, Desktop: 'cover' },
		infiniteLoop: false,
		rewind: !! ( infiniteLoop || rewind ),
	};
};

/**
 * What to save when somebody changes the caption in the Unfold layout.
 *
 * A caption that was beside or below the image has other colors here as long as
 * nobody picked one. The first one that is picked saves the others with it.
 * Otherwise they would jump back to those of the old position.
 *
 * @param attributes Stored block attributes.
 * @param changes    The attributes that change.
 * @return The attributes to set.
 */
export const captionColorsToSave = (
	attributes: Partial< ImageSliderAttributes >,
	changes: Partial< ImageSliderAttributes >
): Partial< ImageSliderAttributes > => {
	if ( ! isUnfold( attributes ) ) {
		return changes;
	}
	const { imageFit: _fit, ...colors } = captionPositionUpdates(
		attributes,
		''
	);
	return Object.keys( changes ).some( ( name ) => name in colors )
		? { ...colors, ...changes }
		: changes;
};

/**
 * The classes of the layout in the editor, where the previewed device decides
 * whether the doors lie, and not the width of the window.
 *
 * @param attributes Block attributes.
 * @param device     The previewed device.
 * @return The classes with a space before each, or an empty string.
 */
export const unfoldPreviewClasses = (
	attributes: Pick< ImageSliderAttributes, 'carouselMode' >,
	device: Device
) =>
	isUnfold( attributes )
		? ` is-mode-unfold is-unfold-${
				device === 'Mobile' ? 'lying' : 'standing'
		  }`
		: '';

const within = (
	value: unknown,
	limits: { min: number; max: number; default: number }
) => {
	const number = Math.round( parseFloat( String( value ) ) );
	return Number.isNaN( number )
		? limits.default
		: Math.min( limits.max, Math.max( limits.min, number ) );
};

/**
 * The doors in view on one device.
 *
 * @param attributes             Block attributes.
 * @param attributes.unfoldDoors
 * @param device                 `Desktop`, `Tablet` or `Mobile`.
 * @param count                  Number of pictures.
 * @return Never more than there are pictures.
 */
export const unfoldDoorsOf = (
	{ unfoldDoors }: Pick< ImageSliderAttributes, 'unfoldDoors' >,
	device: Device,
	count: number
): number =>
	Math.min( within( unfoldDoors?.[ device ], DOORS ), Math.max( 1, count ) );

/**
 * The size of a closed door on one device.
 *
 * @param attributes                  Block attributes.
 * @param attributes.unfoldClosedSize
 * @param device                      `Desktop`, `Tablet` or `Mobile`.
 * @return Pixels.
 */
export const unfoldClosedSizeOf = (
	{ unfoldClosedSize }: Pick< ImageSliderAttributes, 'unfoldClosedSize' >,
	device: Device
): number => within( unfoldClosedSize?.[ device ], CLOSED_SIZE );

/**
 * The first picture in the row while one is open. The open one stays near the
 * middle, and at the edge for the first and the last pictures.
 *
 * @param open  Index of the open picture.
 * @param count Number of pictures.
 * @param doors Doors in view.
 */
const firstInRow = ( open: number, count: number, doors: number ) =>
	Math.max(
		0,
		Math.min( open - Math.floor( ( doors - 1 ) / 2 ), count - doors )
	);

/**
 * Every door at a position of the slider. Between two pictures each value is
 * between those of the two, so the doors fill the row at every moment.
 *
 * @param position Index of the open picture, 1.4 on the way from the second to
 *                 the third.
 * @param count    Number of pictures.
 * @param doors    Doors in view, not more than there are pictures.
 * @return One state for each picture.
 */
export const doorStates = (
	position: number,
	count: number,
	doors: number
): DoorState[] => {
	const at = Math.min( Math.max( position || 0, 0 ), count - 1 );
	const from = Math.floor( at );
	const to = Math.ceil( at );
	const way = at - from;
	const between = ( test: ( open: number ) => boolean ) =>
		( test( from ) ? 1 - way : 0 ) + ( test( to ) ? way : 0 );
	return Array.from( { length: count }, ( _, index ) => ( {
		open: between( ( open ) => open === index ),
		shown: between( ( open ) => {
			const first = firstInRow( open, count, doors );
			return index >= first && index < first + doors;
		} ),
	} ) );
};
