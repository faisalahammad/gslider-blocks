/**
 * Internal dependencies
 */
import {
	DEFAULT_PRESET,
	PRODUCT_CAROUSEL_PRESETS,
	presetStyles,
} from '../preset';

/**
 * Apply a preset the way the picker does: its values replace the block's.
 *
 * @param {Object} attributes Block attributes.
 * @param {string} slug       Preset slug.
 * @return {Object} Attributes after the preset.
 */
const applyPreset = ( attributes, slug ) => ( {
	...attributes,
	...presetStyles[ slug ],
} );

describe( 'Product Carousel presets', () => {
	const slugs = Object.keys( presetStyles );
	const keySet = Object.keys( presetStyles[ DEFAULT_PRESET ] ).sort();

	it( 'lists the default preset first and marks it', () => {
		expect( PRODUCT_CAROUSEL_PRESETS[ 0 ].value ).toBe( DEFAULT_PRESET );
		expect(
			PRODUCT_CAROUSEL_PRESETS.filter( ( preset ) => preset.isDefault )
		).toEqual( [ PRODUCT_CAROUSEL_PRESETS[ 0 ] ] );
	} );

	it( 'shows every preset in the picker once, with a name, a description and a thumbnail', () => {
		expect(
			PRODUCT_CAROUSEL_PRESETS.map( ( preset ) => preset.value ).sort()
		).toEqual( [ ...slugs ].sort() );
		PRODUCT_CAROUSEL_PRESETS.forEach( ( preset ) => {
			expect( preset.label ).toBeTruthy();
			expect( preset.description ).toBeTruthy();
			expect( preset.preview ).toBeTruthy();
			expect( preset.styles ).toBe( presetStyles[ preset.value ] );
			expect( preset.styles.presetStyle ).toBe( preset.value );
		} );
	} );

	it( 'sets one key set in every preset', () => {
		slugs.forEach( ( slug ) => {
			expect( Object.keys( presetStyles[ slug ] ).sort() ).toEqual(
				keySet
			);
		} );
	} );

	it( 'gives the same result whatever preset came before', () => {
		const start = { blockId: 'gslider-product-carousel-test' };
		slugs.forEach( ( first ) => {
			const alone = applyPreset( start, first );
			slugs.forEach( ( second ) => {
				expect(
					applyPreset( applyPreset( alone, second ), first )
				).toEqual( alone );
			} );
		} );
	} );
} );
