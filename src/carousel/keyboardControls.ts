/**
 * Finds out whether a visitor can change slides with the keyboard.
 */

import type { Swiper } from 'swiper/types';

const isUsable = ( element: HTMLElement | null | undefined ) =>
	!! element &&
	element.tabIndex >= 0 &&
	element.getClientRects().length > 0 &&
	window.getComputedStyle( element ).visibility === 'visible';

/**
 * Whether the page shows an arrow or a bullet that takes the keyboard focus.
 * Read from the page and not from the settings: arrows and bullets can be off
 * per device, and Swiper locks them when all slides fit. A progress bar, a
 * fraction and a scrollbar are no controls for the keyboard.
 *
 * @param swiper Swiper instance.
 * @return True when there is one.
 */
const hasKeyboardControls = ( swiper: Swiper ) => {
	const { navigation, pagination, params } = swiper;
	const arrows = [ navigation?.nextEl, navigation?.prevEl ].flat();
	const { type, clickable } = params.pagination || {};
	const bullets =
		clickable && type === 'bullets'
			? Array.from( pagination?.bullets || [] )
			: [];
	return [ ...arrows, ...bullets ].some( isUsable );
};

export default hasKeyboardControls;
