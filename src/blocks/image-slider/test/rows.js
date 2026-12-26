/**
 * External dependencies
 */
import { readFileSync } from 'fs';
import { join } from 'path';

/**
 * Internal dependencies
 */
import { slideRows, withRows } from '../rows';

const devices = ( Desktop, Tablet = Desktop, Mobile = Tablet ) => ( {
	Desktop,
	Tablet,
	Mobile,
} );

const slider = ( changes ) => ( {
	carouselRows: devices( 2, 2, 1 ),
	carouselMode: 'carousel',
	carouselDirection: 'horizontal',
	carouselEffect: 'slide',
	carouselPerColumn: devices( 3, 2, 1 ),
	carouselAutoWidth: devices( false ),
	centeredSlides: false,
	infiniteLoop: true,
	rewind: false,
	kenBurnsEffect: 'none',
	showThumbnails: devices( false ),
	...changes,
} );

describe( 'Image Slider: the rows', () => {
	it.each( [
		[ 'nothing else', {} ],
		[ 'Fade', { carouselEffect: 'fade' } ],
		[ 'Coverflow', { carouselEffect: 'coverflow' } ],
		[ 'Free Drag', { freeMode: true } ],
		[ 'part of a column', { carouselPerColumn: devices( '1.2' ) } ],
		[
			'an effect that has no vertical direction',
			{ carouselDirection: 'vertical', carouselEffect: 'creative' },
		],
	] )( 'are there with %s', ( name, changes ) => {
		expect( slideRows( slider( changes ) ) ).toEqual( devices( 2, 2, 1 ) );
	} );

	it.each( [
		[ 'no setting', { carouselRows: undefined } ],
		[ 'one row', { carouselRows: devices( 1 ) } ],
		[ 'a value that is no number', { carouselRows: devices( 'two' ) } ],
		[ 'the vertical direction', { carouselDirection: 'vertical' } ],
		[ 'a marquee', { carouselMode: 'marquee' } ],
		[ 'a centred slide', { centeredSlides: true } ],
		[
			'natural width on their devices',
			{ carouselAutoWidth: devices( true, true, false ) },
		],
	] )( 'are not there with %s', ( name, changes ) => {
		const attributes = slider( changes );
		expect( slideRows( attributes ) ).toBeNull();
		expect( withRows( attributes ) ).toBe( attributes );
	} );

	it( 'are one on a device with natural width', () => {
		expect(
			slideRows( slider( { carouselAutoWidth: devices( true, false ) } ) )
		).toEqual( devices( 1, 2, 1 ) );
	} );

	it( 'turn off what a slider with rows cannot have', () => {
		const stored = slider( {
			carouselDirection: 'vertical',
			carouselEffect: 'creative',
			kenBurnsEffect: 'in',
			showThumbnails: devices( true ),
		} );
		const running = withRows( stored );
		expect( running ).toEqual( {
			...stored,
			carouselDirection: 'horizontal',
			carouselEffect: 'slide',
			infiniteLoop: false,
			rewind: true,
			showThumbnails: devices( false, false, true ),
		} );
		// Code that gets the running settings asks again.
		expect( slideRows( running ) ).toEqual( devices( 2, 2, 1 ) );
	} );

	it( 'leave no zoom when every device has them', () => {
		expect(
			withRows(
				slider( { kenBurnsEffect: 'in', carouselRows: devices( 2 ) } )
			).kenBurnsEffect
		).toBe( 'none' );
	} );

	it( 'go around only where the slider did', () => {
		const rewinds = ( infiniteLoop, rewind ) =>
			withRows( slider( { infiniteLoop, rewind } ) ).rewind;
		expect( rewinds( true, false ) ).toBe( true );
		expect( rewinds( false, true ) ).toBe( true );
		expect( rewinds( false, false ) ).toBe( false );
	} );

	it.each( [ 'vertical', 'marquee', 'centered' ] )(
		'print nothing in a slider that cannot have them: %s',
		( name ) => {
			const frozen = ( folder, type ) =>
				readFileSync(
					join(
						__dirname,
						`fixtures/${ folder }/rows-with-${ name }.${ type }`
					),
					'utf8'
				);
			expect( frozen( 'save', 'html' ) ).not.toMatch( /has-rows|"grid"/ );
			expect( frozen( 'save', 'html' ) ).not.toContain( '&quot;grid' );
			expect( frozen( 'style', 'txt' ) ).not.toContain( 'gslider-rows' );
		}
	);
} );
