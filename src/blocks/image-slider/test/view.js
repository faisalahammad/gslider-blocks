/**
 * External dependencies
 */
import { readFileSync } from 'fs';
import { join } from 'path';

/**
 * Internal dependencies
 */
import { creativeTransition } from '@Carousel/creativeTransitions';
import loadSwiper from './fixtures/loadSwiper';

const CONTENT = join( __dirname, 'fixtures/content' );

/** Swipers the view script created: the settings of each, and itself. */
let created;

/** Listeners for a change of the reduced motion setting. */
let motionListeners;
let isReduced;

/** The motion control of a slider, as the view script and the lightbox get it. */
let getControl;

// A Swiper that keeps its settings and does what the scripts ask of it.
function FakeSwiper( element, settings ) {
	created.push( { element, settings, swiper: this } );
	// Swiper uses the values of a breakpoint; the test window is a desktop.
	const { autoplay } = settings.breakpoints[ 1025 ];
	this.el = element;
	this.params = {
		...settings,
		breakpoints: JSON.parse( JSON.stringify( settings.breakpoints ) ),
		autoplay: autoplay && { ...settings.autoplay, ...autoplay },
	};
	this.slides = [ ...element.querySelectorAll( '.swiper-slide' ) ];
	this.activeIndex = 0;
	this.realIndex = 0;
	this.slidesPerViewDynamic = () => 1;
	this.update = jest.fn();
	this.isHorizontal = () => true;
	const listeners = { ...settings.on };
	this.on = jest.fn( ( events, listener ) =>
		events.split( ' ' ).forEach( ( event ) => {
			const others = listeners[ event ];
			listeners[ event ] = () => {
				others?.( this );
				listener( this );
			};
		} )
	);
	this.once = ( event, listener ) => {
		let isDone = false;
		this.on( event, () => {
			if ( ! isDone ) {
				isDone = true;
				listener( this );
			}
		} );
	};
	this.off = ( event ) => delete listeners[ event ];
	this.emit = ( event ) => listeners[ event ]?.( this );
	this.slideTo = jest.fn( ( index ) => {
		this.activeIndex = index;
	} );
	this.slideToLoop = jest.fn( ( index ) => {
		this.realIndex = index;
		this.activeIndex = index;
	} );
	this.autoplay = {
		running: !! this.params.autoplay,
		start: jest.fn( () => {
			this.autoplay.running = true;
			this.emit( 'autoplayStart' );
		} ),
		stop: jest.fn( () => {
			this.autoplay.running = false;
		} ),
		pause: jest.fn(),
	};
	this.destroy = jest.fn( () => {
		this.destroyed = true;
		element.swiper = null;
		element.classList.remove( 'swiper-initialized' );
	} );
	element.swiper = this;
	element.classList.add( 'swiper-initialized' );
}

const changeMotion = ( matches ) => {
	isReduced = matches;
	motionListeners.forEach( ( listener ) => listener( { matches } ) );
};

/** The last Swiper that was created. */
const last = () => created[ created.length - 1 ];

/**
 * A saved slider, as it is on a page.
 *
 * @param {string} file   Old content.
 * @param {Object} change Swiper settings to replace.
 * @return {string} HTML.
 */
const saved = ( file, change = {} ) => {
	const page = document.implementation.createHTMLDocument();
	page.body.innerHTML = readFileSync( join( CONTENT, file ), 'utf8' );
	const wrapper = page.querySelector( '.gslider-image-slider-wrapper' );
	const settings = JSON.parse( wrapper.dataset.swiperSettings );
	const { delay, ...rest } = change;
	Object.assign( settings, rest );
	if ( delay ) {
		settings.autoplay = { disableOnInteraction: false };
		Object.values( settings.breakpoints ).forEach( ( breakpoint ) => {
			breakpoint.autoplay = { delay };
		} );
	}
	wrapper.dataset.swiperSettings = JSON.stringify( settings );
	return wrapper.outerHTML;
};

/**
 * Loads a page with the view script.
 *
 * @param {string} html Content.
 * @return {HTMLElement} The first slider.
 */
const load = ( html ) => {
	document.body.innerHTML = html;
	jest.isolateModules( () => {
		require( '../view' );
		const {
			default: getMotionControl,
		} = require( '@Carousel/motionControl' );
		getControl = ( wrapper ) =>
			getMotionControl( wrapper.querySelector( '.swiper' ), false );
	} );
	document.dispatchEvent( new window.Event( 'DOMContentLoaded' ) );
	return document.querySelector( '.gslider-image-slider-wrapper' );
};

const VERSIONS = [ '1.1.9-default.html', '1.2.3-default.html' ];

let documentListeners;

beforeEach( () => {
	created = [];
	motionListeners = [];
	isReduced = false;
	window.Swiper = FakeSwiper;
	window.matchMedia = jest.fn( ( query ) => ( {
		get matches() {
			return query.includes( 'reduced-motion' ) && isReduced;
		},
		addEventListener: ( type, listener ) =>
			motionListeners.push( listener ),
		removeEventListener: () => {},
	} ) );
	// Each test loads the script again, on the same document.
	documentListeners = [];
	const add = document.addEventListener;
	jest.spyOn( document, 'addEventListener' ).mockImplementation(
		( ...listener ) => {
			documentListeners.push( listener );
			add.apply( document, listener );
		}
	);
} );

afterEach( () => {
	jest.restoreAllMocks();
	documentListeners.forEach( ( listener ) =>
		document.removeEventListener( ...listener )
	);
	delete window.Swiper;
	delete window.matchMedia;
	delete window.IntersectionObserver;
	delete window.wp;
} );

