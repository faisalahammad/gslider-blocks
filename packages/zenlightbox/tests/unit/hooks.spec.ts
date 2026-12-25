/** The classes a page can hang its own motion on. */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { changeDirection } from '../../src/core/stage.js';
import { createLightbox } from '../../src/index.js';
import type { ZenLightboxOptions } from '../../src/index.js';
import { dialogs, useDialog } from './helpers/dialog.js';
import { createFakeEngine } from './helpers/fakeEngine.js';
import { createProbe } from './helpers/probeModule.js';

useDialog();
afterEach( () => {
	vi.unstubAllGlobals();
	document.body.replaceChildren();
} );

it( 'tells the direction of a change', () => {
	for ( const [ from, to, count, loop, hint, expected ] of [
		[ 1, 2, 5, true, undefined, 'forward' ],
		[ 2, 1, 5, true, undefined, 'backward' ],
		[ 1, 2, 5, false, 'next', 'forward' ],
		[ 2, 1, 5, false, 'prev', 'backward' ],
		// The two ends.
		[ 4, 0, 5, true, 'next', 'forward' ],
		[ 0, 4, 5, true, 'prev', 'backward' ],
		[ 4, 0, 5, true, undefined, 'forward' ],
		[ 0, 4, 5, true, undefined, 'backward' ],
		[ 4, 0, 5, false, undefined, 'backward' ],
		[ 0, 4, 5, false, undefined, 'forward' ],
		// Far, but not from end to end.
		[ 0, 3, 5, true, undefined, 'forward' ],
		[ 4, 1, 5, false, undefined, 'backward' ],
		// Two items.
		[ 0, 1, 2, true, undefined, 'forward' ],
		[ 1, 0, 2, true, undefined, 'backward' ],
		[ 1, 0, 2, true, 'next', 'forward' ],
		// No change, and no numbers of the list.
		[ 1, 1, 3, true, 'next', null ],
		[ 0, 3, 3, true, 'next', null ],
		[ -1, 0, 3, true, undefined, null ],
		[ NaN, 1, 3, true, undefined, null ],
		[ 0, 1.5, 3, true, undefined, null ],
	] as const ) {
		expect(
			changeDirection( from, to, count, loop, hint ),
			`${ from } to ${ to } of ${ count }, ${ loop }, ${ hint }`
		).toBe( expected );
	}
} );

const HOOKS = [ 'is-leaving', 'is-entering', 'is-forward', 'is-backward' ];

/** A lightbox of four images that answers in later tasks. */
function create( options: ZenLightboxOptions = {} ) {
	const engine = createFakeEngine( { async: true } );
	const lightbox = createLightbox( {
		items: [ 1, 2, 3, 4 ].map( ( name ) => ( { src: `${ name }.jpg` } ) ),
		engine: engine.factory,
		...options,
	} );
	const next = ( type: 'change' | 'settle' | 'close' ) =>
		new Promise< void >( ( done ) => {
			const off = lightbox.on( type, () => {
				off();
				done();
			} );
		} );
	return { lightbox, engine, next };
}

/** The hooks that are set: "is-leaving 0", or the name alone on the dialog. */
const hooks = ( root: ParentNode = document ) =>
	HOOKS.flatMap( ( name ) =>
		[ ...root.querySelectorAll( `.${ name }` ) ].map( ( element ) =>
			[ name, element.getAttribute( 'data-zenlightbox-index' ) ]
				.filter( Boolean )
				.join( ' ' )
		)
	);

