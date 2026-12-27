/**
 * A strip of thumbnails that moves a slider, for blocks that create their own
 * Swiper. Create the strip first, put its Swiper into the settings of the
 * slider as `thumbs: { swiper }`, and then attach the slider.
 */

import type { Swiper, SwiperOptions } from 'swiper/types';
import { CONTAINER_CLASSES } from './olderSwiper';
import { bindThumbStrip } from './thumbStrip';

type ThumbsNavOptions = Pick<
	SwiperOptions,
	'spaceBetween' | 'breakpoints' | 'direction'
>;

const SLIDE = '.swiper-slide';

/**
 * The thumbnails in the order of the page. `strip.slides` keeps an older order
 * until the strip is updated.
 *
 * @param stripElement Element of the strip.
 * @return The thumbnails.
 */
const thumbnailsOf = ( stripElement: Element ) => [
	...stripElement.querySelectorAll( SLIDE ),
];

/**
 * Add what else depends on the direction. Few thumbnails stand in the middle of
 * a row, and at the top of a column. A finger on a column scrolls the page at
 * its first and its last thumbnail.
 *
 * @param breakpoints Swiper values from a width of the window on.
 * @return The same object when no breakpoint has a direction.
 */
const withDirectionValues = ( breakpoints: SwiperOptions[ 'breakpoints' ] ) =>
	Object.values( breakpoints ?? {} ).some( ( { direction } ) => direction )
		? Object.fromEntries(
				Object.entries( breakpoints! ).map( ( [ width, values ] ) => {
					const isColumn = values.direction === 'vertical';
					return [
						width,
						{
							...values,
							centerInsufficientSlides: ! isColumn,
							touchReleaseOnEdges: isColumn,
						},
					];
				} )
		  )
		: breakpoints;

/**
 * Create the Swiper of a thumbnail strip.
 *
 * @param SwiperClass          Swiper constructor.
 * @param stripElement         Element of the strip.
 * @param options              Swiper values of the strip.
 * @param options.spaceBetween Space between the thumbnails.
 * @param options.breakpoints  Values from a width of the window on.
 * @param options.direction    `horizontal` or `vertical`.
 * @return The Swiper and attach(), or null without two thumbnails.
 */
export const createThumbsNav = (
	SwiperClass: new ( element: HTMLElement, options: SwiperOptions ) => Swiper,
	stripElement: HTMLElement | null | undefined,
	{
		spaceBetween,
		breakpoints,
		direction = 'horizontal',
	}: ThumbsNavOptions = {}
) => {
	if ( ! stripElement || thumbnailsOf( stripElement ).length < 2 ) {
		return null;
	}

	const strip = new SwiperClass( stripElement, {
		...CONTAINER_CLASSES,
		slidesPerView: 'auto',
		direction,
		spaceBetween,
		breakpoints: withDirectionValues( breakpoints ),
		watchSlidesProgress: true,
		centerInsufficientSlides: true,
		// A thumbnail is a button with its own name. Swiper would make it a
		// group with a name such as "1 / 6".
		a11y: {
			slideRole: '',
			slideLabelMessage: '',
			wrapperLiveRegion: false,
		},
	} );
	let current: Swiper | undefined;

	const markCurrent = ( main: Swiper ) => {
		if ( main !== current || main.destroyed || strip.destroyed ) {
			return;
		}
		thumbnailsOf( stripElement ).forEach( ( thumbnail, index ) => {
			if ( index === main.realIndex ) {
				thumbnail.setAttribute( 'aria-current', 'true' );
			} else {
				thumbnail.removeAttribute( 'aria-current' );
			}
		} );
	};

	// A button also sends a click for Enter and Space.
	stripElement.addEventListener( 'click', ( event ) => {
		// Swiper prevents the click at the end of a drag.
		if (
			! current ||
			current.destroyed ||
			strip.destroyed ||
			event.defaultPrevented
		) {
			return;
		}
		const thumbnail = ( event.target as Element ).closest( SLIDE );
		const index = thumbnail
			? thumbnailsOf( stripElement ).indexOf( thumbnail )
			: -1;
		if ( index < 0 || index === current.realIndex ) {
			return;
		}
		if ( current.params.loop ) {
			current.slideToLoop( index );
		} else {
			current.slideTo( index );
		}
	} );

	/**
	 * Tie the strip to a slider. Call it again when the slider is re-created.
	 *
	 * @param main Swiper of the slider, created with this strip as its thumbs.
	 */
	const attach = ( main: Swiper ) => {
		if ( main === current || main.destroyed || strip.destroyed ) {
			return;
		}
		current = main;
		// Each slider adds a listener to the strip and leaves it there when it
		// is destroyed, where it throws. The click above does the same work.
		strip.off( 'tap' );
		bindThumbStrip( main, strip );
		const sync = () => markCurrent( main );
		(
			[
				'slideChange',
				'update',
				'resize',
				'breakpoint',
				'observerUpdate',
			] as const
		 ).forEach( ( event ) => main.on( event, sync ) );
		sync();
	};

	return { swiper: strip, attach };
};
