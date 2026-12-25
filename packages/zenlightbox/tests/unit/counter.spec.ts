import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { createLightbox, type ZenLightboxOptions } from '../../src/index.js';
import { counter } from '../../src/modules/counter.js';
import { dialogs, useDialog } from './helpers/dialog.js';
import { createFakeEngine } from './helpers/fakeEngine.js';
import { watchLeaks } from './helpers/leaks.js';

useDialog();

const errors = vi.spyOn( console, 'error' );
const warnings = vi.spyOn( console, 'warn' );
let leaks: ReturnType< typeof watchLeaks >;

beforeEach( () => {
	errors.mockReset();
	warnings.mockReset();
	leaks = watchLeaks();
} );
afterEach( async () => {
	// The stand-in for the dialog sends `close` in a later task.
	await new Promise( ( done ) => setTimeout( done, 5 ) );
	leaks.check();
	leaks.restore();
	expect( errors ).not.toHaveBeenCalled();
	expect( warnings ).not.toHaveBeenCalled();
	expect( dialogs() ).toEqual( [] );
} );

const list = ( count: number ) =>
	Array.from( { length: count }, ( _, at ) => ( { src: `/${ at }.jpg` } ) );
const find = () => document.querySelector( '.zenlightbox-counter' );
const text = () => find()?.textContent;

function create( count: number, options: object = {} ) {
	return createLightbox( {
		items: list( count ),
		engine: createFakeEngine().factory,
		modules: [ counter ],
		...options,
	} as ZenLightboxOptions );
}

it( 'shows the position, first in the toolbar and hidden from readers', () => {
	const lightbox = create( 12, {
		toolbar: [ { id: 'info', label: 'Info', onClick() {} } ],
	} );
	lightbox.open( 2 );
	expect( find()!.outerHTML ).toBe(
		'<div class="zenlightbox-counter" aria-hidden="true">3 of 12</div>'
	);
	const toolbar = document.querySelector( '.zenlightbox-toolbar' )!;
	expect( toolbar.firstElementChild ).toBe( find() );
	expect( toolbar.children ).toHaveLength( 2 );
	lightbox.goTo( 11 );
	expect( text() ).toBe( '12 of 12' );
	lightbox.close();
	expect( find() ).toBeNull();
	lightbox.open( 0 );
	expect( text() ).toBe( '1 of 12' );
	lightbox.destroy();
} );

it( 'follows a new list and is not there for one item', () => {
	const lightbox = create( 1 );
	lightbox.open();
	expect( find() ).toBeNull();
	lightbox.setItems( list( 3 ) );
	expect( text() ).toBe( '1 of 3' );
	lightbox.goTo( 2 );
	lightbox.setItems( list( 2 ) );
	expect( text() ).toBe( '2 of 2' );
	lightbox.setItems( list( 1 ) );
	expect( find() ).toBeNull();
	lightbox.destroy();
} );

it( 'shows where the lightbox is when a listener moves on', () => {
	const lightbox = create( 4 );
	lightbox.on( 'change', ( { detail } ) => {
		if ( detail.index === 1 ) {
			lightbox.goTo( 3 );
		}
	} );
	lightbox.open();
	lightbox.goTo( 1 );
	expect( text() ).toBe( '4 of 4' );
	lightbox.destroy();
} );

it( 'has the digits and the words of the language', () => {
	const lightbox = create( 12, {
		lang: 'bn',
		labels: { counter: '<b>{current}</b>/{total}' },
	} );
	lightbox.open( 2 );
	expect( text() ).toBe( '<b>৩</b>/১২' );
	expect( find()!.childElementCount ).toBe( 0 );
	lightbox.destroy();
} );

it( 'can be off', () => {
	const setup = vi.fn( counter.setup );
	const lightbox = create( 3, {
		modules: [ { ...counter, setup } ],
		counter: false,
	} );
	lightbox.open();
	expect( setup ).not.toHaveBeenCalled();
	expect( find() ).toBeNull();
	lightbox.destroy();
} );

it( 'is an unknown option without the module', () => {
	const lightbox = create( 3, { modules: [], counter: true } );
	expect( warnings ).toHaveBeenCalledOnce();
	expect( warnings.mock.calls[ 0 ]!.join( ' ' ) ).toContain( 'counter' );
	warnings.mockReset();
	lightbox.open();
	expect( find() ).toBeNull();
	lightbox.destroy();
} );
