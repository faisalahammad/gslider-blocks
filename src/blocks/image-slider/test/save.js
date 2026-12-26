/**
 * The markup a slider leaves in the post. The editor calls a block invalid when
 * save() prints something else for the same attributes, so the markup of
 * settings that exist must not change.
 *
 * The files in fixtures/save are never edited. Before save() changes on
 * purpose, they are copied to the old content the block has to open, and then
 * deleted, so that this test writes them again.
 */

/**
 * External dependencies
 */
const path = require( 'path' );

/**
 * Internal dependencies
 */
import iconLibrary from '../../../../assets/icon-library/font-awesome.json';
import attributes from '../attributes';
import metadata from '../block.json';
import save from '../save';
import styling from '../styling';
import cases, { savedCases } from './fixtures/cases';
import { expectFrozenFile } from '../../../test/helpers/frozenFile';
import {
	openSavedContent,
	registerForTest,
	serializedBlock,
} from '../../../test/helpers/savedContent';

const ALL_DEVICES = { Desktop: true, Tablet: true, Mobile: true };

/**
 * The HTML of a slider with one image, as an element.
 *
 * @param {Object} image    The image.
 * @param {Object} settings Attributes of the block.
 * @return {Element} The wrapper.
 */
const wrapperWith = ( image, settings ) => {
	const element = document.createElement( 'div' );
	element.innerHTML = serializedBlock( metadata.name, {
		images: [ { id: 1, url: 'https://example.com/1.jpg', ...image } ],
		...settings,
	} );
	return element.firstElementChild;
};

