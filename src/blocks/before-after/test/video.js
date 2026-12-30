/**
 * Two video files under one divider: which addresses count, the button of the
 * page that plays both, and the pickers of the editor.
 */

/**
 * External dependencies
 */
import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';

/**
 * WordPress dependencies
 */
import { store as blockEditorStore } from '@wordpress/block-editor';
import { dispatch } from '@wordpress/data';
import { addFilter, removeFilter } from '@wordpress/hooks';

/**
 * Internal dependencies
 */
import VideoPickers from '../inspector/general/VideoPickers';
import { completeItem, setImage, setVideo } from '../items';
import { startVideos } from '../video';
import { correctionFor, FAR, NEAR, NUDGE } from '../videoSync';
import videosOf from '../videosOf';
import cases from './fixtures/markup/cases.json';

describe( 'the button of the page', () => {
	let button;
	let first;
	let second;
	let stop;

	/**
	 * A double of a video: jsdom plays nothing.
	 *
	 * @param {HTMLVideoElement} video    The element.
	 * @param {number}           duration Its length in seconds.
	 */
	const makePlayable = ( video, duration ) => {
		const state = { paused: true, ended: false, time: 0 };
		Object.defineProperties( video, {
			duration: { value: duration, configurable: true },
			paused: { get: () => state.paused, configurable: true },
			ended: { get: () => state.ended, configurable: true },
			// All of it has loaded, unless a test says otherwise.
			readyState: { value: 4, writable: true, configurable: true },
			networkState: { value: 1, writable: true, configurable: true },
			seeking: { value: false, writable: true, configurable: true },
			seekable: {
				value: { length: 1, start: () => 0, end: () => duration },
				writable: true,
				configurable: true,
			},
			currentTime: {
				configurable: true,
				get: () => state.time,
				set: ( time ) => {
					video.jumps++;
					state.time = Math.min( time, duration );
					state.ended = false;
				},
			},
		} );
		video.jumps = 0;
		video.play = jest.fn( async () => {
			state.paused = false;
		} );
		video.pause = jest.fn( () => {
			if ( ! state.paused ) {
				state.paused = true;
				video.dispatchEvent( new window.Event( 'pause' ) );
			}
		} );
		video.end = () => {
			Object.assign( state, { time: duration, ended: true } );
			video.pause();
		};
	};

	const settle = () => new Promise( ( resolve ) => setTimeout( resolve ) );
	const press = async () => {
		button.click();
		await settle();
	};
	const paused = () => [ first.paused, second.paused ];
	const name = () => button.getAttribute( 'aria-label' );

	const start = ( data = '' ) => {
		stop?.();
		document.body.innerHTML = `<div><div class="gslider-before-after-frame" ${ data }>
			<video class="gslider-before-after-image is-before"></video>
			<video class="gslider-before-after-image is-after"></video>
			<button class="gslider-before-after-play" aria-label="Play" data-label-play="Play" data-label-pause="Pause" hidden></button>
		</div></div>`;
		button = document.querySelector( 'button' );
		[ first, second ] = document.querySelectorAll( 'video' );
		makePlayable( first, 5 );
		makePlayable( second, 5 );
		stop = startVideos( document.body.firstElementChild );
	};

	beforeEach( () => start() );

	afterEach( () => stop() );

	it( 'shows itself and plays nothing', () => {
		expect( button.hidden ).toBe( false );
		expect( name() ).toBe( 'Play' );
		expect( paused() ).toEqual( [ true, true ] );
	} );

	it( 'plays both from the time of the first, and pauses both', async () => {
		first.currentTime = 2;
		second.currentTime = 2.4;
		await press();
		expect( paused() ).toEqual( [ false, false ] );
		expect( second.currentTime ).toBe( 2 );
		expect( name() ).toBe( 'Pause' );
		await press();
		expect( paused() ).toEqual( [ true, true ] );
		expect( name() ).toBe( 'Play' );
	} );

	it.each( [
		[ 'ahead', 5, 2, 2.24, 1.999 ],
		[ 'behind', 5, 2, 1.99, 1.999 ],
		[ 'at the same time', 5, 2, 2, 1.999 ],
		[ 'at the beginning', 5, 0, 0, 0 ],
		[ 'shorter and near its end', 3, 3.5, 2.9, 3 ],
	] )(
		'shows one moment once both rest, with the second %s',
		async ( where, duration, time, stopsAt, end ) => {
			makePlayable( second, duration );
			await press();
			first.currentTime = time;
			// WebKit tells the time of the stop with the event.
			const onStop = ( { target } ) => {
				if ( target === second ) {
					second.currentTime = stopsAt;
					first.jumps = 0;
					second.jumps = 0;
				}
			};
			document.addEventListener( 'pause', onStop, true );
			await press();
			document.removeEventListener( 'pause', onStop, true );
			// A jump to the same time does not draw the picture again.
			expect( first.currentTime ).toBe( Math.max( 0, time - 0.001 ) );
			expect( second.currentTime ).toBe( end );
			[ 'seeked', 'pause' ].forEach( ( type ) =>
				second.dispatchEvent( new window.Event( type ) )
			);
			expect( [ first.jumps, second.jumps ] ).toEqual( [ 1, 1 ] );
			expect( paused() ).toEqual( [ true, true ] );
		}
	);

	it( 'leaves a second one that is over at its last picture', async () => {
		makePlayable( second, 3 );
		await press();
		first.currentTime = 3.5;
		second.end();
		second.jumps = 0;
		await press();
		expect( second.jumps ).toBe( 0 );
		expect( second.ended ).toBe( true );
	} );

	it( 'keeps the first at its end, where the next start begins again', async () => {
		await press();
		second.currentTime = 4.9;
		first.end();
		expect( [ first.ended, second.currentTime ] ).toEqual( [ true, 5 ] );
	} );

	it( 'jumps to no other moment when a late pause comes after the next start', async () => {
		await press();
		first.currentTime = 2;
		second.currentTime = 2.1;
		second.jumps = 0;
		second.dispatchEvent( new window.Event( 'pause' ) );
		expect( second.jumps ).toBe( 0 );
		expect( paused() ).toEqual( [ false, false ] );
	} );

	it( 'keeps the shape of the poster, which the file can change', async () => {
		second.getBoundingClientRect = () => ( { width: 600, height: 400 } );
		await press();
		expect( second.style.aspectRatio ).toBe( '600 / 400' );
		second.getBoundingClientRect = () => ( { width: 300, height: 100 } );
		await press();
		await press();
		expect( second.style.aspectRatio ).toBe( '600 / 400' );
	} );

	it( 'jumps to nothing at a press when both are at one time', async () => {
		await press();
		await press();
		first.currentTime = 2;
		second.currentTime = 2.01;
		await press();
		expect( second.currentTime ).toBe( 2.01 );
	} );

	it( 'jumps only to the beginning where a server allows no jump', async () => {
		// As a browser tells it: any other time would end at 0.
		second.seekable = { length: 1, start: () => 0, end: () => 0 };
		first.currentTime = 2;
		second.currentTime = 1;
		await press();
		expect( second.currentTime ).toBe( 1 );
		expect( paused() ).toEqual( [ false, false ] );
		await press();
		expect( second.currentTime ).toBe( 1 );
		await press();
		first.end();
		await press();
		expect( [ first.currentTime, second.currentTime ] ).toEqual( [ 0, 0 ] );
		expect( paused() ).toEqual( [ false, false ] );
	} );

	it.each( [ 'first', 'second' ] )(
		'leaves both paused when the browser refuses the %s',
		async ( which ) => {
			const video = which === 'first' ? first : second;
			video.play.mockRejectedValueOnce( new Error( 'refused' ) );
			await press();
			expect( paused() ).toEqual( [ true, true ] );
			expect( name() ).toBe( 'Play' );
		}
	);

	it( 'does not take a late refusal for one of the next start', async () => {
		let refuse;
		first.play.mockImplementationOnce(
			() => new Promise( ( resolve, reject ) => ( refuse = reject ) )
		);
		await press();
		await press();
		await press();
		refuse( new window.DOMException( 'interrupted', 'AbortError' ) );
		await settle();
		expect( paused() ).toEqual( [ false, false ] );
		expect( name() ).toBe( 'Pause' );
	} );

	it( 'stops both at the end of the first, and starts again from the beginning', async () => {
		await press();
		second.currentTime = 4.9;
		first.end();
		expect( paused() ).toEqual( [ true, true ] );
		expect( name() ).toBe( 'Play' );
		await press();
		expect( [ first.currentTime, second.currentTime ] ).toEqual( [ 0, 0 ] );
		expect( paused() ).toEqual( [ false, false ] );
	} );

	it( 'goes on when only the second is over, and does not start it again', async () => {
		makePlayable( second, 3 );
		await press();
		first.currentTime = 3.5;
		second.end();
		expect( first.paused ).toBe( false );
		expect( name() ).toBe( 'Pause' );
		await press();
		second.play.mockClear();
		await press();
		expect( first.paused ).toBe( false );
		expect( second.play ).not.toHaveBeenCalled();
	} );

	it( 'pauses both when the browser pauses one', async () => {
		await press();
		second.pause();
		expect( paused() ).toEqual( [ true, true ] );
		expect( name() ).toBe( 'Play' );
	} );

	it( 'pauses both and hides itself when the comparison leaves', async () => {
		await press();
		stop();
		expect( paused() ).toEqual( [ true, true ] );
		expect( button.hidden ).toBe( true );
		await press();
		expect( paused() ).toEqual( [ true, true ] );
	} );

	it( 'hides itself when a file does not load', async () => {
		await press();
		second.dispatchEvent( new window.Event( 'error' ) );
		expect( paused() ).toEqual( [ true, true ] );
		expect( button.hidden ).toBe( true );
		// It can fail before the script runs.
		Object.defineProperty( second, 'error', { value: {} } );
		startVideos( document.body.firstElementChild );
		expect( button.hidden ).toBe( true );
	} );

	describe( 'in step', () => {
		beforeEach( () =>
			jest.useFakeTimers( { doNotFake: [ 'setTimeout' ] } )
		);
		afterEach( () => jest.useRealTimers() );

		const look = async () => {
			jest.advanceTimersByTime( 250 );
			await settle();
		};

		it( 'corrects the second by its rate or a jump, and never the first', async () => {
			await press();
			first.currentTime = 2;
			for ( const [ time, rate, end ] of [
				[ 2.03, 1, 2.03 ],
				[ 2.1, 1 - NUDGE, 2.1 ],
				[ 2, 1, 2 ],
				[ 1.9, 1 + NUDGE, 1.9 ],
				[ 2.9, 1 + NUDGE, 2 ],
			] ) {
				second.currentTime = time;
				await look();
				expect( [ second.playbackRate, second.currentTime ] ).toEqual( [
					rate,
					end,
				] );
			}
			expect( [ first.playbackRate, first.currentTime ] ).toEqual( [
				1, 2,
			] );
			await press();
			expect( second.playbackRate ).toBe( 1 );
		} );

		it( 'does not jump again and again where a server allows no jump', async () => {
			await press();
			first.currentTime = 3;
			const jump = jest.fn();
			Object.defineProperty( second, 'currentTime', {
				get: () => 0,
				set: jump,
			} );
			await look();
			await look();
			expect( jump ).toHaveBeenCalledTimes( 1 );
			expect( paused() ).toEqual( [ false, false ] );
		} );

		it( 'leaves a drift alone where a server allows no jump', async () => {
			await press();
			first.currentTime = 3;
			second.currentTime = 1;
			second.seekable = { length: 1, start: () => 0, end: () => 0 };
			await look();
			expect( second.currentTime ).toBe( 1 );
			expect( paused() ).toEqual( [ false, false ] );
		} );

		const loaded = ( end ) => ( {
			networkState: 2,
			buffered: { length: 1, start: () => 0, end: () => end },
		} );
		const change = ( video, values ) =>
			Object.entries( values ).forEach( ( [ key, value ] ) =>
				Object.defineProperty( video, key, {
					value,
					configurable: true,
				} )
			);

		it.each( [
			[ 'first', 'has no data', { readyState: 2 }, { readyState: 4 } ],
			[ 'second', 'has no data', { readyState: 2 }, { readyState: 4 } ],
			[ 'first', 'jumps', { seeking: true }, { seeking: false } ],
			[ 'second', 'jumps', { seeking: true }, { seeking: false } ],
			// WebKit counts the time on, and says nothing.
			[
				'first',
				'is at the end of its data',
				loaded( 2.2 ),
				loaded( 3 ),
			],
			[
				'second',
				'is at the end of its data',
				loaded( 2.2 ),
				loaded( 3 ),
			],
		] )( 'both wait while the %s %s', async ( which, why, late, ready ) => {
			const video = which === 'first' ? first : second;
			await press();
			first.currentTime = 2;
			second.currentTime = 2;
			change( video, late );
			await look();
			// iOS loads nothing for a paused one, so without data it plays on.
			expect( video.paused ).toBe( late.readyState === undefined );
			expect( ( video === first ? second : first ).paused ).toBe( true );
			expect( name() ).toBe( 'Pause' );
			change( video, ready );
			await look();
			expect( paused() ).toEqual( [ false, false ] );
		} );

		it.each( [ 'first', 'second' ] )(
			'leaves the %s to load when both have no picture, and starts them at one time',
			async ( which ) => {
				const [ early, late ] =
					which === 'first' ? [ second, first ] : [ first, second ];
				change( first, { readyState: 1 } );
				change( second, { readyState: 1 } );
				await press();
				await look();
				expect( paused() ).toEqual( [ false, false ] );
				change( early, { readyState: 4 } );
				await look();
				expect( [ early.paused, late.paused ] ).toEqual( [
					true,
					false,
				] );
				// It plays alone until the next look.
				late.currentTime = 0.24;
				change( late, { readyState: 4 } );
				await look();
				expect( paused() ).toEqual( [ false, false ] );
				expect( second.currentTime ).toBe( first.currentTime );
				await press();
				expect( paused() ).toEqual( [ true, true ] );
			}
		);

		it( 'keeps the poster behind a video until it has a picture', async () => {
			first.poster = 'https://example.com/a.jpg';
			change( first, { readyState: 1 } );
			await press();
			const tell = () =>
				first.dispatchEvent( new window.Event( 'timeupdate' ) );
			tell();
			expect( first.style.backgroundImage ).toContain( 'a.jpg' );
			expect( second.style.backgroundImage ).toBe( '' );
			change( first, { readyState: 4 } );
			tell();
			expect( first.style.backgroundImage ).toBe( '' );
		} );

		it( 'takes the poster away from a video that was paused before its picture came', async () => {
			first.poster = 'https://example.com/a.jpg';
			change( first, { readyState: 1 } );
			await press();
			await press();
			expect( first.style.backgroundImage ).toContain( 'a.jpg' );
			change( first, { readyState: 4 } );
			first.dispatchEvent( new window.Event( 'loadeddata' ) );
			expect( first.style.backgroundImage ).toBe( '' );
		} );

		it( 'both wait for a second of data, but not for more than there is', async () => {
			await press();
			change( second, loaded( 0.2 ) );
			await look();
			change( second, loaded( 0.9 ) );
			await look();
			expect( paused() ).toEqual( [ true, true ] );
			first.currentTime = 4.5;
			second.currentTime = 4.5;
			change( second, loaded( 5 ) );
			await look();
			expect( paused() ).toEqual( [ false, false ] );
		} );

		it( 'a press ends the wait', async () => {
			await press();
			change( second, { readyState: 1 } );
			await look();
			first.currentTime = 2;
			second.currentTime = 2.1;
			await press();
			expect( second.currentTime ).toBe( 1.999 );
			change( second, { readyState: 4 } );
			await look();
			expect( paused() ).toEqual( [ true, true ] );
			expect( name() ).toBe( 'Play' );
		} );
	} );

	it( 'with the loop, both start again together at the end of the first', async () => {
		start( 'data-video-loop' );
		makePlayable( second, 3 );
		await press();
		second.end();
		first.end();
		await settle();
		expect( [ first.currentTime, second.currentTime ] ).toEqual( [ 0, 0 ] );
		expect( paused() ).toEqual( [ false, false ] );
		expect( name() ).toBe( 'Pause' );
		await press();
		expect( paused() ).toEqual( [ true, true ] );
	} );

	it( 'with the loop, goes on from an end that the browser does not tell', async () => {
		jest.useFakeTimers();
		start( 'data-video-loop' );
		button.click();
		// Over by its time, but not paused, and no event.
		Object.defineProperty( first, 'ended', {
			get: () => first.currentTime === 5,
			configurable: true,
		} );
		first.currentTime = 5;
		first.play.mockClear();
		jest.advanceTimersByTime( 250 );
		expect( first.play ).not.toHaveBeenCalled();
		jest.advanceTimersByTime( 250 );
		expect( first.play ).toHaveBeenCalledTimes( 1 );
		expect( [ first.currentTime, second.currentTime ] ).toEqual( [ 0, 0 ] );
		jest.advanceTimersByTime( 1000 );
		expect( first.play ).toHaveBeenCalledTimes( 1 );
		expect( paused() ).toEqual( [ false, false ] );
		jest.useRealTimers();
	} );

	describe( 'in and out of view', () => {
		let isHidden = false;
		let isReduced = false;
		let tellMotion;
		let tellView;

		const view = async ( part, height = 100 ) => {
			tellView( [
				{
					isIntersecting: part > 0,
					intersectionRatio: part,
					intersectionRect: { height },
				},
			] );
			await settle();
		};
		const tab = async ( isOff ) => {
			isHidden = isOff;
			document.dispatchEvent( new window.Event( 'visibilitychange' ) );
			await settle();
		};
		const PLAYS = [ false, false ];
		const STANDS = [ true, true ];

		beforeEach( () => {
			isReduced = false;
			Object.defineProperty( document, 'hidden', {
				configurable: true,
				get: () => isHidden,
			} );
			window.IntersectionObserver = class {
				constructor( callback ) {
					tellView = callback;
				}
				observe() {}
				disconnect() {}
			};
			window.matchMedia = () => ( {
				matches: isReduced,
				addEventListener: ( type, listener ) =>
					( tellMotion = ( matches ) => listener( { matches } ) ),
				removeEventListener: () => {},
			} );
			start();
		} );

		afterEach( () => {
			stop();
			isHidden = false;
			delete document.hidden;
			delete window.IntersectionObserver;
			delete window.matchMedia;
		} );

		it( 'waits out of view and in a hidden tab, and goes on after it', async () => {
			await view( 1 );
			expect( paused() ).toEqual( STANDS );
			await press();
			await view( 0 );
			expect( paused() ).toEqual( STANDS );
			expect( name() ).toBe( 'Pause' );
			await view( 0.1 );
			expect( paused() ).toEqual( PLAYS );
			// A phone pauses them first, and tells after it.
			isHidden = true;
			first.pause();
			await tab( true );
			expect( paused() ).toEqual( STANDS );
			await tab( false );
			expect( paused() ).toEqual( PLAYS );
		} );

		it( 'waits while a style hides it', async () => {
			let isShown = true;
			document.querySelector(
				'.gslider-before-after-frame'
			).checkVisibility = () => isShown;
			await view( 1 );
			await press();
			isShown = false;
			await new Promise( ( resolve ) => setTimeout( resolve, 450 ) );
			expect( paused() ).toEqual( STANDS );
			isShown = true;
			await new Promise( ( resolve ) => setTimeout( resolve, 450 ) );
			expect( paused() ).toEqual( PLAYS );
		} );

		it( 'starts by itself with half of it in view, only with that option', async () => {
			await view( 1 );
			expect( paused() ).toEqual( STANDS );
			start( 'data-video-autoplay' );
			await view( 0.4 );
			expect( paused() ).toEqual( STANDS );
			await view( 0.5 );
			expect( paused() ).toEqual( PLAYS );
			expect( name() ).toBe( 'Pause' );
		} );

		it( 'starts by itself when a tall one fills half of the window', async () => {
			start( 'data-video-autoplay' );
			await view( 0.2, window.innerHeight / 2 );
			expect( paused() ).toEqual( PLAYS );
		} );

		it( 'never starts again by itself after a pause of the visitor', async () => {
			start( 'data-video-autoplay data-video-loop' );
			await view( 1 );
			await press();
			for ( const change of [
				() => view( 0 ),
				() => view( 1 ),
				() => tab( true ),
				() => tab( false ),
				() => tellMotion( true ),
				() => tellMotion( false ),
			] ) {
				await change();
				expect( paused() ).toEqual( STANDS );
				expect( name() ).toBe( 'Play' );
			}
		} );

		it( 'starts by itself only once without the loop, and not after a refusal', async () => {
			start( 'data-video-autoplay' );
			await view( 1 );
			first.end();
			await view( 0 );
			await view( 1 );
			expect( paused() ).toEqual( STANDS );
			start( 'data-video-autoplay' );
			first.play.mockRejectedValueOnce( new Error( 'refused' ) );
			await view( 1 );
			await view( 0 );
			await view( 1 );
			expect( paused() ).toEqual( STANDS );
			expect( name() ).toBe( 'Play' );
		} );

		it( 'starts nothing by itself for less motion, but at a press', async () => {
			isReduced = true;
			start( 'data-video-autoplay' );
			await view( 1 );
			expect( paused() ).toEqual( STANDS );
			await press();
			expect( paused() ).toEqual( PLAYS );
		} );

		it( 'stops what started by itself when a visitor asks for less motion', async () => {
			start( 'data-video-autoplay' );
			await view( 1 );
			tellMotion( true );
			expect( paused() ).toEqual( STANDS );
			start( 'data-video-autoplay' );
			await view( 1 );
			await press();
			await press();
			tellMotion( true );
			expect( paused() ).toEqual( PLAYS );
		} );
	} );

	it( 'leaves a comparison of images alone', () => {
		document.body.innerHTML = '<div><img alt=""></div>';
		expect( startVideos( document.body.firstElementChild ) ).toBe(
			undefined
		);
	} );
} );

