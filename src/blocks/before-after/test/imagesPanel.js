/**
 * The two pickers of the Images panel, used through the real image control: a
 * picked image is written once, with everything the block keeps of it.
 */

/**
 * External dependencies
 */
import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';

/**
 * WordPress dependencies
 */
import { select as selectStore } from '@wordpress/data';

/**
 * Internal dependencies
 */
import attributes from '../attributes';
import Inspector from '../inspector';

// The tabs need the block editor around them; the panel does not.
jest.mock(
	'@Components/inspector-controls',
	() =>
		( { generalControls } ) =>
			generalControls
);

let root;
let container;
let items;
const setAttributes = jest.fn( ( changed ) => {
	items = changed.items;
} );

const render = () =>
	act( () =>
		root.render(
			createElement( Inspector, {
				attributes: { deviceType: 'Desktop', items },
				setAttributes,
			} )
		)
	);

const control = ( side ) =>
	container.querySelectorAll( '.gslider-image-control-wrapper' )[
		side === 'before' ? 0 : 1
	];

/**
 * Presses a button of a picker, and chooses an image where the library opens.
 *
 * @param {string}   side           Which picker.
 * @param {string}   button         Selector of the button.
 * @param {Object}   [chosen]       The image, as the media library gives it.
 * @param {Function} [beforeRender] Runs after the choice, before the panel is drawn again.
 */
const press = ( side, button, chosen, beforeRender = () => {} ) => {
	let select;
	window.wp = {
		media: Object.assign(
			() => ( {
				on: ( event, callback ) => {
					select = callback;
				},
				open: () => select(),
				state: () => ( {
					get: () => ( {
						first: () => ( { toJSON: () => chosen } ),
					} ),
				} ),
			} ),
			{
				attachment: ( id ) => ( {
					get: ( name ) =>
						id === chosen.id ? chosen[ name ] : undefined,
				} ),
			}
		),
	};
	// The library gives the focus back to the button that opened it.
	control( side ).querySelector( button ).focus();
	act( () => control( side ).querySelector( button ).click() );
	beforeRender();
	render();
};

const UPLOAD = '.gslider-image-upload-btn';
const REPLACE = '.gslider-image-replace-btn';
const REMOVE = '.gslider-image-delete';

const kitchen = {
	id: 12,
	type: 'image',
	url: 'https://example.com/a.jpg',
	alt: 'Kitchen',
};
const bath = {
	id: 13,
	mime: 'image/jpeg',
	url: 'https://example.com/b.jpg',
	alt: 'Bath',
};

beforeEach( () => {
	global.IS_REACT_ACT_ENVIRONMENT = true;
	setAttributes.mockClear();
	items = attributes.items.default;
	container = document.body.appendChild( document.createElement( 'div' ) );
	root = createRoot( container );
	render();
} );

afterEach( () => {
	act( () => root.unmount() );
	container.remove();
	delete window.wp;
	delete global.IS_REACT_ACT_ENVIRONMENT;
} );

it( 'has a picker for the before image and one for the after image', () => {
	expect( control( 'before' ).textContent ).toContain( 'Before image' );
	expect( control( 'after' ).textContent ).toContain( 'After image' );
} );

it( 'makes the first item with the first image, without its library text', () => {
	press( 'before', UPLOAD, kitchen );
	expect( setAttributes ).toHaveBeenCalledTimes( 1 );
	expect( items ).toEqual( [
		{
			id: expect.stringMatching( /^[a-z0-9]{4,8}$/ ),
			beforeId: 12,
			beforeUrl: kitchen.url,
			beforeAlt: '',
			afterId: 0,
			afterUrl: '',
			afterAlt: '',
		},
	] );
	// Every key is one that the attribute declares.
	expect( Object.keys( items[ 0 ] ) ).toEqual(
		Object.keys( attributes.items.items.properties )
	);
	expect( attributes.items.default ).toEqual( [] );
} );

it( 'keeps the other image and the ID of the item', () => {
	press( 'after', UPLOAD, bath );
	const { id } = items[ 0 ];
	press( 'before', UPLOAD, kitchen );
	expect( items ).toEqual( [
		expect.objectContaining( {
			id,
			beforeId: 12,
			beforeUrl: kitchen.url,
			afterId: 13,
			afterUrl: bath.url,
		} ),
	] );
	press( 'before', REPLACE, bath );
	expect( items[ 0 ] ).toMatchObject( { id, beforeId: 13, afterId: 13 } );
	expect( setAttributes ).toHaveBeenCalledTimes( 3 );
} );