describe( 'view script of the Image Slider', () => {
	it.each( VERSIONS )( 'hands Swiper what %s saved', ( file ) => {
		const wrapper = load( saved( file, { delay: 3000, loop: false } ) );
		const settings = JSON.parse( wrapper.dataset.swiperSettings );

		expect( created ).toHaveLength( 1 );
		expect( last().element ).toBe( wrapper.querySelector( '.swiper' ) );
		expect( last().settings ).toEqual( {
			...settings,
			// The default of our own Swiper.
			containerModifierClass: 'swiper-',
			watchSlidesProgress: true,
			navigation: {
				...settings.navigation,
				nextEl: wrapper.querySelector( '.swiper-button-next' ),
				prevEl: wrapper.querySelector( '.swiper-button-prev' ),
				addIcons: false,
			},
			pagination: {
				...settings.pagination,
				el: wrapper.querySelector( '.swiper-pagination' ),
			},
		} );
	} );

	describe( 'with the creative effect', () => {
		const creative = ( columns, style ) => {
			const [ file ] = VERSIONS;
			const breakpoints = Object.fromEntries(
				[ 0, 768, 1025 ].map( ( width ) => [
					width,
					{ slidesPerView: columns, spaceBetween: 20 },
				] )
			);
			const page = document.createElement( 'div' );
			page.innerHTML = saved( file, { effect: 'creative', breakpoints } );
			page.firstElementChild.dataset.transitionStyle = style;
			load( page.innerHTML );
			return last().settings;
		};

		it( 'looks up the numbers of the saved style', () => {
			const { effect, creativeEffect } = creative( 1, 'tilt' );
			expect( effect ).toBe( 'creative' );
			expect( creativeEffect ).toEqual( creativeTransition( 'tilt' ) );
		} );

		it( 'has no numbers when the columns make it slide', () => {
			const settings = creative( 2, 'tilt' );
			expect( settings.effect ).toBe( 'slide' );
			expect( settings ).not.toHaveProperty( 'creativeEffect' );
		} );
	} );

	it.each( VERSIONS )( 'keeps %s still with reduced motion', ( file ) => {
		isReduced = true;
		load( saved( file, { delay: 3000 } ) );
		const { autoplay, speed, breakpoints } = last().settings;
		expect( { autoplay, speed } ).toEqual( { autoplay: false, speed: 0 } );
		expect( Object.keys( breakpoints ) ).toEqual( [ '0', '768', '1025' ] );
		Object.values( breakpoints ).forEach( ( breakpoint ) =>
			expect( breakpoint ).toMatchObject( { autoplay: false, speed: 0 } )
		);
	} );

	it( 'follows a change of the setting on the open page', () => {
		const wrapper = load(
			saved( '1.2.3-default.html', { delay: 3000, loop: true } )
		);
		const first = last().swiper;
		first.realIndex = 2;

		changeMotion( true );
		expect( created ).toHaveLength( 1 );
		expect( first.autoplay.running ).toBe( false );
		expect( first.params.speed ).toBe( 0 );
		expect( first.params.autoplay ).toBe( false );

		changeMotion( false );
		expect( created ).toHaveLength( 2 );
		const { swiper, settings } = last();
		expect( first.destroyed ).toBe( true );
		expect( swiper.autoplay.running ).toBe( true );
		expect( swiper.realIndex ).toBe( 2 );
		expect( settings ).toEqual( created[ 0 ].settings );
		expect( settings.navigation.nextEl ).toBe(
			wrapper.querySelector( '.swiper-button-next' )
		);
		expect( settings.pagination.el ).toBe(
			wrapper.querySelector( '.swiper-pagination' )
		);
	} );

	it( 'does not start a slider that something holds', () => {
		const wrapper = load( saved( '1.2.3-default.html', { delay: 3000 } ) );
		const motion = getControl( wrapper );

		// As the lightbox does, with a change in both directions meanwhile.
		motion.hold( 'lightbox' );
		changeMotion( true );
		changeMotion( false );
		expect( last().swiper.autoplay.running ).toBe( false );
		motion.release( 'lightbox' );
		expect( last().swiper.autoplay.running ).toBe( true );

		motion.hold( 'lightbox' );
		changeMotion( true );
		motion.release( 'lightbox' );
		expect( last().swiper.autoplay.running ).toBe( false );
	} );

	it( 'waits for a video that plays', () => {
		isReduced = true;
		const wrapper = load(
			saved( '1.2.3-default.html', { delay: 3000 } ).replace(
				/<img[^>]*>/,
				'<div class="gslider-embed-video" data-embed-type="file"><video></video></div>'
			)
		);
		changeMotion( false );
		const { swiper, settings } = last();
		expect( created ).toHaveLength( 2 );
		expect( swiper.autoplay.running ).toBe( false );

		// The visitor goes on to the next slide.
		wrapper.querySelector( 'video' ).pause = jest.fn();
		swiper.activeIndex = 1;
		settings.on.slideChange( swiper );
		expect( swiper.autoplay.running ).toBe( true );
	} );

	it( 'does not wait for a video on another slide', () => {
		isReduced = true;
		const wrapper = load(
			saved( '1.2.3-default.html', { delay: 3000 } ).replace(
				/<img[^>]*>/,
				'<div class="gslider-embed-video" data-embed-type="file"><video></video></div>'
			)
		);
		wrapper.querySelector( 'video' ).pause = jest.fn();
		// The visitor went on before the change, and the slide is kept.
		last().swiper.realIndex = 1;
		changeMotion( false );
		expect( last().swiper.activeIndex ).toBe( 1 );
		expect( last().swiper.autoplay.running ).toBe( true );
	} );

	describe( 'with several reasons to hold it', () => {
		const VIDEO =
			'<div class="gslider-embed-video" data-embed-type="file" data-embed-id="https://example.com/a.mp4"><button class="gslider-embed-video-play"></button></div>';
		let wrapper;
		let next;

		const isRunning = () => last().swiper.autoplay.running;
		const focus = ( type, target, relatedTarget = null ) =>
			target.dispatchEvent(
				new window.FocusEvent( type, { bubbles: true, relatedTarget } )
			);
		const play = () => {
			wrapper.querySelector( '.gslider-embed-video-play' ).click();
			wrapper.querySelector( 'video' ).pause = jest.fn();
		};
		const goTo = ( index ) => {
			const { swiper } = last();
			swiper.activeIndex = index;
			swiper.realIndex = index;
			swiper.emit( 'slideChange' );
		};

		beforeEach( () => {
			wrapper = load(
				saved( '1.2.3-default.html', { delay: 3000 } ).replace(
					/<img[^>]*>/,
					VIDEO
				)
			);
			next = wrapper.querySelector( '.swiper-button-next' );
			// The test browser does not know keyboard focus.
			next.matches = () => true;
		} );

		it( 'waits for the focus after a video', () => {
			play();
			expect( isRunning() ).toBe( false );
			focus( 'focusin', next );
			goTo( 1 );
			expect( isRunning() ).toBe( false );
			focus( 'focusout', next );
			expect( isRunning() ).toBe( true );
		} );

		it( 'waits for a video after the focus', () => {
			focus( 'focusin', next );
			play();
			focus( 'focusout', next );
			expect( isRunning() ).toBe( false );
			goTo( 1 );
			expect( isRunning() ).toBe( true );
		} );

		describe( 'when a video file ends', () => {
			// Neither event bubbles in a browser.
			const send = ( type ) =>
				wrapper
					.querySelector( 'video' )
					.dispatchEvent( new window.Event( type ) );
			const starts = () => last().swiper.autoplay.start.mock.calls.length;

			it( 'goes on, once', () => {
				play();
				send( 'ended' );
				expect( isRunning() ).toBe( true );
				expect( starts() ).toBe( 1 );
				expect( last().element.dataset ).not.toHaveProperty(
					'embedAutoplayStopped'
				);
				send( 'ended' );
				expect( starts() ).toBe( 1 );
			} );

			it( 'waits for the focus', () => {
				focus( 'focusin', next );
				play();
				send( 'ended' );
				expect( isRunning() ).toBe( false );
				focus( 'focusout', next );
				expect( isRunning() ).toBe( true );
			} );

			it( 'waits for keyboard focus on the player that sent no event', () => {
				play();
				const video = wrapper.querySelector( 'video' );
				video.tabIndex = 0;
				video.focus();
				focus( 'focusout', video );
				const { matches } = video;
				video.matches = ( selector ) =>
					selector === ':focus-visible' ||
					matches.call( video, selector );
				send( 'ended' );
				expect( isRunning() ).toBe( false );
				video.blur();
				expect( isRunning() ).toBe( true );
			} );

			it( 'takes the focus of a mouse press from the player', () => {
				play();
				const video = wrapper.querySelector( 'video' );
				video.tabIndex = 0;
				const { matches } = video;
				video.matches = ( selector ) =>
					selector !== ':focus-visible' &&
					matches.call( video, selector );
				video.focus();
				expect( document.activeElement ).toBe( video );
				send( 'ended' );
				expect( document.activeElement ).toBe( document.body );
				expect( isRunning() ).toBe( true );
			} );

			it.each( [ 'visitor', 'lightbox', 'offscreen' ] )(
				'waits for the hold %s',
				( reason ) => {
					play();
					const motion = getControl( wrapper );
					motion.hold( reason );
					send( 'ended' );
					expect( isRunning() ).toBe( false );
					motion.release( reason );
					expect( isRunning() ).toBe( true );
				}
			);

			it( 'does not start a slider without autoplay', () => {
				const { swiper } = last();
				swiper.params.autoplay = false;
				swiper.autoplay.running = false;
				play();
				send( 'ended' );
				expect( isRunning() ).toBe( false );
			} );

			it( 'leaves other videos on the page alone', () => {
				play();
				const other = document.createElement( 'video' );
				last().element.append( other );
				other.dispatchEvent( new window.Event( 'ended' ) );
				expect( isRunning() ).toBe( false );
			} );

			it( 'waits again when it is played again, but not off screen', () => {
				play();
				send( 'ended' );
				const video = wrapper.querySelector( 'video' );
				send( 'play' );
				expect( isRunning() ).toBe( true );
				Object.defineProperty( video, 'paused', { value: false } );
				send( 'play' );
				expect( isRunning() ).toBe( false );
				send( 'ended' );
				expect( isRunning() ).toBe( true );
			} );
		} );

		it( 'forgets a video that left the view under reduced motion', () => {
			play();
			changeMotion( true );
			goTo( 1 );
			expect( isRunning() ).toBe( false );
			changeMotion( false );
			expect( isRunning() ).toBe( true );
		} );

		it.each( [
			[ 'at once', [], [] ],
			[ 'after reduced motion', [ true ], [ false ] ],
		] )(
			'goes on %s when a player did not load',
			( name, before, after ) => {
				jest.useFakeTimers();
				const { dataset } = wrapper.querySelector(
					'.gslider-embed-video'
				);
				dataset.embedType = 'youtube';
				dataset.embedId = 'dQw4w9WgXcQ';
				const button = wrapper.querySelector(
					'.gslider-embed-video-play'
				);
				button.click();
				expect( isRunning() ).toBe( false );
				before.forEach( ( matches ) => changeMotion( matches ) );
				// The shared video code takes the player away.
				jest.advanceTimersByTime( 10000 );
				jest.useRealTimers();
				expect( wrapper.querySelector( 'iframe' ) ).toBeNull();
				after.forEach( ( matches ) => changeMotion( matches ) );
				// It gives the focus back to the button, which holds the slider.
				expect( isRunning() ).toBe( false );
				button.blur();
				expect( isRunning() ).toBe( true );
			}
		);

		it( 'holds for focus that was there before it moved', () => {
			changeMotion( true );
			next.tabIndex = 0;
			next.focus();
			changeMotion( false );
			expect( isRunning() ).toBe( false );
			next.blur();
			expect( isRunning() ).toBe( true );
		} );

		it( 'goes on when a loop took the focus from a link', () => {
			next.tabIndex = 0;
			next.focus();
			expect( isRunning() ).toBe( false );
			last().swiper.emit( 'transitionEnd' );
			expect( isRunning() ).toBe( false );
			// Without an event, as some browsers do.
			Object.defineProperty( document, 'activeElement', {
				value: document.body,
				configurable: true,
			} );
			last().swiper.emit( 'transitionEnd' );
			delete document.activeElement;
			expect( isRunning() ).toBe( true );
		} );

		it( 'stays paused under the pointer', () => {
			const { swiper } = last();
			const pointer = ( type, pointerType ) =>
				swiper.el.dispatchEvent(
					Object.assign( new window.Event( type ), { pointerType } )
				);
			swiper.params.autoplay.pauseOnMouseEnter = true;
			pointer( 'pointerenter', 'touch' );
			focus( 'focusin', next );
			focus( 'focusout', next );
			expect( swiper.autoplay.pause ).not.toHaveBeenCalled();
			pointer( 'pointerenter', 'mouse' );
			focus( 'focusin', next );
			focus( 'focusout', next );
			expect( swiper.autoplay.pause ).toHaveBeenCalledTimes( 1 );
			pointer( 'pointerleave', 'mouse' );
			focus( 'focusin', next );
			focus( 'focusout', next );
			expect( swiper.autoplay.pause ).toHaveBeenCalledTimes( 1 );
		} );
	} );

	it( 'lets Tab go on to the next slide in view of a loop', () => {
		const wrapper = load( saved( '1.2.3-default.html', { loop: true } ) );
		const { el, slides } = last().swiper;
		slides[ 1 ].setAttribute( 'inert', '' );
		// As Swiper does on the first and the last image.
		el.addEventListener(
			'keydown',
			() => slides[ 0 ].setAttribute( 'inert', '' ),
			true
		);
		const press = ( key ) =>
			slides[ 2 ].dispatchEvent(
				new window.KeyboardEvent( 'keydown', { key, bubbles: true } )
			);
		// Without arrows and bullets Tab goes through all slides, and then out.
		press( 'Tab' );
		expect( wrapper.querySelectorAll( '[inert]' ) ).toHaveLength( 2 );
		slides[ 0 ].removeAttribute( 'inert' );

		const nextEl = wrapper.querySelector( '.swiper-button-next' );
		nextEl.setAttribute( 'tabindex', '0' );
		nextEl.getClientRects = () => [ {} ];
		last().swiper.navigation = { nextEl };
		press( 'Tab' );
		expect(
			slides.map( ( slide ) => slide.hasAttribute( 'inert' ) )
		).toEqual( slides.map( ( slide, index ) => index === 1 ) );
		press( 'Enter' );
		expect( wrapper.querySelectorAll( '[inert]' ) ).toHaveLength( 2 );
	} );

	describe( 'with a loop', () => {
		/**
		 * Loads a slider with six slides.
		 *
		 * @param {Object} columns `slidesPerView` by breakpoint.
		 * @param {Object} change  Swiper settings to replace.
		 */
		const loadLoop = ( columns, change = {} ) => {
			const page = document.createElement( 'div' );
			page.innerHTML = saved( '1.2.3-default.html', {
				loop: true,
				...change,
			} );
			const { dataset } = page.firstChild;
			const settings = JSON.parse( dataset.swiperSettings );
			Object.entries( columns ).forEach( ( [ width, slidesPerView ] ) => {
				Object.assign( settings.breakpoints[ width ], {
					slidesPerView,
					...change.breakpoint,
				} );
			} );
			dataset.swiperSettings = JSON.stringify( settings );
			return load( page.innerHTML );
		};
		const modes = ( { settings } = last() ) =>
			Object.values( settings.breakpoints ).map( ( { loop, rewind } ) => {
				expect( rewind ).toBe( ! loop );
				return loop ? 'loop' : 'rewind';
			} );
		const LOOP = [ 'loop', 'loop', 'loop' ];

		it( 'loops with enough slides', () => {
			loadLoop( { 0: 1, 768: '2', 1025: 5 } );
			expect( modes() ).toEqual( LOOP );
		} );

		it( 'rewinds only where there are too few slides', () => {
			loadLoop( { 0: 1, 768: '5.2', 1025: 6 } );
			expect( modes() ).toEqual( [ 'loop', 'rewind', 'rewind' ] );
			// Also when the slider is created again.
			changeMotion( true );
			changeMotion( false );
			expect( created ).toHaveLength( 2 );
			expect( modes() ).toEqual( [ 'loop', 'rewind', 'rewind' ] );
		} );

		it( 'counts centred slides and the step', () => {
			const columns = { 0: 1, 768: 3, 1025: 4 };
			loadLoop( columns );
			expect( modes() ).toEqual( LOOP );
			loadLoop( { ...columns, 1025: 5 }, { centeredSlides: true } );
			expect( modes() ).toEqual( LOOP );
			loadLoop( { ...columns, 1025: '4.5' }, { centeredSlides: true } );
			expect( modes() ).toEqual( LOOP );
			loadLoop( { ...columns, 1025: '5.5' }, { centeredSlides: true } );
			expect( modes() ).toEqual( [ 'loop', 'loop', 'rewind' ] );
			loadLoop( columns, { breakpoint: { slidesPerGroup: 2 } } );
			expect( modes() ).toEqual( LOOP );
			loadLoop( columns, { breakpoint: { slidesPerGroup: 4 } } );
			expect( modes() ).toEqual( [ 'rewind', 'rewind', 'rewind' ] );
		} );

		it( 'rewinds a centred row of natural width', () => {
			// The test window is 1024 pixels wide.
			const columns = { 0: 1, 768: 'auto', 1025: 'auto' };
			loadLoop( columns );
			expect( modes() ).toEqual( LOOP );
			expect( last().settings.on.beforeLoopFix ).toBeDefined();
			loadLoop( columns, { centeredSlides: true } );
			expect( last().settings.on?.beforeLoopFix ).toBeUndefined();
			expect( modes() ).toEqual( [ 'loop', 'rewind', 'rewind' ] );
			changeMotion( true );
			changeMotion( false );
			expect( modes() ).toEqual( [ 'loop', 'rewind', 'rewind' ] );
		} );

		it( 'does not count blank slides and those of a slider inside', () => {
			const slides = ( name, count ) =>
				`<div class="swiper-slide ${ name }"></div>`.repeat( count );
			load(
				saved( '1.2.3-default.html', { loop: true } ).replace(
					/(<div class="swiper-wrapper">).*/s,
					`$1<div class="swiper-slide"><div class="swiper"><div class="swiper-wrapper">${ slides(
						'',
						3
					) }</div></div></div>${ slides(
						'swiper-slide-blank',
						2
					) }</div></div></div>`
				)
			);
			expect( modes() ).toEqual( [ 'rewind', 'rewind', 'rewind' ] );
		} );

		it( 'stops a long swipe at the last slide while it rewinds', () => {
			loadLoop( { 1025: 6 } );
			const swipe = ( rewind, isEnd ) => {
				const { swiper } = last();
				Object.assign( swiper, { isEnd: false, isBeginning: true } );
				swiper.params.rewind = rewind;
				swiper.emit( 'touchStart' );
				swiper.isEnd = isEnd;
				swiper.emit( 'touchEnd' );
				return swiper.isEnd;
			};
			expect( swipe( true, true ) ).toBe( false );
			expect( swipe( false, true ) ).toBe( true );
			changeMotion( true );
			changeMotion( false );
			expect( swipe( true, true ) ).toBe( false );
		} );

		it( 'puts the slides back in order at a width without a loop', () => {
			const slides = ( numbered ) =>
				[ 2, 0, 1 ].map( ( index ) => {
					const slide = document.createElement( 'div' );
					if ( numbered ) {
						slide.setAttribute( 'data-swiper-slide-index', index );
					}
					return slide;
				} );
			// Whether Swiper was told to, and with which loop it was called.
			const change = ( loop, numbered ) => {
				loadLoop( { 768: 6 } );
				const { swiper } = last();
				const calls = [];
				swiper.params.loop = loop;
				swiper.slides = slides( numbered );
				// It does nothing while the loop is off.
				swiper.loopDestroy = () => calls.push( swiper.params.loop );
				swiper.emit( 'breakpoint' );
				expect( swiper.params.loop ).toBe( loop );
				return calls;
			};
			expect( change( false, true ) ).toEqual( [ true ] );
			expect( change( false, false ) ).toEqual( [] );
			expect( change( true, true ) ).toEqual( [] );
		} );
	} );

	it( 'registers a slider once', () => {
		const observe = jest.fn();
		window.IntersectionObserver = function () {
			this.observe = observe;
		};
		const actions = [];
		window.wp = {
			hooks: { addAction: ( ...action ) => actions.push( action ) },
		};
		load( saved( '1.2.3-default.html', { delay: 3000 } ) );
		actions.forEach( ( [ , , run ] ) => run() );
		expect( created ).toHaveLength( 1 );
		expect( observe.mock.calls ).toEqual( [ [ last().element ] ] );
		const { on } = last().swiper;
		const syncs = () =>
			on.mock.calls.filter( ( [ events ] ) =>
				events.includes( 'slidesLengthChange' )
			);
		// The tab order and the hidden slides.
		expect( syncs() ).toHaveLength( 2 );
		// Keyboard focus holds it once.
		const { swiper, element } = last();
		element.matches = () => true;
		element.dispatchEvent(
			new window.FocusEvent( 'focusin', { bubbles: true } )
		);
		expect( swiper.autoplay.stop ).toHaveBeenCalledTimes( 1 );

		changeMotion( true );
		changeMotion( false );
		expect( created ).toHaveLength( 2 );
	} );

	describe( 'with a play/pause button', () => {
		const LABELS = `data-gslider-labels='{"pause":"Pausar","play":"Reproducir"}'`;
		const withButton = ( labels = '' ) =>
			saved( '1.2.3-default.html', { delay: 3000 } )
				.replace( '<div ', `<div ${ labels } ` )
				.replace(
					'<div class="swiper-wrapper">',
					'<button type="button" class="gslider-play-pause is-unnamed"></button>$&'
				);
		const buttonOf = ( wrapper ) =>
			wrapper.querySelector( '.gslider-play-pause' );
		const nameOf = ( wrapper ) =>
			buttonOf( wrapper ).getAttribute( 'aria-label' );
		const isRunning = () => last().swiper.autoplay.running;

		it( 'names it in the language of the site', () => {
			const wrapper = load( withButton( LABELS ) );
			expect( nameOf( wrapper ) ).toBe( 'Pausar' );
			expect( buttonOf( wrapper ).className ).toBe(
				'gslider-play-pause'
			);
			expect( buttonOf( wrapper ).children ).toHaveLength( 2 );
			buttonOf( wrapper ).click();
			expect( nameOf( wrapper ) ).toBe( 'Reproducir' );
		} );

		it( 'names it in English without names', () => {
			expect( nameOf( load( withButton() ) ) ).toBe( 'Pause carousel' );
		} );

		it( 'stays paused until it is pressed again', () => {
			const wrapper = load( withButton() );
			const next = wrapper.querySelector( '.swiper-button-next' );
			next.matches = () => true;
			const focus = ( type ) =>
				next.dispatchEvent(
					new window.FocusEvent( type, { bubbles: true } )
				);
			buttonOf( wrapper ).click();
			expect( isRunning() ).toBe( false );
			focus( 'focusin' );
			focus( 'focusout' );
			getControl( wrapper ).hold( 'offscreen' );
			getControl( wrapper ).release( 'offscreen' );
			expect( isRunning() ).toBe( false );
			buttonOf( wrapper ).click();
			expect( isRunning() ).toBe( true );
			expect( nameOf( wrapper ) ).toBe( 'Pause carousel' );
		} );

		it( 'binds it once, also when the slider starts again', () => {
			const actions = [];
			window.wp = {
				hooks: { addAction: ( ...action ) => actions.push( action ) },
			};
			const wrapper = load( withButton() );
			actions.forEach( ( [ , , run ] ) => run() );
			// Two listeners would pause it and start it again.
			buttonOf( wrapper ).click();
			expect( isRunning() ).toBe( false );

			changeMotion( true );
			expect( buttonOf( wrapper ).hidden ).toBe( true );
			changeMotion( false );
			expect( created ).toHaveLength( 2 );
			expect( buttonOf( wrapper ).hidden ).toBe( false );
			expect( nameOf( wrapper ) ).toBe( 'Pause carousel' );
			expect( isRunning() ).toBe( true );
			buttonOf( wrapper ).click();
			expect( isRunning() ).toBe( false );
			expect( buttonOf( wrapper ).children ).toHaveLength( 2 );
		} );

		describe( 'in a slider that was saved without one', () => {
			const old = ( attributes = 'data-play-pause="auto"' ) =>
				saved( '1.2.3-default.html', { delay: 3000 } ).replace(
					'<div ',
					`<div ${ attributes } `
				);

			it( 'adds it as the first element', () => {
				const wrapper = load(
					old( `${ LABELS } data-play-pause="auto"` )
				);
				const button = buttonOf( wrapper );
				expect(
					wrapper.querySelector( '.swiper' ).firstElementChild
				).toBe( button );
				expect( nameOf( wrapper ) ).toBe( 'Pausar' );
				button.click();
				expect( isRunning() ).toBe( false );
				button.click();
				expect( isRunning() ).toBe( true );
			} );

			it( 'adds it once', () => {
				const actions = [];
				window.wp = {
					hooks: {
						addAction: ( ...action ) => actions.push( action ),
					},
				};
				const wrapper = load( old() );
				actions.forEach( ( [ , , run ] ) => run() );
				changeMotion( true );
				changeMotion( false );
				actions.forEach( ( [ , , run ] ) => run() );
				expect(
					wrapper.querySelectorAll( '.gslider-play-pause' )
				).toHaveLength( 1 );
			} );

			it( 'adds none unless the page asks for it', () => {
				expect( buttonOf( load( old( '' ) ) ) ).toBeNull();
			} );

			it( 'keeps a button that was saved', () => {
				const wrapper = load( withButton( 'data-play-pause="auto"' ) );
				expect(
					wrapper.querySelectorAll( '.gslider-play-pause' )
				).toHaveLength( 1 );
			} );
		} );

		it( 'marks a slider whose slides are all in view', () => {
			const wrapper = load( withButton() );
			const isMarked = () =>
				wrapper.classList.contains( 'is-motionless' );
			expect( isMarked() ).toBe( false );
			const { swiper } = last();
			swiper.isLocked = true;
			swiper.emit( 'lock' );
			expect( isMarked() ).toBe( true );
			swiper.isLocked = false;
			swiper.emit( 'unlock' );
			expect( isMarked() ).toBe( false );
		} );

		it( 'does not mark one whose image zooms', () => {
			const wrapper = load(
				withButton().replace(
					'gslider-image-slider-wrapper',
					'$& has-ken-burns'
				)
			);
			const { swiper } = last();
			swiper.isLocked = true;
			swiper.emit( 'lock' );
			expect( wrapper.classList.contains( 'is-motionless' ) ).toBe(
				false
			);
		} );

		it( 'hides it with reduced motion', () => {
			isReduced = true;
			expect( buttonOf( load( withButton() ) ).hidden ).toBe( true );
		} );
	} );

	describe( 'with a progress line', () => {
		const bindings = () =>
			created.map(
				( { swiper } ) =>
					swiper.on.mock.calls.filter(
						( [ name ] ) => name === 'autoplayTimeLeft'
					).length
			);

		it( 'follows each Swiper once', () => {
			load(
				saved( '1.2.3-default.html', { delay: 3000 } ).replace(
					'<div class="swiper-wrapper">',
					'<div class="gslider-autoplay-progress position-bottom" aria-hidden="true"><span class="gslider-autoplay-progress-fill"></span></div>$&'
				)
			);
			changeMotion( true );
			changeMotion( false );
			expect( bindings() ).toEqual( [ 1, 1 ] );
		} );

		it( 'does nothing without the line', () => {
			load( saved( '1.2.3-default.html', { delay: 3000 } ) );
			expect( bindings() ).toEqual( [ 0 ] );
		} );
	} );

	describe( 'in a tab that is closed at the start', () => {
		/**
		 * Opens the tab of a slider that the real Swiper runs.
		 *
		 * @param {Object} change Swiper settings to replace.
		 * @return {Object} Swiper, when the slider has its width.
		 */
		const openTab = ( change ) => {
			let width = 0;
			jest.spyOn(
				window.Element.prototype,
				'clientWidth',
				'get'
			).mockImplementation( () => width );
			jest.spyOn(
				window.HTMLElement.prototype,
				'offsetWidth',
				'get'
			).mockImplementation( () => width );
			const Swiper = loadSwiper();
			window.Swiper = function ( element, settings ) {
				return new Swiper( element, {
					...settings,
					resizeObserver: false,
				} );
			};
			const wrapper = load( saved( '1.2.3-default.html', change ) );
			width = 600;
			window.dispatchEvent( new window.Event( 'resize' ) );
			return wrapper.querySelector( '.swiper' ).swiper;
		};

		it.each( [
			[ 'the cards', { effect: 'cards' } ],
			[ 'the active slide in the middle', { centeredSlides: true } ],
			[ 'none of them', {} ],
		] )( 'knows the place of each slide with %s', ( name, change ) => {
			const swiper = openTab( { ...change, loop: false } );
			expect( swiper.slides.length ).toBeGreaterThan( 1 );
			swiper.slides.forEach( ( { swiperSlideOffset, progress } ) => {
				expect( swiperSlideOffset ).not.toBeNaN();
				expect( progress ).not.toBeNaN();
			} );
			swiper.destroy();
		} );
	} );

	it( 'has the columns of the device in a slider that keeps its width', () => {
		const resizeWindow = ( width ) => {
			window.innerWidth = width;
			window.dispatchEvent( new window.Event( 'resize' ) );
			jest.runAllTimers();
		};
		jest.useFakeTimers();
		const { innerWidth } = window;
		window.matchMedia = ( query ) => ( {
			matches:
				window.innerWidth >=
				( query.match( /min-width: (\d+)px/ )?.[ 1 ] ?? Infinity ),
			addEventListener: () => {},
			removeEventListener: () => {},
		} );
		// With it Swiper does not listen to the window.
		window.ResizeObserver = class {
			observe() {}
			unobserve() {}
			disconnect() {}
		};
		[
			[ window.Element.prototype, 'clientWidth' ],
			[ window.HTMLElement.prototype, 'offsetWidth' ],
		].forEach( ( [ prototype, side ] ) =>
			jest.spyOn( prototype, side, 'get' ).mockReturnValue( 600 )
		);
		window.Swiper = loadSwiper();
		window.innerWidth = 1280;
		const { swiper } = load(
			saved( '1.2.3-default.html', {
				loop: false,
				breakpoints: {
					0: { slidesPerView: 1 },
					768: { slidesPerView: 2 },
					1025: { slidesPerView: 3 },
				},
			} )
		).querySelector( '.swiper' );
		const columns = [ 820, 390, 1280 ].map( ( width ) => {
			resizeWindow( width );
			return swiper.params.slidesPerView;
		} );
		expect( columns ).toEqual( [ 2, 1, 3 ] );

		const onResize = jest.fn();
		swiper.on( 'resize', onResize );
		resizeWindow( 1100 );
		// This slider got another width too, and Swiper was first.
		window.innerWidth = 820;
		window.dispatchEvent( new window.Event( 'resize' ) );
		swiper.setBreakpoint();
		jest.runAllTimers();
		expect( onResize ).not.toHaveBeenCalled();

		swiper.destroy();
		jest.useRealTimers();
		delete window.ResizeObserver;
		window.innerWidth = innerWidth;
	} );

	it.each( [
		[ 'repeats the images for our Swiper', true ],
		[ 'leaves the copies to an older Swiper', false ],
	] )( '%s where the loop has too few', ( _, isOurs ) => {
		if ( isOurs ) {
			FakeSwiper.prototype.recalcSlides = () => {};
		}
		const wrapper = load(
			saved( '1.2.3-default.html', {
				breakpoints: Object.fromEntries(
					[ 0, 768, 1025 ].map( ( width ) => [
						width,
						{ slidesPerView: 6 },
					] )
				),
			} ).replace( 'class="', 'class="has-filled-loop ' )
		);
		delete FakeSwiper.prototype.recalcSlides;
		expect( last().element ).toBe( wrapper.querySelector( '.swiper' ) );
		expect( !! wrapper.querySelector( '.is-marquee-copy' ) ).toBe( isOurs );
	} );

	it( 'takes the live region off the captions before Swiper starts', () => {
		const LIVE = '.gslider-image-slider-caption[aria-live]';
		const caption =
			'<div class="gslider-image-slider-caption" aria-live="polite">Caption</div>';
		let atStart;
		window.Swiper = function ( element, settings ) {
			atStart = element.querySelectorAll( LIVE ).length;
			return new FakeSwiper( element, settings );
		};
		const actions = [];
		window.wp = {
			hooks: { addAction: ( ...action ) => actions.push( action ) },
		};
		const wrapper = load(
			saved( '1.2.3-default.html' ).replace(
				/<img[^>]*>/g,
				`$&${ caption }`
			) + caption
		);
		expect( atStart ).toBe( 0 );
		expect(
			wrapper.querySelectorAll( '.gslider-image-slider-caption' ).length
		).toBeGreaterThan( 1 );
		expect( wrapper.querySelectorAll( LIVE ) ).toHaveLength( 0 );
		// Not of this block.
		expect( document.querySelectorAll( LIVE ) ).toHaveLength( 1 );

		actions.forEach( ( [ , , run ] ) => run() );
		expect( created ).toHaveLength( 1 );
	} );

	it( 'cross-fades one slide at a time, also when it starts again', () => {
		load( saved( '1.1.9-fade.html' ) );
		changeMotion( true );
		changeMotion( false );
		expect( created ).toHaveLength( 2 );
		created.forEach( ( { settings } ) => {
			expect( settings.effect ).toBe( 'fade' );
			expect( settings.fadeEffect ).toEqual( { crossFade: true } );
			Object.values( settings.breakpoints ).forEach( ( breakpoint ) =>
				expect( breakpoint ).toMatchObject( {
					slidesPerView: 1,
					spaceBetween: 0,
					speed: 800,
				} )
			);
		} );
	} );

	it( 'keeps a fade still with reduced motion', () => {
		isReduced = true;
		load( saved( '1.2.3-fade.html', { delay: 3000 } ) );
		const { settings } = last();
		expect( settings.effect ).toBe( 'fade' );
		expect( settings.autoplay ).toBe( false );
		Object.values( settings.breakpoints ).forEach( ( breakpoint ) =>
			expect( breakpoint ).toMatchObject( { autoplay: false, speed: 0 } )
		);
	} );

	describe( 'with a free drag', () => {
		const freeMode = { enabled: true, momentum: true };
		const slider = ( change ) =>
			saved( '1.2.3-default.html', { freeMode, ...change } );

		afterEach( () => jest.useRealTimers() );

		it( 'glides, but not with reduced motion', () => {
			load( slider() );
			expect( last().settings.freeMode ).toEqual( {
				...freeMode,
				momentumBounce: false,
			} );
			isReduced = true;
			load( slider() );
			expect( last().settings.freeMode.momentum ).toBe( false );
		} );

		it( 'follows a change of the reduced motion setting', () => {
			load( slider() );
			const { swiper } = last();
			changeMotion( true );
			expect( swiper.params.freeMode.momentum ).toBe( false );
			changeMotion( false );
			expect( last().swiper ).not.toBe( swiper );
			expect( last().settings.freeMode.momentum ).toBe( true );
		} );

		describe( 'and autoplay', () => {
			const release = ( change, state = {} ) => {
				jest.useFakeTimers();
				load( change || slider( { delay: 3000 } ) );
				const { swiper } = last();
				const { running = true, animating = false, still } = state;
				const { hasRoom = true } = state;
				swiper.emit( 'touchStart' );
				if ( ! still ) {
					swiper.emit( 'sliderFirstMove' );
				}
				swiper.emit( 'touchEnd' );
				Object.assign( swiper.autoplay, { running, paused: true } );
				swiper.animating = animating;
				swiper.translate = -500;
				swiper.getTranslate = () => ( hasRoom ? -400 : -500 );
				swiper.wrapperEl = document.createElement( 'div' );
				swiper.wrapperEl.addEventListener( 'transitionend', () => {
					swiper.animating = false;
				} );
				jest.advanceTimersByTime( 1 );
				return swiper;
			};

			it( 'goes on when the row rests', () => {
				const { autoplay } = release();
				expect( autoplay.start ).toHaveBeenCalledTimes( 1 );
				expect( autoplay.paused ).toBe( false );
			} );

			it( 'goes on after the mouse wheel', () => {
				const swiper = release( null, { still: true } );
				const ended = jest.fn();
				swiper.wrapperEl.addEventListener( 'transitionend', ended );
				swiper.emit( 'scroll' );
				expect( swiper.autoplay.start ).toHaveBeenCalledTimes( 1 );
				expect( ended ).not.toHaveBeenCalled();
				// A slide change that the wheel cuts off.
				swiper.animating = true;
				swiper.emit( 'scroll' );
				expect( ended ).toHaveBeenCalledTimes( 1 );
			} );

			it( 'goes on after a flick with nowhere to glide', () => {
				const swiper = release( null, {
					animating: true,
					hasRoom: false,
				} );
				expect( swiper.animating ).toBe( false );
				expect( swiper.autoplay.start ).toHaveBeenCalledTimes( 1 );
			} );

			it( 'goes on after the glide, once', () => {
				const swiper = release( null, { animating: true } );
				expect( swiper.autoplay.start ).not.toHaveBeenCalled();
				swiper.emit( 'transitionEnd' );
				swiper.emit( 'transitionEnd' );
				expect( swiper.autoplay.start ).toHaveBeenCalledTimes( 1 );
			} );

			it.each( [
				[ 'a press without a drag', null, { still: true } ],
				[ 'something stopped it', null, { running: false } ],
				[
					'a drag that snaps',
					saved( '1.2.3-default.html', { delay: 3000 } ),
					{},
				],
			] )( 'is left alone after %s', ( _, change, state ) => {
				const { autoplay } = release( change, state );
				expect( autoplay.start ).not.toHaveBeenCalled();
			} );
		} );
	} );

	describe( 'with a slow zoom', () => {
		const zooming = ( wrapper ) =>
			[ ...wrapper.querySelectorAll( '.swiper-slide' ) ].flatMap(
				( slide, index ) =>
					slide.classList.contains( 'is-ken-burns-active' )
						? [ index ]
						: []
			);
		const withZoom = () => {
			const wrapper = document.createElement( 'div' );
			wrapper.innerHTML = saved( '1.2.3-default.html' );
			wrapper.firstElementChild.classList.add( 'has-ken-burns' );
			return wrapper.innerHTML;
		};
		const goTo = ( index ) => {
			const { swiper } = last();
			swiper.params.slidesPerView = 1;
			swiper.touchEventsData = { isTouched: false };
			swiper.activeIndex = index;
			swiper.emit( 'slideChange' );
			swiper.emit( 'transitionEnd' );
		};

		it( 'binds each Swiper once, also when the slider starts again', () => {
			const wrapper = load( withZoom() );
			const count = () =>
				last().swiper.on.mock.calls.filter(
					( [ event ] ) => event === 'slideResetTransitionEnd'
				).length;
			expect( count() ).toBe( 1 );
			goTo( 1 );
			expect( zooming( wrapper ) ).toEqual( [ 1 ] );

			changeMotion( true );
			changeMotion( false );
			expect( created ).toHaveLength( 2 );
			expect( count() ).toBe( 1 );
			goTo( 0 );
			expect( zooming( wrapper ) ).toEqual( [ 0 ] );
		} );

		it( 'does nothing without the class', () => {
			const wrapper = load( saved( '1.2.3-default.html' ) );
			goTo( 1 );
			expect( zooming( wrapper ) ).toEqual( [] );
		} );
	} );

	describe( 'with slides that have a link', () => {
		const page = ( hash ) => {
			window.history.replaceState( null, '', hash );
			let count = 0;
			return saved( '1.2.3-default.html', { loop: false } ).replaceAll(
				'class="swiper-slide"',
				() => `class="swiper-slide" data-hash="slide-${ ++count }"`
			);
		};
		const scrollIntoView = jest.fn();

		beforeEach( () => {
			scrollIntoView.mockClear();
			window.Element.prototype.scrollIntoView = scrollIntoView;
			window.performance.getEntriesByType = () => [];
		} );

		afterEach( () => window.history.replaceState( null, '', '/' ) );

		it( 'opens at the slide in the address and comes into view once', () => {
			load( page( '#slide-2' ) );
			expect( last().swiper.slideTo ).toHaveBeenCalledWith( 1, 0 );
			expect( last().settings ).not.toHaveProperty( 'hashNavigation' );
			changeMotion( true );
			changeMotion( false );
			expect( created ).toHaveLength( 2 );
			expect( scrollIntoView ).toHaveBeenCalledTimes( 1 );
		} );

		it( 'stays at the first slide for a hash of something else', () => {
			load( page( '#heading' ) );
			expect( last().swiper.slideTo ).not.toHaveBeenCalled();
			expect( scrollIntoView ).not.toHaveBeenCalled();
		} );
	} );

	describe( 'in random order', () => {
		// The test browser has no boxes and no animation.
		const page = ( change, visibility = 'hidden' ) => {
			jest.spyOn(
				window.Element.prototype,
				'getClientRects'
			).mockReturnValue( [ {} ] );
			return saved( '1.2.3-default.html', change )
				.replace( '<div ', '<div data-random-order="true" ' )
				.replace(
					'class="swiper-wrapper"',
					`class="swiper-wrapper" style="visibility: ${ visibility }"`
				)
				.replaceAll( '<img ', '<img loading="lazy" ' );
		};
		const imagesOf = ( slides ) =>
			[ ...slides ].map( ( slide ) => slide.querySelector( 'img' ).src );
		const inOrder = () => {
			const saves = document.implementation.createHTMLDocument();
			saves.body.innerHTML = saved( '1.2.3-default.html' );
			return imagesOf( saves.querySelectorAll( '.swiper-slide' ) );
		};

		beforeEach( () => jest.spyOn( Math, 'random' ).mockReturnValue( 0 ) );

		it( 'shuffles before Swiper starts, and once', () => {
			load( page( { delay: 3000 } ) );
			const shuffled = imagesOf( last().swiper.slides );
			expect( shuffled ).not.toEqual( inOrder() );
			expect( [ ...shuffled ].sort() ).toEqual( inOrder().sort() );

			// A new Swiper, and a second start of the script on the page.
			changeMotion( true );
			changeMotion( false );
			document.dispatchEvent( new window.Event( 'DOMContentLoaded' ) );
			expect( created ).toHaveLength( 2 );
			expect( imagesOf( last().swiper.slides ) ).toEqual( shuffled );
		} );

		it( 'loads the images of the first view at once', () => {
			const html = page();
			const holder = document.createElement( 'div' );
			holder.innerHTML = html;
			const { dataset } = holder.firstChild;
			const settings = JSON.parse( dataset.swiperSettings );
			settings.breakpoints[ 768 ].slidesPerView = 1.2;
			dataset.swiperSettings = JSON.stringify( settings );
			// The test window is 1024 pixels wide.
			load( holder.innerHTML );
			const loading = last().swiper.slides.map( ( slide ) =>
				slide.querySelector( 'img' ).getAttribute( 'loading' )
			);
			expect( loading.slice( 0, 2 ) ).toEqual( [ 'eager', 'eager' ] );
			expect( new Set( loading.slice( 2 ) ) ).toEqual(
				new Set( [ 'lazy' ] )
			);
		} );

		it( 'leaves slides alone that show already', () => {
			load( page( {}, 'visible' ) );
			expect( imagesOf( last().swiper.slides ) ).toEqual( inOrder() );
			expect( Math.random ).not.toHaveBeenCalled();
		} );

		it( 'shuffles slides without a box, as in a closed tab', () => {
			const html = page( {}, 'visible' );
			window.Element.prototype.getClientRects.mockReturnValue( [] );
			load( html );
			const shuffled = imagesOf( last().swiper.slides );
			expect( shuffled ).not.toEqual( inOrder() );
			expect( [ ...shuffled ].sort() ).toEqual( inOrder().sort() );
		} );

		it( 'shuffles each slider by itself', () => {
			Math.random.mockRestore();
			const random = jest.spyOn( Math, 'random' );
			const html = page();
			random.mockReturnValueOnce( 0 ).mockReturnValue( 0.99 );
			load( html + html );
			const orders = created.map( ( { swiper } ) =>
				imagesOf( swiper.slides )
			);
			expect( orders[ 0 ] ).not.toEqual( orders[ 1 ] );
			expect( orders[ 1 ] ).toEqual( inOrder() );
		} );

		it( 'keeps the order of a slider without the switch', () => {
			load( saved( '1.2.3-default.html' ) );
			expect( imagesOf( last().swiper.slides ) ).toEqual( inOrder() );
			expect( Math.random ).not.toHaveBeenCalled();
		} );
	} );

	describe( 'with a strip of thumbnails', () => {
		const page = ( file = 'thumbnails' ) =>
			readFileSync(
				join( __dirname, 'fixtures/save', `${ file }.html` ),
				'utf8'
			);
		const thumbnailsOf = ( wrapper ) => [
			...wrapper.querySelectorAll( '.gslider-post-thumbs button' ),
		];
		const currentOf = ( wrapper ) =>
			thumbnailsOf( wrapper ).findIndex(
				( thumbnail ) =>
					thumbnail.getAttribute( 'aria-current' ) === 'true'
			);

		it( 'creates the strip first and gives it to the slider', () => {
			const wrapper = load( page() );
			expect( created ).toHaveLength( 2 );
			const [ strip, main ] = created;
			expect( strip.element ).toBe( wrapper.lastElementChild );
			expect( strip.settings.breakpoints ).toEqual( {
				0: { spaceBetween: 8 },
				768: { spaceBetween: 10 },
				1025: { spaceBetween: 10 },
			} );
			expect( main.settings.thumbs ).toEqual( { swiper: strip.swiper } );

			thumbnailsOf( wrapper )[ 2 ].click();
			expect( main.swiper.slideToLoop ).toHaveBeenCalledWith( 2 );
		} );

		describe( 'at a side', () => {
			const { innerWidth } = window;
			afterEach( () => {
				window.innerWidth = innerWidth;
			} );

			it.each( [
				[ 'thumbs-left-desktop', 1280, 'vertical' ],
				[ 'thumbs-left-desktop', 1024, 'horizontal' ],
				[ 'thumbs-right-all', 1024, 'vertical' ],
				[ 'thumbs-right-all', 390, 'horizontal' ],
				[ 'thumbnails', 1280, 'horizontal' ],
			] )( 'starts %s at %d px %s', ( file, width, direction ) => {
				window.innerWidth = width;
				load( page( file ) );
				expect( created[ 0 ].settings.direction ).toBe( direction );
			} );
		} );

		it( 'keeps it when the slider is created again', () => {
			const wrapper = load( page() );
			const strip = created[ 0 ].swiper;
			strip.params.speed = 300;
			changeMotion( true );
			expect( strip.params.speed ).toBe( 0 );
			changeMotion( false );
			expect( created ).toHaveLength( 3 );

			const { swiper, settings } = last();
			expect( settings.thumbs.swiper ).toBe( strip );
			expect( strip.destroyed ).toBeUndefined();
			thumbnailsOf( wrapper )[ 1 ].click();
			expect( swiper.slideToLoop ).toHaveBeenCalledWith( 1 );
			swiper.emit( 'slideChange' );
			expect( currentOf( wrapper ) ).toBe( 1 );
		} );

		it( 'shuffles it with the slides', () => {
			jest.spyOn( Math, 'random' ).mockReturnValue( 0 );
			// The test browser gives no box, so the slides count as hidden.
			const wrapper = load( page( 'thumbnails-with-everything' ) );
			const files = ( selector ) =>
				[ ...wrapper.querySelectorAll( selector ) ].map(
					( image ) => image.src
				);
			const slides = files( '.gslider-image-item img' );
			expect( slides[ 2 ] ).toMatch( /linked/ );
			expect( files( '.gslider-queue-thumb img' ) ).toEqual( slides );
		} );
	} );

	describe( 'with a looping video', () => {
		const BUTTON =
			'<button type="button" class="gslider-play-pause is-unnamed"></button>';
		const LOOP =
			'<div class="gslider-autoplay-video-box"><img src="/1.jpg" alt=""><video class="gslider-autoplay-video"></video></div>';
		const withLoop = ( { button = BUTTON, change = {} } = {} ) =>
			saved( '1.2.3-default.html', change )
				.replace( '<div class="swiper-wrapper">', `${ button }$&` )
				.replace( /<img[^>]*>/, LOOP );
		const videoOf = ( wrapper ) => wrapper.querySelector( 'video' );
		const buttonOf = ( wrapper ) =>
			wrapper.querySelector( '.gslider-play-pause' );
		// The class observer of the videos answers in a microtask.
		const press = async ( wrapper ) => {
			buttonOf( wrapper ).click();
			await Promise.resolve();
		};

		beforeEach( () => {
			// jsdom has no layout and plays nothing.
			const states = new WeakMap();
			const media = window.HTMLMediaElement.prototype;
			jest.spyOn( media, 'paused', 'get' ).mockImplementation(
				function () {
					return ! states.get( this );
				}
			);
			jest.spyOn( media, 'play' ).mockImplementation( function () {
				states.set( this, true );
				return Promise.resolve();
			} );
			jest.spyOn( media, 'pause' ).mockImplementation( function () {
				states.set( this, false );
			} );
			jest.spyOn(
				window.Element.prototype,
				'getBoundingClientRect'
			).mockReturnValue( { left: 0, right: 100, width: 100 } );
		} );

		it( 'plays it, and the button pauses it', async () => {
			const wrapper = load( withLoop() );
			expect( videoOf( wrapper ).paused ).toBe( false );
			await press( wrapper );
			expect( videoOf( wrapper ).paused ).toBe( true );
			await press( wrapper );
			expect( videoOf( wrapper ).paused ).toBe( false );
		} );

		it( 'does not start the slides of a slider without autoplay', async () => {
			const wrapper = load( withLoop() );
			last().swiper.params.autoplay = false;
			last().swiper.autoplay.start.mockClear();
			await press( wrapper );
			await press( wrapper );
			expect( last().swiper.autoplay.start ).not.toHaveBeenCalled();
		} );

		it( 'does not play it without the button', () => {
			const wrapper = load( withLoop( { button: '' } ) );
			expect( videoOf( wrapper ).paused ).toBe( true );
		} );

		describe( 'that does not load everywhere', () => {
			const width = window.innerWidth;
			const resize = ( to ) => {
				window.innerWidth = to;
				window.dispatchEvent( new window.Event( 'resize' ) );
			};
			const loadWith = ( attribute, change ) =>
				load(
					withLoop( { change } ).replace(
						'<div ',
						`<div ${ attribute } `
					)
				);
			// Whether it plays, and whether the button is of use.
			const state = ( wrapper ) => [
				! videoOf( wrapper ).paused,
				! wrapper.classList.contains( 'is-motionless' ),
			];
			const setSaveData = ( saveData ) =>
				Object.defineProperty( window.navigator, 'connection', {
					configurable: true,
					value: { saveData },
				} );

			beforeEach( () => {
				window.innerWidth = 1280;
			} );

			afterEach( () => {
				window.innerWidth = width;
				delete window.navigator.connection;
			} );

			it( 'follows the device', () => {
				const wrapper = loadWith(
					'data-autoplay-video-devices="Desktop Tablet"',
					{ autoplay: false }
				);
				last().swiper.params.autoplay = false;
				expect( state( wrapper ) ).toEqual( [ true, true ] );
				videoOf( wrapper ).classList.add( 'is-playing' );
				resize( 768 );
				expect( state( wrapper ) ).toEqual( [ true, true ] );
				resize( 767 );
				expect( state( wrapper ) ).toEqual( [ false, false ] );
				// The image shows, and not the last frame.
				expect( videoOf( wrapper ).className ).not.toContain(
					'is-playing'
				);
				resize( 1025 );
				expect( state( wrapper ) ).toEqual( [ true, true ] );
			} );

			it( 'keeps the button while the slides move', () => {
				window.innerWidth = 390;
				const wrapper = loadWith( 'data-autoplay-video-devices=""', {
					delay: 3000,
				} );
				expect( state( wrapper ) ).toEqual( [ false, true ] );
			} );

			it.each( [
				[ 'is not loaded', '', false ],
				[
					'plays when the author chose so',
					'data-autoplay-video-save-data="ignore"',
					true,
				],
			] )( 'with data saver on it %s', ( name, attribute, plays ) => {
				setSaveData( true );
				const wrapper = loadWith( attribute, { autoplay: false } );
				expect( ! videoOf( wrapper ).paused ).toBe( plays );
			} );

			it( 'plays with data saver off', () => {
				setSaveData( false );
				expect( videoOf( loadWith( '' ) ).paused ).toBe( false );
			} );
		} );

		it( 'binds it once', () => {
			const observe = jest.spyOn(
				window.MutationObserver.prototype,
				'observe'
			);
			const actions = [];
			window.wp = {
				hooks: { addAction: ( ...action ) => actions.push( action ) },
			};
			load( withLoop() );
			const bound = () =>
				observe.mock.calls.filter(
					( [ , { attributeFilter } ] ) =>
						attributeFilter?.[ 0 ] === 'class'
				).length;
			const before = bound();
			expect( before ).toBeGreaterThan( 0 );
			// As the editor does after it replaced the slider.
			last().swiper.destroy();
			actions.forEach( ( [ , , run ] ) => run() );
			expect( created ).toHaveLength( 2 );
			expect( bound() ).toBe( before );
		} );

		it( 'goes on when autoplay ends on the last slide', async () => {
			const wrapper = load(
				withLoop( {
					change: {
						delay: 3000,
						loop: false,
						autoplay: { stopOnLastSlide: true },
					},
				} )
			);
			const { swiper } = last();
			swiper.params.autoplay.stopOnLastSlide = true;
			swiper.isEnd = true;
			const listeners = swiper.on.mock.calls.filter(
				( [ event ] ) => event === 'autoplayTimeLeft'
			);
			listeners.forEach( ( [ , listener ] ) => listener( swiper, 0 ) );
			await Promise.resolve();
			expect( wrapper.classList ).not.toContain( 'is-paused' );
			expect( videoOf( wrapper ).paused ).toBe( false );
			// The visitor can still stop it.
			await press( wrapper );
			expect( videoOf( wrapper ).paused ).toBe( true );
		} );

		it( 'leaves it alone when a video starts that a click started', () => {
			const wrapper = load(
				withLoop().replace(
					/<img src="(?!\/1)[^>]*>/,
					'<div class="gslider-embed-video" data-embed-type="file"><video></video></div>'
				)
			);
			const [ loop, clicked ] = wrapper.querySelectorAll( 'video' );
			expect( clicked ).toBeDefined();
			clicked.play();
			clicked.dispatchEvent( new window.Event( 'play' ) );
			expect( loop.paused ).toBe( false );
			loop.dispatchEvent( new window.Event( 'play' ) );
			loop.dispatchEvent( new window.Event( 'playing' ) );
			expect( clicked.paused ).toBe( false );
			expect( loop.closest( '.has-video-player' ) ).toBeNull();
		} );
	} );

	describe( 'with video files', () => {
		const VIDEO =
			'<div class="gslider-embed-video" data-embed-type="file"><video></video></div>';
		let paused;

		/**
		 * Two sliders with a video and a lightbox link each.
		 *
		 * @param {string} attributes More attributes of the wrappers.
		 * @return {Object} Videos and links.
		 */
		const loadTwo = ( attributes = '' ) => {
			const slider = saved( '1.2.3-default.html' )
				.replace(
					'<div ',
					`<div data-slide-lightbox="Desktop Tablet" ${ attributes } `
				)
				.replace(
					/<img[^>]*>/,
					`${ VIDEO }<a href="#image" data-fslightbox="group"></a>`
				);
			load( slider + slider );
			const links = [
				...document.querySelectorAll( 'a[href="#image"]' ),
			];
			// Stands for the script of the previous lightbox.
			links.forEach( ( link ) => {
				link.onclick = ( event ) => event.preventDefault();
			} );
			return {
				links,
				videos: [ ...document.querySelectorAll( 'video' ) ],
			};
		};

		beforeEach( () => {
			const pause = jest
				.spyOn( window.HTMLMediaElement.prototype, 'pause' )
				.mockImplementation( () => {} );
			paused = () => pause.mock.contexts;
		} );

		it( 'pauses them for an older Swiper, which does not pass itself', () => {
			window.Swiper = function ( element, settings ) {
				// There is no Swiper on the element yet.
				settings.on.slideChange();
				settings.on.resize();
				FakeSwiper.call( this, element, settings );
			};
			const { videos } = loadTwo();
			expect( created ).toHaveLength( 2 );
			expect( paused() ).toEqual( [] );
			const { settings, swiper } = created[ 0 ];
			swiper.activeIndex = 1;
			settings.on.slideChange();
			settings.on.resize();
			expect( paused() ).toEqual( [ videos[ 0 ], videos[ 0 ] ] );
		} );

		it( 'plays one at a time on the page', () => {
			const { videos } = loadTwo();
			videos[ 1 ].dispatchEvent( new window.Event( 'play' ) );
			expect( paused() ).toEqual( [ videos[ 0 ] ] );
		} );

		it( 'pauses those of a slider that opens the previous lightbox', () => {
			const { links, videos } = loadTwo(
				'data-gslider-legacy-lightbox="true"'
			);
			links[ 1 ].click();
			expect( paused() ).toEqual( [ videos[ 1 ] ] );
		} );

		it( 'pauses none on a device without the lightbox', () => {
			const { links } = loadTwo( 'data-gslider-legacy-lightbox="true"' );
			const { innerWidth } = window;
			window.innerWidth = 500;
			links[ 1 ].click();
			window.innerWidth = innerWidth;
			expect( paused() ).toEqual( [] );
		} );
	} );

	describe( 'as a marquee', () => {
		// Three images in one column.
		const page = ( file = 'marquee', change = ( html ) => html ) =>
			change(
				readFileSync(
					join( __dirname, 'fixtures/save', `${ file }.html` ),
					'utf8'
				)
			);
		const withColumns = ( count ) => ( html ) =>
			html.replaceAll(
				'&quot;slidesPerView&quot;:1,',
				`&quot;slidesPerView&quot;:${ count },`
			);
		const hover = ( wrapper, type ) => {
			const event = new window.Event( type );
			event.pointerType = 'mouse';
			wrapper.querySelector( '.swiper' ).dispatchEvent( event );
		};

		beforeEach( () => {
			window.DOMMatrix = function () {
				Object.assign( this, { m41: -40, m42: 0 } );
			};
			for ( const name of [ 'setTransition', 'setTranslate' ] ) {
				FakeSwiper.prototype[ name ] = jest.fn();
			}
		} );

		afterEach( () => {
			delete window.DOMMatrix;
			delete FakeSwiper.prototype.setTransition;
			delete FakeSwiper.prototype.setTranslate;
		} );

		it( 'gets nothing of the free drag', () => {
			load( page() );
			const { settings, swiper } = last();
			expect( settings.freeMode.momentumBounce ).toBeUndefined();
			swiper.autoplay.start.mockClear();
			swiper.emit( 'scroll' );
			expect( swiper.autoplay.start ).not.toHaveBeenCalled();
		} );

		it( 'starts Swiper with the settings of a marquee', () => {
			load( page( 'marquee-no-hover' ) );
			const { settings } = last();
			expect( settings ).toMatchObject( {
				loop: true,
				speed: 9000,
				allowTouchMove: false,
				navigation: { enabled: false },
				pagination: { enabled: false },
				autoplay: {
					delay: 0,
					pauseOnMouseEnter: false,
					reverseDirection: true,
				},
				watchSlidesProgress: true,
			} );
			const { breakpoints } = settings;
			expect( breakpoints[ 1025 ].speed ).toBe( 9000 );
			expect( breakpoints[ 768 ].speed ).toBe( 4000 );
			expect( breakpoints[ 0 ].speed ).toBe( 6000 );
			// A loop: false of fitLoop() would win over the one above.
			expect( breakpoints[ 1025 ] ).not.toHaveProperty( 'loop' );
		} );

		it( 'stops in place under the pointer', () => {
			const wrapper = load( page() );
			const { swiper, settings } = last();
			swiper.wrapperEl = wrapper.querySelector( '.swiper-wrapper' );
			// The shared code does it, not Swiper.
			expect( settings.autoplay.pauseOnMouseEnter ).toBe( false );
			hover( wrapper, 'pointerenter' );
			expect( swiper.setTransition ).toHaveBeenCalledWith( 0 );
			expect( swiper.setTranslate ).toHaveBeenCalledWith( -40 );
			expect( swiper.autoplay.running ).toBe( false );
		} );

		it( 'moves on under the pointer without that setting', () => {
			const wrapper = load( page( 'marquee-no-hover' ) );
			hover( wrapper, 'pointerenter' );
			expect( last().swiper.autoplay.running ).toBe( true );
		} );

		it( 'moves on after a video with the play button', () => {
			const wrapper = load( page() );
			const { swiper } = last();
			swiper.wrapperEl = wrapper.querySelector( '.swiper-wrapper' );
			swiper.slidesGrid = [ 0, 100, 200 ];
			const image = wrapper.querySelector( '.gslider-image-item img' );
			image.outerHTML =
				'<div class="gslider-embed-video" data-embed-type="file" data-embed-id="https://example.com/a.mp4"><button class="gslider-embed-video-play"></button></div>';
			wrapper.querySelector( '.gslider-embed-video-play' ).click();
			const pause = jest.fn();
			wrapper.querySelector( 'video' ).pause = pause;
			expect( swiper.autoplay.running ).toBe( false );

			const button = wrapper.querySelector( '.gslider-play-pause' );
			button.click();
			expect( pause ).not.toHaveBeenCalled();
			button.click();
			expect( pause ).toHaveBeenCalled();
			// Still in view, and it holds the row no more.
			swiper.emit( 'slideChange' );
			expect( swiper.el.dataset ).not.toHaveProperty(
				'embedAutoplayStopped'
			);
		} );

		it( 'is the standard slider with reduced motion', () => {
			isReduced = true;
			const wrapper = load( page() );
			const { settings } = last();
			const { breakpoints } = JSON.parse(
				wrapper.dataset.swiperSettings
			);
			expect( settings ).toMatchObject( {
				autoplay: false,
				speed: 0,
				allowTouchMove: true,
				navigation: { enabled: true },
				pagination: { enabled: true },
			} );
			expect( settings.breakpoints[ 1025 ].slidesPerView ).toBe(
				breakpoints[ 1025 ].slidesPerView
			);
		} );

		it( 'changes when reduced motion is turned on and off', () => {
			load( page() );
			const marquee = last().swiper;
			marquee.realIndex = 2;
			// Swiper adds it, and does not take it away.
			const { classList } = last().element;
			classList.add( 'swiper-navigation-disabled' );
			changeMotion( true );
			expect( marquee.destroyed ).toBe( true );
			expect( classList.contains( 'swiper-navigation-disabled' ) ).toBe(
				false
			);
			expect( created ).toHaveLength( 2 );

			const { swiper: standard, settings } = last();
			expect( settings.navigation.enabled ).toBe( true );
			expect( settings.allowTouchMove ).toBe( true );
			expect( standard.slideToLoop ).toHaveBeenCalledWith( 2, 0, false );
			expect( standard.autoplay.running ).toBe( false );

			changeMotion( false );
			expect( created ).toHaveLength( 3 );
			expect( last().settings.navigation ).toEqual( { enabled: false } );
			expect( last().swiper.autoplay.running ).toBe( true );
		} );

		it( 'does not create a standard slider again for reduced motion', () => {
			load( saved( '1.2.3-default.html' ) );
			changeMotion( true );
			expect( created ).toHaveLength( 1 );
		} );

		it.each( [
			[ 2, 0 ],
			[ 2.5, 1 ],
			[ 3, 1 ],
			[ 12, 4 ],
		] )(
			'with three images in %s columns it repeats them %s times',
			( columns, times ) => {
				const wrapper = load(
					page( 'marquee', withColumns( columns ) )
				);
				const copies = () =>
					wrapper.querySelectorAll( '.is-marquee-copy' );
				expect( copies() ).toHaveLength( times * 3 );
				const { settings, swiper } = last();
				expect( swiper.slides ).toHaveLength( times * 3 + 3 );
				expect( settings.navigation.enabled ).toBe( false );
				expect( settings.autoplay.delay ).toBe( 0 );
				// It names a slide "1 / 3", not "1 / 6".
				expect( settings.a11y?.slideLabelMessage ).toBe(
					times ? '{{index}} / 3' : undefined
				);

				// The standard slider has none, and stands on the same image.
				swiper.realIndex = swiper.slides.length - 1;
				changeMotion( true );
				expect( copies() ).toHaveLength( 0 );
				expect( last().swiper.slides ).toHaveLength( 3 );
				expect( last().swiper.slideToLoop ).toHaveBeenCalledWith(
					2,
					0,
					false
				);
				expect( last().settings.a11y ).toBeUndefined();
				changeMotion( false );
				expect( copies() ).toHaveLength( times * 3 );
			}
		);

		describe( 'with slides of natural width', () => {
			const widths = {};
			beforeEach( () => {
				Object.assign( widths, { slide: 300, slider: 1000 } );
				// A desktop. The test window is a tablet.
				window.innerWidth = 1280;
				jest.spyOn(
					window.HTMLElement.prototype,
					'offsetWidth',
					'get'
				).mockImplementation( () => widths.slide );
				jest.spyOn(
					window.Element.prototype,
					'clientWidth',
					'get'
				).mockImplementation( () => widths.slider );
				for ( const name of [
					'loopDestroy',
					'loopCreate',
					'recalcSlides',
					'updateSlides',
				] ) {
					FakeSwiper.prototype[ name ] = jest.fn();
				}
			} );
			afterEach( () => {
				window.innerWidth = 1024;
				jest.restoreAllMocks();
			} );
			const copies = ( wrapper ) =>
				wrapper.querySelectorAll( '.is-marquee-copy' ).length;

			it( 'repeats them until the row is twice as wide as the slider', () => {
				const wrapper = load( page( 'marquee-auto-width' ) );
				// 900 pixels, three times.
				expect( copies( wrapper ) ).toBe( 6 );
				const { settings } = last();
				expect( settings.breakpoints[ 1025 ].slidesPerView ).toBe(
					'auto'
				);
				expect( settings.on.beforeLoopFix ).toBeDefined();
				expect( settings.a11y.slideLabelMessage ).toBe(
					'{{index}} / 3'
				);
				changeMotion( true );
				expect( copies( wrapper ) ).toBe( 0 );
			} );

			it( 'repeats them more in a wider slider and for a narrow image', () => {
				const wrapper = load( page( 'marquee-auto-width' ) );
				const { swiper } = last();
				swiper.emit( 'resize' );
				expect( swiper.loopCreate ).not.toHaveBeenCalled();
				swiper.realIndex = 4;
				widths.slider = 1500;
				swiper.emit( 'resize' );
				expect( copies( wrapper ) ).toBe( 9 );
				expect( swiper.loopCreate ).toHaveBeenCalledWith( 4 );
				expect( swiper.activeIndex ).toBe( 4 );
				widths.slide = 200;
				wrapper
					.querySelector( 'img' )
					.dispatchEvent( new window.Event( 'load' ) );
				expect( copies( wrapper ) ).toBe( 12 );
				// Never fewer again, and none in the standard slider.
				widths.slider = 100;
				swiper.emit( 'resize' );
				expect( copies( wrapper ) ).toBe( 12 );
				changeMotion( true );
				expect( copies( wrapper ) ).toBe( 0 );
			} );

			it( 'is a standard slider with images it can not fill it with', () => {
				widths.slide = 1;
				const wrapper = load( page( 'marquee-auto-width' ) );
				expect( wrapper.classList.contains( 'is-mode-marquee' ) ).toBe(
					false
				);
			} );
		} );

		it( 'has no copies with reduced motion', () => {
			isReduced = true;
			const wrapper = load( page( 'marquee', withColumns( 5 ) ) );
			expect( wrapper.querySelector( '.is-marquee-copy' ) ).toBeNull();
		} );

		it( 'is a standard slider with more columns than it can fill', () => {
			const wrapper = load( page( 'marquee', withColumns( 60 ) ) );
			expect( wrapper.classList.contains( 'is-mode-marquee' ) ).toBe(
				false
			);
			expect( wrapper.querySelector( '.is-marquee-copy' ) ).toBeNull();
		} );
	} );

	it( 'names the controls in the language of the site', () => {
		const wrapper = load(
			saved( '1.1.9-default.html', { delay: 3000 } ).replace(
				'<div ',
				`<div data-gslider-labels='{"prev":"Zurück","next":"Weiter","first":"Erstes","last":"Letztes","bullet":"Zu {{index}}","slide":"{{index}} von {{slidesLength}}"}' `
			)
		);
		expect( wrapper.dataset.gsliderLabels ).toBeTruthy();
		// Also when the slider is created again.
		changeMotion( true );
		changeMotion( false );
		expect( created ).toHaveLength( 2 );
		created.forEach( ( { settings } ) =>
			expect( settings.a11y ).toEqual( {
				prevSlideMessage: 'Zurück',
				nextSlideMessage: 'Weiter',
				firstSlideMessage: 'Erstes',
				lastSlideMessage: 'Letztes',
				paginationBulletMessage: 'Zu {{index}}',
				slideLabelMessage: '{{index}} von {{slidesLength}}',
			} )
		);
	} );
} );
