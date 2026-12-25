/**
 * The arrows, the keys, next() and prev(), with an engine that only keeps the
 * books. tests/browser/navigation.spec.ts has what needs a layout.
 */
import { afterEach, describe, expect, it } from 'vitest';
import { createLightbox } from '../../src/index.js';
import type { ZenLightboxOptions } from '../../src/index.js';
import { dialogs, useDialog } from './helpers/dialog.js';
import { createFakeEngine } from './helpers/fakeEngine.js';

useDialog();

afterEach( () => {
	document.body.replaceChildren();
} );

const names = ( ...list: string[] ) =>
	list.map( ( name ) => ( { src: `${ name }.jpg` } ) );

/** A lightbox of three images, and what `change` told: "from>to cause". */
function create(
	options: ZenLightboxOptions = {},
	engineOptions?: Parameters< typeof createFakeEngine >[ 0 ]
) {
	const engine = createFakeEngine( engineOptions );
	const lightbox = createLightbox( {
		items: names( 'a', 'b', 'c' ),
		engine: engine.factory,
		...options,
	} );
	const log: string[] = [];
	lightbox.on( 'change', ( { detail } ) => {
		const { index, previousIndex, cause } = detail;
		log.push( `${ previousIndex }>${ index } ${ cause }` );
	} );
	/** The methods of the engine that were called since the last question. */
	const asked = () =>
		engine.calls
			.splice( 0 )
			.map( ( [ name, first ] ) =>
				typeof first === 'object' || first === undefined
					? name
					: `${ name } ${ first }`
			);
	return { lightbox, engine, log, asked };
}

const arrows = () => [
	...document.querySelectorAll< HTMLButtonElement >( '.zenlightbox-arrow' ),
];
const arrow = ( name: 'previous' | 'next' ) =>
	document.querySelector< HTMLButtonElement >(
		`.zenlightbox-arrow--${ name }`
	)!;
const click = ( element: Element, options: MouseEventInit = {} ) =>
	element.dispatchEvent(
		new MouseEvent( 'click', { bubbles: true, detail: 1, ...options } )
	);
function press( key: string, target: Element = dialogs()[ 0 ]! ) {
	const event = new KeyboardEvent( 'keydown', {
		key,
		bubbles: true,
		cancelable: true,
	} );
	target.dispatchEvent( event );
	return event.defaultPrevented;
}

describe( 'next() and prev()', () => {
	it( 'move by one and wrap around', () => {
		const { lightbox, log, asked } = create();
		lightbox.open();
		asked();
		expect( [ lightbox.next(), lightbox.next(), lightbox.next() ] ).toEqual(
			[ true, true, true ]
		);
		expect( lightbox.prev() ).toBe( true );
		expect( log ).toEqual( [ '0>1 api', '1>2 api', '2>0 api', '0>2 api' ] );
		// The engine wraps, so the last item moves forward to the first.
		expect( asked() ).toEqual( [ 'next', 'next', 'next', 'prev' ] );
		lightbox.destroy();
	} );

	it( 'wrap with an engine that cannot', () => {
		const { lightbox, log, asked } = create(
			{},
			{ capabilities: { loop: false } }
		);
		lightbox.open( 2 );
		asked();
		lightbox.next();
		lightbox.prev();
		lightbox.prev();
		expect( log ).toEqual( [ '2>0 api', '0>2 api', '2>1 api' ] );
		expect( asked() ).toEqual( [ 'goTo 0', 'goTo 2', 'prev' ] );
		lightbox.destroy();
	} );

	it( 'stop at the ends without `loop`', () => {
		const { lightbox, engine, log } = create( { loop: false } );
		lightbox.open();
		expect( engine.calls[ 0 ]![ 2 ] ).toMatchObject( { loop: false } );
		expect( lightbox.prev() ).toBe( false );
		expect( lightbox.next() ).toBe( true );
		expect( lightbox.next() ).toBe( true );
		expect( lightbox.next() ).toBe( false );
		expect( log ).toEqual( [ '0>1 api', '1>2 api' ] );
		lightbox.destroy();
	} );

	it( 'say no while closed and with one item', () => {
		const { lightbox, log } = create();
		const both = () => [ lightbox.next(), lightbox.prev() ];
		expect( both() ).toEqual( [ false, false ] );
		lightbox.open();
		lightbox.setItems( names( 'a' ) );
		expect( both() ).toEqual( [ false, false ] );
		lightbox.close();
		expect( both() ).toEqual( [ false, false ] );
		lightbox.destroy();
		expect( both() ).toEqual( [ false, false ] );
		expect( log ).toEqual( [] );
	} );

	it( 'are no targets of goTo()', () => {
		const { lightbox, log } = create();
		lightbox.open();
		expect( lightbox.goTo( 'next' as never ) ).toBe( false );
		expect( log ).toEqual( [] );
		lightbox.destroy();
	} );
} );

