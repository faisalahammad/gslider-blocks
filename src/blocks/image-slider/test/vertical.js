/**
 * Internal dependencies
 */
import { isVertical, withVertical } from '../vertical';

const ON = { Desktop: true, Tablet: false, Mobile: false };
const NONE = { Desktop: '', Tablet: '', Mobile: '' };
const columns = ( Desktop ) => ( { Desktop, Tablet: 1, Mobile: 1 } );

const slider = ( changes ) => ( {
	carouselDirection: 'vertical',
	carouselEffect: 'slide',
	carouselPerColumn: columns( 1 ),
	...changes,
} );

describe( 'Image Slider: the vertical direction', () => {
	it.each( [
		[ true, 'slides', {} ],
		[ true, 'several slides in view', { carouselPerColumn: columns( 3 ) } ],
		[ true, 'Fade', { carouselEffect: 'fade' } ],
		[
			false,
			'the direction horizontal',
			{ carouselDirection: 'horizontal' },
		],
		[ false, 'no direction', { carouselDirection: undefined } ],
		[ false, 'Coverflow', { carouselEffect: 'coverflow' } ],
		[ false, 'Flip', { carouselEffect: 'flip' } ],
		[ false, 'Cube', { carouselEffect: 'cube' } ],
		[ false, 'Cards', { carouselEffect: 'cards' } ],
		[ false, 'Creative', { carouselEffect: 'creative' } ],
		[ false, 'a marquee', { carouselMode: 'marquee' } ],
	] )( 'is %p with %s', ( expected, name, changes ) => {
		expect( isVertical( slider( changes ) ) ).toBe( expected );
	} );

	it( 'turns off what a vertical slider cannot have', () => {
		const stored = slider( {
			carouselAutoWidth: ON,
			dynamicBullets: true,
			imageAspectRatio: { ...NONE, Desktop: '16/9' },
			infiniteLoop: true,
		} );
		expect( withVertical( stored ) ).toEqual( {
			...stored,
			carouselAutoWidth: { Desktop: false, Tablet: false, Mobile: false },
			dynamicBullets: false,
			imageAspectRatio: NONE,
		} );
		const horizontal = { ...stored, carouselDirection: 'horizontal' };
		expect( withVertical( horizontal ) ).toBe( horizontal );
	} );
} );
