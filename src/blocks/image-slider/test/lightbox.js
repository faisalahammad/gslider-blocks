/**
 * Internal dependencies
 */
import { bindImageLightbox } from '../lightbox';
import { bindSliderLightbox } from '../../../carousel/lightbox';
import getMotionControl from '../../../carousel/motionControl';

jest.mock( '../../../carousel/lightbox', () => {
	const actual = jest.requireActual( '../../../carousel/lightbox' );
	return {
		...actual,
		bindSliderLightbox: jest.fn( actual.bindSliderLightbox ),
	};
} );
jest.mock(
	'@Carousel/lightbox',
	() => jest.requireMock( '../../../carousel/lightbox' ),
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
	it( 'passes the options', () => {
		expect( settingsFor( slider( image( 1 ) ) ).options ).toEqual( {
			counter: true,
			caption: true,
			fullscreen: true,
			zoom: true,
			loop: true,
			thumbnails: false,
			slideshow: false,
			idle: false,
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

	it( 'holds the motion of its own slider', () => {
		const wrapper = slider( image( 1 ) );
		expect( settingsFor( wrapper ).motion ).toBe(
			getMotionControl( wrapper.querySelector( '.swiper' ), false )
		);
	} );

	it( 'moves the slider the element holds at that moment', () => {
		const wrapper = slider( image( 1 ) + image( 2 ) );
		const { onChange } = settingsFor( wrapper );
		const swiperEl = wrapper.querySelector( '.swiper' );
		const swiper = ( loop ) => ( {
			params: { loop },
			slideTo: jest.fn(),
			slideToLoop: jest.fn(),
		} );

		expect( () => onChange( { slide: 1 } ) ).not.toThrow();

		const looped = ( swiperEl.swiper = swiper( true ) );
		onChange( { slide: 1 } );
		expect( looped.slideToLoop.mock.calls ).toEqual( [ [ 1, 0 ] ] );
		expect( looped.slideTo ).not.toHaveBeenCalled();

		const plain = ( swiperEl.swiper = swiper( false ) );
		onChange( { slide: 0 } );
		expect( plain.slideTo.mock.calls ).toEqual( [ [ 0, 0 ] ] );
		expect( plain.slideToLoop ).not.toHaveBeenCalled();
		expect( looped.slideToLoop ).toHaveBeenCalledTimes( 1 );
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
