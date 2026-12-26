/* eslint-disable import/no-unresolved */
import { canLoop } from '@Carousel/fitColumns';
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

/**
 * Whether a marquee has enough slides on every device. With fewer there would
 * be a hole at the end of the row, and visitors get the standard slider.
 *
 * @param columns    Slides in view on each device.
 * @param slideCount Number of slides on the page.
 * @return True when the row can go around.
 */
export const fillsMarquee = (
	columns: ( string | number | undefined )[],
	slideCount: number
): boolean =>
	columns.every( ( count ) => canLoop( count as number, slideCount ) );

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
