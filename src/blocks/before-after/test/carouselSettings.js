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
import { editorCarouselSettings } from '../carouselSettings';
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
