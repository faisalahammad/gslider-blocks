/**
 * The switches of the texts, and which style panels they leave.
 */

/**
 * External dependencies
 */
import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';

/**
 * Internal dependencies
 */
import definitions from '../attributes';
import textSwitchAttributes from '../attributes/textSwitchAttributes';
import Inspector from '../inspector';
import TextsPanel from '../inspector/general/TextsPanel';

// Only which panels there are counts here.
jest.mock( '@Components/inspector-controls', () => ( { styleControls } ) => {
	const { Children } = jest.requireActual( 'react' );
	return Children.toArray( styleControls.props.children )
		.map( ( { type } ) => type.name )
		.join( ' ' );
} );

const SWITCHES = Object.keys( textSwitchAttributes );
const ITEM = {
	id: 'a',
	beforeUrl: '/a.jpg',
	afterUrl: '/b.jpg',
	title: 'A',
	buttonText: 'B',
	buttonUrl: '/c',
};

let root;
let container;
let attributes;
const setAttributes = jest.fn( ( changed ) => {
	attributes = { ...attributes, ...changed };
} );

const render = ( component ) =>
	act( () =>
		root.render(
			createElement( component, {
				attributes,
				setAttributes,
				openPanel: 'texts',
				onTogglePanel: () => {},
			} )
		)
	);

beforeEach( () => {
	global.IS_REACT_ACT_ENVIRONMENT = true;
	attributes = Object.fromEntries(
		Object.entries( definitions ).map( ( [ name, definition ] ) => [
			name,
			definition.default,
		] )
	);
	container = document.body.appendChild( document.createElement( 'div' ) );
	root = createRoot( container );
} );

afterEach( () => {
	act( () => root.unmount() );
	container.remove();
} );

it( 'has a switch for each text, which is on and sets its own attribute', () => {
	render( TextsPanel );
	const names = [ ...container.querySelectorAll( 'label' ) ].map(
		( { textContent } ) => textContent
	);
	expect( names ).toEqual(
		SWITCHES.map( ( name ) => name.replace( 'show', 'Show ' ) )
	);
	SWITCHES.forEach( ( name, index ) => {
		const input = () => container.querySelectorAll( 'input' )[ index ];
		[ false, true ].forEach( ( isOn ) => {
			expect( input().checked ).toBe( ! isOn );
			act( () => input().click() );
			expect( setAttributes ).toHaveBeenLastCalledWith( {
				[ name ]: isOn,
			} );
			render( TextsPanel );
		} );
	} );
} );

it( 'leaves out the style panel of what is switched off', () => {
	const panels = ( changed ) => {
		attributes = { ...attributes, items: [ ITEM ], ...changed };
		render( Inspector );
		return container.textContent;
	};
	expect( panels() ).toMatch( /Caption.*CaseText.*CaseButton/ );
	expect( panels( { showCaption: false } ) ).toContain( 'Caption' );
	expect( panels( { showCredits: false } ) ).not.toContain( 'Caption' );
	expect( panels( { showButton: false } ) ).not.toContain( 'CaseButton' );
	expect( panels() ).toContain( 'CaseText' );
	expect( panels( { showTitle: false } ) ).not.toContain( 'CaseText' );
	// A layout with a place for a text has the panel while one can show.
	expect( panels( { contentLayout: 'card' } ) ).toContain( 'CaseText' );
	expect(
		panels( { showEyebrow: false, showText: false, showDetails: false } )
	).not.toContain( 'CaseText' );
	// The details do not show over a picture.
	attributes.showDetails = true;
	expect( panels() ).toContain( 'CaseText' );
	expect( panels( { contentLayout: 'hero' } ) ).not.toContain( 'CaseText' );
} );
