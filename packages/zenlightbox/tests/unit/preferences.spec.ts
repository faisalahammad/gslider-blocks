import { readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { afterEach, expect, it, vi } from 'vitest';
import {
	forcedColorsActive,
	mediaMatches,
	prefersReducedMotion,
	watchMedia,
} from '../../src/core/preferences.js';
import { mockMedia } from './helpers/media.js';

afterEach( () => void vi.unstubAllGlobals() );

it( 'gives the answer of the moment', () => {
	const { reducedMotion, forcedColors } = mockMedia();
	expect( [ prefersReducedMotion(), forcedColorsActive() ] ).toEqual( [
		false,
		false,
	] );
	reducedMotion( true );
	expect( [ prefersReducedMotion(), forcedColorsActive() ] ).toEqual( [
		true,
		false,
	] );
	reducedMotion( false );
	forcedColors( true );
	expect( [ prefersReducedMotion(), forcedColorsActive() ] ).toEqual( [
		false,
		true,
	] );
} );

it.each( [
	[ 'is missing', undefined ],
	[
		'throws',
		() => {
			throw new Error( 'No' );
		},
	],
	[ 'gives nothing', () => undefined ],
] )( 'is false where matchMedia() %s', ( _, media ) => {
	vi.stubGlobal( 'matchMedia', media );
	expect( prefersReducedMotion() ).toBe( false );
	expect( forcedColorsActive() ).toBe( false );
	expect( mediaMatches( '(min-height: 1px)', true ) ).toBe( true );
	expect( () =>
		watchMedia( '(min-height: 1px)', vi.fn(), new AbortController().signal )
	).not.toThrow();
} );

it( 'tells a change until the signal aborts', () => {
	const list = new EventTarget();
	vi.stubGlobal( 'matchMedia', () => list );
	const handler = vi.fn();
	const controller = new AbortController();
	watchMedia( '(min-height: 1px)', handler, controller.signal );
	list.dispatchEvent( new Event( 'change' ) );
	expect( handler ).toHaveBeenCalledOnce();
	controller.abort();
	list.dispatchEvent( new Event( 'change' ) );
	expect( handler ).toHaveBeenCalledOnce();
} );

it( 'is the only file that asks', () => {
	const files = readdirSync( resolve( 'src' ), {
		recursive: true,
		encoding: 'utf8',
	} ).filter( ( name ) => name.endsWith( '.ts' ) );
	expect(
		files.filter( ( name ) =>
			readFileSync( resolve( 'src', name ), 'utf8' ).includes(
				'matchMedia'
			)
		)
	).toEqual( [ expect.stringMatching( /preferences\.ts$/ ) ] );
} );