describe( 'the arrows', () => {
	it( 'have names, and move with the cause `button`', () => {
		const { lightbox, log } = create( {
			labels: { previous: 'Zurück', next: 'Weiter' },
		} );
		lightbox.open();
		expect(
			arrows().map( ( node ) => [
				node.localName,
				node.type,
				node.getAttribute( 'aria-label' ),
				node.disabled,
				node.children.length,
			] )
		).toEqual( [
			[ 'button', 'button', 'Zurück', false, 1 ],
			[ 'button', 'button', 'Weiter', false, 1 ],
		] );
		expect(
			document.querySelector( '.zenlightbox-toolbar' )!.nextElementSibling
		).toBe( arrow( 'previous' ) );
		click( arrow( 'next' ).firstElementChild! );
		click( arrow( 'previous' ), { detail: 0 } );
		click( arrow( 'previous' ) );
		// Two quick presses are two moves.
		click( arrow( 'previous' ), { detail: 2 } );
		click( arrow( 'next' ), { ctrlKey: true } );
		expect( log ).toEqual( [
			'0>1 button',
			'1>0 button',
			'0>2 button',
			'2>1 button',
		] );
		lightbox.destroy();
	} );

	it( 'ignore the second half of a double click on the opener', () => {
		const { lightbox, log } = create();
		lightbox.open();
		click( arrow( 'next' ), { detail: 2 } );
		expect( log ).toEqual( [] );
		click( arrow( 'next' ) );
		expect( log ).toEqual( [ '0>1 button' ] );
		lightbox.destroy();
	} );

	it( 'are English by default', () => {
		const { lightbox } = create();
		lightbox.open();
		expect(
			arrows().map( ( node ) => node.getAttribute( 'aria-label' ) )
		).toEqual( [ 'Previous', 'Next' ] );
		lightbox.destroy();
	} );

	it( 'end at the ends without `loop`, and hand their focus over', () => {
		const { lightbox } = create( { loop: false } );
		const states = () => arrows().map( ( { disabled } ) => disabled );
		lightbox.open();
		expect( states() ).toEqual( [ true, false ] );
		arrow( 'next' ).focus();
		click( arrow( 'next' ) );
		expect( states() ).toEqual( [ false, false ] );
		expect( document.activeElement ).toBe( arrow( 'next' ) );
		click( arrow( 'next' ) );
		expect( states() ).toEqual( [ false, true ] );
		expect( document.activeElement ).toBe( arrow( 'previous' ) );
		press( 'Home' );
		expect( states() ).toEqual( [ true, false ] );
		expect( document.activeElement ).toBe( arrow( 'next' ) );
		lightbox.goTo( 1 );
		expect( states() ).toEqual( [ false, false ] );
		// The list ends here now.
		lightbox.setItems( names( 'a', 'b' ) );
		expect( states() ).toEqual( [ false, true ] );
		expect( document.activeElement ).toBe( arrow( 'previous' ) );
		lightbox.setItems( names( 'a', 'b', 'c' ) );
		expect( states() ).toEqual( [ false, false ] );
		lightbox.destroy();
	} );

	it( 'come and go with the list', () => {
		const { lightbox, asked } = create();
		lightbox.open( 1 );
		const [ dialog ] = dialogs();
		// The dialog of jsdom does not take focus by itself.
		dialog!.tabIndex = -1;
		const isSingle = () => dialog!.classList.contains( 'is-single' );
		expect( isSingle() ).toBe( false );
		expect( asked() ).toEqual( [ 'mount' ] );
		arrow( 'next' ).focus();
		lightbox.setItems( names( 'a' ) );
		expect( [ arrows(), isSingle() ] ).toEqual( [ [], true ] );
		expect( document.activeElement ).toBe( dialog );
		expect( asked() ).toEqual( [ 'update', 'setDragEnabled false' ] );
		lightbox.setItems( names( 'b' ) );
		expect( asked() ).toEqual( [ 'update' ] );
		lightbox.setItems( names( 'a', 'b' ) );
		expect( [ arrows().length, isSingle() ] ).toEqual( [ 2, false ] );
		expect( asked() ).toEqual( [ 'update', 'setDragEnabled true' ] );
		lightbox.destroy();
	} );

	it( 'are not there for one item', () => {
		const { lightbox, asked } = create( { items: names( 'a' ) } );
		lightbox.open();
		expect( arrows() ).toEqual( [] );
		expect( dialogs()[ 0 ]!.className ).toContain( 'is-single' );
		expect( asked() ).toEqual( [ 'mount', 'setDragEnabled false' ] );
		expect( press( 'ArrowRight' ) ).toBe( true );
		lightbox.destroy();
	} );
} );

