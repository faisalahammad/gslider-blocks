/**
 * Front-end runtime of the cursor follower: a bubble that follows the mouse over
 * a slider. A click on the left half goes to the previous slide, on the right
 * half to the next one. The arrows of the slider keep working as they are.
 */
import { onReducedMotionChange } from '@Utils/animation-utils';
import type { Device, SwiperElement } from './types';

// Clicks on these keep their own action, and the follower hides over them.
const INTERACTIVE =
	'a, button, input, select, textarea, label, summary, iframe, video, [role="button"], [role="link"], [role="tab"], [role="checkbox"], [role="switch"], [role="menuitem"], [role="option"], [role="slider"], [contenteditable]:not([contenteditable="false"]), .swiper-pagination, .gslider-embed-video';

// The same breakpoints as the Swiper settings of the blocks.
const getCurrentDevice = (): Device => {
	if ( window.innerWidth >= 1025 ) {
		return 'Desktop';
	}
	return window.innerWidth >= 768 ? 'Tablet' : 'Mobile';
};

const matches = ( query: string ) => !! window.matchMedia?.( query ).matches;

/**
 * Bind the follower of one slider. The Swiper is read from the element on each
 * use, because a block may create it again.
 *
 * @param sliderContainer Slider wrapper with `data-cursor-follower`.
 * @param swiperElement   The `.swiper` element of this slider.
 */
const initCursorFollower = (
	sliderContainer: HTMLElement,
	swiperElement: SwiperElement
) => {
	const devices = sliderContainer.dataset.cursorFollower?.split( ' ' );
	const follower = swiperElement.querySelector< HTMLElement >(
		':scope > .gslider-cursor-follower'
	);
	// Touch screens have no mouse to follow, keep the normal swipe there.
	if ( ! devices || ! follower || matches( '(pointer: coarse)' ) ) {
		return;
	}

	let pointer: PointerEvent | null = null;
	let pointerType = '';
	let frame = 0;

	const isEnabled = () =>
		devices.includes( getCurrentDevice() ) &&
		! matches( '(prefers-reduced-motion: reduce)' );

	// Nested sliders and controls inside slides handle the pointer themselves.
	const isFreeArea = ( target: Element | null ) =>
		!! target &&
		target.closest( '.swiper' ) === swiperElement &&
		! target.closest( INTERACTIVE );

	// Up or left is the previous slide, in RTL the right side.
	const isPrevious = ( { clientX, clientY }: MouseEvent ) => {
		const rect = swiperElement.getBoundingClientRect();
		if ( swiperElement.swiper?.params?.direction === 'vertical' ) {
			return clientY - rect.top < rect.height / 2;
		}
		return (
			clientX - rect.left < rect.width / 2 !==
			Boolean( swiperElement.swiper?.rtlTranslate )
		);
	};

	const render = () => {
		frame = 0;
		// Look up the element again, the slide under a still mouse can change.
		const active =
			!! pointer &&
			isEnabled() &&
			isFreeArea(
				document.elementFromPoint( pointer.clientX, pointer.clientY )
			);

		swiperElement.classList.toggle( 'gslider-cursor-active', active );
		if ( ! active || ! pointer ) {
			return;
		}

		const rect = swiperElement.getBoundingClientRect();
		follower.classList.toggle( 'is-left', isPrevious( pointer ) );
		follower.style.transform = `translate3d(${
			pointer.clientX - rect.left
		}px, ${ pointer.clientY - rect.top }px, 0) translate(-50%, -50%)`;
	};

	const scheduleRender = () => {
		if ( ! frame ) {
			frame = window.requestAnimationFrame( render );
		}
	};

	// Touch laptops have a fine primary pointer, so check each finger or pen too.
	swiperElement.addEventListener(
		'pointerdown',
		( event ) => {
			pointerType = event.pointerType;
		},
		true
	);

	swiperElement.addEventListener( 'pointermove', ( event ) => {
		pointer = event.pointerType === 'mouse' ? event : null;
		scheduleRender();
	} );

	swiperElement.addEventListener( 'pointerleave', () => {
		pointer = null;
		scheduleRender();
	} );

	// Bubbles up from the wrapper when the slides have moved.
	swiperElement.addEventListener( 'transitionend', scheduleRender );
	window.addEventListener( 'resize', scheduleRender );
	// A scroll moves the slider under a still mouse, with no pointer event.
	window.addEventListener( 'scroll', () => pointer && scheduleRender(), {
		capture: true,
		passive: true,
	} );
	// Hide at once, also under a mouse that does not move.
	onReducedMotionChange( scheduleRender );

	swiperElement.addEventListener( 'click', ( event ) => {
		const { swiper } = swiperElement;
		// allowClick is false right after a drag, the drag already moved the slide.
		if (
			pointerType !== 'mouse' ||
			! swiper?.allowClick ||
			! isEnabled() ||
			! isFreeArea( event.target as Element )
		) {
			return;
		}

		if ( isPrevious( event ) ) {
			swiper.slidePrev();
		} else {
			swiper.slideNext();
		}
	} );
};

export default initCursorFollower;
