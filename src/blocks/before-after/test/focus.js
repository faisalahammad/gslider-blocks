/**
 * Whether a script may move the focus: only when nobody has it, in the canvas
 * and in the page of the editor around it.
 */

/**
 * Internal dependencies
 */
import { isFocusLost } from '../focus';

let frame;
let block;
let field;

beforeEach( () => {
	field = document.body.appendChild( document.createElement( 'input' ) );
	frame = document.body.appendChild( document.createElement( 'iframe' ) );
	const canvas = frame.contentDocument;
	block = canvas.body.appendChild( canvas.createElement( 'div' ) );
	block.tabIndex = 0;
} );

afterEach( () => {
	frame.remove();
	field.remove();
} );

it( 'is lost when nothing has it, or only the canvas as a whole', () => {
	expect( isFocusLost( block ) ).toBe( true );
	frame.focus();
	expect( document.activeElement ).toBe( frame );
	expect( isFocusLost( block ) ).toBe( true );
} );

it( 'is not lost while a field of the sidebar has it', () => {
	field.focus();
	expect( isFocusLost( block ) ).toBe( false );
	expect( isFocusLost( field ) ).toBe( false );
} );

it( 'is not lost while something in the canvas has it', () => {
	block.focus();
	expect( frame.contentDocument.activeElement ).toBe( block );
	expect( isFocusLost( block ) ).toBe( false );
} );
