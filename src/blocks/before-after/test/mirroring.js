/*
 * What the stylesheet decides for the script: which edge of the frame is 0, and
 * when the divider glides. What the browser draws is in tests/e2e.
 *
 * @jest-environment node
 */

/**
 * External dependencies
 */
import { resolve } from 'path';
// eslint-disable-next-line import/no-extraneous-dependencies
import { JSDOM } from 'jsdom';
// eslint-disable-next-line import/no-extraneous-dependencies
import rtlcss from 'rtlcss';
import { compile } from 'sass';

const { css } = compile( resolve( __dirname, '../style.scss' ) );

// The test browser does not know `:dir()`, a class stands for it. And it cannot
// read a container query.
const { window } = new JSDOM(
	`<style>${ css
		.replaceAll( ':dir(rtl)', '.in-rtl' )
		.replace( /@container [\w-]+/g, '@media' )
		// It drops a property that it does not know.
		.replaceAll( '-webkit-touch-callout', '--callout' ) }</style>`
);

it.each( [
	[ 'left', '' ],
	[ 'right', 'is-swapped' ],
	[ 'right', 'in-rtl' ],
	[ 'left', 'in-rtl is-swapped' ],
] )( 'counts from the %s edge with: %s', ( edge, classes ) => {
	const { document } = window;
	const wrapper = document.createElement( 'div' );
	wrapper.className = `gslider-before-after-wrapper ${ classes }`;
	document.body.append( wrapper );
	const style = window.getComputedStyle( wrapper );
	// The first turns the frame around, the second cuts the image to match.
	expect( [
		style.getPropertyValue( '--gslider-ba-flow' ).trim(),
		style.getPropertyValue( '--gslider-ba-mirrored' ).trim(),
	] ).toEqual( edge === 'left' ? [ 'ltr', '0' ] : [ 'rtl', '1' ] );
} );

it( 'is the same in the right-to-left copy that the build writes', () => {
	// Anything the build would exchange is mirrored twice there.
	const plain = css
		.replace( /\/\*[\s\S]*?\*\//g, '' )
		// The shared hit area of a dot is centered: it is in the same place then.
		.replace( /[^{}]*\.swiper-pagination-bullet::after \{[^}]*\}/g, '' );
	expect( rtlcss.process( plain ) ).toBe( plain );
} );

it( 'has no rule for a direction that an older browser would drop with another one', () => {
	// One selector that a browser does not know takes the whole list with it.
	const lists = css
		.replace( /\/\*[\s\S]*?\*\//g, '' )
		.match( /[^{};]+(?={)/g )
		.filter( ( list ) => list.includes( ':dir(' ) );
	expect( lists ).not.toHaveLength( 0 );
	expect( lists.filter( ( list ) => list.includes( ',' ) ) ).toEqual( [] );
} );

// A glide would start again on each frame, and the divider would lag behind.
it.each( [
	[ 'glides', '' ],
	[ 'does not glide', 'is-dragging' ],
	[ 'does not glide', 'is-following' ],
	[ 'does not glide', 'is-hinting' ],
	[ 'does not glide', 'is-sweeping' ],
	// Behind the page scroll. A tap writes the position on the frame.
	[ 'does not glide', 'has-scroll-move' ],
	[ 'glides', 'has-scroll-move', '--gslider-ba-position: 30%' ],
	[
		'does not glide',
		'has-scroll-move is-dragging',
		'--gslider-ba-position: 30%',
	],
] )( 'the divider %s with: %s %s', ( glides, classes, style = '' ) => {
	const { document } = window;
	const wrapper = document.createElement( 'div' );
	wrapper.className = `gslider-before-after-wrapper ${ classes }`;
	wrapper.innerHTML = `<div class="gslider-before-after-frame" style="${ style }"></div>`;
	document.body.append( wrapper );
	const { transition } = window.getComputedStyle( wrapper.firstChild );
	expect( transition.includes( '--gslider-ba-position 450ms' ) ).toBe(
		glides === 'glides'
	);
} );

it( 'leaves the text of a fade to the label style of the author', () => {
	// The block CSS has three classes. With as many here, the stylesheet that is
	// printed last would win.
	const selectors = css
		.replace( /\/\*[\s\S]*?\*\//g, '' )
		.split( /[{}]/ )
		.map( ( part ) => part.trim() )
		.filter( ( part ) => part.endsWith( '-readout' ) );
	// The second one is for paper, where the colors of the author do not count.
	expect( selectors ).toEqual( [
		'.is-type-fade .gslider-before-after-readout',
		'.gslider-before-after-wrapper.is-type-fade .gslider-before-after-readout',
	] );
} );

it.each( [ 'print', '(prefers-reduced-motion: reduce)', '(scripting: none)' ] )(
	'has no pause button for %s, without waiting for the script',
	( media ) => {
		const rules = [ ...window.document.styleSheets[ 0 ].cssRules ]
			.filter( ( rule ) => rule.media?.mediaText === media )
			.flatMap( ( rule ) => [ ...rule.cssRules ] )
			.filter(
				( { selectorText } ) =>
					selectorText ===
					'.gslider-before-after-wrapper .gslider-play-pause'
			);
		expect( rules.map( ( { style } ) => style.display ) ).toEqual( [
			'none',
		] );
	}
);
it( 'registers no percentage that the build shortens to a plain 0', () => {
	// The browser would drop the property, and the script reads no number.
	const values = [ ...css.matchAll( /initial-value: ([^;]+);/g ) ];
	expect( values.map( ( [ , value ] ) => value ) ).toEqual( [
		'30px',
		'15px',
		'36px',
		'13.4%',
		'50%',
		'50%',
		// Of a length or a percentage, for which it is a value.
		'0',
		'67%',
		'50%',
	] );
} );

/**
 * The style of a part of a comparison.
 *
 * @param {string} type Classes of the wrapper.
 * @param {string} part Class of the part.
 * @return {Object} Its style.
 */
const styleOf = ( type, part ) => {
	const { document } = window;
	document.body.innerHTML = `<div class="gslider-before-after-wrapper ${ type }"><div class="gslider-before-after-frame"><img class="gslider-before-after-image is-before"></div></div>`;
	return window.getComputedStyle( document.querySelector( `.${ part }` ) );
};

// Only Safari on iOS needs these two, and no browser of the tests shows it.
it.each( [
	'is-type-switch',
	'is-type-switch is-fit-contain',
	'is-type-fade is-fit-contain',
] )( 'keeps the page out of images that add their light: %s', ( type ) => {
	expect(
		styleOf( type, 'is-before' ).getPropertyValue( 'mix-blend-mode' )
	).toBe( 'plus-lighter' );
	expect( styleOf( type, 'gslider-before-after-frame' ).opacity ).toBe(
		'0.999'
	);
} );

it.each( [ 'is-type-wipe', 'is-type-fade', 'is-type-spotlight' ] )(
	'has no image menu where the picture is dragged: %s',
	( type ) => {
		expect(
			styleOf( type, 'gslider-before-after-frame' ).getPropertyValue(
				'--callout'
			)
		).toBe( 'none' );
	}
);
