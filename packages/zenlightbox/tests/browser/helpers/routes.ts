/**
 * Bad answers of a server, as handlers for `page.route()`. No broken file is
 * needed for them.
 */
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import type { Route } from '@playwright/test';

type Handler = ( route: Route ) => Promise< void > | void;

const read = ( file: string ) =>
	readFile(
		fileURLToPath( new URL( `../../fixtures/${ file }`, import.meta.url ) )
	);
const send = ( route: Route, body: Buffer ) =>
	route.fulfill( { contentType: 'image/png', body } );

/** No answer at all. */
export const hang = (): Handler => () => {};

/** An image of the fixtures, after `ms`. */
export const slow =
	( ms: number, file = 'grid-1.png' ): Handler =>
	async ( route ) => {
		await new Promise( ( done ) => setTimeout( done, ms ) );
		await send( route, await read( file ) );
	};

/** An error status with a text. */
export const fail =
	( status: number ): Handler =>
	( route ) =>
		route.fulfill( { status, contentType: 'text/plain', body: 'No' } );

/** The connection breaks. */
export const drop = (): Handler => ( route ) => route.abort();

/** The first half of an image, as if it were all of it. */
export const cut =
	( file: string ): Handler =>
	async ( route ) => {
		const body = await read( file );
		await send( route, body.subarray( 0, body.length / 2 ) );
	};

/** A web page in place of the file, with the status of a success. */
export const wrongType = (): Handler => ( route ) =>
	route.fulfill( {
		contentType: 'text/html',
		body: '<p id="foreign">Please log in</p><script>window.foreign = 1</script>',
	} );

/** Breaks the first request and gives the image to the others. */
export function failOnce( file: string ): Handler {
	let isFirst = true;
	return async ( route ) => {
		if ( isFirst ) {
			isFirst = false;
			await route.abort();
		} else {
			await send( route, await read( file ) );
		}
	};
}
