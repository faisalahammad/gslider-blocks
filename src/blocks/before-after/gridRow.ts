/* eslint-disable import/no-unresolved */
/**
 * Before/After Block - The dots of a grid that is one row on a phone. The
 * browser scrolls the row: without this script it scrolls too, and has no dots.
 */

import { prefersReducedMotion } from '@Utils/animation-utils';

/** So much of a case in view makes it the current one: never two at a time. */
const MOST = 0.6;

/**
 * Brings one case of a row into view, from the side where people begin to read.
 *
 * @param row      The row.
 * @param element  The case.
 * @param behavior How the row moves.
 */
export const scrollRowTo = (
	row: HTMLElement,
	element: HTMLElement,
	behavior: ScrollBehavior
) => {
	const from = row.getBoundingClientRect();
	const to = element.getBoundingClientRect();
	const isMirrored = window.getComputedStyle( row ).direction === 'rtl';
	const way = isMirrored ? to.right - from.right : to.left - from.left;
	// Not by a distance: that stops at each case, as a swipe does.
	row.scrollTo( { left: row.scrollLeft + way, behavior } );
};

/**
 * Starts the row of one block.
 *
 * @param wrapper Wrapper of the block.
 * @return Stops it. Nothing without a row.
 */
export const startGridRow = ( wrapper: HTMLElement ) => {
	const row = wrapper.querySelector< HTMLElement >(
		'.is-grid-row .gslider-before-after-cases'
	);
	if ( ! row ) {
		return undefined;
	}
	const cases = [ ...row.children ] as HTMLElement[];
	const group = wrapper.querySelector< HTMLElement >(
		'.gslider-before-after-row-dots'
	);
	const dots = [
		...( group?.querySelectorAll< HTMLElement >( 'button' ) ?? [] ),
	];

	/** Else it is a grid, with every case in view. */
	const isRow = () => window.getComputedStyle( row ).display === 'flex';

	const show = (
		element: HTMLElement,
		// Not `auto`: a theme can make every scroll a smooth one.
		behavior: ScrollBehavior = prefersReducedMotion() ? 'instant' : 'smooth'
	) => scrollRowTo( row, element, behavior );

	let current = cases[ 0 ];
	const setCurrent = ( element: HTMLElement ) => {
		current = element;
		dots.forEach( ( dot, index ) => {
			if ( cases[ index ] === current ) {
				dot.setAttribute( 'aria-current', 'true' );
			} else {
				dot.removeAttribute( 'aria-current' );
			}
		} );
	};

	const presses = dots.map( ( dot, index ) => {
		const onClick = () => show( cases[ index ] );
		dot.addEventListener( 'click', onClick );
		return () => dot.removeEventListener( 'click', onClick );
	} );

	// The edge that shows is enough for the browser: it leaves a case there when
	// the keyboard comes to it.
	const onFocus = ( { target }: FocusEvent ) => {
		const element = target as HTMLElement;
		const reached = cases.find( ( one ) => one.contains( element ) );
		if ( reached && element.matches( ':focus-visible' ) ) {
			show( reached );
		}
	};
	row.addEventListener( 'focusin', onFocus );

	const inView = new window.IntersectionObserver(
		( entries ) => {
			const seen = entries.find(
				( { intersectionRatio } ) => intersectionRatio >= MOST
			);
			if ( seen ) {
				setCurrent( seen.target as HTMLElement );
			}
		},
		{ root: row, threshold: MOST }
	);
	// Not in a grid, which would name its first case.
	const watch = () => {
		inView.disconnect();
		if ( isRow() ) {
			cases.forEach( ( element ) => inView.observe( element ) );
		}
	};
	watch();

	/** One case alone needs no dots. */
	const showDots = () => {
		dots.forEach( ( dot, index ) => {
			dot.hidden = cases[ index ].hidden;
		} );
		if ( group ) {
			group.hidden =
				cases.filter( ( { hidden } ) => ! hidden ).length < 2;
		}
	};
	showDots();

	let frame = 0;
	const stay = () => {
		// What the browser does meanwhile can make another one the current one.
		const element = current;
		const goBack = () => show( element, 'instant' );
		goBack();
		// The browser can still add a step of its own after that: the last one of
		// a glide, or the way to the nearest case.
		window.cancelAnimationFrame( frame );
		frame = window.requestAnimationFrame( () => {
			frame = window.requestAnimationFrame( goBack );
		} );
	};
	// The buttons of the categories hide cases.
	const hiding = new window.MutationObserver( () => {
		showDots();
		setCurrent( cases.find( ( { hidden } ) => ! hidden ) ?? cases[ 0 ] );
		stay();
	} );
	cases.forEach( ( element ) =>
		hiding.observe( element, { attributeFilter: [ 'hidden' ] } )
	);

	// A phone is turned: a grid becomes a row again, at the case it had.
	let width = row.clientWidth;
	const resizing = new window.ResizeObserver( () => {
		if ( row.clientWidth !== width ) {
			width = row.clientWidth;
			if ( isRow() ) {
				stay();
			}
			watch();
		}
	} );
	resizing.observe( row );

	return () => {
		presses.forEach( ( ignore ) => ignore() );
		row.removeEventListener( 'focusin', onFocus );
		inView.disconnect();
		hiding.disconnect();
		resizing.disconnect();
		window.cancelAnimationFrame( frame );
	};
};
