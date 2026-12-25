import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { drawIcon } from '../../src/core/icons.js';
import type { ModuleApi } from '../../src/core/module.js';
import { createToolbar, readToolbar } from '../../src/core/toolbar.js';
import {
	createLightbox,
	type ToolbarButton,
	type ZenLightboxInstance,
	type ZenLightboxOptions,
} from '../../src/index.js';
import { dialogs, useDialog } from './helpers/dialog.js';
import { createFakeCore } from './helpers/fakeCore.js';
import { createFakeEngine } from './helpers/fakeEngine.js';
import { watchLeaks } from './helpers/leaks.js';
import { createProbe } from './helpers/probeModule.js';

useDialog();

const errors = vi.spyOn( console, 'error' );
const warnings = vi.spyOn( console, 'warn' );

beforeEach( () => {
	errors.mockReset();
	warnings.mockReset();
} );
afterEach( () => {
	document.body.replaceChildren();
	expect( errors ).not.toHaveBeenCalled();
	expect( warnings ).not.toHaveBeenCalled();
} );

/** Expects one line in the console that ends like this, and clears it. */
function said( spy: typeof errors, end: unknown ) {
	expect( spy ).toHaveBeenCalledTimes( 1 );
	expect( spy.mock.calls[ 0 ]!.at( -1 ) ).toEqual( end );
	spy.mockReset();
}

const button = ( id: string, more: Partial< ToolbarButton > = {} ) => ( {
	id,
	label: `Label ${ id }`,
	onClick: () => {},
	...more,
} );
const LIGHTBOX = {} as ZenLightboxInstance;

/** A toolbar in a dialog, from a value of the option. */
function create( option?: unknown ) {
	const dialog = document.createElement( 'dialog' );
	const toolbar = document.createElement( 'div' );
	dialog.append( toolbar );
	dialog.setAttribute( 'open', '' );
	dialog.tabIndex = -1;
	document.body.append( dialog );
	const { signal } = new AbortController();
	const addButton = createToolbar(
		toolbar,
		readToolbar( option ),
		LIGHTBOX,
		signal
	);
	return { dialog, toolbar, addButton, ids: () => idsIn( toolbar ) };
}
const idsIn = ( toolbar: Element ) =>
	[ ...toolbar.children ].map( ( element ) =>
		element.getAttribute( 'data-zenlightbox-button' )
	);

describe( 'the option `toolbar`', () => {
	it( 'gives the order, whatever the order of the calls', () => {
		const { addButton, ids } = create( [
			'fullscreen',
			button( 'info' ),
			'zoom-in',
			'slideshow',
		] );
		expect( ids() ).toEqual( [ 'info' ] );
		addButton( button( 'slideshow' ) );
		addButton( button( 'fullscreen' ) );
		addButton( button( 'zoom-in' ) );
		expect( ids() ).toEqual( [
			'fullscreen',
			'info',
			'zoom-in',
			'slideshow',
		] );
	} );

	it( 'has a default without `zoom-reset`', () => {
		const { addButton, ids } = create();
		for ( const id of [
			'fullscreen',
			'zoom-reset',
			'thumbnails',
			'zoom-in',
			'slideshow',
			'zoom-out',
		] ) {
			addButton( button( id ) );
		}
		expect( ids() ).toEqual( [
			'zoom-out',
			'zoom-in',
			'slideshow',
			'thumbnails',
			'fullscreen',
		] );
	} );

	it( 'skips an ID without a button, a reserved one and a repeated one', () => {
		const { addButton, ids } = create( [
			'download',
			'zoom-in',
			'share',
			'unknown',
			button( 'info' ),
			'fullscreen',
			'fullscreen',
			button( 'info', { label: 'Again' } ),
		] );
		addButton( button( 'fullscreen' ) );
		expect( ids() ).toEqual( [ 'info', 'fullscreen' ] );
	} );

	it( 'can be empty', () => {
		const { addButton, toolbar } = create( [] );
		addButton( button( 'zoom-in' ) );
		expect( toolbar.childNodes ).toHaveLength( 0 );
	} );

	it( 'refuses what is no button, with one warning', () => {
		const { ids } = create( [
			...[
				'zoom-out',
				'zoom-in',
				'zoom-reset',
				'slideshow',
				'thumbnails',
				'fullscreen',
				'download',
				'share',
				'rotate-left',
				'rotate-right',
				'flip',
				'text',
				'',
				'Info',
				'1a',
				'a b',
				'a"]',
				'a'.repeat( 33 ),
			].map( ( id ) => button( id ) ),
			button( 'a', { label: '' } ),
			button( 'b', { label: ' \u200b' } ),
			button( 'c', { label: 'x'.repeat( 301 ) } ),
			{ id: 'd', label: 'D' },
			{ ...button( 'e' ), onClick: 'alert(1)' },
			null,
			7,
			[],
			'Not An ID',
			button( 'good' ),
		] );
		expect( ids() ).toEqual( [ 'good' ] );
		said( warnings, [ ...Array( 27 ).keys() ].join( ', ' ) );
	} );

	it( 'reads an entry that throws as no button', () => {
		const { ids } = create( [
			button( 'a' ),
			new Proxy( {}, { getOwnPropertyDescriptor: () => fail() } ),
			button( 'b' ),
		] );
		expect( ids() ).toEqual( [ 'a', 'b' ] );
		said( warnings, '1' );
	} );
} );

