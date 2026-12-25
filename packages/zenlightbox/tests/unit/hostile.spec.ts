/** Pages whose elements and scripts hide what the library reads. */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createEmitter } from '../../src/core/events.js';
import { readKeys } from '../../src/core/options.js';
import {
	bindGallery,
	createLightbox,
	type GalleryBinding,
} from '../../src/index.js';
import { dialogs, useDialog } from './helpers/dialog.js';
import { createFakeEngine } from './helpers/fakeEngine.js';

const logged = vi.spyOn( console, 'error' );
const warned = vi.spyOn( console, 'warn' );
const { body, documentElement: root } = document;
const createElement = document.createElement.bind( document );
let binding: GalleryBinding;

/** What an element with the name does to `document` in a browser. */
function shadow( name: string ) {
	const element = createElement( 'form' );
	element.innerHTML = '<input name="getAttribute">';
	Object.defineProperty( document, name, {
		configurable: true,
		value: element,
	} );
}

function bind() {
	const form = createElement( 'form' );
	form.innerHTML = [
		...[ 'id', 'href', 'dataset', 'children', 'attributes', 'contains' ],
		...[ 'closest', 'matches', 'getAttribute', 'hasAttribute' ],
		...[ 'querySelectorAll', 'addEventListener', 'getRootNode' ],
	]
		.map( ( name ) => `<input name="${ name }">` )
		.concat(
			'<a href="a.jpg"></a><a href="b.jpg"></a><a href="c.jpg"></a>'
		)
		.join( '' );
	Element.prototype.setAttribute.call( form, 'data-zenlightbox', '' );
	body.append( form );
	binding = bindGallery( form, { engine: createFakeEngine().factory } );
	const links = form.getElementsByTagName( 'a' );
	links[ 1 ]!.click();
	return { lightbox: binding.lightbox, links };
}

useDialog();
beforeEach( () => {
	logged.mockReset();
	warned.mockReset();
	root.lang = 'bn';
	root.style.direction = 'rtl';
} );
afterEach( () => {
	binding.destroy();
	for ( const name of Object.getOwnPropertyNames( document ) ) {
		Reflect.deleteProperty( document, name );
	}
	body.replaceChildren();
	root.removeAttribute( 'lang' );
	root.removeAttribute( 'style' );
	expect( logged ).not.toHaveBeenCalled();
	expect( warned ).not.toHaveBeenCalled();
} );

it.each( [
	'body',
	'head',
	'documentElement',
	'baseURI',
	'currentScript',
	'createElement',
	'createElementNS',
	'querySelector',
	'getElementById',
	'addEventListener',
	'elementFromPoint',
	'hasFocus',
	'hidden',
	'visibilityState',
	'ZenLightbox',
] )( 'opens beside an element named %s', ( name ) => {
	shadow( name );
	const { lightbox, links } = bind();
	expect( lightbox.isOpen ).toBe( true );
	expect( lightbox.index ).toBe( 1 );
	expect( lightbox.items ).toHaveLength( 3 );
	expect( lightbox.items[ 1 ] ).toMatchObject( { src: links[ 1 ]!.href } );
	const [ dialog ] = dialogs();
	expect( dialog!.parentNode ).toBe( body );
	expect( [ dialog!.lang, dialog!.dir ] ).toEqual( [ 'bn', 'rtl' ] );
} );

it( 'reads the direction of the page without an opener', () => {
	bind();
	binding.lightbox.close();
	shadow( 'documentElement' );
	binding.lightbox.open( 0, { opener: null } );
	expect( dialogs().at( -1 )!.dir ).toBe( 'rtl' );
} );

describe( 'with keys on Object.prototype', () => {
	const KEYS = {
		loop: false,
		closeOnBackdrop: false,
		labels: { close: 'Wrong' },
		min: 1e9,
		max: -1,
		whole: true,
		cancelable: true,
		allowLocal: true,
		capture: true,
	};
	beforeEach( () => void Object.assign( Object.prototype, KEYS ) );
	const clean = () => {
		for ( const name of Object.keys( KEYS ) ) {
			Reflect.deleteProperty( Object.prototype, name );
		}
	};
	afterEach( clean );

	it( 'the options are those of the caller, or the defaults', () => {
		const { lightbox } = bind();
		const name = dialogs()[ 0 ]!.querySelector( '.zenlightbox-close' );
		const label = name!.getAttribute( 'aria-label' );
		lightbox.next();
		lightbox.next();
		const { index } = lightbox;
		clean();
		expect( [ label, index ] ).toEqual( [ 'Close', 0 ] );
	} );

	it( 'a number has the limits of its declaration only', () => {
		bind();
		const read = readKeys( { free: 1.5 }, {
			free: { type: 'number', default: 3 },
		} as const );
		clean();
		expect( read.free ).toBe( 1.5 );
	} );

	it( 'an event can be cancelled only when it says so', () => {
		bind();
		const emitter = createEmitter( [ 'open' ], binding.lightbox );
		const event = emitter.emit( 'open', {} as never );
		clean();
		expect( event.cancelable ).toBe( false );
	} );
} );

it( 'a second instance opens over the first and shares nothing', () => {
	const { lightbox: first } = bind();
	const second = createLightbox( {
		items: [ { src: '/x.jpg' } ],
		engine: createFakeEngine().factory,
	} );
	const heard = vi.fn();
	for ( const type of [ 'open', 'change', 'close' ] as const ) {
		first.on( type, heard );
	}
	expect( second.open() ).toBe( true );
	expect( dialogs() ).toHaveLength( 2 );
	expect( [ first.isOpen, first.index, first.items.length ] ).toEqual( [
		true,
		1,
		3,
	] );
	second.destroy();
	expect( dialogs() ).toHaveLength( 1 );
	expect( heard ).not.toHaveBeenCalled();
	first.next();
	expect( first.index ).toBe( 2 );
} );
