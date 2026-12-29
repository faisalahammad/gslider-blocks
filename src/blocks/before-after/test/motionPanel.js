/**
 * The panel Motion: how the divider moves by itself.
 */

/**
 * External dependencies
 */
import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';

/**
 * Internal dependencies
 */
import MotionPanel from '../inspector/general/MotionPanel';

let root;
let container;
const setAttributes = jest.fn();

const render = ( hintOnView ) => {
	act( () =>
		root.render(
			createElement( MotionPanel, {
				attributes: { hintOnView },
				setAttributes,
				openPanel: 'motion',
				onTogglePanel: () => {},
			} )
		)
	);
	return [ ...container.querySelectorAll( 'label' ) ].find(
		( { textContent } ) => textContent === 'Hint Movement'
	).control;
};

beforeEach( () => {
	global.IS_REACT_ACT_ENVIRONMENT = true;
	setAttributes.mockClear();
	container = document.body.appendChild( document.createElement( 'div' ) );
	root = createRoot( container );
} );

afterEach( () => {
	act( () => root.unmount() );
	container.remove();
	delete global.IS_REACT_ACT_ENVIRONMENT;
} );

it.each( [ true, false ] )( 'turns the hint on or off: %s', ( value ) => {
	const toggle = render( ! value );
	expect( toggle.checked ).toBe( ! value );
	act( () => toggle.click() );
	expect( setAttributes ).toHaveBeenCalledWith( { hintOnView: value } );
} );

it( 'shows a value of another type as off, as the page does', () => {
	expect( render( 'yes' ).checked ).toBe( false );
} );
