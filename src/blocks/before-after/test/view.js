/**
 * The script of the page.
 */
import { initComparison } from '../comparison';
import { fadeLabels } from '../labels';

jest.mock( '../labels', () => ( { fadeLabels: jest.fn() } ) );
jest.mock( '../comparison', () => ( { initComparison: jest.fn() } ) );

const load = () => jest.isolateModules( () => require( '../view' ) );

const setReadyState = ( value ) =>
	Object.defineProperty( document, 'readyState', {
		value,
		configurable: true,
	} );

beforeEach( () => {
	initComparison.mockClear();
	fadeLabels.mockClear();
	document.body.innerHTML =
		'<div class="gslider-before-after-wrapper"></div>'.repeat( 2 );
} );

afterEach( () => {
	delete document.readyState;
} );

it.each( [ 'interactive', 'complete' ] )(
	'starts each comparison once when the page is %s',
	( state ) => {
		setReadyState( state );
		load();
		expect(
			initComparison.mock.calls.map( ( [ wrapper ] ) => wrapper )
		).toEqual( [ ...document.body.children ] );
		expect( fadeLabels.mock.calls ).toEqual( initComparison.mock.calls );
		// A tool that delays scripts tells this again, or loads the script twice.
		document.dispatchEvent( new window.Event( 'DOMContentLoaded' ) );
		load();
		expect( initComparison ).toHaveBeenCalledTimes( 2 );
	}
);

it( 'waits for a page that is still loading', () => {
	setReadyState( 'loading' );
	load();
	expect( initComparison ).not.toHaveBeenCalled();
	document.dispatchEvent( new window.Event( 'DOMContentLoaded' ) );
	expect( initComparison ).toHaveBeenCalledTimes( 2 );
} );