it.each( [
	[ 0, 1 ],
	[ NEAR, 1 ],
	[ 0.041, 1 - NUDGE ],
	[ FAR, 1 - NUDGE ],
	[ 0.151, 'seek' ],
	[ 60, 'seek' ],
	// Behind the first.
	[ -NEAR, 1 ],
	[ -0.041, 1 + NUDGE ],
	[ -FAR, 1 + NUDGE ],
	[ -0.151, 'seek' ],
	[ -60, 'seek' ],
] )( 'corrects %s seconds with %s', ( drift, correction ) => {
	expect( correctionFor( drift ) ).toBe( correction );
} );

it( 'shows the videos only with a video file on both sides, as the page', () => {
	const { isVideoFile, attributes } = cases.find(
		( { name } ) => name === 'videos-fade'
	);
	const item = completeItem( attributes.items[ 0 ] );
	Object.entries( isVideoFile ).forEach( ( [ address, isFile ] ) =>
		[ 'beforeVideoUrl', 'afterVideoUrl' ].forEach( ( key ) => {
			const videos = videosOf( { ...item, [ key ]: address }, 'fade' );
			expect( [ address, key, !! videos ] ).toEqual( [
				address,
				key,
				isFile,
			] );
		} )
	);
	expect( videosOf( item, 'filter' ) ).toBeNull();
} );

