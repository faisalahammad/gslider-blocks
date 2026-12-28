/**
 * The names of the slides as the pagination.
 */

/**
 * Internal dependencies
 */
import definitions from '../attributes';
import { canHaveNames, namesClass, withNames } from '../names';
import { followNames, namesPagination, timeNames } from '../namesPagination';
import generateImageSliderStyle from '../styling';

const onDevices = ( value ) => ( {
	Desktop: value,
	Tablet: value,
	Mobile: value,
} );

const chosen = {
	paginationType: 'names',
	paginationPositionType: 'inside',
	dynamicBullets: true,
	carouselPerColumn: onDevices( 1 ),
};

const slide = ( html, index ) => {
	const element = document.createElement( 'div' );
	element.innerHTML = html;
	if ( index !== undefined ) {
		element.dataset.swiperSlideIndex = String( index );
	}
	return element;
};

const image = ( alt ) =>
	`<div class="gslider-image-item"><img alt="${ alt }"></div>`;

const nameIn = ( slides, index, params = {} ) => {
	const holder = document.createElement( 'div' );
	holder.innerHTML = namesPagination.renderBullet.call(
		{
			slides,
			params: {
				a11y: {
					slideLabelMessage: 'Slide {{index}} of {{slidesLength}}',
				},
				...params,
			},
		},
		index,
		'swiper-pagination-bullet'
	);
	return holder.firstElementChild;
};

describe( 'withNames', () => {
	it( 'puts the list outside, without moving dots', () => {
		const attributes = withNames( chosen );
		expect( attributes ).toMatchObject( {
			paginationType: 'names',
			paginationPositionType: 'outside',
			dynamicBullets: false,
		} );
		expect( namesClass( attributes ) ).toBe( ' has-names' );
	} );

	it.each( [
		[ 'a marquee', { carouselMode: 'marquee' } ],
		[ 'rows', { carouselRows: { Desktop: 2, Tablet: 1, Mobile: 1 } } ],
		[
			'several columns on one device',
			{ carouselPerColumn: { Desktop: 1, Tablet: 1, Mobile: 1.2 } },
		],
		[
			'slides of natural width',
			{
				carouselAutoWidth: {
					Desktop: true,
					Tablet: false,
					Mobile: false,
				},
			},
		],
	] )( 'gives normal dots with %s', ( _, changes ) => {
		const attributes = withNames( { ...chosen, ...changes } );
		expect( canHaveNames( { ...chosen, ...changes } ) ).toBe( false );
		expect( attributes.paginationType ).toBe( 'bullets' );
		expect( attributes.paginationPositionType ).toBe( 'inside' );
		expect( namesClass( attributes ) ).toBe( '' );
	} );

	it.each( [ 'bullets', 'fraction', 'progressbar' ] )(
		'leaves the type %s as it is',
		( paginationType ) => {
			const attributes = { ...chosen, paginationType };
			expect( withNames( attributes ) ).toBe( attributes );
		}
	);
} );

describe( 'namesPagination', () => {
	it( 'takes the caption, then the alternative text, then the place', () => {
		const slides = [
			slide(
				`${ image(
					'A boat'
				) }<div class="gslider-image-slider-caption"> Harbor </div>`
			),
			slide( image( 'A boat' ) ),
			slide( image( '' ) ),
			// save.tsx writes this for an image without a text.
			slide( image( 'image 4' ) ),
		];
		expect(
			slides.map( ( _, index ) => nameIn( slides, index ).textContent )
		).toEqual( [ 'Harbor', 'A boat', 'Slide 3 of 4', 'Slide 4 of 4' ] );
	} );

	it( 'marks a name that is no caption', () => {
		const slides = [
			slide( '<div class="gslider-image-slider-caption">Harbor</div>' ),
			slide( image( 'A boat' ) ),
			slide( image( '' ) ),
		];
		expect(
			slides.map( ( _, index ) => nameIn( slides, index ).className )
		).toEqual( [
			'swiper-pagination-bullet',
			'swiper-pagination-bullet has-no-caption',
			'swiper-pagination-bullet has-no-caption',
		] );
	} );

	it( 'leaves the text of a slide button out', () => {
		const slides = [
			slide(
				'<div class="gslider-image-slider-caption has-button"><span class="gslider-image-slider-caption-text">Harbor</span><a>Read more</a></div>'
			),
			slide(
				`${ image(
					'A boat'
				) }<div class="gslider-image-slider-caption has-button"><a>Read more</a></div>`
			),
		];
		expect( nameIn( slides, 0 ).textContent ).toBe( 'Harbor' );
		expect( nameIn( slides, 1 ).textContent ).toBe( 'A boat' );
	} );

	it( 'is a button that holds the text as text', () => {
		const text = '<img src=x onerror=alert(1)> & "more"';
		const element = slide(
			'<div class="gslider-image-slider-caption"></div>'
		);
		element.firstElementChild.textContent = text;
		const name = nameIn( [ element ], 0 );
		expect( name.tagName ).toBe( 'BUTTON' );
		expect( name.getAttribute( 'type' ) ).toBe( 'button' );
		expect( name.className ).toBe( 'swiper-pagination-bullet' );
		expect( name.textContent ).toBe( text );
		expect( name.querySelector( 'img' ) ).toBeNull();
	} );

	it( 'finds the slide in a loop that moved the slides around', () => {
		const slides = [
			slide( image( 'Third' ), 2 ),
			slide( image( 'First' ), 0 ),
			slide( image( 'Second' ), 1 ),
		];
		expect( nameIn( slides, 0, { loop: true } ).textContent ).toBe(
			'First'
		);
	} );
} );

