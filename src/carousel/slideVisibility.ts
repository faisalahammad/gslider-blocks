/**
 * Hides the slides that are not in view from assistive technology.
 *
 * A slide counts as in view by the same test that decides whether Tab reaches
 * its links (focusHold.ts). `aria-hidden` and not `inert`: a slide that peeks
 * in at the edge stays clickable.
 */

import type { Swiper } from 'swiper/types';
import { onReducedMotionChange } from '@Utils/animation-utils';
import { isInView, syncReachableSlides } from './focusHold';
import type { SwiperElement } from './types';

/** Marks a slide that was hidden here, so that only those are shown again. */
export const HIDDEN_SLIDE = 'data-gslider-hidden';

/**
 * Hide the slides out of view, and show those in view.
 *
 * @param swiper  Swiper instance.
 * @param focused Element with the focus. Its slide stays shown.
 * @param showAll Whether no slide is hidden.
 */
const syncSlideVisibility = (
	swiper: Swiper,
	focused: Element | null,
	showAll: boolean
) => {
	if ( ! swiper.el || swiper.destroyed ) {
		return;
	}
	const frame = swiper.el.getBoundingClientRect();
	Array.from( swiper.slides ).forEach( ( slide ) => {
		if (
			showAll ||
			isInView( swiper, slide, frame ) ||
			slide.contains( focused )
		) {
			if ( slide.hasAttribute( HIDDEN_SLIDE ) ) {
				slide.removeAttribute( HIDDEN_SLIDE );
				slide.removeAttribute( 'aria-hidden' );
			}
		} else if ( ! slide.hasAttribute( 'aria-hidden' ) ) {
			slide.setAttribute( HIDDEN_SLIDE, '' );
			slide.setAttribute( 'aria-hidden', 'true' );
		}
	} );
};

/**
 * Bind one carousel. Call it after initFocusHold(), so that no link of a
 * hidden slide is in the tab order.
 *
 * @param swiper           Swiper instance.
 * @param sliderContainer  Block wrapper.
 * @param options          Options.
 * @param options.reachAll Called with the Swiper. Returns true
 *                         while no slide may be hidden. Use the
 *                         same function as for initFocusHold().
 */
const initSlideVisibility = (
	swiper: Swiper,
	sliderContainer: HTMLElement,
	{
		reachAll = () => false,
	}: { reachAll?: ( swiper: Swiper ) => boolean } = {}
) => {
	if ( ! swiper?.el || ! sliderContainer ) {
		return;
	}
	const { el }: { el: SwiperElement } = swiper;
	const sync = ( focused?: Element | null ) => {
		const current = el.swiper || swiper;
		const showAll = reachAll( current );
		// The focus can move while the slides do. Both go by the same positions,
		// so no hidden slide keeps a link that Tab reaches.
		syncReachableSlides( current, showAll );
		syncSlideVisibility(
			current,
			// Also when only the window lost the focus.
			focused || el.ownerDocument.activeElement,
			showAll
		);
	};

	let bound: Swiper | null = null;
	const bind = () => {
		if ( ! el.swiper || el.swiper === bound ) {
			return;
		}
		bound = el.swiper;
		bound.on( 'transitionEnd resize slidesLengthChange', () => sync() );
		sync();
	};

	el.addEventListener( 'focusin', ( { target } ) =>
		sync( target as Element )
	);
	el.addEventListener( 'focusout', ( { relatedTarget } ) =>
		sync( relatedTarget as Element | null )
	);

	bind();
	// Turning reduced motion off creates the Swiper again. That listener was
	// registered first, so the new Swiper exists by now.
	onReducedMotionChange( bind );
};

export default initSlideVisibility;
