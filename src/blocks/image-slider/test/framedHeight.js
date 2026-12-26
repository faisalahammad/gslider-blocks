/**
 * The height that the frames of the preset Framed read.
 */

/**
 * Internal dependencies
 */
import styling from '../styling';
import { savedCases } from './fixtures/cases';

const { attributes: framed } = savedCases.find(
	( { name } ) => name === 'preset-framed'
);

const heights = ( changes ) =>
	[
		...styling( { ...framed, ...changes } ).matchAll(
			/--gslider-framed-height: ([^;]+);/g
		),
	].map( ( [ , height ] ) => height );

describe( 'The height of the frames', () => {
	it( 'is the Height of each device', () => {
		expect( heights() ).toEqual( [ '360px', '300px', '300px' ] );
	} );

	it( 'is that of the larger device where a device has none', () => {
		expect(
			heights( {
				layoutHeight: { Desktop: '50', Tablet: '', Mobile: '' },
				layoutHeightUnits: {
					Desktop: 'vh',
					Tablet: 'px',
					Mobile: 'px',
				},
			} )
		).toEqual( [ '50vh', '50vh', '50vh' ] );
	} );

	it( 'is the usual one for a percentage and without a Height', () => {
		const usual = 'clamp(250px, 50vh, 500px)';
		expect(
			heights( {
				layoutHeight: { Desktop: '', Tablet: '80', Mobile: '200' },
				layoutHeightUnits: { Desktop: 'px', Tablet: '%', Mobile: 'px' },
			} )
		).toEqual( [ usual, usual, '200px' ] );
	} );

	it( 'is printed for no other preset', () => {
		expect( heights( { presetStyle: 'arches' } ) ).toEqual( [] );
	} );
} );