describe( 'the pickers', () => {
	let container;
	let root;
	const onChange = jest.fn();
	const setAttributes = jest.fn();

	beforeEach( () => {
		global.IS_REACT_ACT_ENVIRONMENT = true;
		onChange.mockClear();
		// Of an author who can upload files.
		dispatch( blockEditorStore ).updateSettings( {
			mediaUpload: () => {},
		} );
		// The editor puts the media library in here.
		addFilter( 'editor.MediaUpload', 'gslider/test', () => {
			return ( { allowedTypes, onSelect, render } ) =>
				render( {
					open: () =>
						onSelect( {
							url: `https://example.com/${ allowedTypes }.mp4`,
						} ),
				} );
		} );
		container = document.body.appendChild(
			document.createElement( 'div' )
		);
		root = createRoot( container );
	} );

	afterEach( () => {
		act( () => root.unmount() );
		container.remove();
		removeFilter( 'editor.MediaUpload', 'gslider/test' );
		delete global.IS_REACT_ACT_ENVIRONMENT;
	} );

	const render = ( item, attributes = {} ) =>
		act( () =>
			root.render(
				createElement( VideoPickers, {
					item,
					onChange,
					attributes,
					setAttributes,
				} )
			)
		);
	const picker = ( name ) =>
		container.querySelector( `[role="group"][aria-label="${ name }"]` );
	const buttons = ( name ) => [
		...picker( name ).querySelectorAll( 'button' ),
	];

	it( 'tell the side and the file, also without a comparison', () => {
		render( undefined );
		act( () => buttons( 'Before video' )[ 0 ].click() );
		act( () => buttons( 'After video' )[ 0 ].click() );
		expect( onChange.mock.calls ).toEqual( [
			[ 'before', 'https://example.com/video.mp4' ],
			[ 'after', 'https://example.com/video.mp4' ],
		] );
	} );

	it.each( [
		[ 'Autoplay Videos', 'videoAutoplay' ],
		[ 'Loop Videos', 'videoLoop' ],
	] )( 'have a switch "%s"', ( label, name ) => {
		const toggle = () =>
			[ ...container.querySelectorAll( 'label' ) ].find(
				( { textContent } ) => textContent === label
			).control;
		render( {} );
		expect( toggle().checked ).toBe( false );
		act( () => toggle().click() );
		expect( setAttributes ).toHaveBeenLastCalledWith( { [ name ]: true } );
		render( {}, { [ name ]: true } );
		expect( toggle().checked ).toBe( true );
	} );

	it( 'name the file, take it away and keep the focus', () => {
		render( { afterVideoUrl: 'https://example.com/my%20shot.mp4?v=2' } );
		expect( picker( 'After video' ).textContent ).toContain(
			'my shot.mp4'
		);
		const [ replace, remove ] = buttons( 'After video' );
		act( () => remove.click() );
		expect( onChange ).toHaveBeenCalledWith( 'after', '' );
		expect( document.activeElement ).toBe( replace );
	} );

	it( 'say when a browser cannot play the file', () => {
		const text = 'This file type cannot be played';
		render( {
			beforeVideoUrl: 'https://example.com/a.avi',
			afterVideoUrl: 'https://example.com/b.mp4',
		} );
		expect( picker( 'Before video' ).textContent ).toContain( text );
		expect( picker( 'After video' ).textContent ).not.toContain( text );
	} );
} );

it( 'keeps the video when its poster changes', () => {
	const items = setVideo( [], 'after', 'https://example.com/a.mp4' );
	expect(
		setImage( items, 'after', 'https://example.com/a.jpg', 4 )[ 0 ]
	).toMatchObject( {
		afterVideoUrl: 'https://example.com/a.mp4',
		afterUrl: 'https://example.com/a.jpg',
	} );
} );
