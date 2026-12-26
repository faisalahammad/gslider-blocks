import { canDragFreely, usesFreeDrag } from '../freeDrag';

const all = ( value ) => ( { Desktop: value, Tablet: value, Mobile: value } );
const attributes = {
	freeMode: true,
	allowTouchMove: true,
	carouselEffect: 'slide',
	carouselPerColumn: all( 1 ),
	carouselAutoWidth: all( false ),
};

describe( 'usesFreeDrag', () => {
	it.each( [
		[ 'an effect that slides', {}, true ],
		[ 'Coverflow', { carouselEffect: 'coverflow' }, true ],
		[ 'the switch off', { freeMode: false }, false ],
		[ 'the switch missing', { freeMode: undefined }, false ],
		[ 'no swipe', { allowTouchMove: false }, false ],
		[ 'a marquee', { carouselMode: 'marquee' }, false ],
		...[ 'fade', 'flip', 'cube', 'cards', 'creative' ].map(
			( carouselEffect ) => [ carouselEffect, { carouselEffect }, false ]
		),
		[
			'Fade in columns, which slides',
			{ carouselEffect: 'fade', carouselPerColumn: all( 3 ) },
			true,
		],
		[
			'Fade with natural width, which slides',
			{
				carouselEffect: 'fade',
				carouselAutoWidth: { ...all( false ), Mobile: true },
			},
			true,
		],
	] )( 'with %s', ( _, change, expected ) => {
		expect( !! usesFreeDrag( { ...attributes, ...change } ) ).toBe(
			expected
		);
	} );
} );

it( 'canDragFreely does not ask whether the switch is on', () => {
	expect( canDragFreely( { ...attributes, freeMode: false } ) ).toBe( true );
} );
