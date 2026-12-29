/**
 * The settings of the canvas are the ones of the page for the previewed device.
 *
 * `fixtures/carousel-settings.json` holds what BeforeAfterRenderer::build_settings()
 * returns. BeforeAfterRendererTest checks that side. No test writes the file.
 */

/**
 * Internal dependencies
 */
import attributeDefinitions from '../attributes';
import { carouselControls, editorCarouselSettings } from '../carouselSettings';
import frozen from './fixtures/carousel-settings.json';

const defaults = Object.fromEntries(
	Object.entries( attributeDefinitions ).map( ( [ name, definition ] ) => [
		name,
		definition.default,
	] )
);

const WIDTHS = { Desktop: '1025', Tablet: '768', Mobile: '0' };

const cases = frozen.flatMap( ( { name, ...rest } ) =>
	Object.keys( WIDTHS ).map( ( device ) => [ name, device, rest ] )
);

it.each( cases )(
	'has the settings of the page: %s, %s',
	( name, device, { attributes, count, settings } ) => {
		const { breakpoints, ...page } = settings;
		Object.entries( breakpoints[ WIDTHS[ device ] ] ).forEach(
			( [ key, value ] ) => {
				page[ key ] =
					value?.constructor === Object
						? { ...page[ key ], ...value }
						: value;
			}
		);
		const expected = {
			...page,
			// A drag, the arrow keys and the order belong to the author.
			allowTouchMove: false,
			keyboard: false,
			loop: false,
		};
		const stored = { ...defaults, ...attributes };
		expect( editorCarouselSettings( stored, device, count ) ).toEqual(
			expected
		);
		// A pattern without the defaults gives the same.
		expect( editorCarouselSettings( attributes, device, count ) ).toEqual(
			expected
		);
	}
);

// As test_case_count() of BeforeAfterRendererTest checks it.
describe( 'the dots beside the count of the cases', () => {
	const OFF = { Desktop: false, Tablet: false, Mobile: false };
	const ON = { Desktop: true, Tablet: true, Mobile: true };
	const PHONE = { Desktop: false, Tablet: false, Mobile: true };

	it.each( [
		[ 'up to five cases', 5, {}, ON ],
		[ 'six cases', 6, {}, PHONE ],
		[ 'six cases, arrows everywhere', 6, { showNavigation: ON }, OFF ],
		[ 'six cases, no arrows', 6, { showNavigation: OFF }, ON ],
		[ 'six cases, dots off', 6, { showPagination: OFF }, PHONE ],
		[ 'six cases, no count', 6, { showCaseCount: false }, ON ],
	] )( 'show where they are needed: %s', ( name, count, more, expected ) => {
		const { pagination, hasPagination } = carouselControls(
			{ showCaseCount: true, ...more },
			count
		);
		expect( pagination ).toEqual( expected );
		expect( hasPagination ).toBe( expected !== OFF );
	} );
} );
