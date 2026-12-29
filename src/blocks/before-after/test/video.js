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
			currentTime: {
				configurable: true,
				get: () => state.time,
				set: ( time ) => {
					state.time = Math.min( time, duration );
					state.ended = false;
				},
			},
		} );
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

	beforeEach( () => {
		document.body.innerHTML = `<div>
			<video class="gslider-before-after-image is-before"></video>
			<video class="gslider-before-after-image is-after"></video>
			<button class="gslider-before-after-play" aria-label="Play" data-label-play="Play" data-label-pause="Pause" hidden></button>
		</div>`;
		button = document.querySelector( 'button' );
		[ first, second ] = document.querySelectorAll( 'video' );
		makePlayable( first, 5 );
		makePlayable( second, 5 );
		stop = startVideos( document.body.firstElementChild );
	} );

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

	it( 'keeps the shape of the poster, which the file can change', async () => {
		second.getBoundingClientRect = () => ( { width: 600, height: 400 } );
		await press();
		expect( second.style.aspectRatio ).toBe( '600 / 400' );
		second.getBoundingClientRect = () => ( { width: 300, height: 100 } );
		await press();
		await press();
		expect( second.style.aspectRatio ).toBe( '600 / 400' );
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
		refuse( new Error( 'interrupted' ) );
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

	it( 'leaves a comparison of images alone', () => {
		document.body.innerHTML = '<div><img alt=""></div>';
		expect( startVideos( document.body.firstElementChild ) ).toBe(
			undefined
		);
	} );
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

	const render = ( item ) =>
		act( () =>
			root.render( createElement( VideoPickers, { item, onChange } ) )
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
