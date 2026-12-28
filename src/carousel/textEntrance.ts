/**
 * Brings in the text and the button of a slide once its image is there.
 *
 * The movements are keyframe animations in styles/_text-entrance.scss. The text
 * is taken apart for as long as they run. Before and after it is plain text, so
 * it wraps, scrolls and is read like any other.
 */

import { prefersReducedMotion } from '@Utils/animation-utils';
import type { Swiper } from 'swiper/types';
import followActiveSlide from './activeSlide';
import { rowsInView } from './gridColumns';
import splitText, { type TextUnit } from './splitText';

/** What moves by itself in each entrance. */
export const ENTRANCE_UNITS: Record< string, TextUnit > = {
	rise: 'line',
	lift: 'letter',
	focus: 'word',
	gather: 'letter',
	side: 'line',
	turn: 'word',
};

/** On the slider while it hides the text of the slides behind. */
const RUNNING = 'is-text-entrance-on';
/** A slide whose text can be seen. */
const SHOWN = 'is-text-shown';
/** A slide whose text comes in. */
const ENTERING = 'is-text-entering';
/** Its text comes in as a whole. */
const WHOLE = 'is-text-whole';

interface EntranceOptions {
	/** One of ENTRANCE_UNITS. */
	entrance: string;
	/** Selector of the elements with the text. They hold nothing else. */
	text: string;
	/** The slides beside the active one have no text of their own. */
	hasOneText?: boolean;
	/** The text of the first slide is there at once. */
	skipFirst?: boolean;
}

/**
 * Run a function once a good part of the slider is in the window.
 *
 * @param element Slider.
 * @param run     Function.
 * @return Function that stops the wait.
 */
const whenInView = ( element: HTMLElement, run: () => void ) => {
	const view = element.ownerDocument.defaultView as
		| ( Window & typeof globalThis )
		| null;
	if ( ! view || ! ( 'IntersectionObserver' in view ) ) {
		run();
		return () => {};
	}
	const observer = new view.IntersectionObserver(
		( entries ) => {
			const { intersectionRatio, intersectionRect } =
				entries[ entries.length - 1 ];
			// A slider can be much higher than the window.
			if (
				intersectionRatio >= 0.3 ||
				intersectionRect.height >= view.innerHeight * 0.4
			) {
				observer.disconnect();
				run();
			}
		},
		{ threshold: [ 0, 0.1, 0.2, 0.3, 0.5, 1 ] }
	);
	observer.observe( element );
	return () => observer.disconnect();
};

/**
 * A part that waits below the text would give a box that can scroll a scrollbar.
 *
 * @param element Element with the text. It or its parent can be that box.
 * @return Function that lets the box scroll again.
 */
const holdScrollbar = ( element: HTMLElement ) => {
	const box = [ element, element.parentElement ].find(
		( node ) =>
			node &&
			node.scrollHeight <= node.clientHeight &&
			window.getComputedStyle( node ).overflowY === 'auto'
	);
	const before = box?.style.overflow ?? '';
	if ( box ) {
		box.style.overflow = 'hidden';
	}
	return () => {
		if ( box ) {
			box.style.overflow = before;
		}
	};
};

/**
 * Bind one slider. Call it for every new Swiper, also for one that is created
 * again on the same element.
 *
 * @param swiper             Swiper instance.
 * @param options            What moves, and how.
 * @param options.entrance
 * @param options.text
 * @param options.hasOneText
 * @param options.skipFirst
 * @return Function that stops it and shows every text.
 */
const bindTextEntrance = (
	swiper: Swiper,
	{ entrance, text, hasOneText, skipFirst }: EntranceOptions
): ( () => void ) => {
	const { el } = swiper;
	const running = new Map< HTMLElement, () => void >();
	let isFirst = true;

	const enter = ( slide: HTMLElement ) => {
		const wait = isFirst
			? 150
			: Math.min( Number( swiper.params.speed ) * 0.45, 600 );
		const skips = isFirst && skipFirst;
		isFirst = false;
		if ( skips || prefersReducedMotion() ) {
			return;
		}
		const texts = Array.from(
			slide.querySelectorAll< HTMLElement >( text )
		);
		const free = texts.map( holdScrollbar );
		const parts = texts.map( ( element ) =>
			splitText( element, ENTRANCE_UNITS[ entrance ] )
		);
		const count = Math.max(
			0,
			...parts.map( ( part ) => part?.count ?? 1 )
		);
		slide.style.setProperty( '--gslider-text-parts', String( count ) );
		slide.style.setProperty( '--gslider-text-wait', `${ wait }ms` );
		slide.classList.toggle( WHOLE, parts.includes( null ) );
		slide.classList.add( ENTERING );

		const finish = () => {
			if ( running.get( slide ) !== finish ) {
				return;
			}
			running.delete( slide );
			slide.classList.remove( ENTERING, WHOLE );
			slide.style.removeProperty( '--gslider-text-parts' );
			slide.style.removeProperty( '--gslider-text-wait' );
			parts.forEach( ( part ) => part?.restore() );
			free.forEach( ( run ) => run() );
		};
		running.set( slide, finish );
		// None where the text does not show on this device.
		const animations = ( slide.getAnimations?.( { subtree: true } ) ?? [] )
			.filter(
				( animation ) =>
					( animation as CSSAnimation ).animationName?.startsWith(
						'gslider-text-'
					)
			)
			.map( ( { finished } ) => finished );
		Promise.all( animations ).then( finish, finish );
	};

	const leave = ( slide: HTMLElement ) => {
		running.get( slide )?.();
		slide.classList.remove( SHOWN );
	};

	let unfollow = () => {};
	// The class hides every text until the first one comes in.
	el.classList.add( RUNNING );
	const stopWaiting = whenInView( el, () => {
		unfollow = followActiveSlide( swiper, {
			activeClass: SHOWN,
			// `auto` is no number, so it is not below the limit either.
			isOn: () =>
				rowsInView( swiper ) === 1 &&
				( hasOneText ||
					parseFloat( String( swiper.params.slidesPerView ) ) < 2 ),
			onSync: ( isOn ) => el.classList.toggle( RUNNING, isOn ),
			onEnter: enter,
			onLeave: leave,
		} );
	} );

	const stop = () => {
		stopWaiting();
		[ ...running.values() ].forEach( ( finish ) => finish() );
		unfollow();
		el.classList.remove( RUNNING );
	};
	swiper.on( 'beforeDestroy', stop );
	return stop;
};

export default bindTextEntrance;
