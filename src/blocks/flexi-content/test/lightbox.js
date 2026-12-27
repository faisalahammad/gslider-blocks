/**
 * Internal dependencies
 */
import { bindSlideLightbox, getCaption, getImageLink } from '../lightbox';
import { bindSliderLightbox } from '../../../carousel/lightbox';

jest.mock( '../../../carousel/lightbox', () => ( {
	...jest.requireActual( '../../../carousel/lightbox' ),
	bindSliderLightbox: jest.fn(),
} ) );

const image = ( n, more = '' ) =>
	`<figure class="wp-block-image"><img src="/${ n }.jpg" alt="Image ${ n }" />${ more }</figure>`;

const slider = ( slides, attributes = '' ) => {
	document.body.innerHTML = `
		<div class="gslider-flexi-content-wrapper" data-slide-lightbox="Desktop Tablet" ${ attributes }>
			<div class="swiper"><div class="swiper-wrapper">${ slides
				.map(
					( slide ) => `<div class="swiper-slide">${ slide }</div>`
				)
				.join( '' ) }</div></div>
		</div>`;
	return document.querySelector( '.gslider-flexi-content-wrapper' );
};

const bind = ( wrapper, { device = 'Desktop', marquee } = {} ) => {
	bindSlideLightbox( wrapper, {
		group: 3,
		getCurrentDevice: () => device,
		getMarquee: () => marquee,
	} );
	return bindSliderLightbox.mock.calls.at( -1 )?.[ 1 ];
};

const find = ( html ) => {
	const wrapper = slider( [ html ] );
	return getImageLink(
		wrapper.querySelector( 'img' ),
		wrapper.querySelector( '.swiper' )
	);
};

/** jsdom has no matchMedia. */
beforeAll( () => {
	window.matchMedia = () => ( { matches: true } );
} );

beforeEach( () => {
	bindSliderLightbox.mockClear();
	delete window.refreshFsLightbox;
} );

describe( 'the link of a slide image', () => {
	it( 'is made around the image, to its largest file', () => {
		const { link, isCreated } = find(
			'<img src="/s.jpg" srcset="/s.jpg 300w, /l.jpg 1200w, /m.jpg 600w" />'
		);
		expect( isCreated ).toBe( true );
		expect( link.getAttribute( 'href' ) ).toBe( '/l.jpg' );
		expect( link.firstElementChild.tagName ).toBe( 'IMG' );
	} );

	it( 'is made around the whole picture element', () => {
		const { link } = find(
			'<picture><source srcset="/a.webp" /><img src="/a.jpg" /></picture>'
		);
		expect( link.firstElementChild.tagName ).toBe( 'PICTURE' );
	} );

	it( 'is the saved one when it opens an image file', () => {
		const { link, isCreated } = find(
			'<a id="own" href="/big.jpg?v=2"><img src="/a.jpg" /></a>'
		);
		expect( [ link.id, isCreated ] ).toEqual( [ 'own', false ] );
	} );

	it.each( [
		[ 'a link to a page', '<a href="/about/"><img src="/a.jpg" /></a>' ],
		[
			'an image with "Expand on click"',
			'<figure data-wp-interactive="core/image"><img src="/a.jpg" /></figure>',
		],
		[
			'an image of a slider in the slide',
			'<div class="swiper"><img src="/a.jpg" /></div>',
		],
	] )( 'leaves %s alone', ( name, html ) => {
		expect( find( html ) ).toBeNull();
	} );
} );

describe( 'the caption of an image', () => {
	const captionOf = ( figcaption ) => {
		slider( [
			`<figure class="wp-block-image"><a href="/a.jpg"></a>${ figcaption }</figure>`,
		] );
		return getCaption( document.querySelector( 'a' ) );
	};

	it( 'is the text of a visible figcaption', () => {
		expect(
			captionOf( '<figcaption> A <em>red</em> boat </figcaption>' )
		).toBe( 'A red boat' );
	} );

	it.each( [
		[ 'missing', '' ],
		[ 'empty', '<figcaption> </figcaption>' ],
		[ 'hidden', '<figcaption style="display:none">Boat</figcaption>' ],
	] )( 'is undefined when it is %s', ( name, html ) => {
		expect( captionOf( html ) ).toBeUndefined();
	} );
} );