const fail = () => {
	throw new Error( 'No' );
};

describe( 'a button', () => {
	it( 'shows its name without an icon, as text', () => {
		const label = '"><img src=x onerror=alert(1)>&amp;';
		const { toolbar } = create( [ button( 'info', { label } ) ] );
		const element = toolbar.firstElementChild!;
		expect( element ).toBeInstanceOf( HTMLButtonElement );
		expect( element.getAttributeNames().sort() ).toEqual( [
			'aria-label',
			'class',
			'data-zenlightbox-button',
			'type',
		] );
		expect( element.getAttribute( 'type' ) ).toBe( 'button' );
		expect( element.getAttribute( 'aria-label' ) ).toBe( label );
		expect( element.childElementCount ).toBe( 0 );
		expect( element.textContent ).toBe( label );
		expect( element.className ).toBe(
			'zenlightbox-button zenlightbox-button--info zenlightbox-button--text'
		);
	} );

	it( 'shows a copy of its icon and takes good classes', () => {
		const icon = drawIcon( 'close' );
		const { toolbar } = create( [
			button( 'info', {
				icon,
				className: 'mine is-current zenlightbox-close 1a b_2',
			} ),
			button( 'other', { icon: fail } ),
		] );
		const [ first, second ] = toolbar.children;
		expect( first!.className ).toBe(
			'zenlightbox-button zenlightbox-button--info mine b_2'
		);
		expect( first!.textContent ).toBe( '' );
		expect( first!.firstElementChild ).toBeInstanceOf( SVGSVGElement );
		expect( first!.firstElementChild ).not.toBe( icon );
		expect( second!.textContent ).toBe( 'Label other' );
	} );

	it( 'calls its handler with the lightbox and the event', () => {
		const onClick = vi.fn();
		const { toolbar } = create( [ button( 'info', { onClick } ) ] );
		const event = new MouseEvent( 'click' );
		toolbar.firstElementChild!.dispatchEvent( event );
		expect( onClick.mock.calls ).toEqual( [ [ LIGHTBOX, event ] ] );
	} );

	it( 'reports a handler that throws', () => {
		const error = new Error( 'No' );
		const { toolbar } = create( [
			button( 'info', {
				onClick() {
					throw error;
				},
			} ),
		] );
		( toolbar.firstElementChild as HTMLElement ).click();
		said( errors, error );
	} );
} );

describe( 'the handle of a button', () => {
	it( 'changes name, icon and state', () => {
		const { addButton } = create( [ 'zoom-in' ] );
		const handle = addButton( button( 'zoom-in' ) );
		const { element } = handle;

		handle.setLabel( 'B' );
		expect( element.textContent ).toBe( 'B' );
		expect( element.getAttribute( 'aria-label' ) ).toBe( 'B' );
		handle.setLabel( '' );
		handle.setLabel( null as never );
		expect( element.getAttribute( 'aria-label' ) ).toBe( 'B' );

		handle.setIcon( 'x' as never );
		expect( element.textContent ).toBe( 'B' );
		handle.setIcon( drawIcon( 'close' ) );
		expect( element.textContent ).toBe( '' );
		expect( element.childElementCount ).toBe( 1 );
		expect( element.className ).not.toContain( '--text' );
		handle.setLabel( 'C' );
		expect( element.childElementCount ).toBe( 1 );
		expect( element.getAttribute( 'aria-label' ) ).toBe( 'C' );

		const pressed = () => element.getAttribute( 'aria-pressed' );
		expect( pressed() ).toBeNull();
		handle.setPressed( true );
		expect( pressed() ).toBe( 'true' );
		handle.setPressed( false );
		expect( pressed() ).toBe( 'false' );
		handle.setPressed( null );
		expect( pressed() ).toBeNull();

		handle.setDisabled( true );
		expect( element.disabled ).toBe( true );
		handle.setDisabled( false );
		expect( element.disabled ).toBe( false );
	} );

	it( 'works without a place, and frees the place it had', () => {
		const { addButton, ids } = create( [ 'zoom-in' ] );
		const hidden = addButton( button( 'zoom-reset' ) );
		hidden.setLabel( 'New' );
		hidden.setPressed( true );
		hidden.remove();
		expect( hidden.element.isConnected ).toBe( false );

		const first = addButton( button( 'zoom-in' ) );
		const second = addButton( button( 'zoom-in' ) );
		said( warnings, 'zoom-in' );
		second.remove();
		expect( ids() ).toEqual( [ 'zoom-in' ] );
		first.remove();
		first.remove();
		expect( ids() ).toEqual( [] );
		addButton( button( 'zoom-in' ) );
		expect( ids() ).toEqual( [ 'zoom-in' ] );
	} );

	it( 'leaves focus in the dialog', () => {
		const { addButton, dialog } = create( [ 'zoom-in', 'zoom-out' ] );
		const handle = addButton( button( 'zoom-in' ) );
		const other = addButton( button( 'zoom-out' ) );
		other.element.focus();
		handle.setDisabled( true );
		expect( document.activeElement ).toBe( other.element );
		other.setDisabled( true );
		expect( document.activeElement ).toBe( dialog );

		handle.setDisabled( false );
		handle.element.focus();
		handle.remove();
		expect( document.activeElement ).toBe( dialog );
	} );

	it( 'is not given for what is no button', () => {
		const { addButton } = create();
		for ( const given of [ undefined, {}, button( 'No' ) ] ) {
			expect( () => addButton( given as never ) ).toThrow( TypeError );
		}
	} );
} );

