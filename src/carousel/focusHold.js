/**
 * Keyboard use of a carousel on the page.
 *
 * - Autoplay, and the marquee, hold while keyboard focus is inside the
 *   carousel and restart when focus leaves, unless the visitor paused them
 *   with the play/pause button (WCAG 2.2.2). Pressing play restarts them
 *   at once. Mouse clicks on the arrows do not hold them: only focus that
 *   the browser shows as keyboard focus (`:focus-visible`) does.
 * - Links and buttons in slides that are off screen are taken out of the tab
 *   order and put back when their slide comes into view, so Tab never lands
 *   on something the visitor cannot see. Their markup, pointer clicks and
 *   screen reader reading are left as they are, so a slide that peeks in at
 *   the edge stays clickable and nothing shifts.
 */

import { onReducedMotionChange } from '@Utils/animation-utils';
import getMotionControl from './motionControl';

/** Elements a keyboard reaches. */
const FOCUSABLE =
	'a[href], button, input, select, textarea, iframe, [tabindex], [contenteditable="true"]';

/** Attribute that keeps the tabindex an element had before it was hidden. */
const SAVED_TABINDEX = 'data-gslider-tabindex';

/** Effects that stack the slides, so only the active slide is in view. */
const STACKED_EFFECTS = [ 'fade', 'cube', 'flip', 'cards' ];

/**
 * Whether a slide is in view: at least half of it inside the carousel.
 *
 * @param {Object}      swiper Swiper instance.
 * @param {HTMLElement} slide  Slide element.
 * @param {DOMRect}     frame  Rectangle of the carousel.
 * @return {boolean} True when the slide is in view.
 */
const isInView = ( swiper, slide, frame ) => {
	if ( STACKED_EFFECTS.includes( swiper.params.effect ) ) {
		return slide.classList.contains( 'swiper-slide-active' );
	}
	const box = slide.getBoundingClientRect();
	const horizontal = swiper.isHorizontal();
	const start = horizontal ? box.left : box.top;
	const end = horizontal ? box.right : box.bottom;
	const size = end - start;
	if ( size <= 0 ) {
		return false;
	}
	const shown =
		Math.min( end, horizontal ? frame.right : frame.bottom ) -
		Math.max( start, horizontal ? frame.left : frame.top );
	return shown >= size / 2 - 1;
};

/**
 * Take one element out of the tab order, or put it back.
 *
 * @param {HTMLElement} element Focusable element.
 * @param {boolean}     reach   Whether the keyboard may reach it.
 */
const setReachable = ( element, reach ) => {
	const hidden = element.hasAttribute( SAVED_TABINDEX );
	if ( reach && hidden ) {
		const saved = element.getAttribute( SAVED_TABINDEX );
		element.removeAttribute( SAVED_TABINDEX );
		if ( '' === saved ) {
			element.removeAttribute( 'tabindex' );
		} else {
			element.setAttribute( 'tabindex', saved );
		}
	} else if ( ! reach && ! hidden ) {
		// An element the page already keeps out of the tab order stays as it is.
		if ( '-1' === element.getAttribute( 'tabindex' ) ) {
			return;
		}
		element.setAttribute(
			SAVED_TABINDEX,
			element.getAttribute( 'tabindex' ) ?? ''
		);
		element.setAttribute( 'tabindex', '-1' );
	}
};

/**
 * Let the keyboard reach only the slides in view.
 *
 * @param {Object} swiper Swiper instance.
 */
export const syncReachableSlides = ( swiper ) => {
	if ( ! swiper?.el || swiper.destroyed ) {
		return;
	}
	const frame = swiper.el.getBoundingClientRect();
	swiper.slides.forEach( ( slide ) => {
		const reach = isInView( swiper, slide, frame );
		slide.querySelectorAll( FOCUSABLE ).forEach( ( element ) => {
			setReachable( element, reach );
		} );
	} );
};

/**
 * Whether the element holds keyboard focus.
 *
 * @param {Element|null} element Focused element.
 * @return {boolean} True for focus the browser shows as keyboard focus.
 */
const hasKeyboardFocus = ( element ) => {
	try {
		return !! element?.matches( ':focus-visible' );
	} catch ( error ) {
		// A browser without :focus-visible treats all focus as keyboard focus.
		return !! element;
	}
};

/**
 * Bind keyboard focus handling to one carousel.
 *
 * @param {HTMLElement} sliderContainer Block wrapper.
 * @param {HTMLElement} swiperEl        The `.swiper` element that moves.
 */
const initFocusHold = ( sliderContainer, swiperEl ) => {
	if ( ! sliderContainer || ! swiperEl ) {
		return;
	}

	const motion = getMotionControl(
		swiperEl,
		sliderContainer.classList.contains( 'is-mode-marquee' )
	);
	let held = false;

	sliderContainer.addEventListener( 'focusin', ( event ) => {
		const swiper = motion.getSwiper();
		// Only motion that is running is held, so reduced motion stays still.
		if (
			! held &&
			hasKeyboardFocus( event.target ) &&
			swiper?.autoplay?.running
		) {
			held = motion.hold( 'focus' );
			// A marquee stops between two slides; update what Tab reaches there.
			syncReachableSlides( swiper );
		}
	} );
	sliderContainer.addEventListener( 'focusout', ( event ) => {
		if ( held && ! sliderContainer.contains( event.relatedTarget ) ) {
			held = false;
			motion.release( 'focus' );
		}
	} );

	let bound = null;
	const bind = () => {
		const swiper = motion.getSwiper();
		if ( ! swiper || swiper === bound ) {
			return;
		}
		bound = swiper;
		const sync = () => syncReachableSlides( swiper );
		swiper.on( 'transitionEnd resize slidesLengthChange', sync );
		sync();
	};

	bind();
	// A change of the reduced motion setting re-creates the Swiper. That
	// listener was registered first, so the new Swiper exists by now.
	onReducedMotionChange( bind );
};

export default initFocusHold;