describe( 'the keys', () => {
	it( 'move with the cause `key`', () => {
		const { lightbox, log } = create();
		lightbox.open();
		for ( const key of [
			'End',
			'ArrowRight',
			'ArrowLeft',
			'Home',
			'Home',
			'ArrowRight',
		] ) {
			expect( press( key ) ).toBe( true );
		}
		expect( log ).toEqual( [
			'0>2 key',
			'2>0 key',
			'0>2 key',
			'2>0 key',
			'0>1 key',
		] );
		press( 'ArrowRight', arrow( 'next' ) );
		expect( log.at( -1 ) ).toBe( '1>2 key' );
		lightbox.destroy();
	} );

	it( 'follow the direction of each open', () => {
		document.body.innerHTML =
			'<a id="a" dir="rtl"></a><a id="b" dir="ltr"></a>';
		const { lightbox, log } = create( { loop: false } );
		for ( const id of [ 'a', 'b' ] ) {
			lightbox.open( 1, { opener: document.getElementById( id ) } );
			for ( const key of [ 'ArrowLeft', 'ArrowRight', 'End', 'Home' ] ) {
				press( key );
			}
			lightbox.close();
		}
		expect( log ).toEqual( [
			'1>2 key',
			'2>1 key',
			'1>2 key',
			'2>0 key',
			'1>0 key',
			'0>1 key',
			'1>2 key',
			'2>0 key',
		] );
		lightbox.destroy();
	} );

	it( 'keep their cause until a slow engine answers', async () => {
		const { lightbox, log } = create( {}, { async: true } );
		lightbox.open();
		press( 'ArrowRight' );
		expect( log ).toEqual( [] );
		await expect.poll( () => log ).toEqual( [ '0>1 key' ] );
		lightbox.destroy();
	} );

	it( 'do nothing once it closes', () => {
		const { lightbox, log } = create();
		lightbox.open();
		lightbox.on( 'beforeclose', () => void press( 'ArrowRight' ) );
		lightbox.close();
		expect( log ).toEqual( [] );
		lightbox.destroy();
	} );
} );
