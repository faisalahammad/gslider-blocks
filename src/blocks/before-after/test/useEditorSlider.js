/**
 * External dependencies
 */
import { act } from 'react';

/**
 * WordPress dependencies
 */
import { createElement, createRoot, useRef } from '@wordpress/element';

/**
 * Internal dependencies
 */
import attributeDefinitions from '../attributes';
import { firstOf } from '../caseCount';
import useEditorSlider from '../components/useEditorSlider';

global.IS_REACT_ACT_ENVIRONMENT = true;

const WIDTH = 600;
const started = [];

/** Swiper with one slide in view, as far as the hook uses it. */
class FakeSwiper {
	constructor( el, params ) {
		this.el = el;
		el.swiper = this;
		this.params = params;
		this.slides = [ ...el.querySelectorAll( '.swiper-slide' ) ];
		this.listeners = {};
		this.activeIndex = params.initialSlide;
		this.realIndex = params.initialSlide;
		this.place();
		this.destroy = jest.fn();
		started.push( this );
	}
	on( name, listener ) {
		( this.listeners[ name ] ??= [] ).push( listener );
	}
	place() {
		this.el.getBoundingClientRect = () => ( { left: 0, right: WIDTH } );
		this.slides.forEach( ( slide, index ) => {
			const left = ( index - this.activeIndex ) * WIDTH;
			slide.getBoundingClientRect = () => ( {
				left,
				right: left + WIDTH,
			} );
		} );
	}
	slideTo( index ) {
		if ( index !== this.activeIndex ) {
			this.activeIndex = index;
			this.realIndex = index;
			this.place();
			[ 'realIndexChange', 'slideChange' ].forEach( ( name ) =>
				this.listeners[ name ]?.forEach( ( listener ) => listener() )
			);
		}
	}
}

const defaults = Object.fromEntries(
	Object.entries( attributeDefinitions ).map( ( [ name, definition ] ) => [
		name,
		definition.default,
	] )
);
const onShowCase = jest.fn();

const Canvas = ( { keys, selectedCase = 0, deviceType, ...attributes } ) => {
	const swiperRef = useRef( null );
	useEditorSlider( {
		swiperRef,
		attributes: { ...defaults, ...attributes },
		deviceType: deviceType ?? 'Desktop',
		keys,
		selectedCase,
		onShowCase,
	} );
	return createElement(
		'div',
		null,
		attributes.collectionLayout === 'carousel' &&
			createElement(
				'div',
				{ className: 'swiper', ref: swiperRef },
				keys.map( ( key ) =>
					createElement(
						'div',
						{ key, className: 'swiper-slide' },
						createElement( 'button' )
					)
				)
			),
		attributes.showThumbsNav &&
			createElement(
				'aside',
				{ className: 'gslider-post-thumbs swiper' },
				keys.map( ( key ) =>
					createElement( 'div', {
						key,
						className: 'swiper-slide',
						tabIndex: 0,
					} )
				)
			),
		createElement( 'div', { className: 'swiper-pagination' } ),
		attributes.showCaseCount &&
			createElement(
				'span',
				{ className: 'gslider-before-after-count' },
				firstOf( keys.length )
			)
	);
};

let root;
let container;
const KEYS = [ 'a', 'b', 'c' ];
const render = ( props ) =>
	act( () =>
		root.render(
			createElement( Canvas, {
				collectionLayout: 'carousel',
				keys: KEYS,
				...props,
			} )
		)
	);
const last = () => started.at( -1 );

beforeEach( () => {
	window.Swiper = FakeSwiper;
	started.length = 0;
	onShowCase.mockClear();
	container = document.createElement( 'div' );
	document.body.append( container );
	root = createRoot( container );
} );

afterEach( () => {
	act( () => root.unmount() );
	container.remove();
	delete window.Swiper;
} );

it( 'starts Swiper for a carousel only', () => {
	render( { collectionLayout: 'stack' } );
	expect( started ).toHaveLength( 0 );
	render();
	expect( started ).toHaveLength( 1 );
	expect( last().params ).toMatchObject( {
		allowTouchMove: false,
		keyboard: false,
		loop: false,
		initialSlide: 0,
	} );
	render( { collectionLayout: 'stack' } );
	expect( last().destroy ).toHaveBeenCalledWith( true, true );
	expect( started ).toHaveLength( 1 );
} );

