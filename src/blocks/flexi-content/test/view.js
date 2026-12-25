jest.mock(
	'@Carousel/embedVideo',
	() => jest.requireActual( '../../../carousel/embedVideo' ),
	{ virtual: true }
);

const EMBED =
	'<div class="gslider-embed-video" data-embed-type="youtube" data-embed-id="dQw4w9WgXcQ"><button class="gslider-embed-video-play"></button></div>';
const UPLOAD =
	'<div class="gslider-embed-video" data-embed-type="upload"><video></video></div>';

const slider = ( slides, settings = {}, className = '' ) =>
	`<div class="gslider-flexi-content-wrapper ${ className }" data-swiper-settings='${ JSON.stringify(
		settings
	) }'><div class="swiper"><div class="swiper-wrapper">${ slides
		.map(
			( slide ) =>
				`<div class="flexi-content-item swiper-slide">${ slide }</div>`
		)
		.join( '' ) }</div></div></div>`;

// The parts of Swiper the view script uses
class FakeSwiper {
	constructor( el, settings ) {
		this.el = el;
		el.swiper = this;
		el.classList.add( 'swiper-initialized' );
		this.wrapperEl = el.querySelector( '.swiper-wrapper' );
		this.slides = [ ...this.wrapperEl.children ];
		this.params = { autoplay: { delay: 1000 }, speed: 0, ...settings };
		this.originalParams = this.params;
		this.activeIndex = 0;
		this.translate = 0;
		this.slidesGrid = [ 0, 100 ];
		this.handlers = Object.entries( settings.on || {} );
		this.autoplay = {
			running: !! this.params.autoplay,
			start: jest.fn( () => {
				this.autoplay.running = true;
			} ),
			stop: jest.fn( () => {
				this.autoplay.running = false;
			} ),
		};
	}
	on( name, handler ) {
		this.handlers.push( [ name, handler ] );
	}
	emit( name ) {
		this.handlers
			.filter( ( [ key ] ) => key === name )
			.forEach( ( [ , handler ] ) => handler( this ) );
	}
	goTo( index ) {
		this.activeIndex = index;
		this.emit( 'slideChange' );
	}
	slidesPerViewDynamic() {
		return this.params.slidesPerView || 1;
	}
	isHorizontal() {
		return true;
	}
	setTransition() {}
	setTranslate( translate ) {
		this.translate = translate;
	}
}

