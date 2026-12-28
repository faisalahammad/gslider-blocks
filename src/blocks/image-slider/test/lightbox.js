/**
 * Internal dependencies
 */
import { bindImageLightbox } from '../lightbox';
import { holdLoopingVideos } from '../loopingVideos';
import { bindSliderLightbox } from '../../../carousel/lightbox';
import getMotionControl from '../../../carousel/motionControl';
import { shuffleSlides } from '../../../carousel/shuffleSlides';

jest.mock( '../../../carousel/lightbox', () => {
	const actual = jest.requireActual( '../../../carousel/lightbox' );
	return {
		...actual,
		bindSliderLightbox: jest.fn( actual.bindSliderLightbox ),
	};
} );
jest.mock( '../loopingVideos' );
jest.mock(
	'@Carousel/embedVideo',
	() => jest.requireActual( '../../../carousel/embedVideo' ),
	{ virtual: true }
);
jest.mock(
	'@Carousel/motionControl',
	() => jest.requireActual( '../../../carousel/motionControl' ),
	{ virtual: true }
);

const image = ( n, caption = '' ) => `
	<div class="swiper-slide">
		<div class="gslider-image-slider-content-wrapper">
			<div class="gslider-image-item"><a class="gslider-image-link" href="/${ n }.jpg" data-fslightbox="gslider-1" data-caption="Caption ${ n }"><img src="/${ n }.jpg" alt="Image ${ n }" /></a></div>
			${ caption }
		</div>
	</div>`;
const video = `
	<div class="swiper-slide">
		<div class="gslider-image-slider-content-wrapper">
			<div class="gslider-image-item"><div class="gslider-embed-video" data-embed-type="youtube" data-embed-id="dQw4w9WgXcQ"><img class="gslider-embed-video-poster" src="/v.jpg" alt="" /><button type="button" class="gslider-embed-video-play"></button></div></div>
		</div>
	</div>`;
const CAPTION = '<div class="gslider-image-slider-caption">Caption</div>';
const HIDDEN =
	'<div class="gslider-image-slider-caption is-hidden">Caption</div>';

const slider = ( slides, attributes = '' ) => {
	document.body.innerHTML = `
		<style>.is-hidden { display: none; }</style>
		<div class="gslider-image-slider-wrapper" ${ attributes }><div class="swiper"><div class="swiper-wrapper">${ slides }</div></div></div>`;
	return document.querySelector( '.gslider-image-slider-wrapper' );
};

/**
 * What the block passes to the shared caller.
 *
 * @param {Element}  wrapper          Slider wrapper.
 * @param {Function} getCurrentDevice Name of the current device.
 * @return {Object} Settings.
 */
const settingsFor = ( wrapper, getCurrentDevice = () => 'Desktop' ) => {
	bindImageLightbox( wrapper, getCurrentDevice );
	expect( bindSliderLightbox ).toHaveBeenCalledTimes( 1 );
	expect( bindSliderLightbox.mock.calls[ 0 ][ 0 ] ).toBe( wrapper );
	return bindSliderLightbox.mock.calls[ 0 ][ 1 ];
};

beforeEach( () => bindSliderLightbox.mockClear() );