it.each( [
	[ 'another order', { keys: [ 'b', 'a', 'c' ] } ],
	[ 'one case less', { keys: [ 'a', 'b' ] } ],
	[ 'another device', { deviceType: 'Mobile' } ],
	[ 'another setting', { speed: { Desktop: 300 } } ],
	[
		'another place of the arrows',
		{ navigationArrowPositionType: 'inside' },
	],
] )( 'starts again at the selected case with %s', ( name, props ) => {
	render( { selectedCase: 1 } );
	const [ first ] = started;
	// A text or another selection is no reason.
	render( { selectedCase: 1, items: [ { title: 'New' } ] } );
	expect( started ).toHaveLength( 1 );
	render( { selectedCase: 1, ...props } );
	expect( first.destroy ).toHaveBeenCalledTimes( 1 );
	expect( started ).toHaveLength( 2 );
	expect( last().params.initialSlide ).toBe( 1 );
	expect( onShowCase ).not.toHaveBeenCalled();
} );

it( 'takes away what Swiper leaves of a control that was off', () => {
	render();
	const { classList } = last().el;
	classList.add( 'swiper-navigation-disabled' );
	// The next start can be one without dots.
	const dots = container.querySelector( '.swiper-pagination' );
	dots.innerHTML = '<span></span><span></span>';
	render( { deviceType: 'Mobile' } );
	expect( [ ...classList ] ).toEqual( [ 'swiper' ] );
	expect( dots.childElementCount ).toBe( 0 );
} );

it( 'stops Swiper with the block', () => {
	render();
	act( () => root.render( null ) );
	expect( last().destroy ).toHaveBeenCalledWith( true, true );
} );

it( 'shows the selected case, and selects the one that an arrow shows', () => {
	render();
	render( { selectedCase: 2 } );
	expect( last().activeIndex ).toBe( 2 );
	expect( onShowCase ).not.toHaveBeenCalled();
	act( () => last().slideTo( 1 ) );
	expect( onShowCase ).toHaveBeenCalledWith( 1 );
} );

it( 'keeps the count at the case in view, also with another case', () => {
	const text = () => container.querySelector( 'span' ).textContent;
	render( { showCaseCount: true, selectedCase: 1 } );
	expect( text() ).toBe( '02 / 03' );
	act( () => last().slideTo( 2 ) );
	expect( text() ).toBe( '03 / 03' );
	render( {
		showCaseCount: true,
		selectedCase: 2,
		keys: [ ...KEYS, 'd' ],
	} );
	expect( text() ).toBe( '03 / 04' );
} );

it( 'runs the thumbnails with the carousel, and marks the case in view', () => {
	render( { showThumbsNav: true, selectedCase: 1 } );
	const [ strip, main ] = started;
	expect( strip.el.className ).toContain( 'gslider-post-thumbs' );
	expect( main.params.thumbs.swiper ).toBe( strip );
	const marked = () =>
		strip.slides.map( ( { classList } ) =>
			classList.contains( 'swiper-slide-thumb-active' )
		);
	expect( marked() ).toEqual( [ false, true, false ] );
	// The focus on a thumbnail is not one in a case.
	strip.slides[ 2 ].focus();
	act( () => main.slideTo( 2 ) );
	expect( onShowCase ).toHaveBeenCalledWith( 2 );
	expect( marked() ).toEqual( [ false, false, true ] );

	render( { showThumbsNav: false, selectedCase: 2 } );
	expect( strip.destroy ).toHaveBeenCalledWith( true, true );
	expect( started ).toHaveLength( 3 );
	expect( last().params ).not.toHaveProperty( 'thumbs' );
} );

it( 'keeps the selection when Swiper goes to the case with the focus', () => {
	render();
	container.querySelectorAll( 'button' )[ 2 ].focus();
	act( () => last().slideTo( 2 ) );
	expect( onShowCase ).not.toHaveBeenCalled();
} );