describe( 'the hooks of a change', () => {
	it( 'are there from `change` to `settle`', async () => {
		const { lightbox, next } = create();
		lightbox.open();
		expect( hooks() ).toEqual( [] );
		let seen: string[] = [];
		lightbox.on( 'change', () => void ( seen = hooks() ) );
		lightbox.on( 'settle', () => expect( hooks() ).toEqual( [] ) );
		for ( const [ move, expected ] of [
			[
				() => lightbox.next(),
				[ 'is-leaving 0', 'is-entering 1', 'is-forward' ],
			],
			[
				() => lightbox.goTo( 0 ),
				[ 'is-leaving 1', 'is-entering 0', 'is-backward' ],
			],
			[
				() => lightbox.prev(),
				[ 'is-leaving 0', 'is-entering 3', 'is-backward' ],
			],
			[
				() => lightbox.next(),
				[ 'is-leaving 3', 'is-entering 0', 'is-forward' ],
			],
			[
				() => lightbox.goTo( 3 ),
				[ 'is-leaving 0', 'is-entering 3', 'is-forward' ],
			],
		] as const ) {
			const settled = next( 'settle' );
			move();
			await settled;
			expect( seen ).toEqual( expected );
			expect( hooks() ).toEqual( [] );
		}
		lightbox.destroy();
	} );

	it( 'follow a module, also round the ends', async () => {
		const { module, apis } = createProbe( 'probe' );
		const { lightbox, next } = create( {
			modules: [ module ],
			probe: true,
		} as ZenLightboxOptions );
		lightbox.open();
		for ( const [ target, expected ] of [
			[ 'prev', [ 'is-leaving 0', 'is-entering 3', 'is-backward' ] ],
			[ 'next', [ 'is-leaving 3', 'is-entering 0', 'is-forward' ] ],
			[ 'next', [ 'is-leaving 0', 'is-entering 1', 'is-forward' ] ],
		] as const ) {
			const changed = next( 'change' );
			const settled = next( 'settle' );
			expect( apis[ 0 ]!.navigate( target, 'slideshow' ) ).toBe( true );
			await changed;
			expect( hooks() ).toEqual( expected );
			await settled;
			expect( hooks() ).toEqual( [] );
		}
		lightbox.destroy();
	} );

	it( 'follow a drag, the short way round the ends', () => {
		const { lightbox, engine } = create();
		lightbox.open();
		engine.emit( 'change', { index: 3, previousIndex: 0, byUser: true } );
		expect( hooks() ).toEqual( [
			'is-leaving 0',
			'is-entering 3',
			'is-backward',
		] );
		lightbox.destroy();
	} );

	it( 'move with a second change', async () => {
		const { lightbox, engine } = create();
		lightbox.open();
		for ( const index of [ 1, 2 ] ) {
			engine.emit( 'change', {
				index,
				previousIndex: index - 1,
				byUser: true,
			} );
		}
		expect( hooks() ).toEqual( [
			'is-leaving 1',
			'is-entering 2',
			'is-forward',
		] );
		lightbox.destroy();
	} );

	it( 'are not set without an animation', async () => {
		const seen: string[] = [];
		const run = async (
			options: ZenLightboxOptions,
			how?: { animate: boolean }
		) => {
			const { lightbox, next } = create( options );
			lightbox.on( 'change', () => void seen.push( ...hooks() ) );
			lightbox.open();
			const settled = next( 'settle' );
			lightbox.goTo( 1, how );
			await settled;
			lightbox.destroy();
		};
		await run( { slideDuration: 0 } );
		await run( {}, { animate: false } );
		vi.stubGlobal( 'matchMedia', () => ( { matches: true } ) );
		await run( {} );
		expect( seen ).toEqual( [] );
	} );

	it( 'go when a change without an animation follows', async () => {
		const { lightbox, engine, next } = create();
		lightbox.open();
		engine.emit( 'change', { index: 1, previousIndex: 0, byUser: true } );
		expect( hooks() ).toHaveLength( 3 );
		const changed = next( 'change' );
		lightbox.goTo( 2, { animate: false } );
		await changed;
		expect( hooks() ).toEqual( [] );
		lightbox.destroy();
	} );

	it( 'go with the lightbox and with a new list', async () => {
		for ( const end of [ 'close', 'destroy', 'setItems' ] as const ) {
			const { lightbox, engine, next } = create();
			lightbox.open();
			const root = dialogs()[ 0 ]!.parentNode!;
			const dialog = dialogs()[ 0 ]!;
			const slides = [
				...dialog.querySelectorAll( '.zenlightbox-slide' ),
			];
			engine.emit( 'change', {
				index: 1,
				previousIndex: 0,
				byUser: true,
			} );
			expect( hooks( root ) ).toHaveLength( 3 );
			if ( end === 'close' ) {
				const closed = next( 'close' );
				lightbox.close();
				await closed;
			} else if ( end === 'destroy' ) {
				lightbox.destroy();
			} else {
				lightbox.setItems( [ { src: 'a.jpg' }, { src: 'b.jpg' } ] );
			}
			for ( const element of [ dialog, ...slides ] ) {
				for ( const name of HOOKS ) {
					expect( element.classList.contains( name ), end ).toBe(
						false
					);
				}
			}
			lightbox.destroy();
		}
	} );
} );

it( 'adds `is-loaded` once, also when the visitor comes back', async () => {
	const { lightbox, next } = create();
	lightbox.open();
	const slide = document.querySelector( '.zenlightbox-slide' )!;
	let count = 0;
	let isLoaded = false;
	const look = () => {
		const before = isLoaded;
		isLoaded = slide.classList.contains( 'is-loaded' );
		count += isLoaded && ! before ? 1 : 0;
	};
	const observer = new MutationObserver( look );
	observer.observe( slide, { attributeFilter: [ 'class' ] } );
	expect( isLoaded ).toBe( false );
	const loaded = new Promise( ( done ) => lightbox.on( 'load', done ) );
	slide.querySelector( 'img' )!.dispatchEvent( new Event( 'load' ) );
	await loaded;
	for ( const method of [ 'next', 'prev' ] as const ) {
		const settled = next( 'settle' );
		lightbox[ method ]();
		await settled;
		await Promise.resolve();
		expect( [ isLoaded, count ] ).toEqual( [ true, 1 ] );
	}
	observer.disconnect();
	lightbox.destroy();
} );
