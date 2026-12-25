/**
 * A page that hangs its own motion on the class hooks, with the gallery
 * "demo-rise" of the demo. Needs an engine whose move takes its time, and items
 * that are shown.
 */
import type { Page } from '@playwright/test';
import type {} from '../../src/global.js';
import type {
	ZenLightboxInstance,
	ZenLightboxOptions,
} from '../../src/index.js';
import { expect, test } from './helpers/base.js';

const HOOKS = '.is-leaving, .is-entering, .is-forward, .is-backward';

/** Opens four images, and writes at each `change` what the hooks do. */
const open = (
	page: Page,
	options: Pick< ZenLightboxOptions, 'slideDuration' > = {}
) =>
	page.evaluate(
		( [ given, hooks ] ) => {
			const lightbox = window.ZenLightbox.createLightbox( {
				items: [ 1, 2, 3, 4 ].map( ( number ) => ( {
					src: `/tests/fixtures/grid-${ number }.png`,
				} ) ),
				className: 'demo-rise',
				...given,
			} );
			const log: string[] = [];
			const look = () => {
				const dialog = document.querySelector( 'dialog' )!;
				const names = document
					.getAnimations()
					.filter( ( running ) => running instanceof CSSAnimation )
					.map( ( { animationName } ) => animationName );
				const track = dialog.querySelector( '.zenlightbox-track' )!;
				const leaving = track.querySelector( '.is-leaving' );
				const entering = track.querySelector( '.is-entering' );
				// Where the arriving slide lies: the track goes the other way.
				const side =
					leaving && entering
						? leaving.getBoundingClientRect().x <
						  entering.getBoundingClientRect().x
							? 'after'
							: 'before'
						: '';
				return [
					/is-(?:for|back)ward/.exec( dialog.className )?.[ 0 ] ?? '',
					side,
					...new Set( names ),
				].join( ' ' );
			};
			lightbox.on( 'change', () => void log.push( look() ) );
			lightbox.on( 'settle', () => {
				const { length } = document.querySelectorAll( hooks );
				log.push( `settle ${ length }` );
			} );
			Object.assign( window, { lightbox, log } );
			return lightbox.open();
		},
		[ options, HOOKS ] as const
	);

/** Runs one method, waits for its end and gives what was written. */
const move = ( page: Page, name: 'next' | 'prev' | 'goTo', index = 0 ) =>
	page.evaluate(
		async ( [ method, target ] ) => {
			const { lightbox, log } = window as unknown as {
				lightbox: ZenLightboxInstance;
				log: string[];
			};
			log.length = 0;
			const settled = new Promise( ( done ) =>
				lightbox.on( 'settle', done )
			);
			lightbox[ method ]( target );
			await settled;
			return [ ...log ];
		},
		[ name, index ] as const
	);

const isLoaded = ( page: Page ) =>
	expect( page.locator( '.is-current.is-loaded' ) ).toHaveCount( 1 );

test.beforeEach( ( { page } ) => page.goto( '/demo/index.html' ) );

test( 'the keyframes of the page run, and stop', async ( { page } ) => {
	await open( page );
	await isLoaded( page );
	for ( const [ method, expected ] of [
		[ 'next', 'is-forward after demo-rise' ],
		[ 'prev', 'is-backward before demo-sink' ],
		// Round both ends.
		[ 'prev', 'is-backward before demo-sink' ],
		[ 'next', 'is-forward after demo-rise' ],
	] as const ) {
		expect( await move( page, method ) ).toEqual( [
			expected,
			'settle 0',
		] );
	}
} );

test( 'goTo() names the way that the track moves', async ( { page } ) => {
	await open( page );
	for ( const index of [ 3, 0, 2, 1 ] ) {
		const [ change ] = await move( page, 'goTo', index );
		expect( change, `to ${ index }` ).toMatch(
			/^(is-forward after|is-backward before)( |$)/
		);
	}
} );

test( 'the classes stay for the whole move', async ( { page } ) => {
	await open( page, { slideDuration: 1000 } );
	await isLoaded( page );
	await page.keyboard.press( 'ArrowRight' );
	const entering = page.locator( '.is-entering' );
	await expect( entering ).toHaveAttribute( 'data-zenlightbox-index', '1' );
	await expect( page.locator( 'dialog' ) ).toHaveClass( /is-forward/ );
	await expect( entering ).toHaveCount( 0 );
	await expect( page.locator( HOOKS ) ).toHaveCount( 0 );
} );

test( 'an image fades in when it has loaded', async ( { page } ) => {
	let answer = () => {};
	const isAsked = new Promise< void >( ( done ) => ( answer = done ) );
	await page.route( '**/grid-1.png?slow', async ( route ) => {
		await isAsked;
		await route.fulfill( { path: 'tests/fixtures/grid-1.png' } );
	} );
	await page.evaluate( () =>
		window.ZenLightbox.createLightbox( {
			items: [ { src: '/tests/fixtures/grid-1.png?slow' } ],
		} ).open()
	);
	const image = page.locator( '.zenlightbox-image' );
	await expect( image ).toHaveCSS( 'opacity', '0' );
	await expect( image ).toHaveCSS( 'transition-property', 'opacity' );
	answer();
	await isLoaded( page );
	await expect( image ).toHaveCSS( 'opacity', '1' );
} );

test( 'nothing moves for a visitor who asked for less', async ( { page } ) => {
	await page.emulateMedia( { reducedMotion: 'reduce' } );
	// A page that forgot the media query.
	await page.addStyleTag( {
		content: `.is-entering .zenlightbox-media { animation: forgotten 1s }
			@keyframes forgotten { from { opacity: 0 } }`,
	} );
	await open( page );
	await isLoaded( page );
	expect( ( await move( page, 'next' ) )[ 0 ]!.trim() ).toBe( '' );
	// No fade either: the image does not wait for its class.
	await page
		.locator( '.is-current' )
		.evaluate( ( slide ) => slide.classList.remove( 'is-loaded' ) );
	await expect( page.locator( '.is-current .zenlightbox-image' ) ).toHaveCSS(
		'opacity',
		'1'
	);
} );