describe( 'Image Slider save', () => {
	beforeAll( () => registerForTest( { metadata, attributes, save } ) );

	afterEach( () => {
		delete window.gsliderSavedIcons;
	} );

	// The helper throws when the text differs.
	// eslint-disable-next-line jest/expect-expect
	it.each( savedCases )( 'prints the frozen markup: $name', ( item ) => {
		// Where save() looks for the icons.
		window.gsliderSavedIcons = {
			library: item.hasIconLibrary === false ? null : iconLibrary,
			hasRequested: true,
		};
		expectFrozenFile(
			path.join( __dirname, 'fixtures', 'save', `${ item.name }.html` ),
			serializedBlock( metadata.name, item.attributes )
		);
	} );

	it.each( [
		[ 'a button that was never set', { autoplay: true }, 0 ],
		[ 'the button off', { autoplay: true, showPlayPause: false }, 0 ],
		[ 'the button on without autoplay', { showPlayPause: true }, 0 ],
		[ 'text', { autoplay: true, showPlayPause: 'true' }, 0 ],
		[ 'both on', { autoplay: true, showPlayPause: true }, 1 ],
	] )(
		'prints a play/pause button with %s: %#',
		( name, settings, count ) => {
			const wrapper = wrapperWith( {}, settings );
			const buttons = wrapper.querySelectorAll( '.gslider-play-pause' );
			expect( buttons ).toHaveLength( count );
			buttons.forEach( ( button ) => {
				const swiper = wrapper.querySelector( '.swiper' );
				expect( swiper.firstElementChild ).toBe( button );
				expect( button.outerHTML ).toBe(
					'<button type="button" class="gslider-play-pause is-unnamed"></button>'
				);
				button.remove();
			} );
			// Nothing else depends on the setting.
			const { showPlayPause, ...others } = settings;
			expect( wrapper.outerHTML ).toBe(
				wrapperWith( {}, others ).outerHTML
			);
		}
	);

	it.each( [
		[ 'a custom link', { enableimageLinks: true } ],
		[ 'the lightbox', { enableLightbox: ALL_DEVICES } ],
	] )(
		'ignores the decorative flag of an image in %s',
		( name, settings ) => {
			const image = { alt: 'Name', link: 'https://example.com/page' };
			const linked = wrapperWith(
				{ ...image, altDecorative: true },
				settings
			);
			expect( linked.querySelector( 'a img' ).alt ).toBe( 'Name' );
			expect( linked.outerHTML ).toBe(
				wrapperWith( image, settings ).outerHTML
			);
		}
	);

	it.each( [
		undefined,
		'',
		28,
		'/uploads/film.mp4',
		'javascript:alert(1)//film.mp4',
		'https://example.com/film.avi',
		'https://example.com/film.mp4" onclick="x',
	] )( 'prints the plain image for the video file %p', ( videoFileUrl ) => {
		expect(
			wrapperWith( { videoSource: 'file', videoFileUrl } ).outerHTML
		).toBe( wrapperWith( {} ).outerHTML );
	} );

	describe( 'with buttons', () => {
		const button = { buttonText: ' Shop now ', buttonLink: ' /shop ' };
		const boxOf = ( image, settings ) =>
			wrapperWith( image, {
				enableSlideButtons: true,
				showCaption: ALL_DEVICES,
				...settings,
			} ).querySelector( '.gslider-image-slider-caption' );

		it( 'prints a plain link beside the caption', () => {
			const box = boxOf( { ...button, caption: 'Caption' } );
			expect( box.outerHTML ).toBe(
				'<div class="gslider-image-slider-caption has-button">' +
					'<span class="gslider-image-slider-caption-text">Caption</span>' +
					'<div class="gslider-image-slider-button-wrap">' +
					'<a class="gslider-image-slider-button" href="/shop">Shop now</a>' +
					'</div></div>'
			);
		} );

		it.each( [
			[ 'without a caption', button, {} ],
			[
				'with captions off',
				{ ...button, caption: 'Caption' },
				{ showCaption: {} },
			],
		] )( 'prints the box %s, with no text in it', ( name, ...args ) => {
			const box = boxOf( ...args );
			expect( box.textContent ).toBe( 'Shop now' );
			expect( box.querySelector( 'span' ) ).toBeNull();
		} );

		it.each( [
			[ 'the switch off', button, { enableSlideButtons: false } ],
			[ 'no link', { buttonText: 'Shop' }, {} ],
			[ 'no text', { buttonLink: '/shop' }, {} ],
			[ 'spaces as text', { ...button, buttonText: ' ' }, {} ],
			[ 'a number as text', { ...button, buttonText: 5 }, {} ],
		] )( 'changes nothing with %s', ( name, image, settings ) => {
			expect( boxOf( image, settings ) ).toBeNull();
			const box = boxOf( { ...image, caption: 'Caption' }, settings );
			expect( box.outerHTML ).toBe(
				'<div class="gslider-image-slider-caption" aria-live="polite">Caption</div>'
			);
		} );

		it( 'puts no link into a link', () => {
			const wrapper = wrapperWith(
				{ ...button, link: '/page' },
				{ enableSlideButtons: true, enableimageLinks: true }
			);
			expect( wrapper.querySelectorAll( 'a' ) ).toHaveLength( 2 );
			expect( wrapper.querySelector( 'a a' ) ).toBeNull();
		} );
	} );

	describe( 'with a looping video', () => {
		const loop = {
			videoSource: 'file',
			videoFileUrl: 'https://example.com/loop.mp4',
			videoPlayback: 'background',
		};
		const off = { autoplay: false, showPlayPause: false };

		it( 'prints the video over the image, and the button', () => {
			const wrapper = wrapperWith( { ...loop, alt: 'Loop' }, off );
			const box = wrapper.querySelector( '.gslider-autoplay-video-box' );
			expect( box.innerHTML ).toBe(
				'<img src="https://example.com/1.jpg" alt="Loop">' +
					'<video class="gslider-autoplay-video" src="https://example.com/loop.mp4" muted="" loop="" playsinline="" preload="none" aria-hidden="true"></video>'
			);
			expect(
				wrapper.querySelector( '.gslider-play-pause' )
			).not.toBeNull();
			expect(
				wrapper.querySelector( '.gslider-embed-video' )
			).toBeNull();
		} );

		describe( 'where it plays', () => {
			const DEVICES = 'data-autoplay-video-devices';
			const SAVE_DATA = 'data-autoplay-video-save-data';
			const printed = ( settings, image = loop ) => {
				const wrapper = wrapperWith( image, settings );
				return [ DEVICES, SAVE_DATA ].map( ( name ) =>
					wrapper.getAttribute( name )
				);
			};

			it.each( [
				[ 'by default', {}, [ null, null ] ],
				[
					'on all devices',
					{ enableBackgroundVideo: ALL_DEVICES },
					[ null, null ],
				],
				[
					'not on phones',
					{
						enableBackgroundVideo: {
							...ALL_DEVICES,
							Mobile: false,
						},
					},
					[ 'Desktop Tablet', null ],
				],
				[
					'nowhere',
					{
						enableBackgroundVideo: {
							Desktop: false,
							Tablet: false,
							Mobile: false,
						},
					},
					[ '', null ],
				],
				[
					'also with data saver on',
					{ backgroundVideoSaveData: false },
					[ null, 'ignore' ],
				],
			] )( '%s', ( name, settings, expected ) => {
				expect( printed( settings ) ).toEqual( expected );
				// Without such a video the settings leave no trace.
				[ {}, { ...loop, hidden: true } ].forEach( ( image ) =>
					expect( printed( settings, image ) ).toEqual( [
						null,
						null,
					] )
				);
			} );
		} );

		it( 'is no link and does not open the lightbox', () => {
			const wrapper = wrapperWith(
				{ ...loop, link: 'https://example.com/page' },
				{ enableimageLinks: true, enableLightbox: ALL_DEVICES }
			);
			expect( wrapper.querySelector( 'a' ) ).toBeNull();
		} );

		it.each( [
			[ 'an image', { videoSource: 'html5' } ],
			[ 'no source', { videoSource: undefined } ],
			[
				'YouTube',
				{ videoSource: 'youtube', videoExternalId: 'dQw4w9WgXcQ' },
			],
			[ 'Vimeo', { videoSource: 'vimeo', videoExternalId: '76979871' } ],
			[ 'a relative address', { videoFileUrl: '/loop.mp4' } ],
			[ 'another type', { videoFileUrl: 'https://example.com/a.txt' } ],
		] )( 'is not saved for %s', ( name, change ) => {
			const slide = { ...loop, ...change };
			const { videoPlayback, ...without } = slide;
			expect( videoPlayback ).toBe( 'background' );
			const html = wrapperWith( slide, off ).outerHTML;
			expect( html ).toBe( wrapperWith( without, off ).outerHTML );
			expect( html ).not.toContain( 'gslider-play-pause' );
		} );
	} );

	it.each( [ undefined, 'html5', 'youtube', 'vimeo' ] )(
		'does not print a left over video file with the source %p',
		( videoSource ) => {
			const file = { videoFileUrl: 'https://example.com/film.mp4' };
			expect( wrapperWith( { videoSource, ...file } ).outerHTML ).toBe(
				wrapperWith( { videoSource } ).outerHTML
			);
		}
	);

	it.each( [ undefined, 'none', '', 'zoom', true ] )(
		'prints the same markup and style with %s as slow zoom',
		( kenBurnsEffect ) => {
			const settings = { showCaption: ALL_DEVICES, globalClass: 'mine' };
			const changed = { ...settings, kenBurnsEffect };
			expect( wrapperWith( {}, changed ).outerHTML ).toBe(
				wrapperWith( {}, settings ).outerHTML
			);
			const style = cases.find( ( { name } ) => name === 'defaults' );
			expect( styling( { ...style.attributes, kenBurnsEffect } ) ).toBe(
				styling( style.attributes )
			);
		}
	);

	it.each( [ 'in', 'out' ] )(
		'adds one class at the end for the slow zoom %s',
		( kenBurnsEffect ) => {
			const settings = { globalClass: 'mine' };
			const plain = wrapperWith( {}, settings );
			const wrapper = wrapperWith( {}, { ...settings, kenBurnsEffect } );
			expect( wrapper.className ).toBe(
				`${ plain.className } has-ken-burns`
			);
			wrapper.className = plain.className;
			expect( wrapper.outerHTML ).toBe( plain.outerHTML );
		}
	);

	it( 'leaves out a hidden slide and counts the others', () => {
		const [ one, two, three ] = [ 1, 2, 3 ].map( ( id ) => ( {
			id,
			url: `https://example.com/${ id }.jpg`,
			alt: '',
			caption: `Caption ${ id }`,
		} ) );
		const settings = {
			showCaption: ALL_DEVICES,
			enableLightbox: ALL_DEVICES,
		};
		const markup = ( ...images ) =>
			wrapperWith( {}, { ...settings, images } ).outerHTML;
		const hidden = markup( one, { ...two, hidden: true }, three );
		expect( hidden ).toBe( markup( one, three ) );
		expect( hidden ).toContain( 'alt="image 1"' );
		expect( hidden ).toContain( 'alt="image 2"' );
		expect( hidden ).not.toContain( 'alt="image 3"' );
		expect( markup( one, { ...two, hidden: false } ) ).toBe(
			markup( one, two )
		);
		expect( markup( { ...one, hidden: true } ) ).toBe( markup() );
		expect( markup() ).toContain( '<div class="swiper-wrapper"></div>' );
	} );

	it( 'prints an anchor only with the switch, and no other setting', () => {
		const image = { slideHash: 'my-photo' };
		const on = wrapperWith( image, { enableHashNavigation: true } );
		const off = wrapperWith( image, {} );
		expect( off.outerHTML ).toBe( wrapperWith( {}, {} ).outerHTML );
		expect( on.dataset.swiperSettings ).toBe( off.dataset.swiperSettings );
		expect( on.outerHTML.replace( ' data-hash="my-photo"', '' ) ).toBe(
			off.outerHTML
		);
		expect(
			wrapperWith( { slideHash: '#!' }, { enableHashNavigation: true } )
				.outerHTML
		).toBe( off.outerHTML );
	} );

	it( 'has a random order only with a slide to show', () => {
		const image = { id: 1, url: 'https://example.com/1.jpg' };
		const order = ( hidden ) =>
			wrapperWith(
				{},
				{ enableRandomOrder: true, images: [ { ...image, hidden } ] }
			).dataset.randomOrder;
		expect( order( false ) ).toBe( 'true' );
		expect( order( true ) ).toBeUndefined();
	} );

	it( 'has a play/pause button only with a slide to show', () => {
		const image = { id: 1, url: 'https://example.com/1.jpg' };
		const button = ( hidden ) =>
			wrapperWith(
				{},
				{
					autoplay: true,
					showPlayPause: true,
					images: [ { ...image, hidden } ],
				}
			).querySelector( '.gslider-play-pause' );
		expect( button( false ) ).not.toBeNull();
		expect( button( true ) ).toBeNull();
	} );

	describe( 'thumbnail strip', () => {
		const slides = ( ...changes ) => ( {
			images: changes.map( ( change, index ) => ( {
				id: index + 1,
				url: `https://example.com/${ index + 1 }.jpg`,
				...change,
			} ) ),
		} );

		it.each( [
			[ 'the default', undefined ],
			[ 'no value', null ],
			[ 'text', { Desktop: 'yes', Tablet: '', Mobile: 'false' } ],
		] )( 'is not saved with %s', ( name, showThumbnails ) => {
			const settings = { ...slides( {}, {} ), globalClass: 'mine' };
			expect(
				wrapperWith( {}, { ...settings, showThumbnails } ).outerHTML
			).toBe( wrapperWith( {}, settings ).outerHTML );
		} );

		it.each( [
			[ slides() ],
			[ slides( {} ) ],
			[ slides( {}, { hidden: true } ) ],
		] )( 'is not saved without two slides to show', ( settings ) => {
			expect(
				wrapperWith( {}, { ...settings, showThumbnails: ALL_DEVICES } )
					.outerHTML
			).toBe( wrapperWith( {}, settings ).outerHTML );
		} );

		it( 'has no thumbnail for a hidden slide and counts the others', () => {
			const strip = wrapperWith(
				{},
				{
					...slides( {}, { alt: 'Gone', hidden: true }, {} ),
					showThumbnails: ALL_DEVICES,
				}
			).lastElementChild;
			expect(
				[ ...strip.querySelectorAll( 'button' ) ].map( ( button ) =>
					button.getAttribute( 'aria-label' )
				)
			).toEqual( [ 'Slide 1', 'Slide 2' ] );
		} );

		it.each( [ 'Desktop', 'Tablet', 'Mobile' ] )(
			'adds a class and the last child for %s alone',
			( device ) => {
				const settings = {
					...slides( {}, {} ),
					kenBurnsEffect: 'in',
					enableLightbox: ALL_DEVICES,
				};
				const plain = wrapperWith( {}, settings );
				const wrapper = wrapperWith(
					{},
					{ ...settings, showThumbnails: { [ device ]: true } }
				);
				expect( wrapper.className ).toBe(
					plain.className.replace(
						/ has-ken-burns$/,
						' has-thumb-strip has-ken-burns'
					)
				);
				const strip = wrapper.lastElementChild;
				expect( strip.matches( '.gslider-post-thumbs' ) ).toBe( true );
				expect( strip.querySelectorAll( 'button' ) ).toHaveLength( 2 );

				strip.remove();
				wrapper.className = plain.className;
				expect( wrapper.outerHTML ).toBe( plain.outerHTML );
			}
		);

		it.each( [
			[ 'of a marquee', { carouselMode: 'marquee' } ],
			[ 'of one slide', slides( {} ) ],
			[
				'with rows everywhere',
				{ carouselRows: { Desktop: 2, Tablet: 2, Mobile: 2 } },
			],
			[ 'on a phone', { showThumbnails: { Mobile: true } } ],
			[
				'with an unknown place',
				{ thumbnailPosition: { Desktop: 'x' } },
			],
		] )( 'has no side %s', ( name, changes ) => {
			const left = { Desktop: 'left', Tablet: 'left', Mobile: 'left' };
			const wrapper = wrapperWith(
				{},
				{
					...slides( {}, {} ),
					showThumbnails: ALL_DEVICES,
					thumbnailPosition: left,
					...changes,
				}
			);
			expect( wrapper.className ).not.toMatch( /is-thumbs/ );
			expect( wrapper.outerHTML ).not.toMatch( /&quot;vertical&quot;/ );
		} );

		it( 'names every thumbnail and saves nothing the browser sets', () => {
			const strip = wrapperWith(
				{},
				{
					...slides(
						{ alt: 'Alt', caption: 'Caption' },
						{ alt: ' ', caption: 'Caption' },
						{},
						{ alt: 'Decorative', altDecorative: true }
					),
					showThumbnails: ALL_DEVICES,
				}
			).lastElementChild;
			expect(
				[ ...strip.querySelectorAll( 'button' ) ].map( ( button ) =>
					button.getAttribute( 'aria-label' )
				)
			).toEqual( [ 'Alt', 'Caption', 'Slide 3', 'Decorative' ] );
			expect( strip.innerHTML ).not.toMatch(
				/aria-current|active|data-slide-index/
			);
		} );

		it.each( [
			[ undefined, [ 8, 10, 10 ] ],
			[ { Desktop: 0, Tablet: '12', Mobile: '' }, [ 8, 12, 0 ] ],
			[ { Desktop: 30 }, [ 8, 10, 30 ] ],
			[ { Desktop: 'x', Tablet: -4, Mobile: 1.5 }, [ 1.5, 10, 10 ] ],
		] )( 'saves the gap %j as numbers', ( thumbnailGap, gaps ) => {
			const strip = wrapperWith(
				{},
				{
					...slides( {}, {} ),
					showThumbnails: ALL_DEVICES,
					thumbnailGap,
				}
			).lastElementChild;
			const { breakpoints } = JSON.parse( strip.dataset.thumbsSettings );
			expect(
				[ 0, 768, 1025 ].map(
					( width ) => breakpoints[ width ].spaceBetween
				)
			).toEqual( gaps );
		} );
	} );

	it.each( [ '"', "'", '&', '<b>bold</b>', '-->', '😀' ] )(
		'keeps %s in a caption and in an alt text',
		( characters ) => {
			const text = `a ${ characters } b`;
			const image = {
				id: 1,
				url: 'https://example.com/1.jpg',
				alt: text,
				caption: text,
			};
			const content = serializedBlock( metadata.name, {
				images: [ image ],
				showCaption: ALL_DEVICES,
				enableLightbox: ALL_DEVICES,
			} );
			const opened = openSavedContent( content );
			expect( opened.issues ).toEqual( [] );
			expect( opened.isValid ).toBe( true );
			expect( opened.attributes.images ).toEqual( [ image ] );
			expect( opened.resaved ).toBe( content );

			const element = document.createElement( 'div' );
			element.innerHTML = content;
			const caption = element.querySelector(
				'.gslider-image-slider-caption'
			);
			expect( caption.children ).toHaveLength( 0 );
			expect( caption.textContent ).toBe( text );
			expect( element.querySelector( 'a' ).dataset.caption ).toBe( text );
			expect( element.querySelector( 'a img' ).alt ).toBe( text );
		}
	);
} );