describe( 'Flexi Content videos', () => {
	const playing = new WeakSet();

	const play = ( video ) => {
		playing.add( video );
		video.dispatchEvent( new Event( 'play' ) );
	};
	const pause = ( video ) => {
		if ( playing.delete( video ) ) {
			video.dispatchEvent( new Event( 'pause' ) );
		}
	};
	const render = ( html ) => {
		document.body.innerHTML = html;
		window.wp.hooks.render();
		return [ ...document.querySelectorAll( '.swiper' ) ].map(
			( el ) => el.swiper
		);
	};

	beforeAll( () => {
		jest.useFakeTimers();
		window.Swiper = FakeSwiper;
		window.matchMedia = () => ( { matches: false } );
		window.DOMMatrix = class {
			m41 = 0;
			m42 = 0;
		};
		window.wp = {
			hooks: {
				addAction: ( name, namespace, callback ) => {
					window.wp.hooks.render = callback;
				},
			},
		};
		Object.defineProperty( window.HTMLMediaElement.prototype, 'paused', {
			get() {
				return ! playing.has( this );
			},
		} );
		window.HTMLMediaElement.prototype.pause = function () {
			pause( this );
		};
		require( '../view' );
		document.dispatchEvent( new Event( 'DOMContentLoaded' ) );
	} );

	afterAll( () => jest.useRealTimers() );

	it( 'keeps a video playing on both sides of a centered slide', () => {
		const [ swiper ] = render(
			slider( [ '', UPLOAD, '', '', '' ], {
				slidesPerView: 3,
				centeredSlides: true,
			} )
		);
		const video = document.querySelector( 'video' );
		swiper.goTo( 1 );
		play( video );

		swiper.goTo( 2 );
		expect( video.paused ).toBe( false );
		swiper.goTo( 3 );
		expect( video.paused ).toBe( true );
	} );

	it( 'does not start autoplay where the breakpoint turned it off', () => {
		const [ swiper ] = render( slider( [ UPLOAD, '' ] ) );
		const video = document.querySelector( 'video' );
		play( video );
		swiper.params.autoplay = false;

		pause( video );
		expect( swiper.autoplay.start ).not.toHaveBeenCalled();
	} );

	it( 'keeps a hovered marquee stopped until its video is paused', () => {
		window.innerWidth = 1200;
		const [ swiper ] = render(
			slider(
				[ UPLOAD, '' ],
				{},
				'gslider-marquee-desktop gslider-marquee-pause-desktop'
			)
		);
		const wrapper = document.querySelector(
			'.gslider-flexi-content-wrapper'
		);
		const video = document.querySelector( 'video' );
		const enter = new Event( 'pointerenter' );
		enter.pointerType = 'mouse';
		wrapper.dispatchEvent( enter );
		play( video );

		wrapper.dispatchEvent( new Event( 'pointerleave' ) );
		swiper.emit( 'breakpoint' );
		expect( swiper.autoplay.start ).not.toHaveBeenCalled();

		pause( video );
		expect( swiper.autoplay.start ).toHaveBeenCalledTimes( 1 );
	} );

	it( 'starts the parent slider when a nested embed leaves the view', () => {
		const [ outer, inner ] = render(
			slider( [ slider( [ EMBED, '' ] ), '' ] )
		);
		document.querySelector( '.gslider-embed-video-play' ).click();
		const iframe = document.querySelector( 'iframe' );
		iframe.dataset.ready = 'true';
		expect( outer.autoplay.running ).toBe( false );

		inner.goTo( 1 );
		expect( iframe.isConnected ).toBe( true );
		expect( inner.autoplay.running ).toBe( true );
		expect( outer.autoplay.running ).toBe( true );
	} );

	it( 'leaves the players of nested blocks alone', () => {
		const [ swiper ] = render(
			slider( [
				`<div class="gslider-image-slider-wrapper">${ EMBED }</div>`,
			] )
		);
		document.querySelector( '.gslider-embed-video-play' ).click();
		expect( document.querySelector( 'iframe' ) ).toBeNull();
		expect( swiper.autoplay.running ).toBe( true );
	} );

	it( 'brings the play button and autoplay back when a player never answers', () => {
		const [ swiper ] = render( slider( [ EMBED, '' ] ) );
		const button = document.querySelector( '.gslider-embed-video-play' );
		button.click();
		document.querySelector( 'iframe' ).dispatchEvent( new Event( 'load' ) );
		expect( swiper.autoplay.running ).toBe( false );

		jest.advanceTimersByTime( 8000 );
		expect( document.querySelector( 'iframe' ) ).toBeNull();
		expect( button.hidden ).toBe( false );
		expect( swiper.autoplay.running ).toBe( true );
	} );

	it( 'stops autoplay again when a kept player is replayed', () => {
		const [ swiper ] = render( slider( [ EMBED, '' ] ) );
		document.querySelector( '.gslider-embed-video-play' ).click();
		const iframe = document.querySelector( 'iframe' );
		iframe.dataset.ready = 'true';
		swiper.goTo( 1 );
		swiper.goTo( 0 );
		expect( swiper.autoplay.running ).toBe( true );

		// A click on the player controls only moves focus into the iframe
		iframe.blur();
		iframe.focus();
		window.dispatchEvent( new Event( 'blur' ) );
		jest.advanceTimersByTime( 0 );
		expect( swiper.autoplay.running ).toBe( false );
	} );

	it( 'freezes a moving marquee when its video starts', () => {
		window.innerWidth = 1200;
		const [ swiper ] = render(
			slider( [ UPLOAD, '' ], {}, 'gslider-marquee-desktop' )
		);
		const video = document.querySelector( 'video' );
		// The end of the running transition, the current position is 0
		swiper.translate = -100;

		play( video );
		expect( swiper.translate ).toBe( 0 );

		pause( video );
		expect( swiper.translate ).toBe( -100 );
		expect( swiper.autoplay.start ).toHaveBeenCalledTimes( 1 );
	} );
} );