describe( 'followNames', () => {
	const listWith = ( place, sizes = { scrollHeight: 500 } ) => {
		const name = { top: 0, bottom: 20, left: 0, right: 20, ...place };
		const { scrollHeight = 100, scrollWidth = 100 } = sizes;
		const list = slide(
			'<button class="swiper-pagination-bullet-active"></button>'
		);
		Object.defineProperties( list, {
			scrollHeight: { value: scrollHeight },
			clientHeight: { value: 100 },
			scrollWidth: { value: scrollWidth },
			clientWidth: { value: 100 },
		} );
		list.scrollBy = jest.fn();
		list.getBoundingClientRect = () => ( {
			top: 0,
			bottom: 100,
			left: 0,
			right: 100,
		} );
		list.firstElementChild.getBoundingClientRect = () => name;
		return list;
	};
	const follow = ( list ) =>
		followNames( { pagination: { el: list }, on: () => {} } );

	it( 'scrolls the list to a name that is out of view', () => {
		const list = listWith( { top: 200, bottom: 240 } );
		follow( list );
		expect( list.scrollBy ).toHaveBeenCalledWith( {
			top: 170,
			left: -40,
			behavior: 'auto',
		} );
	} );

	it( 'scrolls a row sideways', () => {
		const list = listWith(
			{ left: 200, right: 240 },
			{ scrollWidth: 500 }
		);
		follow( list );
		expect( list.scrollBy ).toHaveBeenCalledWith(
			expect.objectContaining( { left: 170 } )
		);
	} );

	it.each( [
		[
			'the name is in view',
			{ top: 10, bottom: 50 },
			{ scrollHeight: 500, scrollWidth: 500 },
		],
		[ 'the list does not scroll', { top: 200, bottom: 240 }, {} ],
	] )( 'stays where it is when %s', ( _, name, sizes ) => {
		const list = listWith( name, sizes );
		follow( list );
		expect( list.scrollBy ).not.toHaveBeenCalled();
	} );
} );

describe( 'timeNames', () => {
	it( 'gives the list the part of the time that has passed', () => {
		const list = document.createElement( 'div' );
		const listeners = {};
		timeNames( {
			pagination: { el: list },
			on: ( name, listener ) => ( listeners[ name ] = listener ),
		} );
		const time = () => list.style.getPropertyValue( '--gslider-name-time' );
		expect( time() ).toBe( '' );
		// Swiper goes a little over both ends.
		[
			[ 1, '0' ],
			[ 0.25, '0.75' ],
			[ -0.01, '1' ],
			[ 1.01, '0' ],
		].forEach( ( [ left, passed ] ) => {
			listeners.autoplayTimeLeft( null, 0, left );
			expect( time() ).toBe( passed );
		} );
	} );

	it( 'takes the time away when autoplay stops', () => {
		const list = document.createElement( 'div' );
		const listeners = {};
		timeNames( {
			pagination: { el: list },
			on: ( name, listener ) => ( listeners[ name ] = listener ),
		} );
		listeners.autoplayTimeLeft( null, 0, 0.6 );
		listeners.autoplayStop();
		expect( list.style.getPropertyValue( '--gslider-name-time' ) ).toBe(
			''
		);
	} );

	it( 'does nothing without a list', () => {
		let listener;
		timeNames( { on: ( _, given ) => ( listener = given ) } );
		expect( () => listener( null, 0, 1 ) ).not.toThrow();
	} );
} );

describe( 'the room of the list before the start', () => {
	const defaults = Object.fromEntries(
		Object.entries( definitions ).map( ( [ name, definition ] ) => [
			name,
			definition.default,
		] )
	);
	const counts = ( attributes ) =>
		[
			...generateImageSliderStyle( {
				...defaults,
				paginationType: 'names',
				images: [ { id: 1 }, { id: 2, hidden: true }, { id: 3 } ],
				...attributes,
			} ).matchAll( /--gslider-names: (\d+)/g ),
		].map( ( [ , count ] ) => count );

	it( 'counts the names of each device', () => {
		expect(
			counts( {
				showPagination: { Desktop: true, Tablet: true, Mobile: false },
			} )
		).toEqual( [ '2', '2', '0' ] );
	} );

	it( 'does not print for dots', () => {
		expect( counts( { paginationType: 'bullets' } ) ).toEqual( [] );
	} );
} );