describe( 'bindImageLightbox', () => {
	it.each( [
		[ 'open in a wide window', true ],
		[ 'closed in a narrow one', false ],
	] )( 'passes the options, with the thumbnails %s', ( name, matches ) => {
		window.matchMedia = jest.fn( () => ( { matches } ) );
		expect( settingsFor( slider( image( 1 ) ) ).options() ).toEqual( {
			counter: true,
			caption: true,
			fullscreen: true,
			zoom: true,
			loop: true,
			thumbnails: true,
			thumbnailsOpen: matches,
			slideshow: false,
			idle: true,
			scrollLock: 'contain',
			closeOnSwipeDown: true,
		} );
		expect( window.matchMedia ).toHaveBeenCalledWith(
			'(min-width: 768px)'
		);
		delete window.matchMedia;
	} );

	describe( 'with the choices of the author', () => {
		const withOptions = ( options, slides = image( 1 ) ) => {
			const wrapper = slider( slides );
			wrapper.dataset.lightboxOptions =
				typeof options === 'string'
					? options
					: JSON.stringify( options );
			return wrapper;
		};
		const ALL_ON = { counter: true, thumbnails: true, zoom: true };
		beforeEach( () => {
			window.matchMedia = () => ( { matches: true } );
		} );
		afterEach( () => {
			delete window.matchMedia;
		} );

		it( 'passes those of the current device', () => {
			let device = 'Desktop';
			const { options } = settingsFor(
				withOptions( {
					counter: { Desktop: true, Mobile: false },
					thumbnails: { Desktop: false, Mobile: true },
					zoom: { Desktop: false, Mobile: true },
				} ),
				() => device
			);
			expect( options() ).toMatchObject( {
				counter: true,
				thumbnails: false,
				zoom: false,
			} );
			device = 'Mobile';
			expect( options() ).toMatchObject( {
				counter: false,
				thumbnails: true,
				zoom: true,
			} );
			device = 'Tablet';
			expect( options() ).toMatchObject( ALL_ON );
		} );

		it( 'passes the two buttons of the current device', () => {
			let device = 'Desktop';
			const { options } = settingsFor(
				withOptions( {
					fullscreen: { Desktop: false, Tablet: 'no' },
					slideshow: { Desktop: true, Tablet: 1 },
				} ),
				() => device
			);
			expect( options() ).toMatchObject( {
				fullscreen: false,
				slideshow: true,
			} );
			device = 'Tablet';
			expect( options() ).toMatchObject( {
				fullscreen: true,
				slideshow: false,
			} );
		} );

		it.each( [
			[ 'broken text', '{"zoom":' ],
			[ 'null', 'null' ],
			[ 'a list', '[1]' ],
			[
				'wrong types',
				{ zoom: { Desktop: 0 }, counter: null, thumbnails: 'no' },
			],
		] )( 'takes the defaults for %s', ( name, options ) => {
			const given = settingsFor( withOptions( options ) ).options();
			expect( given ).toMatchObject( ALL_ON );
			// Nothing the library does not know.
			expect( given ).toEqual( {
				...ALL_ON,
				caption: true,
				fullscreen: true,
				loop: true,
				thumbnailsOpen: true,
				slideshow: false,
				idle: true,
				scrollLock: 'contain',
				closeOnSwipeDown: true,
			} );
		} );

		it.each( [
			[ 'show', [ 'Caption 1', 'Caption 2', 'Caption 3' ] ],
			[ 'hide', [ undefined, undefined, undefined ] ],
			[ '', [ 'Caption 1', undefined, undefined ] ],
			[ 'big', [ 'Caption 1', undefined, undefined ] ],
		] )( 'passes the captions for "%s"', ( caption, texts ) => {
			const wrapper = withOptions(
				{ caption: { Desktop: caption } },
				image( 1, CAPTION ) + image( 2, HIDDEN ) + image( 3 )
			);
			expect(
				settingsFor( wrapper )
					.getEntries( wrapper )
					.map( ( { item } ) => item.caption )
			).toEqual( texts );
		} );
	} );

	it( 'gives images and videos in the order of the slides', () => {
		const wrapper = slider( image( 1 ) + video + image( 2 ) );
		const entries = settingsFor( wrapper ).getEntries( wrapper );
		expect(
			entries.map( ( { item, slide } ) => [ slide, item.type ] )
		).toEqual( [
			[ 0, 'image' ],
			[ 1, 'youtube' ],
			[ 2, 'image' ],
		] );
	} );

	it( 'does not find the strip of thumbnails', () => {
		const wrapper = slider( image( 1 ) + video );
		const entriesOf = () =>
			settingsFor( wrapper )
				.getEntries( wrapper )
				.map( ( { item, slide } ) => [ item, slide ] );
		const before = entriesOf();
		bindSliderLightbox.mockClear();
		delete wrapper.dataset.lightboxBound;
		wrapper.insertAdjacentHTML(
			'beforeend',
			'<div class="gslider-post-thumbs swiper"><div class="swiper-wrapper"><button type="button" class="swiper-slide gslider-newsroom-queue-item is-video"><span class="gslider-queue-thumb"><img src="/v.jpg" alt="" /></span></button></div></div>'
		);
		expect( entriesOf() ).toEqual( before );
	} );

	it( 'leaves out a looping video', () => {
		const loop =
			'<div class="swiper-slide"><div class="gslider-image-item"><div class="gslider-autoplay-video-box"><img src="/l.jpg" alt="" /><video class="gslider-autoplay-video" src="/l.mp4"></video></div></div></div>';
		const wrapper = slider( loop + image( 1 ) );
		const entries = settingsFor( wrapper ).getEntries( wrapper );
		expect(
			entries.map( ( { item, slide } ) => [ slide, item.type ] )
		).toEqual( [ [ 1, 'image' ] ] );
	} );

	it( 'leaves out the copies of a marquee', () => {
		const wrapper = slider( image( 1 ) + video );
		const { getEntries } = settingsFor( wrapper );
		wrapper.querySelectorAll( '.swiper-slide' ).forEach( ( slide ) => {
			const copy = slide.cloneNode( true );
			copy.classList.add( 'is-marquee-copy' );
			slide.parentElement.append( copy );
		} );
		expect( getEntries( wrapper ).map( ( entry ) => entry.slide ) ).toEqual(
			[ 0, 1 ]
		);
	} );

	it( 'follows the random order of the slides', () => {
		const wrapper = slider( image( 1 ) + video + image( 2 ) );
		shuffleSlides( wrapper.querySelector( '.swiper-wrapper' ), {
			itemSelector: '.swiper-slide',
			random: () => 0,
		} );
		const entries = settingsFor( wrapper ).getEntries( wrapper );
		expect(
			entries.map( ( { item, slide } ) => [
				slide,
				item.type === 'image' ? item.alt : item.type,
			] )
		).toEqual( [
			[ 0, 'youtube' ],
			[ 1, 'Image 2' ],
			[ 2, 'Image 1' ],
		] );
	} );

	it( 'is on for the saved devices only', () => {
		let device = 'Desktop';
		const { isEnabled } = settingsFor(
			slider( image( 1 ), 'data-slide-lightbox="Desktop Mobile"' ),
			() => device
		);
		expect( isEnabled() ).toBe( true );
		device = 'Tablet';
		expect( isEnabled() ).toBe( false );
		device = 'Mobile';
		expect( isEnabled() ).toBe( true );
	} );

	it( 'is on for every device when none was saved', () => {
		let device;
		const { isEnabled } = settingsFor( slider( image( 1 ) ), () => device );
		for ( device of [ 'Desktop', 'Tablet', 'Mobile' ] ) {
			expect( isEnabled() ).toBe( true );
		}
	} );

	it( 'passes a caption only where the slide shows one', () => {
		const wrapper = slider(
			image( 1, CAPTION ) + image( 2, HIDDEN ) + image( 3 )
		);
		const { getEntries } = settingsFor( wrapper );
		const captions = () =>
			getEntries( wrapper ).map( ( { item } ) => item.caption );
		expect( captions() ).toEqual( [ 'Caption 1', undefined, undefined ] );

		// Asked at each click: another width can show another caption.
		wrapper.querySelector( '.is-hidden' ).classList.remove( 'is-hidden' );
		expect( captions() ).toEqual( [ 'Caption 1', 'Caption 2', undefined ] );
	} );

	it( 'passes no caption where only a button shows', () => {
		const box = ( text ) =>
			`<div class="gslider-image-slider-caption has-button">${ text }<a href="/shop">Shop</a></div>`;
		const text = ( className = '' ) =>
			`<span class="gslider-image-slider-caption-text ${ className }">Caption</span>`;
		const wrapper = slider(
			image( 1, box( text() ) ) +
				image( 2, box( text( 'is-hidden' ) ) ) +
				image( 3, box( '' ) )
		);
		const { getEntries } = settingsFor( wrapper );
		expect(
			getEntries( wrapper ).map( ( { item } ) => item.caption )
		).toEqual( [ 'Caption 1', undefined, undefined ] );
	} );

	it( 'holds the motion of its own slider', () => {
		const wrapper = slider( image( 1 ) );
		expect( settingsFor( wrapper ).motion ).toBe(
			getMotionControl( wrapper.querySelector( '.swiper' ), false )
		);
	} );

	describe( 'the slider behind the lightbox', () => {
		const createSwiper = ( loop ) => ( {
			params: { loop },
			slideTo: jest.fn(),
			slideToLoop: jest.fn(),
		} );
		const open = ( swiper ) => {
			const wrapper = slider( image( 1 ) + image( 2 ) );
			const settings = settingsFor( wrapper );
			swiper.el = wrapper.querySelector( '.swiper' );
			swiper.slides = [ ...wrapper.querySelectorAll( '.swiper-slide' ) ];
			swiper.el.swiper = swiper;
			const at = ( slide ) => ( {
				slide,
				opener: wrapper.querySelectorAll( 'a' )[ slide ],
			} );
			settings.onOpen( at( 0 ) );
			return { ...settings, wrapper, at };
		};

		it.each( [
			[ 'with a loop', true, 'slideToLoop', 'slideTo' ],
			[ 'without a loop', false, 'slideTo', 'slideToLoop' ],
		] )(
			'moves once, before the close, %s',
			( name, loop, used, other ) => {
				const swiper = createSwiper( loop );
				const { onChange, onBeforeClose, onClose, at } = open( swiper );
				expect( onChange ).toBe( undefined );
				onBeforeClose( at( 1 ) );
				onClose( at( 1 ) );
				expect( swiper[ used ].mock.calls ).toEqual( [ [ 1, 0 ] ] );
				expect( swiper[ other ] ).not.toHaveBeenCalled();
			}
		);

		it( 'moves to the column of the slide with rows', () => {
			const swiper = createSwiper( false );
			swiper.params.grid = { rows: 2 };
			const { onBeforeClose, at } = open( swiper );
			onBeforeClose( at( 1 ) );
			expect( swiper.slideTo.mock.calls ).toEqual( [ [ 0, 0 ] ] );
		} );

		it( 'stays where it is when the first item is the last one', () => {
			const swiper = createSwiper( false );
			const { onBeforeClose, onClose, at } = open( swiper );
			onBeforeClose( at( 0 ) );
			onClose( at( 0 ) );
			expect( swiper.slideTo ).not.toHaveBeenCalled();
		} );

		it( 'moves after a close that was not announced, and keeps the focus on the link', () => {
			const swiper = createSwiper( true );
			const { onClose, at } = open( swiper );
			swiper.slideToLoop.mockImplementation( () =>
				document.activeElement.blur()
			);
			at( 1 ).opener.focus();
			onClose( at( 1 ) );
			expect( swiper.slideToLoop.mock.calls ).toEqual( [ [ 1, 0 ] ] );
			expect( document.activeElement ).toBe( at( 1 ).opener );
		} );

		it( 'keeps the focus out of a player that was started in the slider', () => {
			const wrapper = slider( image( 1 ) + video );
			const { onClose } = settingsFor( wrapper );
			const opener = wrapper.querySelector( 'button' );
			opener.hidden = true;
			opener.insertAdjacentHTML( 'afterend', '<iframe></iframe>' );
			wrapper.querySelector( 'iframe' ).focus();
			onClose( { slide: 1, opener } );
			expect( document.activeElement ).toBe( opener.parentElement );
		} );

		it( 'holds the looping videos while it is open', () => {
			holdLoopingVideos.mockClear();
			const { onClose, wrapper, at } = open( createSwiper( false ) );
			expect( holdLoopingVideos.mock.calls ).toEqual( [
				[ wrapper, true ],
			] );
			onClose( at( 0 ) );
			expect( holdLoopingVideos ).toHaveBeenLastCalledWith(
				wrapper,
				false
			);
		} );

		it( 'holds a slider that begins to move while it is open', () => {
			let change;
			window.matchMedia = () => ( {
				addEventListener: ( type, listener ) => {
					change = listener;
				},
			} );
			const swiper = createSwiper( false );
			swiper.params.autoplay = {};
			swiper.autoplay = { running: false, start: jest.fn() };
			swiper.autoplay.stop = jest.fn();
			const { onClose, at } = open( swiper );
			delete window.matchMedia;

			swiper.autoplay.running = true;
			change( { matches: false } );
			expect( swiper.autoplay.stop ).toHaveBeenCalledTimes( 1 );
			onClose( at( 0 ) );
			expect( swiper.autoplay.start ).toHaveBeenCalledTimes( 1 );
			// Not any more.
			change( { matches: false } );
			expect( swiper.autoplay.stop ).toHaveBeenCalledTimes( 1 );
		} );

		it( 'keeps Swiper from moving for the focus, until it is closed', () => {
			const swiper = createSwiper( false );
			swiper.params.a11y = { scrollOnFocus: true };
			const { onBeforeClose, onClose, at } = open( swiper );
			onBeforeClose( at( 0 ) );
			expect( swiper.params.a11y.scrollOnFocus ).toBe( false );
			onClose( at( 0 ) );
			expect( swiper.params.a11y.scrollOnFocus ).toBe( true );
		} );

		it( 'keeps a Swiper created while it is open from moving, too', () => {
			const first = createSwiper( false );
			first.params.a11y = { scrollOnFocus: true };
			const { wrapper, onBeforeClose, onClose, at } = open( first );
			const second = createSwiper( false );
			second.params.a11y = { scrollOnFocus: true };
			wrapper.querySelector( '.swiper' ).swiper = second;
			onBeforeClose( at( 0 ) );
			expect( second.params.a11y.scrollOnFocus ).toBe( false );
			onClose( at( 0 ) );
			expect( second.params.a11y.scrollOnFocus ).toBe( true );
		} );

		it( 'leaves that off where it was off', () => {
			const swiper = createSwiper( false );
			swiper.params.a11y = { scrollOnFocus: false };
			const { onClose, at } = open( swiper );
			onClose( at( 0 ) );
			expect( swiper.params.a11y.scrollOnFocus ).toBe( false );
		} );

		it( 'uses the Swiper the element holds at that moment', () => {
			const first = createSwiper( false );
			const { wrapper, onBeforeClose, at } = open( first );
			const second = createSwiper( false );
			wrapper.querySelector( '.swiper' ).swiper = second;
			onBeforeClose( at( 1 ) );
			expect( first.slideTo ).not.toHaveBeenCalled();
			expect( second.slideTo ).toHaveBeenCalledTimes( 1 );

			delete wrapper.querySelector( '.swiper' ).swiper;
			expect( () => onBeforeClose( at( 0 ) ) ).not.toThrow();
		} );
	} );

	it.each( [
		[
			'no lightbox link',
			'<div class="swiper-slide"><img alt="" /></div>',
		],
		[ 'videos only', video + video ],
	] )( 'leaves a slider with %s alone', ( name, slides ) => {
		const wrapper = slider( slides, 'data-slide-lightbox="Desktop"' );
		expect( bindImageLightbox( wrapper, () => 'Desktop' ) ).toBeNull();
		expect( bindSliderLightbox ).not.toHaveBeenCalled();
	} );

	it( 'adds no second listener to a slider', () => {
		const wrapper = slider( image( 1 ) );
		const add = jest.spyOn( wrapper, 'addEventListener' );
		bindImageLightbox( wrapper, () => 'Desktop' );
		expect( add ).toHaveBeenCalledTimes( 1 );
		expect( bindImageLightbox( wrapper, () => 'Desktop' ) ).toBeNull();
		expect( add ).toHaveBeenCalledTimes( 1 );
	} );
} );
