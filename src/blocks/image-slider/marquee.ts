/* eslint-disable import/no-unresolved */
import { canLoop } from '@Carousel/fitColumns';
import { copiesForWidth, copiesNeeded } from '@Carousel/marqueeFill';
import type { ImageSliderAttributes } from './types';

// One object, so that the editor does not take it for a changed setting.
const NO_DEVICE = { Desktop: false, Tablet: false, Mobile: false };

/**
 * Whether the images pass as one row at a steady speed. It counts for all
 * devices. The only place of this rule.
 *
 * @param attributes              Block attributes.
 * @param attributes.carouselMode Not set in sliders saved before 1.2.5.
 * @return True for a marquee.
 */
export const isMarquee = ( {
	carouselMode,
}: Partial< Pick< ImageSliderAttributes, 'carouselMode' > > ): boolean =>
	carouselMode === 'marquee';

/** Slides in view on each device. `auto` where they keep their natural width. */
type Columns = ( string | number | undefined )[];

/** What a row of natural width measures now, in pixels. */
export interface RowSize {
	/** All slides together, without the copies and the gaps. */
	row: number;
	slider: number;
}

/**
 * The most slides a marquee has in view on any device. The row is as long on
 * all of them.
 *
 * @param columns Slides in view on each device.
 * @return Number of slides, also with a part of one.
 */
export const mostInView = ( columns: Columns ): number =>
	Math.max(
		1,
		...columns.map( ( count ) => parseFloat( String( count ) ) || 1 )
	);

/**
 * The width of a row of slides without its gaps.
 *
 * @param slides Slides, which no transform changes.
 */
export const widthOf = ( slides: HTMLElement[] ): number =>
	slides.reduce( ( width, { offsetWidth } ) => width + offsetWidth, 0 );

/**
 * How many times a marquee repeats its slides to be long enough.
 *
 * @param columns    Slides in view on each device.
 * @param slideCount Number of slides on the page.
 * @param size       Only while the slides have their natural width.
 * @return 0 with enough slides.
 */
export const marqueeCopies = (
	columns: Columns,
	slideCount: number,
	size?: RowSize
): number =>
	Math.max(
		copiesNeeded( slideCount, mostInView( columns ) ),
		size ? copiesForWidth( size.row, size.slider ) : 0
	);

/**
 * Whether the row of a marquee, with its copies, is long enough on every
 * device. Else there would be a hole at its end, and visitors get the standard
 * slider: without slides, or with more columns than the settings offer.
 *
 * @param columns    Slides in view on each device.
 * @param slideCount Number of slides on the page.
 * @param size       Only while the slides have their natural width.
 * @return True when the row can go around.
 */
export const fillsMarquee = (
	columns: Columns,
	slideCount: number,
	size?: RowSize
): boolean => {
	const sets = marqueeCopies( columns, slideCount, size ) + 1;
	return (
		canLoop( mostInView( columns ), slideCount * sets ) &&
		// The number of copies has a limit.
		! ( size && copiesForWidth( size.row * sets, size.slider ) )
	);
};

/**
 * The settings a marquee is saved with: those of a slider with autoplay. It is
 * that slider where motion is not wanted, and view.ts turns it into a marquee
 * everywhere else.
 *
 * What stands on one slide has no place in a row that never stops: effects, the
 * slow zoom, a centred slide, thumbnails, a cursor follower, parallax, and an
 * address that follows the slides. There is no wait for a progress line. The
 * stored settings stay, for the way back.
 *
 * @param attributes Block attributes.
 * @return The same object for any other slider.
 */
export const withMarquee = <
	Attributes extends Partial< ImageSliderAttributes >,
>(
	attributes: Attributes
): Attributes =>
	isMarquee( attributes )
		? {
				...attributes,
				autoplay: true,
				pauseOnHover: attributes.marqueePauseOnHover,
				stopOnLastSlide: false,
				showAutoplayProgress: false,
				carouselEffect: 'slide',
				kenBurnsEffect: 'none',
				centeredSlides: false,
				showThumbnails: NO_DEVICE,
				enableCursorFollower: NO_DEVICE,
				enableParallax: false,
				enableHashNavigation: false,
		  }
		: attributes;
