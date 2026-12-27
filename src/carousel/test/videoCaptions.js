/**
 * Internal dependencies
 */
import {
	initVideoCaptions,
	isCaptionsUrl,
	putCaptionsAtTop,
} from '../videoCaptions';

const FILE = 'https://example.org/uploads/film.vtt';

const show = ( data, scope = 'video-scope' ) => {
	document.body.innerHTML = `<div class="${ scope }"><div class="gslider-embed-video" ${ data }><video></video></div></div>`;
	return document.querySelector( 'video' );
};
// The event does not bubble in a browser.
const start = ( video ) =>
	video.dispatchEvent( new window.Event( 'loadstart' ) );

describe( 'isCaptionsUrl', () => {
	it.each( [
		FILE,
		'http://localhost:8080/film.VTT',
		'https://example.org/film.vtt?ver=2#top',
	] )( 'takes %p', ( url ) => {
		expect( isCaptionsUrl( url ) ).toBe( true );
	} );

	it.each( [
		'',
		'/uploads/film.vtt',
		'//example.org/film.vtt',
		'https://example.org/film.srt',
		'https://example.org/film.vtt.txt',
		'https://example.org/?file=film.vtt',
		'https://example.org/"film.vtt',
		'javascript:alert(1)//film.vtt',
		'data:text/vtt,film.vtt',
		undefined,
		null,
		28,
	] )( 'refuses %p', ( url ) => {
		expect( isCaptionsUrl( url ) ).toBe( false );
	} );
} );

describe( 'initVideoCaptions', () => {
	beforeAll( () => {
		initVideoCaptions( '.video-scope' );
		// A second call adds no second track.
		initVideoCaptions( '.video-scope' );
	} );

	it( 'gives a player its captions once, and does not switch them on', () => {
		const video = show(
			`data-captions-src="${ FILE }" data-captions-lang="en" data-captions-label="English"`
		);
		start( video );
		start( video );
		expect( video.innerHTML ).toBe(
			`<track kind="captions" src="${ FILE }" srclang="en" label="English">`
		);
	} );

	it( 'leaves out an empty language and label', () => {
		const video = show(
			`data-captions-src="${ FILE }" data-captions-label=""`
		);
		start( video );
		expect( video.innerHTML ).toBe(
			`<track kind="captions" src="${ FILE }">`
		);
	} );

	it.each( [
		[ 'without a file', '' ],
		[ 'with a script', 'data-captions-src="javascript:alert(1)//a.vtt"' ],
		[
			'with another file',
			'data-captions-src="https://example.org/a.txt"',
		],
	] )( 'adds nothing %s', ( name, data ) => {
		const video = show( data );
		start( video );
		expect( video.childElementCount ).toBe( 0 );
	} );

	it( 'adds nothing to a video of another block', () => {
		const video = show( `data-captions-src="${ FILE }"`, 'other-scope' );
		start( video );
		expect( video.childElementCount ).toBe( 0 );
	} );
} );

it( 'puts captions at the top, but for a cue with its own place', () => {
	const track = document.createElement( 'track' );
	let cues = null;
	Object.defineProperty( track, 'track', { get: () => ( { cues } ) } );
	putCaptionsAtTop( track );

	// The file is there.
	cues = [ { line: 'auto' }, { line: 80 }, { line: -1 } ];
	track.dispatchEvent( new window.Event( 'load' ) );
	expect( cues.map( ( { line } ) => line ) ).toEqual( [ 0, 80, -1 ] );

	// It was there before.
	cues = [ { line: 'auto' } ];
	putCaptionsAtTop( track );
	expect( cues[ 0 ].line ).toBe( 0 );
} );

it( 'puts captions lower where something lies over the top', () => {
	const track = document.createElement( 'track' );
	const cues = [ { line: 'auto', snapToLines: true }, { line: 80 } ];
	Object.defineProperty( track, 'track', { get: () => ( { cues } ) } );
	putCaptionsAtTop( track, () => 14 );
	expect( cues ).toEqual( [
		{ line: 14, snapToLines: false },
		{ line: 80 },
	] );
} );
