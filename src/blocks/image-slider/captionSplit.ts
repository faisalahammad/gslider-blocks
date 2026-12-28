import { isLineup } from './lineup';
import { isMosaic } from './mosaic';
import { isTaper } from './taper';
import type { Device, ImageSliderAttributes } from './types';

/** The attributes the split layout depends on. */
type SplitAttributes = Pick<
	ImageSliderAttributes,
	| 'imageCaptionPosition'
	| 'imageCaptionSplitImageSide'
	| 'imageCaptionSplitStack'
	| 'imageCaptionSplitWidth'
	| 'carouselAutoWidth'
	| 'carouselEffect'
>;

/** The panel width in percent of the slide: its limits, and without a value. */
export const PANEL_WIDTH = { min: 20, max: 70, default: 50 };

/**
 * Whether the text stands in a panel beside the image, on some device at least.
 *
 * @param attributes                      Block attributes.
 * @param attributes.imageCaptionPosition
 * @return True for the split layout.
 */
export const isSplit = ( {
	imageCaptionPosition,
}: Pick< ImageSliderAttributes, 'imageCaptionPosition' > ) =>
	imageCaptionPosition === 'split';

/**
 * Why the text stands below the image on one device of a split layout. The only
 * place of this rule in the block.
 *
 * A slide of natural width is as wide as its image, which leaves no room beside
 * it. The effects Lineup, Mosaic and Taper cut each image to its place, so the
 * text is below it. Everything else works with both places: several columns or
 * rows, a marquee, a vertical slider, any other effect and the thumbnails.
 *
 * @param attributes                        Block attributes, after withMarquee()
 *                                          and withVertical().
 * @param attributes.carouselAutoWidth
 * @param attributes.carouselEffect
 * @param attributes.imageCaptionSplitStack
 * @param device                            `Desktop`, `Tablet` or `Mobile`.
 * @return The reason, or an empty string where they stand side by side.
 */
export const stackReason = (
	{
		carouselAutoWidth,
		carouselEffect,
		imageCaptionSplitStack,
	}: Pick<
		SplitAttributes,
		'carouselAutoWidth' | 'carouselEffect' | 'imageCaptionSplitStack'
	>,
	device: Device
): '' | 'natural-width' | 'lineup' | 'mosaic' | 'taper' | 'chosen' => {
	if ( carouselAutoWidth?.[ device ] === true ) {
		return 'natural-width';
	}
	if ( isLineup( { carouselEffect } ) ) {
		return 'lineup';
	}
	if ( isMosaic( { carouselEffect } ) ) {
		return 'mosaic';
	}
	if ( isTaper( { carouselEffect } ) ) {
		return 'taper';
	}
	return device === 'Mobile' ||
		( device === 'Tablet' && imageCaptionSplitStack === 'tablet' )
		? 'chosen'
		: '';
};

/**
 * The width of the panel on one device.
 *
 * @param attributes                        Block attributes.
 * @param attributes.imageCaptionSplitWidth
 * @param device                            `Desktop`, `Tablet` or `Mobile`.
 * @return A whole number of percent.
 */
export const panelWidth = (
	{
		imageCaptionSplitWidth,
	}: Pick< SplitAttributes, 'imageCaptionSplitWidth' >,
	device: Device
) => {
	const width = Math.round(
		parseFloat( String( imageCaptionSplitWidth?.[ device ] ) )
	);
	return width >= PANEL_WIDTH.min && width <= PANEL_WIDTH.max
		? width
		: PANEL_WIDTH.default;
};

const sideClass = ( { imageCaptionSplitImageSide }: SplitAttributes ) =>
	imageCaptionSplitImageSide === 'end' ? ' is-caption-split-reverse' : '';

/**
 * The options of the layout, for _caption-position.scss. They are saved.
 *
 * @param attributes Block attributes, after withMarquee() and withVertical().
 * @return The classes with a space before each, or an empty string.
 */
export const splitClasses = ( attributes: SplitAttributes ) =>
	isSplit( attributes )
		? `${ sideClass( attributes ) }${
				stackReason( attributes, 'Tablet' )
					? ' is-caption-split-stack-tablet'
					: ''
		  }${
				stackReason( attributes, 'Desktop' )
					? ' is-caption-split-stack-desktop'
					: ''
		  }`
		: '';

/**
 * The classes of a split layout in the editor. The canvas can be narrower than
 * the previewed device, so they name the layout of that device, and no media
 * query decides.
 *
 * @param attributes Block attributes, after withMarquee() and withVertical().
 * @param device     The previewed device.
 * @return The classes with a space before each.
 */
export const splitPreviewClasses = (
	attributes: SplitAttributes,
	device: Device
) =>
	stackReason( attributes, device )
		? ' is-caption-below'
		: ` is-caption-split-beside${ sideClass( attributes ) }`;

/**
 * The panel width of the previewed device, for the wrapper in the editor.
 *
 * @param attributes Block attributes.
 * @param device     The previewed device.
 * @return CSS custom property, or nothing without the layout.
 */
export const splitProperties = (
	attributes: SplitAttributes,
	device: Device
): Record< string, string > =>
	isSplit( attributes )
		? {
				'--gslider-caption-split-width': `${ panelWidth(
					attributes,
					device
				) }%`,
		  }
		: {};
