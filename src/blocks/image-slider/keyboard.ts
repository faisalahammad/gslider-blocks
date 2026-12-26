/**
 * Keyboard details of the slider that the shared focus code leaves to a block.
 */

import type { SwiperElement } from '@Carousel/types';
import type { Swiper } from 'swiper/types';

/**
 * Let Tab go through all slides in view of a loop.
 *
 * With Tab on a link of the first or last image, Swiper makes every other
 * slide inert for a moment, so that the focus leaves the slider. A loop can
 * show that image before others, which would be skipped. It is not needed
 * here: links of slides out of view are not in the tab order.
 *
 * @param sliderContainer Block wrapper.
 * @param swiperEl        The `.swiper` element.
 * @param reachAll        Called with the Swiper. Returns true
 *                        while Tab must reach every slide.
 */
export const letTabThrough = (
	sliderContainer: HTMLElement,
	swiperEl: SwiperElement,
	reachAll: ( swiper: Swiper ) => boolean
) => {
	let inert: Element[] = [];
	const getInert = () => [
		...swiperEl.querySelectorAll( '.swiper-slide[inert]' ),
	];

	// Before and after Swiper, which listens on the `.swiper` element.
	sliderContainer.addEventListener(
		'keydown',
		( { key } ) => {
			inert = key === 'Tab' ? getInert() : [];
		},
		true
	);
	swiperEl.addEventListener( 'keydown', ( { key } ) => {
		if ( key === 'Tab' && ! reachAll( swiperEl.swiper! ) ) {
			getInert()
				.filter( ( slide ) => ! inert.includes( slide ) )
				.forEach( ( slide ) => slide.removeAttribute( 'inert' ) );
		}
	} );
};

const focused = new WeakSet< Element >();

const tell = ( type: string, target: Element ) =>
	target.dispatchEvent( new window.FocusEvent( type, { bubbles: true } ) );

/**
 * Remember whether the focus is inside a slider, for endLostFocus().
 *
 * @param sliderContainer Block wrapper.
 */
export const watchFocus = ( sliderContainer: HTMLElement ) => {
	sliderContainer.addEventListener( 'focusin', () =>
		focused.add( sliderContainer )
	);
	sliderContainer.addEventListener( 'focusout', ( { relatedTarget } ) => {
		if ( ! sliderContainer.contains( relatedTarget as Node | null ) ) {
			focused.delete( sliderContainer );
		}
	} );
};

/**
 * End the hold of focus that is gone. A loop moves slides in the page, which
 * takes the focus from a link in them, and not every browser sends an event.
 *
 * @param sliderContainer Block wrapper.
 */
export const endLostFocus = ( sliderContainer: HTMLElement ) => {
	if (
		focused.has( sliderContainer ) &&
		! sliderContainer.contains(
			sliderContainer.ownerDocument.activeElement
		)
	) {
		tell( 'focusout', sliderContainer );
	}
};

/**
 * Hold a slider for focus that was there before it moved. The focus code
 * looks only when the focus arrives, and reduced motion kept the slider still.
 *
 * @param sliderContainer Block wrapper.
 */
export const announceFocus = ( sliderContainer: HTMLElement ) => {
	const { activeElement } = sliderContainer.ownerDocument;
	if ( sliderContainer.contains( activeElement ) ) {
		tell( 'focusin', activeElement! );
	}
};
