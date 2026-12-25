/**
 * Internal dependencies
 */
import { hiddenNote } from '../components/deviceVisibility';

describe( 'Product Carousel hide on device', () => {
	it( 'notes in the editor when the previewed device hides the block', () => {
		const attributes = {
			hideOnDevice: { Desktop: false, Tablet: true, Mobile: true },
		};
		expect( hiddenNote( attributes, 'Desktop' ) ).toBe( '' );
		expect( hiddenNote( attributes, 'Mobile' ) ).toBe(
			'Hidden on mobile: visitors on this device do not see this carousel.'
		);
		expect( hiddenNote( attributes, 'Tablet' ) ).toContain( 'tablet' );
	} );

	it( 'shows no note without the setting or for an unknown device', () => {
		expect( hiddenNote( {}, 'Mobile' ) ).toBe( '' );
		expect(
			hiddenNote( { hideOnDevice: { Mobile: 'yes' } }, 'Mobile' )
		).toBe( '' );
		expect( hiddenNote( { hideOnDevice: { Watch: true } }, 'Watch' ) ).toBe(
			''
		);
	} );
} );
