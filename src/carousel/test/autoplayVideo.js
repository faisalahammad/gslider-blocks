/**
 * Internal dependencies
 */
import { initAutoplayVideos, prefersSaveData } from '../autoplayVideo';

let wrapper;
let swiperEl;
let videos;
let readyState;
let visibility;
let isReduced;
let motionListeners;
let observers;

// A Swiper on the slides of the page, each 100 wide. `perView` are in view.
const createSwiper = ( perView = 1, effect = 'slide' ) => {
	const listeners = new Set();
	const swiper = {
		params: { effect },
		isHorizontal: () => true,
		on: jest.fn( ( events, listener ) =>
			events
				.split( ' ' )
				.forEach( ( event ) => listeners.add( [ event, listener ] ) )
		),
		off: jest.fn( ( events, listener ) =>
			listeners.forEach( ( entry ) => {
				if (
					events.split( ' ' ).includes( entry[ 0 ] ) &&
					entry[ 1 ] === listener
				) {
					listeners.delete( entry );
				}
			} )
		),
		listeners,
		moveTo: ( active, event ) => {
			[ ...swiperEl.children ].forEach( ( slide, index ) => {
				const left = ( index - active ) * 100;
				slide.getBoundingClientRect = () => ( {
					left,
					right: left + 100,
				} );
				slide.classList.toggle(
					'swiper-slide-active',
					index === active
				);
			} );
			[ ...listeners ]
				.filter( ( [ name ] ) => name === event )
				.forEach( ( [ , listener ] ) => listener() );
		},
	};
	swiperEl.getBoundingClientRect = () => ( {
		left: 0,
		right: perView * 100,
	} );
	swiperEl.swiper = swiper;
	swiper.moveTo( 0 );
	return swiper;
};

const scroll = ( isIntersecting ) =>
	observers.forEach( ( { callback } ) => callback( [ { isIntersecting } ] ) );

// Start with the carousel on the screen.
const start = ( options ) => {
	const control = initAutoplayVideos( wrapper, swiperEl, options );
	scroll( true );
	return control;
};

const changeMotion = ( reduced ) => {
	isReduced = reduced;
	[ ...motionListeners ].forEach( ( listener ) =>
		listener( { matches: reduced } )
	);
};

// Which videos play, such as `>--`.
const playing = () =>
	videos.map( ( { paused } ) => ( paused ? '-' : '>' ) ).join( '' );

beforeEach( () => {
	document.body.innerHTML = `<div class="wrapper"><div class="swiper">${ '<div class="swiper-slide"><video class="gslider-autoplay-video"></video></div>'.repeat(
		3
	) }</div></div>`;
	wrapper = document.querySelector( '.wrapper' );
	swiperEl = wrapper.firstElementChild;
	videos = [ ...wrapper.querySelectorAll( 'video' ) ];
	videos.forEach( ( video ) => {
		let paused = true;
		Object.defineProperty( video, 'paused', { get: () => paused } );
		video.play = jest.fn( () => {
			paused = false;
			return Promise.resolve();
		} );
		video.pause = jest.fn( () => {
			paused = true;
		} );
	} );

	readyState = 'complete';
	visibility = 'visible';
	Object.defineProperty( document, 'readyState', {
		configurable: true,
		get: () => readyState,
	} );
	Object.defineProperty( document, 'visibilityState', {
		configurable: true,
		get: () => visibility,
	} );

	isReduced = false;
	motionListeners = new Set();
	window.matchMedia = () => ( {
		get matches() {
			return isReduced;
		},
		addEventListener: ( type, listener ) => motionListeners.add( listener ),
		removeEventListener: ( type, listener ) =>
			motionListeners.delete( listener ),
	} );
	observers = new Set();
	window.IntersectionObserver = function ( callback ) {
		this.callback = callback;
		this.observe = () => observers.add( this );
		this.disconnect = () => observers.delete( this );
	};
} );

