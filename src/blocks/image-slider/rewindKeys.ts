import type { A11yOptions, Swiper } from 'swiper/types';

/**
 * Let Enter and Space on an arrow rewind, as a click does. Swiper ignores the
 * keys at both ends unless the slider loops.
 *
 * @param swiper    Swiper instance.
 * @param container Element around the slider and its arrows.
 */
const rewindByKeyboard = ( swiper: Swiper, container: HTMLElement ) => {
	let rewind: ( () => void ) | null = null;

	const arrowAt = ( target: EventTarget | null, side: 'nextEl' | 'prevEl' ) =>
		( [] as unknown[] )
			.concat( swiper.navigation?.[ side ] ?? [] )
			.includes( target );

	const go = (
		move: 'slideNext' | 'slidePrev',
		message: 'firstSlideMessage' | 'lastSlideMessage'
	) => {
		swiper[ move ]();
		// Swiper has just said that this is the other end.
		const region = swiper.el.querySelector(
			':scope > .swiper-notification'
		);
		const text = ( swiper.params.a11y as A11yOptions | undefined )?.[
			message
		];
		if ( region && text ) {
			region.textContent = text;
		}
	};

	// Before Swiper, which may reach the end with this key.
	container.addEventListener(
		'keydown',
		( { key, target } ) => {
			rewind = null;
			if (
				swiper.destroyed ||
				! swiper.params.rewind ||
				( key !== 'Enter' && key !== ' ' )
			) {
				return;
			}
			if ( swiper.isEnd && arrowAt( target, 'nextEl' ) ) {
				rewind = () => go( 'slideNext', 'firstSlideMessage' );
			} else if ( swiper.isBeginning && arrowAt( target, 'prevEl' ) ) {
				rewind = () => go( 'slidePrev', 'lastSlideMessage' );
			}
		},
		true
	);
	container.addEventListener( 'keydown', () => {
		rewind?.();
		rewind = null;
	} );
};

export default rewindByKeyboard;
