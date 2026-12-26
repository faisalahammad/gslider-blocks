/**
 * External dependencies
 */
import { readFileSync } from 'fs';
import { join } from 'path';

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

		it( 'puts the slides back in order before a width without a loop', () => {
			// The test window is 1024 pixels wide.
			const resize = ( columns, loop, offsetWidth = 600 ) => {
				loadLoop( columns );
				const { swiper } = last();
				swiper.params.loop = loop;
				swiper.loopDestroy = jest.fn();
				Object.defineProperty( swiper.el, 'offsetWidth', {
					value: offsetWidth,
				} );
				swiper.emit( 'beforeResize' );
				return swiper.loopDestroy.mock.calls.length;
			};
			expect( resize( { 768: 6 }, true ) ).toBe( 1 );
			expect( resize( { 768: 6 }, false ) ).toBe( 0 );
			expect( resize( { 1025: 6 }, true ) ).toBe( 0 );
			// Hidden, as in a closed tab.
			expect( resize( { 768: 6 }, true, 0 ) ).toBe( 0 );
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
