/**
 * Links to single slides. A slide with a `data-hash` opens with that hash in
 * the address, and the address follows the slides.
 *
 * Swiper's own `hashNavigation` is not used: it writes `#null` for a slide
 * without a hash, and goes to the first slide for a hash it does not know.
 */

import { prefersReducedMotion } from '@Utils/animation-utils';
import { columnOf, rowsInView } from './gridColumns';
import type { Swiper } from 'swiper/types';

/**
 * Clean a hash.
 *
 * @param value Text, such as `#My Photo 4!`.
 * @return Lower-case letters, digits and single hyphens, such as `my-photo-4`.
 */
export const cleanSlideHash = ( value: string = '' ) =>
	value
		.toLowerCase()
		.replace( /[^a-z0-9]+/g, '-' )
		.replace( /^-|-$/g, '' );

const pageHash = () => window.location.hash.slice( 1 );

/**
 * The slide of a slider that the address names.
 *
 * @param swiper        Swiper instance.
 * @param swiper.slides
 * @return Its position, or -1. A hash of something else on the page gives -1.
 */
const namedSlide = ( { slides }: Swiper ) => {
	const hash = pageHash();
	return hash
		? Array.from( slides ).findIndex(
				( { dataset } ) => dataset.hash === hash
		  )
		: -1;
};

/**
 * Change the address without a new entry in the history.
 *
 * @param hash New hash, or an empty text for none.
 */
const replaceHash = ( hash: string ) => {
	const url = new URL( window.location.href );
	url.hash = hash;
	window.history.replaceState( window.history.state, '', url );
};

/**
 * Bind one slider. Call it for every new Swiper, also for one that is created
 * again on the same element.
 *
 * @param swiper Swiper instance, whose slides have a `data-hash` or none.
 */
export const bindSlideHash = ( swiper: Swiper ) => {
	let isFollowing = false;

	/**
	 * Go to the slide in the address.
	 *
	 * @param speed Length of the transition, or the one of the slider.
	 */
	const follow = ( speed?: number ) => {
		const index = namedSlide( swiper );
		if ( index < 0 ) {
			return;
		}
		// With several slides in view the active one can be another one. The
		// address keeps the slide it names then. A loop moves in the next frame.
		isFollowing = true;
		if ( swiper.params.loop ) {
			// A loop moves the slides, so their position says nothing.
			swiper.slideToLoop(
				Number( swiper.slides[ index ].dataset.swiperSlideIndex ),
				speed
			);
		} else {
			swiper.slideTo( columnOf( swiper, index ), speed );
		}
		window.requestAnimationFrame( () => {
			isFollowing = false;
		} );
	};

	const onHashChange = () => follow();

	swiper.on( 'slideChange', () => {
		if ( isFollowing ) {
			return;
		}
		// With rows the first slide of the column.
		const active = swiper.activeIndex * rowsInView( swiper );
		const hash = swiper.slides[ active ]?.dataset.hash ?? '';
		if ( hash ? hash !== pageHash() : namedSlide( swiper ) >= 0 ) {
			replaceHash( hash );
		}
	} );
	window.addEventListener( 'hashchange', onHashChange );
	swiper.on( 'destroy', () =>
		window.removeEventListener( 'hashchange', onHashChange )
	);

	follow( 0 );
};

/**
 * Bring the slider into view when the page was opened with the link of one of
 * its slides. The browser does not do it, as the hash is no ID. On a reload and
 * on the way back it returns to where the visitor was, so nothing is done then.
 *
 * @param swiper      Swiper instance.
 * @param containerEl Element around the slider.
 */
export const revealHashedSlide = (
	swiper: Swiper,
	containerEl: HTMLElement
) => {
	if ( namedSlide( swiper ) < 0 ) {
		return;
	}
	const [ visit ] = window.performance.getEntriesByType(
		'navigation'
	) as PerformanceNavigationTiming[];
	if ( visit && visit.type !== 'navigate' ) {
		return;
	}
	containerEl.scrollIntoView( {
		block: 'center',
		behavior: prefersReducedMotion() ? 'instant' : 'smooth',
	} );
};