afterEach( () => {
	delete document.readyState;
	delete document.visibilityState;
	delete window.matchMedia;
	delete window.IntersectionObserver;
} );

describe( 'prefersSaveData', () => {
	afterEach( () => {
		delete window.navigator.connection;
	} );

	it.each( [
		[ 'the browser does not tell', undefined, false ],
		[ 'the browser knows other things only', {}, false ],
		[ 'it is off', { saveData: false }, false ],
		[ 'it is on', { saveData: true }, true ],
	] )( 'when %s', ( name, connection, expected ) => {
		Object.defineProperty( window.navigator, 'connection', {
			configurable: true,
			value: connection,
		} );
		expect( prefersSaveData() ).toBe( expected );
	} );
} );

describe( 'initAutoplayVideos', () => {
	it( 'plays the video in view, muted and in its place', () => {
		createSwiper();
		start();
		expect( playing() ).toBe( '>--' );
		expect( videos[ 0 ].muted ).toBe( true );
		expect( videos[ 0 ].playsInline ).toBe( true );
	} );

	it( 'plays every video in view', () => {
		createSwiper( 2 );
		start();
		expect( playing() ).toBe( '>>-' );
	} );

	it( 'goes by the active slide where the slides are stacked', () => {
		const swiper = createSwiper( 3, 'fade' );
		start();
		expect( playing() ).toBe( '>--' );
		swiper.moveTo( 2, 'slideChange' );
		expect( playing() ).toBe( '-->' );
	} );

	it.each( [ 'slideChange', 'transitionEnd', 'resize' ] )(
		'follows the slides on %s',
		( event ) => {
			const swiper = createSwiper();
			start();
			swiper.moveTo( 1, event );
			expect( playing() ).toBe( '->-' );
		}
	);

	it( 'does not start a playing video again', () => {
		const swiper = createSwiper();
		start();
		swiper.moveTo( 0, 'transitionEnd' );
		expect( videos[ 0 ].play ).toHaveBeenCalledTimes( 1 );
	} );

	it( 'plays only while the carousel is on the screen', () => {
		createSwiper();
		initAutoplayVideos( wrapper, swiperEl );
		expect( playing() ).toBe( '---' );
		scroll( true );
		expect( playing() ).toBe( '>--' );
		scroll( false );
		expect( playing() ).toBe( '---' );
		scroll( true );
		expect( playing() ).toBe( '>--' );
	} );

	it( 'plays in a browser that cannot tell what is on the screen', () => {
		delete window.IntersectionObserver;
		createSwiper();
		initAutoplayVideos( wrapper, swiperEl );
		expect( playing() ).toBe( '>--' );
	} );

	it( 'pauses while the page is hidden', () => {
		createSwiper();
		start();
		visibility = 'hidden';
		document.dispatchEvent( new Event( 'visibilitychange' ) );
		expect( playing() ).toBe( '---' );
		visibility = 'visible';
		document.dispatchEvent( new Event( 'visibilitychange' ) );
		expect( playing() ).toBe( '>--' );
	} );

	it( 'waits until the page is loaded', () => {
		readyState = 'interactive';
		createSwiper();
		start();
		expect( playing() ).toBe( '---' );
		readyState = 'complete';
		window.dispatchEvent( new Event( 'load' ) );
		expect( playing() ).toBe( '>--' );
	} );

	it( 'never plays under reduced motion', () => {
		isReduced = true;
		const swiper = createSwiper();
		start();
		swiper.moveTo( 1, 'transitionEnd' );
		videos.forEach( ( { play } ) => expect( play ).not.toHaveBeenCalled() );
	} );

	it( 'shows the image again when reduced motion is turned on', () => {
		createSwiper();
		start();
		videos[ 0 ].dispatchEvent( new Event( 'playing' ) );
		changeMotion( true );
		expect( playing() ).toBe( '---' );
		expect( videos[ 0 ].classList.contains( 'is-playing' ) ).toBe( false );
	} );

	it( 'follows the Swiper that is created again', () => {
		const old = createSwiper();
		start();
		changeMotion( true );
		old.destroyed = true;
		const swiper = createSwiper();
		changeMotion( false );
		expect( playing() ).toBe( '>--' );
		swiper.moveTo( 1, 'transitionEnd' );
		expect( playing() ).toBe( '->-' );
	} );

	it( 'pauses with the class of the pause button', async () => {
		createSwiper();
		start();
		wrapper.classList.add( 'is-paused' );
		await Promise.resolve();
		expect( playing() ).toBe( '---' );
		wrapper.classList.remove( 'is-paused' );
		await Promise.resolve();
		expect( playing() ).toBe( '>--' );
	} );

	it( 'takes the selector and the class from the caller', () => {
		createSwiper( 3 );
		videos[ 1 ].className = 'own';
		wrapper.classList.add( 'is-paused' );
		start( { selector: '.own', pausedClass: 'stopped' } );
		expect( playing() ).toBe( '->-' );
	} );

	it( 'plays only when the caller allows it', () => {
		createSwiper();
		let allowed = false;
		const { sync } = start( { allow: () => allowed } );
		expect( playing() ).toBe( '---' );
		allowed = true;
		sync();
		expect( playing() ).toBe( '>--' );
	} );

	it( 'keeps the image when the browser refuses to play', async () => {
		createSwiper();
		const refused = Promise.reject( new Error( 'NotAllowedError' ) );
		const caught = jest.spyOn( refused, 'catch' );
		videos[ 0 ].play = () => refused;
		expect( () => start() ).not.toThrow();
		await expect( caught.mock.results[ 0 ].value ).resolves.toBe(
			undefined
		);
		expect( videos[ 0 ].classList.contains( 'is-playing' ) ).toBe( false );
	} );

	it( 'shows a video from its first picture on', () => {
		createSwiper();
		start();
		expect( videos[ 0 ].classList.contains( 'is-playing' ) ).toBe( false );
		videos[ 0 ].dispatchEvent( new Event( 'playing' ) );
		expect( videos[ 0 ].classList.contains( 'is-playing' ) ).toBe( true );
	} );

	it( 'shows a video of another document, as in the canvas of the editor', () => {
		const frame = document.createElement( 'iframe' );
		document.body.append( frame );
		const video = frame.contentDocument.createElement( 'video' );
		video.className = 'gslider-autoplay-video';
		video.pause = () => {};
		expect( video instanceof window.Element ).toBe( false );
		createSwiper();
		const { destroy } = start();
		videos[ 0 ].replaceWith( video );
		video.dispatchEvent( new frame.contentWindow.Event( 'playing' ) );
		expect( video.classList.contains( 'is-playing' ) ).toBe( true );
		destroy();
	} );

	it( 'leaves a video that a click started alone', () => {
		videos[ 0 ].className = 'other';
		const swiper = createSwiper();
		start();
		videos[ 0 ].play();
		swiper.moveTo( 1, 'transitionEnd' );
		expect( playing() ).toBe( '>>-' );
	} );

	it( 'leaves nothing behind when it is destroyed', async () => {
		const swiper = createSwiper();
		const { destroy } = start();
		destroy();
		expect( playing() ).toBe( '---' );
		expect( swiper.listeners.size ).toBe( 0 );
		expect( observers.size ).toBe( 0 );
		expect( motionListeners.size ).toBe( 0 );
		wrapper.classList.add( 'other' );
		await Promise.resolve();
		document.dispatchEvent( new Event( 'visibilitychange' ) );
		window.dispatchEvent( new Event( 'load' ) );
		expect( playing() ).toBe( '---' );
		videos[ 0 ].dispatchEvent( new Event( 'playing' ) );
		expect( videos[ 0 ].classList.contains( 'is-playing' ) ).toBe( false );
	} );
} );
