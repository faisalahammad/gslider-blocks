/**
 * Internal dependencies
 */
import { syncThumbStrip } from '../thumbStrip';
import initCarousels from '../view';
import { olderSwiperList } from '../../test/helpers/olderSwiperList';

const makeStrip = () =>
	Array.from( { length: 5 }, () => document.createElement( 'div' ) );

const active = ( slides ) =>
	slides.flatMap( ( slide, index ) =>
		slide.classList.contains( 'swiper-slide-thumb-active' ) ? [ index ] : []
	);

describe( 'syncThumbStrip', () => {
	it.each( [
		[ 'our Swiper', ( slides ) => slides ],
		[ 'an older Swiper', olderSwiperList ],
	] )(
		'marks the posts in view, also around the end, with %s',
		( _, list ) => {
			const slides = makeStrip();
			const main = { params: { slidesPerView: 2 }, realIndex: 4 };
			syncThumbStrip( main, { slides: list( slides ) } );
			expect( active( slides ) ).toEqual( [ 0, 4 ] );
			main.realIndex = 1;
			syncThumbStrip( main, { slides: list( slides ) } );
			expect( active( slides ) ).toEqual( [ 1, 2 ] );
		}
	);
} );

describe( 'the strip on the page', () => {
	afterEach( () => {
		delete window.Swiper;
		document.body.innerHTML = '';
	} );

	const start = ( ...args ) => {
		const stripOptions = [];
		window.Swiper = class {
			constructor( element, options ) {
				this.params = options;
				this.slides = [];
				if ( element.matches( '.gslider-post-thumbs' ) ) {
					stripOptions.push( options );
				}
			}
			on() {}
		};
		document.body.innerHTML = `
			<div class="some-carousel" data-swiper-settings="{}">
				<div class="swiper"><div class="swiper-wrapper"></div></div>
				<aside class="gslider-post-thumbs swiper"></aside>
			</div>`;
		initCarousels( '.some-carousel', ...args );
		return stripOptions;
	};
	const usual = {
		containerModifierClass: 'swiper-',
		slidesPerView: 'auto',
		spaceBetween: 10,
		watchSlidesProgress: true,
		slideToClickedSlide: true,
	};

	it( 'has its accessibility options from the block, and else none', () => {
		expect( start() ).toStrictEqual( [ usual ] );
		expect( start( { imageSelector: '.some-image' } ) ).toStrictEqual( [
			usual,
		] );
		const a11y = { slideRole: '' };
		expect( start( { thumbsA11y: a11y } ) ).toStrictEqual( [
			{ ...usual, a11y },
		] );
	} );
} );