describe( 'the button of a module', () => {
	const open = ( setup: ( api: ModuleApi ) => void ) => {
		const { module, apis } = createProbe( 'probe', { setup } );
		const core = createFakeCore( [ module ], {
			probe: true,
			toolbar: [ button( 'info' ), 'fullscreen' ],
		} );
		core.open();
		return { core, api: apis[ 0 ]! };
	};

	it( 'has its place, and is gone after the close', () => {
		const leaks = watchLeaks();
		const { core, api } = open( ( { addButton } ) => {
			addButton( button( 'fullscreen' ) );
		} );
		const { toolbar } = api.elements;
		expect( idsIn( toolbar ) ).toEqual( [ 'info', 'fullscreen' ] );
		core.close();
		expect( idsIn( toolbar ) ).toEqual( [ 'info' ] );
		// Too late: the handle works, and nothing is added.
		api.addButton( button( 'fullscreen' ) ).setLabel( 'A' );
		expect( idsIn( toolbar ) ).toEqual( [ 'info' ] );
		leaks.check();
		leaks.restore();
	} );

	it( 'takes the module down when it is none', () => {
		const { core } = open( ( { addButton } ) => {
			addButton( {} as ToolbarButton );
		} );
		said( errors, expect.any( TypeError ) );
		core.close();
	} );
} );

describe( 'the lightbox', () => {
	const open = ( options: ZenLightboxOptions ) => {
		const lightbox = createLightbox( {
			items: [ { src: 'a.jpg' } ],
			engine: createFakeEngine().factory,
			...options,
		} );
		expect( lightbox.open() ).toBe( true );
		const toolbar = dialogs()[ 0 ]!.querySelector(
			'.zenlightbox-toolbar'
		)!;
		return { lightbox, toolbar };
	};

	it( 'has the toolbar after the close button, with a name', () => {
		const { lightbox, toolbar } = open( { labels: { toolbar: 'Leiste' } } );
		expect( toolbar.previousElementSibling!.className ).toBe(
			'zenlightbox-close'
		);
		expect( toolbar.outerHTML ).toBe(
			'<div class="zenlightbox-toolbar" role="group" aria-label="Leiste"></div>'
		);
		lightbox.destroy();
	} );

	it( 'shows a button of the page at every open', () => {
		const onClick = vi.fn( ( { close } ) => close() );
		const { lightbox } = open( {
			toolbar: [ 'fullscreen', button( 'info', { onClick } ) ],
		} );
		for ( let count = 1; count < 3; count++ ) {
			const element = document.querySelector< HTMLElement >(
				'.zenlightbox-toolbar > :only-child'
			)!;
			element.click();
			expect( onClick ).toHaveBeenCalledTimes( count );
			expect( onClick.mock.lastCall![ 0 ] ).toBe( lightbox );
			expect( lightbox.isOpen ).toBe( false );
			lightbox.open();
		}
		lightbox.destroy();
	} );

	it( 'draws its own parts with the icons of the page', () => {
		const icon = ( name: string ) => () => {
			const svg = drawIcon( 'close' );
			svg.setAttribute( 'class', name );
			return svg;
		};
		const { lightbox } = open( {
			items: [ { src: '' }, { src: 'b.jpg' } ],
			icons: {
				close: icon( 'a' ),
				previous: icon( 'b' ),
				next: icon( 'c' ),
				error: icon( 'd' ),
			},
		} );
		expect(
			[ 'close', 'arrow--previous', 'arrow--next', 'error' ].map(
				( name ) =>
					document
						.querySelector( `.zenlightbox-${ name } > svg` )!
						.getAttribute( 'class' )
			)
		).toEqual(
			[ 'a', 'b', 'c', 'd' ].map(
				( name ) => `${ name } zenlightbox-icon`
			)
		);
		lightbox.destroy();
	} );

	it( 'gives the button of a module its place at every open', () => {
		const { module } = createProbe( 'probe', {
			log: [],
			setup: ( { addButton } ) =>
				void addButton( button( 'fullscreen' ) ),
		} );
		const { lightbox, toolbar } = open( {
			modules: [ module ],
			toolbar: [ 'fullscreen', button( 'info' ) ],
			...{ probe: true },
		} );
		expect( idsIn( toolbar ) ).toEqual( [ 'fullscreen', 'info' ] );
		lightbox.destroy();
		expect( idsIn( toolbar ) ).toEqual( [ 'info' ] );
	} );
} );
