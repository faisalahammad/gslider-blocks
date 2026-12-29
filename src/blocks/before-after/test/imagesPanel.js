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
import {
	dispatch as dispatchStore,
	select as selectStore,
} from '@wordpress/data';

/**
 * Internal dependencies
 */
import attributes from '../attributes';
import Inspector from '../inspector';
import { CENTER, completeItem } from '../items';

// The tabs need the block editor around them; the panel does not.
jest.mock(
	'@Components/inspector-controls',
	() =>
		( { generalControls } ) =>
			generalControls
);

/** The keys of the middle image in a comparison of two images. */
const NO_MIDDLE = {
	middleId: 0,
	middleUrl: '',
	middleAlt: '',
	middleFocus: CENTER,
	middleCredit: '',
};

const defaults = Object.fromEntries(
	Object.entries( attributes ).map( ( [ name, definition ] ) => [
		name,
		definition.default,
	] )
);

let root;
let container;
let items;
let compareType;
const setAttributes = jest.fn( ( changed ) => {
	items = changed.items;
} );

const render = () =>
	act( () =>
		root.render(
			createElement( Inspector, {
				attributes: { ...defaults, items, compareType },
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
	compareType = 'wipe';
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

it( 'has one picker for a filter, and the focus stays in it', () => {
	const note = 'The before side is made from the after image.';
	expect( container.textContent ).not.toContain( note );
	compareType = 'filter';
	render();
	expect(
		container.querySelectorAll( '.gslider-image-control-wrapper' )
	).toHaveLength( 1 );
	expect( container.textContent ).toContain( note );
	expect( container.textContent ).not.toContain( 'Before Image URL' );
	// The picker is the first one now.
	press( 'before', UPLOAD, kitchen );
	expect( items[ 0 ] ).toMatchObject( { beforeId: 0, afterId: 12 } );
	expect( control( 'before' ).contains( document.activeElement ) ).toBe(
		true
	);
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
			beforeFocus: CENTER,
			beforeCredit: '',
			beforeVideoUrl: '',
			afterId: 0,
			afterUrl: '',
			afterAlt: '',
			afterFocus: CENTER,
			afterCredit: '',
			afterVideoUrl: '',
			...NO_MIDDLE,
			captionHtml: '',
			eyebrow: '',
			title: '',
			textHtml: '',
			details: [],
			buttonText: '',
			buttonUrl: '',
			buttonNewTab: false,
			buttonNofollow: false,
			buttonSponsored: false,
			categories: [],
		},
	] );
	// Every key is one that the attribute declares.
	expect( Object.keys( items[ 0 ] ) ).toEqual(
		Object.keys( attributes.items.items.properties )
	);
	expect( attributes.items.default ).toEqual( [] );
} );

it( 'has every field of the middle image for three images only', () => {
	items = [
		{
			...BOTH,
			middleUrl: 'https://example.com/half.jpg',
			middleFocus: { x: 20, y: 60 },
		},
	];
	render();
	expect( container.textContent ).not.toContain( 'Middle' );
	compareType = 'three';
	render();
	expect(
		[
			...container.querySelectorAll( '.gslider-image-control-wrapper' ),
		].map( ( { textContent } ) => textContent.match( /\w+ image/ )[ 0 ] )
	).toEqual( [ 'Before image', 'Middle image', 'After image' ] );

	const field = ( name ) =>
		container.querySelector(
			`[role="group"][aria-label="${ name }"] input`
		);
	type( field( 'Middle Alt Text' ), 'Half done' );
	type( field( 'Middle Credit' ), 'Bo' );
	const numbers = container.querySelectorAll( 'input[type="number"]' );
	expect( numbers[ 2 ].value ).toBe( '20' );
	type( numbers[ 3 ], '15' );
	expect( items ).toEqual( [
		{
			...BOTH,
			...NO_MIDDLE,
			middleUrl: 'https://example.com/half.jpg',
			middleAlt: 'Half done',
			middleCredit: 'Bo',
			middleFocus: { x: 20, y: 15 },
		},
	] );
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
			beforeFocus: CENTER,
			beforeCredit: '',
			beforeVideoUrl: '',
			afterId: 13,
			afterUrl: bath.url,
			afterAlt: '',
			afterFocus: CENTER,
			afterCredit: '',
			afterVideoUrl: '',
			...NO_MIDDLE,
			captionHtml: '',
			eyebrow: '',
			title: '',
			textHtml: '',
			details: [],
			buttonText: '',
			buttonUrl: '',
			buttonNewTab: false,
			buttonNofollow: false,
			buttonSponsored: false,
			categories: [],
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
			beforeFocus: CENTER,
			beforeCredit: '',
			beforeVideoUrl: '',
			afterId: 2,
			afterUrl: 'https://example.com/after.jpg',
			afterAlt: 'Mine',
			afterFocus: CENTER,
			afterCredit: '',
			afterVideoUrl: '',
			...NO_MIDDLE,
			captionHtml: '',
			eyebrow: '',
			title: '',
			textHtml: '',
			details: [],
			buttonText: '',
			buttonUrl: '',
			buttonNewTab: false,
			buttonNofollow: false,
			buttonSponsored: false,
			categories: [],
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
			beforeFocus: CENTER,
			beforeCredit: '',
			beforeVideoUrl: '',
			afterId: 2,
			afterUrl: 'https://example.com/after.jpg',
			afterAlt: 'Mine',
			afterFocus: CENTER,
			afterCredit: '',
			afterVideoUrl: '',
			...NO_MIDDLE,
			captionHtml: '',
			eyebrow: '',
			title: '',
			textHtml: '',
			details: [],
			buttonText: '',
			buttonUrl: '',
			buttonNewTab: false,
			buttonNofollow: false,
			buttonSponsored: false,
			categories: [],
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
				{ type: Array.isArray( value ) ? 'array' : typeof value },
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

/** The text fields in their order: before address, before alt text, and so on. */
const fields = () => [
	...container.querySelectorAll( '.gslider-setting-label-text input' ),
];

const type = ( field, text ) => {
	act( () => {
		Object.getOwnPropertyDescriptor(
			window.HTMLInputElement.prototype,
			'value'
		).set.call( field, text );
		field.dispatchEvent( new window.Event( 'input', { bubbles: true } ) );
	} );
	render();
};

const leave = ( field ) => {
	act( () => {
		field.focus();
		field.blur();
	} );
	render();
};

const BOTH = completeItem( {
	id: 'k3v9x2pq',
	beforeId: 12,
	beforeUrl: 'https://example.com/old.jpg',
	beforeAlt: 'Old',
	beforeFocus: CENTER,
	beforeCredit: 'City archive',
	beforeVideoUrl: '',
	afterId: 13,
	afterUrl: 'https://example.com/new.jpg',
	afterAlt: 'New',
	afterFocus: CENTER,
	afterCredit: 'Ann',
	afterVideoUrl: '',
	...NO_MIDDLE,
	captionHtml: 'One <b>street</b>',
} );

it( 'has a field for each address, and one for the text of each image', () => {
	const labels = () =>
		fields().map( ( field ) =>
			field
				.closest( '.gslider-setting-label-text' )
				.textContent.replace( /(URL|Text|Credit|Caption).*/, '$1' )
		);
	expect( labels() ).toEqual( [ 'Before Image URL', 'After Image URL' ] );
	items = [ BOTH ];
	render();
	expect( labels() ).toEqual( [
		'Before Image URL',
		'Before Alt Text',
		'Before Credit',
		'After Image URL',
		'After Alt Text',
		'After Credit',
		'Caption',
	] );
	expect( fields().map( ( { value } ) => value ) ).toEqual( [
		BOTH.beforeUrl,
		'Old',
		'City archive',
		BOTH.afterUrl,
		'New',
		'Ann',
		BOTH.captionHtml,
	] );
} );

it( 'stores a typed address when the field is left, with the ID 0 and no alt text', () => {
	items = [ BOTH ];
	render();
	type( fields()[ 0 ], 'https://example.com/typed.jpg' );
	expect( setAttributes ).not.toHaveBeenCalled();
	leave( fields()[ 0 ] );
	expect( setAttributes ).toHaveBeenCalledTimes( 1 );
	expect( items ).toEqual( [
		{
			...BOTH,
			beforeId: 0,
			beforeUrl: 'https://example.com/typed.jpg',
			beforeAlt: '',
			beforeFocus: CENTER,
			beforeCredit: '',
			beforeVideoUrl: '',
		},
	] );
} );

it( 'stores a typed address on Enter, once', () => {
	const [ field ] = fields();
	type( field, 'example.com/a.jpg' );
	act( () => {
		field.dispatchEvent(
			new window.KeyboardEvent( 'keydown', {
				key: 'Enter',
				bubbles: true,
			} )
		);
	} );
	render();
	expect( setAttributes ).toHaveBeenCalledTimes( 1 );
	leave( fields()[ 0 ] );
	expect( setAttributes ).toHaveBeenCalledTimes( 1 );
	expect( items[ 0 ].beforeUrl ).toBe( 'http://example.com/a.jpg' );
	expect( fields()[ 0 ].value ).toBe( 'http://example.com/a.jpg' );
} );

it( 'changes nothing when a field is left as it was, or with a refused address', () => {
	items = [ { ...BOTH, beforeUrl: 'https://example.com/a.jpg?w=1&amp;h=2' } ];
	render();
	leave( fields()[ 0 ] );
	type( fields()[ 0 ], ' https://example.com/a.jpg?w=1&h=2' );
	leave( fields()[ 0 ] );
	type( fields()[ 0 ], 'data:image/png;base64,AAAA' );
	leave( fields()[ 0 ] );
	expect( setAttributes ).not.toHaveBeenCalled();
	expect( fields()[ 0 ].value ).toBe( 'https://example.com/a.jpg?w=1&h=2' );
	expect(
		selectStore( 'core/notices' ).getNotices().at( -1 ).content
	).toContain( 'This address cannot be used for an image.' );
} );

it( 'removes the image when its address is emptied, and keeps the other one', () => {
	items = [ BOTH ];
	render();
	type( fields()[ 0 ], '' );
	leave( fields()[ 0 ] );
	expect( items ).toEqual( [
		{
			...BOTH,
			beforeId: 0,
			beforeUrl: '',
			beforeAlt: '',
			beforeCredit: '',
			beforeVideoUrl: '',
		},
	] );
} );

it( 'stores the alt text while it is typed, and shows it without entities', () => {
	items = [ { ...BOTH, afterAlt: 'Fish &amp; chips' } ];
	render();
	expect( fields()[ 4 ].value ).toBe( 'Fish & chips' );
	type( fields()[ 1 ], 'The old kitchen' );
	expect( items[ 0 ] ).toEqual( {
		...BOTH,
		beforeAlt: 'The old kitchen',
		beforeFocus: CENTER,
		afterAlt: 'Fish &amp; chips',
		afterFocus: CENTER,
	} );
} );

it( 'shows the Comparison panel with the switch for the sides', () => {
	const panel = [ ...container.querySelectorAll( 'h2 button' ) ].find(
		( { textContent } ) => textContent === 'Comparison'
	);
	act( () => panel.click() );
	// A shared control is built on an older component of WordPress.
	expect( console ).toHaveWarned();
	const toggle = container.querySelector( 'input[type="checkbox"]' );
	expect( toggle.checked ).toBe( false );
	act( () => toggle.click() );
	expect( setAttributes ).toHaveBeenCalledWith( { swapSides: true } );
} );

/**
 * Opens a panel.
 *
 * @param {string} title Its title.
 */
const open = ( title ) => {
	const button = [ ...container.querySelectorAll( 'h2 button' ) ].find(
		( { textContent } ) => textContent === title
	);
	act( () => button.click() );
};

it.each( [
	[ 'Before Focus X', 0, 'beforeFocus', { x: 15, y: 70 } ],
	[ 'Before Focus Y', 1, 'beforeFocus', { x: 30, y: 15 } ],
	[ 'After Focus X', 2, 'afterFocus', { x: 15, y: 80 } ],
	[ 'After Focus Y', 3, 'afterFocus', { x: 40, y: 15 } ],
] )( '%s changes its own number only', ( label, place, key, expected ) => {
	const focused = {
		...BOTH,
		beforeFocus: { x: 30, y: 70 },
		afterFocus: { x: 40, y: 80 },
	};
	items = [ focused ];
	render();
	const numbers = [ ...container.querySelectorAll( 'input[type="number"]' ) ];
	expect( numbers.map( ( { value } ) => value ) ).toEqual( [
		'30',
		'70',
		'40',
		'80',
	] );
	expect( setAttributes ).not.toHaveBeenCalled();
	type( numbers[ place ], '15' );
	expect( items ).toEqual( [ { ...focused, [ key ]: expected } ] );
} );

it( 'sets the size, the ratio of one device and the fit of the images', () => {
	act( () => {
		dispatchStore( 'core/block-editor' ).updateSettings( {
			imageSizes: [ { slug: 'medium', name: 'Medium' } ],
		} );
	} );
	open( 'Image Settings' );
	const choose = ( text ) =>
		act( () =>
			[ ...container.querySelectorAll( 'button' ) ]
				.find( ( { textContent } ) => textContent === text )
				.click()
		);
	const select = container.querySelector( 'select' );
	expect(
		[ ...select.options ].map( ( { value, text } ) => [ value, text ] )
	).toEqual( [
		[ 'full', 'Full Size' ],
		[ 'medium', 'Medium' ],
	] );
	expect( select.value ).toBe( 'full' );
	act( () => {
		select.value = 'medium';
		select.dispatchEvent( new window.Event( 'change', { bubbles: true } ) );
	} );
	choose( '16:9' );
	choose( 'Contain' );
	expect( setAttributes.mock.calls ).toEqual( [
		[ { imageSize: 'medium' } ],
		[ { aspectRatio: { Desktop: '16/9', Tablet: '', Mobile: '' } } ],
		[ { imageFit: 'contain' } ],
	] );
} );

it( 'writes the fields of the after image to the after image', () => {
	items = [ BOTH ];
	render();
	type( fields()[ 4 ], 'The new kitchen' );
	expect( items ).toEqual( [ { ...BOTH, afterAlt: 'The new kitchen' } ] );
	type( fields()[ 3 ], 'https://example.com/typed.jpg' );
	leave( fields()[ 3 ] );
	expect( items ).toEqual( [
		{
			...BOTH,
			afterId: 0,
			afterUrl: 'https://example.com/typed.jpg',
			afterAlt: '',
			afterCredit: '',
			afterVideoUrl: '',
		},
	] );
} );

it.each( [ { ctrlKey: true }, { metaKey: true } ] )(
	'stores a typed address before the post is saved with %j and S',
	( modifier ) => {
		const [ field ] = fields();
		type( field, 'https://example.com/typed.jpg' );
		const hold = ( more ) =>
			act( () => {
				field.dispatchEvent(
					new window.KeyboardEvent( 'keydown', {
						key: 's',
						bubbles: true,
						...more,
					} )
				);
			} );
		hold();
		expect( setAttributes ).not.toHaveBeenCalled();
		hold( modifier );
		expect( items[ 0 ].beforeUrl ).toBe( 'https://example.com/typed.jpg' );
	}
);

it( 'drops the spaces around a pasted address', () => {
	type( fields()[ 0 ], ' https://example.com/a.jpg \n' );
	leave( fields()[ 0 ] );
	expect( items[ 0 ].beforeUrl ).toBe( 'https://example.com/a.jpg' );
} );

it( 'keeps the image of the library when its own address is pasted', () => {
	items = [
		{ ...BOTH, beforeUrl: 'https://example.com/a b.jpg?w=1&amp;h=2' },
	];
	render();
	for ( const pasted of [
		'https://example.com/a%20b.jpg?w=1&h=2',
		'https://example.com/a b.jpg?w=1&amp;h=2 ',
	] ) {
		type( fields()[ 0 ], pasted );
		leave( fields()[ 0 ] );
	}
	expect( setAttributes ).not.toHaveBeenCalled();
} );

it( 'can clear an address that is no image', () => {
	items = [ { ...BOTH, beforeId: 0, beforeUrl: 'javascript:x' } ];
	render();
	type( fields()[ 0 ], '' );
	leave( fields()[ 0 ] );
	expect( items[ 0 ].beforeUrl ).toBe( '' );
} );

it( 'gives each text field a name', () => {
	items = [ BOTH ];
	render();
	expect(
		fields().map( ( field ) =>
			field.closest( '[role="group"]' ).getAttribute( 'aria-label' )
		)
	).toEqual( [
		'Before Image URL',
		'Before Alt Text',
		'Before Credit',
		'After Image URL',
		'After Alt Text',
		'After Credit',
		'Caption',
	] );
} );