it( 'stores a removed image as 0 and an empty address', () => {
	press( 'before', UPLOAD, kitchen );
	press( 'after', UPLOAD, bath );
	const { id } = items[ 0 ];
	setAttributes.mockClear();
	press( 'before', REMOVE );
	expect( setAttributes ).toHaveBeenCalledTimes( 1 );
	expect( items ).toEqual( [
		{
			id,
			beforeId: 0,
			beforeUrl: '',
			beforeAlt: '',
			afterId: 13,
			afterUrl: bath.url,
			afterAlt: '',
		},
	] );
} );

it( 'drops the alt text of a replaced image and leaves other keys and items', () => {
	const second = { id: 'second' };
	items = [
		{
			id: 'first',
			beforeId: 1,
			beforeUrl: 'https://example.com/old.jpg',
			beforeAlt: 'Old',
			afterId: 2,
			afterUrl: 'https://example.com/after.jpg',
			afterAlt: 'Mine',
			later: 'kept',
		},
		second,
	];
	render();
	press( 'before', REPLACE, kitchen );
	expect( items ).toEqual( [
		{
			id: 'first',
			beforeId: 12,
			beforeUrl: kitchen.url,
			beforeAlt: '',
			afterId: 2,
			afterUrl: 'https://example.com/after.jpg',
			afterAlt: 'Mine',
			later: 'kept',
		},
		second,
	] );
} );

it( 'refuses a file that is not an image, and says so', () => {
	press( 'before', UPLOAD, kitchen );
	const chosen = items;
	press( 'before', REPLACE, {
		id: 14,
		url: 'https://example.com/manual.pdf',
		type: 'application',
		mime: 'application/pdf',
	} );
	expect( items ).toBe( chosen );
	expect( selectStore( 'core/notices' ).getNotices() ).toEqual( [
		expect.objectContaining( {
			status: 'error',
			type: 'snackbar',
			content: 'This file is not an image. Choose an image file.',
		} ),
	] );
} );

it( 'keeps the focus in the control after a choice and after a removal', () => {
	const focused = () => document.activeElement;
	press( 'after', UPLOAD, kitchen );
	expect( focused() ).toBe( control( 'after' ).querySelector( REPLACE ) );
	press( 'after', REMOVE );
	expect( focused() ).toBe( control( 'after' ).querySelector( UPLOAD ) );
} );

it( 'does not take the focus from another field', () => {
	const field = document.body.appendChild(
		document.createElement( 'input' )
	);
	press( 'before', UPLOAD, kitchen, () => field.focus() );
	expect( items[ 0 ].beforeId ).toBe( 12 );
	expect( document.activeElement ).toBe( field );
	field.remove();
} );

it( 'stores a file that is not in the library with its address alone', () => {
	press( 'before', UPLOAD, kitchen );
	press( 'before', REPLACE, { url: 'https://example.com/other.jpg' } );
	expect( items[ 0 ] ).toMatchObject( {
		beforeId: 0,
		beforeUrl: 'https://example.com/other.jpg',
	} );
} );

it( 'stores each key with the type that the attribute declares', () => {
	const typesOf = ( item ) =>
		Object.fromEntries(
			Object.entries( item ).map( ( [ key, value ] ) => [
				key,
				{ type: typeof value },
			] )
		);
	const declared = attributes.items.items.properties;
	press( 'before', UPLOAD, kitchen );
	expect( typesOf( items[ 0 ] ) ).toEqual( declared );
	press( 'before', REMOVE );
	expect( typesOf( items[ 0 ] ) ).toEqual( declared );
} );

it( 'shows an address that WordPress stored with entities', () => {
	items = [ { beforeUrl: 'https://example.com/a.jpg?w=1&amp;h=2' } ];
	render();
	expect(
		control( 'before' ).querySelector( '.gslider-image-control' ).style
			.backgroundImage
	).toContain( 'a.jpg?w=1&h=2' );
} );
