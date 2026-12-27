/**
 * Internal dependencies
 */
import { bindProductLightbox, productEntries } from '../lightbox';
import { bindSliderLightbox } from '../../../carousel/lightbox';

jest.mock( '../../../carousel/lightbox', () => ( {
	...jest.requireActual( '../../../carousel/lightbox' ),
	bindSliderLightbox: jest.fn(),
} ) );

const attribute = ( name, list ) =>
	`${ name }="${ JSON.stringify( list ).replaceAll( '"', '&quot;' ) }"`;

const carousel = ( attributes, wrapperAttributes = '' ) => {
	document.body.innerHTML = `
		<div class="gslider-product-carousel-wrapper" ${ wrapperAttributes }><div class="swiper"><div class="swiper-wrapper">
			<div class="swiper-slide"><a href="/1.jpg" ${ attributes }><img src="/small.jpg" alt="Card text" /></a></div>
		</div></div></div>`;
	return {
		wrapper: document.querySelector( '.gslider-product-carousel-wrapper' ),
		link: document.querySelector( 'a' ),
	};
};

const SOURCES = attribute( 'data-gslider-lightbox', [ '/1.jpg', '/2.jpg' ] );

/** Enough of the library for its check. */
const LIBRARY = {
	createLightbox: () => {},
	swiperEngine: () => {},
	isSupported: () => true,
};

/** jsdom has no matchMedia. */
beforeAll( () => {
	window.matchMedia = () => ( { matches: false } );
} );

beforeEach( () => {
	bindSliderLightbox.mockClear();
	delete window.FsLightbox;
	delete window.ZenLightbox;
	delete window.Swiper;
} );

describe( 'the images of a product', () => {
	const read = ( attributes ) =>
		productEntries( carousel( attributes ).link ).map( ( { item } ) => [
			item.src,
			item.alt,
		] );

	it( 'have the text of the image', () => {
		expect(
			read(
				`${ SOURCES } ${ attribute( 'data-gslider-lightbox-alt', [
					'Front',
					'Back & side',
				] ) }`
			)
		).toEqual( [
			[ '/1.jpg', 'Front' ],
			[ '/2.jpg', 'Back & side' ],
		] );
	} );

	it( 'have the text of the card on a page without theirs', () => {
		expect( read( SOURCES ) ).toEqual( [
			[ '/1.jpg', 'Card text' ],
			[ '/2.jpg', 'Card text' ],
		] );
	} );

	it.each( [
		[ 'nothing', '' ],
		[ 'no list', 'data-gslider-lightbox="{}"' ],
		[ 'no JSON', 'data-gslider-lightbox="/1.jpg"' ],
		[ 'no text', 'data-gslider-lightbox="[1,null,&quot;&quot;]"' ],
	] )( 'are none for %s', ( name, attributes ) => {
		expect( read( attributes ) ).toEqual( [] );
	} );

	it( 'are all opened by the link of the card', () => {
		const { link } = carousel( SOURCES );
		expect(
			productEntries( link ).every(
				( { opener, item, slide } ) =>
					opener === link && item.opener === link && slide === 0
			)
		).toBe( true );
	} );
} );

describe( 'what the block passes to the shared caller', () => {
	it( 'is the images of the clicked product only', () => {
		const { wrapper, link } = carousel( SOURCES );
		bindProductLightbox( wrapper );
		const [ element, settings ] = bindSliderLightbox.mock.calls[ 0 ];
		expect( element ).toBe( wrapper );
		expect( link.matches( settings.linkSelector ) ).toBe( true );
		expect( settings.getEntries( wrapper, link ) ).toHaveLength( 2 );
		expect( settings.options() ).toMatchObject( {
			caption: true,
			counter: true,
			thumbnails: true,
			thumbnailsOpen: false,
			zoom: true,
			slideshow: false,
		} );
	} );

	it( 'leaves the carousel where it is', () => {
		const { wrapper } = carousel( SOURCES );
		bindProductLightbox( wrapper );
		const { onOpen, onClose, onBeforeClose } =
			bindSliderLightbox.mock.calls[ 0 ][ 1 ];
		const a11y = { scrollOnFocus: true };
		wrapper.querySelector( '.swiper' ).swiper = { params: { a11y } };
		onOpen( { slide: 0 } );
		expect( a11y.scrollOnFocus ).toBe( false );
		expect( onBeforeClose ).toBeUndefined();
		onClose( { slide: 0 } );
		expect( a11y.scrollOnFocus ).toBe( true );
	} );
} );

describe( 'the previous lightbox', () => {
	const click = ( link ) => {
		const event = new window.MouseEvent( 'click', {
			bubbles: true,
			cancelable: true,
		} );
		link.querySelector( 'img' ).dispatchEvent( event );
		return event;
	};

	it.each( [
		[ 'the filter asks for it', 'data-gslider-legacy-lightbox', true ],
		[ 'a cached page has its script only', '', false ],
	] )( 'opens where %s', ( name, attributes, hasLibrary ) => {
		const made = [];
		window.FsLightbox = function () {
			this.props = {};
			this.open = jest.fn();
			made.push( this );
		};
		if ( hasLibrary ) {
			window.Swiper = class {};
			window.ZenLightbox = LIBRARY;
		}
		const { wrapper, link } = carousel( SOURCES, attributes );
		bindProductLightbox( wrapper );
		bindProductLightbox( wrapper );
		expect( click( link ).defaultPrevented ).toBe( true );
		click( link );

		expect( made ).toHaveLength( 1 );
		expect( made[ 0 ].props.sources ).toEqual( [ '/1.jpg', '/2.jpg' ] );
		expect( made[ 0 ].open ).toHaveBeenCalledTimes( 2 );
		expect( bindSliderLightbox ).not.toHaveBeenCalled();
	} );

	it( 'is not used where ZenLightbox is on the page', () => {
		window.FsLightbox = jest.fn();
		window.Swiper = class {};
		window.ZenLightbox = LIBRARY;
		bindProductLightbox( carousel( SOURCES ).wrapper );
		expect( bindSliderLightbox ).toHaveBeenCalledTimes( 1 );
	} );
} );
