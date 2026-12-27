import { hasRoomToLoop, makeRoomForSlide } from '@Carousel/autoWidth';
import { activeBreakpoint } from '@Carousel/fitColumns';
import type { Swiper, SwiperOptions } from 'swiper/types';

/**
 * Let a row of slides of natural width rewind where it is too short to loop.
 * It is measured, so only while the window shows such a row. The other devices
 * with natural width follow, and the row does not loop again.
 *
 * @param swiperEl The `.swiper` element.
 * @param settings Swiper settings, whose breakpoints each say whether to loop.
 *                 The breakpoints are changed.
 * @return True when they changed.
 */
export const fitNaturalWidth = (
	swiperEl: HTMLElement,
	settings: SwiperOptions
): boolean => {
	const { breakpoints } = settings;
	const active = activeBreakpoint( breakpoints, window.innerWidth );
	if (
		! active.loop ||
		active.slidesPerView !== 'auto' ||
		hasRoomToLoop( swiperEl, settings )
	) {
		return false;
	}
	Object.values( breakpoints! ).forEach( ( breakpoint ) => {
		if ( breakpoint.slidesPerView === 'auto' ) {
			breakpoint.loop = false;
			breakpoint.rewind = true;
		}
	} );
	return true;
};

/**
 * Measure the row again when the slider has another width, and when an image
 * whose shape was not known has loaded.
 *
 * @param swiper Swiper instance.
 */
export const keepNaturalWidthFitted = ( swiper: Swiper ) => {
	const { el, params } = swiper;
	if (
		! Object.values( params.breakpoints ?? {} ).some(
			( { loop, slidesPerView } ) => loop && slidesPerView === 'auto'
		)
	) {
		return;
	}
	makeRoomForSlide( swiper );

	const fit = () => {
		const { direction, slidesPerView, spaceBetween } = activeBreakpoint(
			params.breakpoints,
			window.innerWidth
		);
		if ( direction && direction !== params.direction ) {
			// Slides that still stand one above the other are no row. Swiper is
			// about to change the direction, and they are measured then.
			return false;
		}
		if ( slidesPerView === 'auto' ) {
			// Swiper is about to remove the width of the columns and to set the
			// gap of this screen itself. The row is measured before that.
			const gap = `${ parseFloat( String( spaceBetween ) ) || 0 }px`;
			Array.from( swiper.slides ).forEach( ( { style } ) => {
				if ( params.slidesPerView !== 'auto' ) {
					style.width = '';
				}
				if ( style.marginRight ) {
					style.marginRight = gap;
				}
				if ( style.marginLeft ) {
					style.marginLeft = gap;
				}
			} );
		}
		const hasChanged = fitNaturalWidth( el, params );
		if ( hasChanged ) {
			swiper.currentBreakpoint = undefined;
		}
		return hasChanged;
	};

	// Swiper applies its breakpoints right after this event.
	swiper.on( 'beforeResize', fit );
	if (
		Object.values( params.breakpoints ?? {} ).some(
			( { direction } ) => direction === 'vertical'
		)
	) {
		// The slides stand side by side now, and have no gap yet.
		swiper.on( 'changeDirection', () => {
			if ( swiper.isHorizontal() ) {
				Array.from( swiper.slides ).forEach( ( { style } ) => {
					style.marginBottom = '';
					style[ swiper.rtl ? 'marginLeft' : 'marginRight' ] = '0px';
				} );
				fit();
			}
		} );
	}

	el.addEventListener(
		'load',
		() => {
			if ( ! swiper.destroyed && fit() ) {
				// Turns the loop off while the slides can still be put back.
				swiper.loopDestroy();
				swiper.setBreakpoint();
			}
		},
		true
	);
};
