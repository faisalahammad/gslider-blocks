/* eslint-disable import/no-unresolved */
/**
 * The effect Ring, on the page and in the editor.
 *
 * Swiper counts the slides, moves with the finger and loops. Its row stays where
 * it is, and each slide is set in its place of the circle here. _ring.scss draws
 * the rest.
 */
import { BEHIND } from '@Carousel/focusHold';
import type { Swiper, SwiperOptions } from 'swiper/types';
import announceEnd from './announceEnd';
import {
	RING,
	RING_CLASS,
	ringPerspective,
	ringPlace,
	ringPlaces,
	ringRadius,
} from './ring';

/**
 * The settings of a slider that turns. They are not saved.
 *
 * @param settings Swiper settings.
 * @return The same object for any other slider.
 */
export const withRunningRing = < Settings extends SwiperOptions >(
	settings: Settings
): Settings =>
	( settings.effect as string | undefined ) === RING
		? {
				...settings,
				effect: 'slide',
				centeredSlides: true,
				virtualTranslate: true,
				// Swiper hides the back of a few slides, and it is seen here.
				maxBackfaceHiddenSlides: 0,
		  }
		: settings;

/**
 * Set the slides in a circle and turn it with the Swiper. Call it right after
 * the Swiper is created. It ends with the Swiper.
 *
 * @param swiper Swiper with the settings of withRunningRing().
 */
export const bindRing = ( swiper: Swiper ) => {
	const { el, wrapperEl } = swiper;
	if ( ! el.closest( `.${ RING_CLASS }` ) || ! swiper.slides.length ) {
		return;
	}
	const view = el.ownerDocument.defaultView!;
	const places = new Map< HTMLElement, number >();
	let end = () => {};

	const draw = () => {
		const slides = Array.from( swiper.slides ) as HTMLElement[];
		const size = ( swiper.slidesSizesGrid as number[] )[ 0 ];
		if ( ! size ) {
			return;
		}
		const count = slides.length;
		const step = 360 / ringPlaces( count );
		const gap = Number( swiper.params.spaceBetween ) || 0;
		const radius = ringRadius( size, gap, ringPlaces( count ) );
		const direction = swiper.rtlTranslate ? -1 : 1;
		const middle = ( wrapperEl.clientWidth - size ) / 2;
		// Swiper does not count the slides anew after a loop has moved some.
		const moved = middle + direction * -swiper.translate;
		el.style.setProperty( '--gslider-ring-size', `${ size }px` );
		el.style.setProperty(
			'--gslider-ring-eye',
			`${ ringPerspective( radius ).toFixed( 1 ) }px`
		);
		slides.forEach( ( slide, index ) => {
			// Swiper reads its places from the other side in a right-to-left page.
			const offset = index * ( size + gap );
			const { at, opacity, isBehind } = ringPlace(
				( moved - offset ) / ( size + gap ),
				count,
				places.get( slide )
			);
			places.set( slide, at );
			const x = direction * ( middle - offset );
			const turn = -direction * at * step;
			slide.style.transform = `translate3d(${ x.toFixed(
				2
			) }px, 0, ${ -radius.toFixed( 2 ) }px) rotateY(${ turn.toFixed(
				3
			) }deg) translateZ(${ radius.toFixed( 2 ) }px)`;
			slide.style.opacity = opacity.toFixed( 3 );
			// Tab and screen readers get the front one alone. Those next to it
			// have no word, but can be clicked.
			if ( isBehind || Math.abs( at ) >= 0.5 ) {
				slide.setAttribute( BEHIND, isBehind ? 'far' : 'near' );
			} else {
				slide.removeAttribute( BEHIND );
			}
		} );
	};

	// An older Swiper does not pass itself first.
	const setTime = ( ...args: unknown[] ) => {
		const duration = Number(
			args.find( ( value ) => typeof value === 'number' ) ?? 0
		);
		end();
		wrapperEl.style.setProperty( '--gslider-ring-time', `${ duration }ms` );
		end = announceEnd( wrapperEl, duration );
	};

	draw();
	swiper.on( 'setTranslate', draw );
	swiper.on( 'loopFix', draw );
	swiper.on( 'setTransition', setTime );
	swiper.on( 'resize', draw );
	view.addEventListener( 'resize', draw );
	swiper.on( 'destroy', () => {
		end();
		view.removeEventListener( 'resize', draw );
		wrapperEl.style.removeProperty( '--gslider-ring-time' );
		[ '--gslider-ring-size', '--gslider-ring-eye' ].forEach( ( name ) =>
			el.style.removeProperty( name )
		);
		places.forEach( ( _, slide ) => {
			slide.style.removeProperty( 'transform' );
			slide.style.removeProperty( 'opacity' );
			slide.removeAttribute( BEHIND );
		} );
	} );
};
