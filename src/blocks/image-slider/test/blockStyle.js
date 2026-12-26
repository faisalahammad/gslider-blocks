/**
 * The editor saves the generated CSS in the post, and replaces it when it
 * differs by one character. So the CSS of settings that exist must not change.
 */

/**
 * External dependencies
 */
const path = require( 'path' );

/**
 * Internal dependencies
 */
import styling from '../styling';
import cases, { savedCases } from './fixtures/cases';
import { expectFrozenFile } from '../../../test/helpers/frozenFile';

describe( 'Image Slider blockStyle', () => {
	// The helper throws when the text differs.
	// eslint-disable-next-line jest/expect-expect
	it.each( cases )( 'is the frozen one: $name', ( { name, attributes } ) => {
		expectFrozenFile(
			path.join( __dirname, 'fixtures', 'style', `${ name }.txt` ),
			styling( attributes )
		);
	} );

	describe( 'of the thumbnail strip', () => {
		const { attributes } = savedCases.find(
			( { name } ) => name === 'thumbnails'
		);
		/**
		 * The custom properties of the strip on each device.
		 *
		 * @param {Object} changes Attributes that differ.
		 * @return {Object[]} Desktop, tablet and phone.
		 */
		const propertiesWith = ( changes ) =>
			[
				...styling( { ...attributes, ...changes } ).matchAll(
					/\.has-thumb-strip \{([^}]*)\}/g
				),
			].map( ( [ , rule ] ) =>
				Object.fromEntries(
					rule
						.split( ';' )
						.map( ( line ) =>
							line
								.trim()
								.replace( /^--gslider-/, '' )
								.split( ': ' )
						)
						.filter( ( [ name ] ) => name )
				)
			);

		it( 'is not there without a strip', () => {
			const showThumbnails = {
				Desktop: false,
				Tablet: 'yes',
				Mobile: '',
			};
			expect( propertiesWith( { showThumbnails } ) ).toEqual( [] );
		} );

		it( 'takes no room on a device without it', () => {
			const [ desktop, tablet, mobile ] = propertiesWith( {
				showThumbnails: { Desktop: true, Tablet: false },
			} );
			expect( desktop ).toMatchObject( {
				'thumbs-display': 'grid',
				'thumb-gap': '12px',
			} );
			[ tablet, mobile ].forEach( ( device ) =>
				expect( device ).toEqual( {
					'thumbs-display': 'none',
					'thumb-height': '0px',
					'thumb-gap': '0px',
				} )
			);
		} );

		it.each( [
			[ 'thumbnailsPerView', 'thumb-columns', '', 0, [ '3', '5', '4' ] ],
			[ 'thumbnailGap', 'thumb-space', '', -1, [ '3px', '10px', '8px' ] ],
			[
				'thumbnailHeight',
				'thumb-height',
				'',
				0,
				[ '3px', '64px', '48px' ],
			],
			[
				'thumbnailBorderRadius',
				'thumb-radius',
				'x',
				-1,
				[ '3px', '8px', '8px' ],
			],
			[
				'thumbnailInactiveOpacity',
				'thumb-opacity',
				undefined,
				-1,
				[ '3', '0.6', '0.6' ],
			],
		] )(
			'prints %s, and the default for what is no use',
			( name, property, Tablet, Mobile, expected ) => {
				expect(
					propertiesWith( {
						[ name ]: { Desktop: 3, Tablet, Mobile },
					} ).map( ( device ) => device[ property ] )
				).toEqual( expected );
			}
		);

		it( 'prints the colour of the ring only when it is set', () => {
			expect( propertiesWith( {} )[ 0 ] ).not.toHaveProperty(
				'thumb-ring'
			);
			expect(
				propertiesWith( { thumbnailActiveBorderColor: '#f00' } )[ 0 ]
			).toHaveProperty( 'thumb-ring', '#f00' );
		} );
	} );
} );
