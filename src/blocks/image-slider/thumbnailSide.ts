import type { Device, ImageSliderAttributes } from './types';

type Side = '' | 'left' | 'right';

/**
 * Where the strip of thumbnails stands beside the slider. The only place of
 * this rule in the block. SlideImages.php has the same one for the sizes of the
 * thumbnails.
 *
 * A device without a strip has none at a side either: a marquee, and the
 * devices with more than one row. A vertical slider and slides of natural width
 * can have one. On a phone a column would leave too little room for the image,
 * so the strip stays below.
 *
 * @param attributes                   Block attributes, after withMarquee(),
 *                                     withVertical() and withRows().
 * @param attributes.showThumbnails    Per device. Anything but `true` is off.
 * @param attributes.thumbnailPosition Per device.
 * @return The side on each device, empty for a strip below and for none.
 */
export const sideThumbs = ( {
	showThumbnails,
	thumbnailPosition,
}: Pick<
	ImageSliderAttributes,
	'showThumbnails' | 'thumbnailPosition'
> ): Record< Device, Side > => {
	const sideOn = ( device: Device ): Side => {
		const position = thumbnailPosition?.[ device ];
		return showThumbnails?.[ device ] === true &&
			( position === 'left' || position === 'right' )
			? position
			: '';
	};
	return {
		Desktop: sideOn( 'Desktop' ),
		Tablet: sideOn( 'Tablet' ),
		Mobile: '',
	};
};

/**
 * The classes that styles/_thumb-strip-side.scss reads.
 *
 * @param sides         From sideThumbs().
 * @param sides.Desktop
 * @param sides.Tablet
 * @return Class names with a space before each, or an empty string.
 */
export const sideThumbsClasses = ( {
	Desktop,
	Tablet,
}: Record< Device, Side > ) =>
	( Desktop && ` is-thumbs-${ Desktop }-desktop` ) +
	( Tablet && ` is-thumbs-${ Tablet }-tablet` );