describe( 'what the block passes to the shared caller', () => {
	it( 'is one item for each image, with its caption', () => {
		const wrapper = slider( [
			image( 1, '<figcaption>First</figcaption>' ),
			image( 2 ) + image( 3 ),
			'<a href="/about/">' + image( 4 ) + '</a>',
		] );
		const { getEntries, options, linkSelector } = bind( wrapper );
		expect(
			getEntries( wrapper ).map( ( { item, slide } ) => [
				new URL( item.src ).pathname,
				item.alt,
				item.caption,
				slide,
			] )
		).toEqual( [
			[ '/1.jpg', 'Image 1', 'First', 0 ],
			[ '/2.jpg', 'Image 2', undefined, 1 ],
			[ '/3.jpg', 'Image 3', undefined, 1 ],
		] );
		expect( linkSelector ).toBe( 'a[data-gslider-lightbox-link="3"]' );
		expect( options() ).toEqual( {
			caption: true,
			loop: true,
			idle: true,
			scrollLock: 'contain',
			counter: true,
			thumbnails: true,
			zoom: true,
			fullscreen: true,
			slideshow: false,
			thumbnailsOpen: true,
		} );
		expect( wrapper.querySelector( '[data-fslightbox]' ) ).toBeNull();
	} );

	it.each( [
		[ 'Desktop', true, false ],
		[ 'Mobile', false, true ],
	] )( 'on %s: enabled is %s', ( device, isOn, isStopped ) => {
		const wrapper = slider( [ image( 1 ) ] );
		expect( bind( wrapper, { device } ).isEnabled() ).toBe( isOn );
		const click = new window.MouseEvent( 'click', {
			bubbles: true,
			cancelable: true,
		} );
		// jsdom cannot open the address of a link.
		wrapper.addEventListener( 'click', ( event ) =>
			event.preventDefault()
		);
		const onClick = jest.fn();
		wrapper.querySelector( 'a' ).addEventListener( 'click', onClick );
		wrapper.querySelector( 'img' ).dispatchEvent( click );
		expect( click.defaultPrevented ).toBe( true );
		expect( onClick ).toHaveBeenCalledTimes( isStopped ? 0 : 1 );
	} );

	it( 'moves to the image shown last', () => {
		const wrapper = slider( [ image( 1 ), image( 2 ), image( 3 ) ] );
		const swiperEl = wrapper.querySelector( '.swiper' );
		const slideTo = jest.fn();
		const { onOpen, onBeforeClose, onClose } = bind( wrapper );
		const a11y = { scrollOnFocus: true };
		swiperEl.swiper = { params: { a11y }, slideTo };

		onOpen( { slide: 0 } );
		expect( a11y.scrollOnFocus ).toBe( false );
		onBeforeClose( { slide: 2 } );
		onClose( { slide: 2 } );
		expect( slideTo.mock.calls ).toEqual( [ [ 2, 0 ] ] );
		expect( a11y.scrollOnFocus ).toBe( true );
	} );

	it( 'holds autoplay, or the marquee of the current device', () => {
		const wrapper = slider( [ image( 1 ) ] );
		const autoplay = {
			running: true,
			stop: jest.fn(),
			start: jest.fn(),
		};
		wrapper.querySelector( '.swiper' ).swiper = {
			params: { autoplay: {} },
			autoplay,
		};
		let motion = bind( wrapper ).motion;
		expect( motion.hasMotion() ).toBe( true );
		expect( motion.hold( 'lightbox' ) ).toBe( true );
		expect( autoplay.stop ).toHaveBeenCalledTimes( 1 );
		motion.release( 'lightbox' );
		expect( autoplay.start ).toHaveBeenCalledTimes( 1 );

		const marquee = {
			hasMotion: () => true,
			hold: jest.fn( () => true ),
			release: jest.fn(),
		};
		motion = bind( wrapper, { marquee } ).motion;
		motion.hold( 'lightbox' );
		motion.release( 'lightbox' );
		expect( marquee.hold ).toHaveBeenCalledWith( 'lightbox' );
		expect( marquee.release ).toHaveBeenCalledWith( 'lightbox' );
		expect( autoplay.stop ).toHaveBeenCalledTimes( 1 );
	} );
} );

it( 'takes the styles out of the track, in their order', () => {
	const wrapper = slider( [ image( 1 ), '<style id="inner"></style>' ] );
	const track = wrapper.querySelector( '.swiper-wrapper' );
	track.children[ 1 ].insertAdjacentHTML(
		'beforebegin',
		'<style id="two"></style>'
	);
	track.insertAdjacentHTML( 'afterbegin', '<style id="one"></style>' );
	bind( wrapper );
	expect( [ ...track.children ].map( ( { tagName } ) => tagName ) ).toEqual( [
		'DIV',
		'DIV',
	] );
	expect(
		[ ...wrapper.querySelectorAll( 'style' ) ].map( ( { id } ) => id )
	).toEqual( [ 'one', 'two', 'inner' ] );
} );

describe( 'the previous lightbox', () => {
	it.each( [
		[ 'the filter asks for it', 'data-gslider-legacy-lightbox', false ],
		[ 'a cached page has its script only', '', true ],
	] )( 'stays where %s', ( name, attribute, hasScript ) => {
		if ( hasScript ) {
			window.refreshFsLightbox = () => {};
		}
		const wrapper = slider( [ image( 1 ) ], attribute );
		bind( wrapper );
		const link = wrapper.querySelector( 'a' );
		expect( link.dataset.fslightbox ).toBe( 'gslider-flexi-content-3' );
		expect( link.dataset.type ).toBe( 'image' );
		expect( link.dataset.gsliderLightboxLink ).toBeUndefined();
		expect( bindSliderLightbox ).not.toHaveBeenCalled();
	} );
} );
