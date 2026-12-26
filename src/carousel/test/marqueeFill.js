/**
 * Internal dependencies
 */
import { copiesForWidth, copiesNeeded, fillMarquee } from '../marqueeFill';

it.each( [
	[ 0, 1, 0 ],
	[ 0, 5, 0 ],
	[ 1, 1, 1 ],
	[ 1, 4.5, 5 ],
	[ 1, 5, 5 ],
	[ 1, 12, 12 ],
	[ 3, 4, 1 ],
	[ 5, 1, 0 ],
	[ 5, 4.5, 1 ],
	[ 5, 5, 1 ],
	[ 12, 5, 0 ],
	// Never more than twelve.
	[ 1, 40, 12 ],
] )( '%s slides with %s in view need %s copies', ( count, perView, copies ) => {
	expect( copiesNeeded( count, perView ) ).toBe( copies );
} );

it.each( [
	// Twice as wide as the slider is enough.
	[ 2000, 1000, 0 ],
	[ 1999, 1000, 1 ],
	[ 5000, 1000, 0 ],
	[ 300, 1000, 6 ],
	// Not measured yet, or not shown.
	[ 0, 1000, 0 ],
	[ 300, 0, 0 ],
	[ 1, 1000, 100 ],
] )(
	'a row of %spx in a slider of %spx needs %s copies',
	( row, slider, copies ) =>
		expect( copiesForWidth( row, slider ) ).toBe( copies )
);

describe( 'a filled marquee', () => {
	const SLIDES =
		'<div class="swiper-slide" id="one"><a href="/a.jpg" data-fslightbox="x" data-caption="A" id="link"><img src="/a.jpg" alt="A"></a></div>' +
		'<div class="swiper-slide" aria-hidden="true" data-gslider-hidden=""><a href="/page" tabindex="-1" data-gslider-tabindex="">B</a></div>' +
		'<div class="swiper-slide"><div class="gslider-embed-video"><img class="gslider-embed-video-poster" hidden=""><button class="gslider-embed-video-play" hidden=""></button><iframe></iframe></div></div>';
	let wrapper;
	let remove;
	const copies = () => [ ...wrapper.querySelectorAll( '.is-marquee-copy' ) ];

	beforeEach( () => {
		document.body.innerHTML = `<div class="swiper-wrapper">${ SLIDES }</div>`;
		wrapper = document.querySelector( '.swiper-wrapper' );
		remove = fillMarquee( wrapper, 2 );
	} );

	it( 'repeats the whole set in order, after the slides', () => {
		expect( wrapper.children ).toHaveLength( 9 );
		expect(
			[ ...wrapper.children ].map( ( slide ) => {
				const link = slide.querySelector( 'a' );
				return link ? link.getAttribute( 'href' ) : 'video';
			} )
		).toEqual( [
			...[ '/a.jpg', '/page', 'video' ],
			...[ '/a.jpg', '/page', 'video' ],
			...[ '/a.jpg', '/page', 'video' ],
		] );
		expect( copies() ).toHaveLength( 6 );
		expect( copies() ).toEqual( [ ...wrapper.children ].slice( 3 ) );
	} );

	it( 'hides the copies from everything but the eye', () => {
		copies().forEach( ( copy ) => {
			expect( copy.getAttribute( 'aria-hidden' ) ).toBe( 'true' );
			// Else it is shown again once it is in view.
			expect( copy.hasAttribute( 'data-gslider-hidden' ) ).toBe( false );
			expect( copy.id ).toBe( '' );
			expect(
				copy.querySelectorAll(
					'[id], [data-fslightbox], [data-gslider-tabindex]'
				)
			).toHaveLength( 0 );
			copy.querySelectorAll( 'a, button' ).forEach( ( element ) =>
				expect( element.tabIndex ).toBe( -1 )
			);
		} );
	} );

	it( 'does not start a video twice', () => {
		const video = copies()[ 2 ];
		expect( video.querySelector( 'iframe' ) ).toBeNull();
		expect( video.querySelector( '[hidden]' ) ).toBeNull();
		expect( wrapper.querySelectorAll( 'iframe' ) ).toHaveLength( 1 );
	} );

	it( 'leaves the slides alone, and only them after the end', () => {
		expect(
			[ ...wrapper.children ]
				.slice( 0, 3 )
				.map( ( slide ) => slide.outerHTML )
				.join( '' )
		).toBe( SLIDES );
		remove();
		expect( wrapper.innerHTML ).toBe( SLIDES );
	} );

	it( 'adds nothing to a row that is long enough', () => {
		remove();
		fillMarquee( wrapper, 0 );
		expect( wrapper.innerHTML ).toBe( SLIDES );
	} );

	it( 'copies only the slides when it gets more later', () => {
		fillMarquee( wrapper, 1 );
		expect( wrapper.children ).toHaveLength( 12 );
	} );

	it( 'passes a click on a lightbox link to the slide, with its keys', () => {
		const clicks = [];
		wrapper.children[ 0 ]
			.querySelector( 'a' )
			.addEventListener( 'click', ( event ) => {
				event.preventDefault();
				clicks.push( [ event.ctrlKey, event.bubbles ] );
			} );
		const click = new window.MouseEvent( 'click', {
			bubbles: true,
			cancelable: true,
			ctrlKey: true,
		} );
		copies()[ 3 ].querySelector( 'img' ).dispatchEvent( click );
		expect( clicks ).toEqual( [ [ true, true ] ] );
		// Not followed here as well.
		expect( click.defaultPrevented ).toBe( true );
	} );

	it( 'leaves the middle button to the browser, unless the slide takes it', () => {
		const press = () => {
			const event = new window.MouseEvent( 'auxclick', {
				bubbles: true,
				cancelable: true,
				button: 1,
			} );
			copies()[ 0 ].querySelector( 'a' ).dispatchEvent( event );
			return event.defaultPrevented;
		};
		expect( press() ).toBe( false );
		wrapper
			.querySelector( 'a' )
			.addEventListener( 'auxclick', ( event ) =>
				event.preventDefault()
			);
		expect( press() ).toBe( true );
	} );
} );
