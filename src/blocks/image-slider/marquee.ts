/* eslint-disable import/no-unresolved */
import { canLoop } from '@Carousel/fitColumns';
import { copiesNeeded } from '@Carousel/marqueeFill';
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

/** Slides in view on each device. */
type Columns = ( string | number | undefined )[];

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
 * How many times a marquee repeats its slides to be long enough.
 *
 * @param columns    Slides in view on each device.
 * @param slideCount Number of slides on the page.
 * @return 0 with enough slides.
 */
export const marqueeCopies = ( columns: Columns, slideCount: number ): number =>
	copiesNeeded( slideCount, mostInView( columns ) );

/**
 * Whether the row of a marquee, with its copies, is long enough on every
 * device. Else there would be a hole at its end, and visitors get the standard
 * slider: without slides, or with more columns than the settings offer.
 *
 * @param columns    Slides in view on each device.
 * @param slideCount Number of slides on the page.
 * @return True when the row can go around.
 */
export const fillsMarquee = ( columns: Columns, slideCount: number ): boolean =>
	canLoop(
		mostInView( columns ),
		slideCount * ( marqueeCopies( columns, slideCount ) + 1 )
	);

/**
 * The settings a marquee is saved with: those of a slider with autoplay. It is
 * that slider where motion is not wanted, and view.ts turns it into a marquee
 * everywhere else.
 *
 * What stands on one slide has no place in a row that never stops: effects, the
 * slow zoom, a centred slide, thumbnails, a cursor follower, parallax, and an address that follows the
 * slides. There is no wait for a progress line, and the row is counted in
 * columns, not in slides of natural width. The stored settings stay, for the
 * way back.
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
				carouselAutoWidth: NO_DEVICE,
		  }
		: attributes;
