/**
 * Entrance animation of carousel cards (`gslider-entrance-{name}`).
 *
 * The cards are printed with the animation only named, so nothing runs on
 * page load. Each card gets the animation classes once it enters the
 * viewport and loses them when the animation ends, so a hover transform
 * works afterwards. The shared script (`initEntranceAnimations`) hides the
 * cards until then and sets the duration, delay and stagger; this starts the
 * animation at the same point, the block's offset. With reduced motion
 * neither does anything.
 */

import {
	prefersReducedMotion,
	resolveResponsive,
} from '@Utils/animation-utils';

/**
 * Part of a card that is in view when its animation starts: the block's
 * offset, read as `initEntranceAnimations` reads it.
 *
 * @param wrapper Carousel wrapper.
 * @return Threshold from 0 to 0.5.
 */
const thresholdOf = ( wrapper: HTMLElement ) => {
	let settings: { offset?: Parameters< typeof resolveResponsive >[ 0 ] } = {};
	try {
		settings = JSON.parse( wrapper.dataset.animationSettings || '{}' );
	} catch ( error ) {}
	return (
		Math.min(
			Math.max( resolveResponsive( settings?.offset, 15 ), 0 ),
			50
		) / 100
	);
};

/**
 * Start each card's entrance animation when it enters the viewport.
 *
 * @param wrapper Carousel wrapper.
 * @param card    Selector of the block's card, such as
 *                `.gslider-post-carousel-card`.
 */
const bindEntrance = ( wrapper: HTMLElement, card: string ) => {
	const view = wrapper.ownerDocument.defaultView;
	const cards = [
		...wrapper.querySelectorAll( `${ card }.gslider-has-entrance-anim` ),
	];
	if (
		! cards.length ||
		! view?.IntersectionObserver ||
		prefersReducedMotion()
	) {
		return;
	}
	const observer = new view.IntersectionObserver(
		( entries ) => {
			entries.forEach( ( { isIntersecting, target } ) => {
				const name = ( /(?:^|\s)gslider-entrance-([\w-]+)/.exec(
					target.className
				) || [] )[ 1 ];
				if ( ! isIntersecting || ! name ) {
					return;
				}
				observer.unobserve( target );
				// Only the card's own animation, not one inside it, ends it.
				const end = ( event: Event ) => {
					if ( event.target === target ) {
						target.removeEventListener( 'animationend', end );
						target.classList.remove( 'animated', name );
					}
				};
				target.addEventListener( 'animationend', end );
				target.classList.add( 'animated', name );
			} );
		},
		{ threshold: thresholdOf( wrapper ) }
	);
	cards.forEach( ( item ) => observer.observe( item ) );
};

export default bindEntrance;
