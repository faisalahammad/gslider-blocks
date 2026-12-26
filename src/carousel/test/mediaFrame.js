/**
 * Internal dependencies
 */
import {
	resolveByDevice,
	frameDeclarations,
	fitDeclarations,
	preInitProperties,
} from '../styling/mediaFrame';

describe( 'Shared carousel: the value of each device', () => {
	it.each( [
		[
			[ 'a', '', '' ],
			[ 'a', 'a', 'a' ],
		],
		[
			[ 'a', 'b', '' ],
			[ 'a', 'b', 'b' ],
		],
		[
			[ 'a', '', 'c' ],
			[ 'a', 'a', 'c' ],
		],
		[
			[ '', 'b', '' ],
			[ '', 'b', 'b' ],
		],
		[
			[ '', '', '' ],
			[ '', '', '' ],
		],
	] )( 'reads %j as %j', ( given, expected ) => {
		const byDevice = ( [ Desktop, Tablet, Mobile ] ) => ( {
			Desktop,
			Tablet,
			Mobile,
		} );
		expect( resolveByDevice( byDevice( given ) ) ).toEqual(
			byDevice( expected )
		);
	} );
} );

describe( 'Shared carousel: the ratio of a box', () => {
	it.each( [
		[ '1/1', '1 / 1' ],
		[ '4/3', '4 / 3' ],
		[ '3/2', '3 / 2' ],
		[ '16/9', '16 / 9' ],
		[ '21/9', '21 / 9' ],
		[ '3/4', '3 / 4' ],
		[ '2/3', '2 / 3' ],
		[ '9/16', '9 / 16' ],
	] )( 'prints %s', ( ratio, printed ) => {
		expect( frameDeclarations( ratio ) ).toBe(
			`aspect-ratio: ${ printed }; height: auto;`
		);
	} );

	it.each( [
		'16/9;color:red',
		'16/9\n',
		'1.5/1',
		'0/9',
		'16 / 9',
		'auto',
		'none',
		'',
		undefined,
	] )( 'prints nothing for %j', ( ratio ) => {
		expect( frameDeclarations( ratio ) ).toBe( '' );
	} );
} );

describe( 'Shared carousel: the fit of an image', () => {
	it.each( [ 'cover', 'contain' ] )( 'prints %s', ( fit ) => {
		const declarations = `width: 100%; height: 100%; object-fit: ${ fit };`;
		expect( fitDeclarations( fit, '' ) ).toBe( declarations );
		expect( fitDeclarations( fit, 'top left' ) ).toBe(
			`${ declarations } object-position: top left;`
		);
	} );

	it.each( [
		'top left',
		'top center',
		'top right',
		'center left',
		'center center',
		'center right',
		'bottom left',
		'bottom center',
		'bottom right',
	] )( 'takes the position %s', ( position ) => {
		expect( fitDeclarations( 'cover', position ) ).toContain(
			`object-position: ${ position };`
		);
	} );

	it.each( [ 'left top', 'top left; color: red', '10px 20px', undefined ] )(
		'leaves out the position %j',
		( position ) => {
			expect( fitDeclarations( 'cover', position ) ).toBe(
				'width: 100%; height: 100%; object-fit: cover;'
			);
		}
	);

	it.each( [ '', 'fill', 'cover; color: red', undefined ] )(
		'prints nothing for the fit %j',
		( fit ) => {
			expect( fitDeclarations( fit, 'top left' ) ).toBe( '' );
		}
	);
} );

describe( 'Shared carousel: the slide width before Swiper starts', () => {
	it.each( [
		[ 3, 20, '3', '20' ],
		[ '3', '20', '3', '20' ],
		[ '1.2', 0, '1.2', '0' ],
		[ 0, 0, '1', '0' ],
		[ '', '', '1', '0' ],
		[ '2; color: red', '5; color: red', '2', '5' ],
	] )(
		'reads %j columns and the gap %j',
		( perView, gap, columns, space ) => {
			expect( preInitProperties( perView, gap ) ).toBe(
				`--gslider-per-view: ${ columns }; --gslider-gap: ${ space }px;`
			);
		}
	);
} );
