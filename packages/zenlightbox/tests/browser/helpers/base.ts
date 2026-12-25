/**
 * The test function of every browser spec. A test fails when its page
 *
 * - throws an error that nobody catches,
 * - logs an error to the console,
 * - gets a failed response, or none, or
 * - sends a request to another origin.
 *
 * A test that causes one of the last three on purpose names the address with
 * expectFailures(). An error that a script throws or logs is excused only one by
 * one, with expectErrors(), and then has to come.
 */
import { expect, test as base } from '@playwright/test';
import type { BrowserContext, Request, TestInfo } from '@playwright/test';

const ABORTED = /^net::ERR_ABORTED$|^NS_BINDING_ABORTED$|cancelled/;

const expected = new WeakMap< TestInfo, Set< string > >();

/**
 * Names the addresses whose failed response, failed-load line in the console
 * or request to another origin the running test expects.
 *
 * Each one is a full address with its query, a path of the demo server that
 * starts with "/", or another origin such as "https://player.vimeo.com",
 * which stands for all its addresses. A pattern is refused, and so is the
 * origin of the demo server: it would hide a missing file.
 *
 * An address that never fails does no harm and is not reported. The test
 * itself has to check that what it wanted to see happened.
 */
export function expectFailures( ...addresses: string[] ): void {
	const info = base.info();
	const own = originOf( info );
	const names = expected.get( info ) ?? new Set();
	for ( const address of addresses ) {
		const text: unknown = address;
		const url =
			typeof text === 'string' &&
			! text.includes( '*' ) &&
			/^(https?:\/\/|\/(?!\/))/.test( text )
				? new URL( text, own )
				: null;
		if ( ! url || text === own ) {
			throw new Error(
				`expectFailures: "${ text }" is no exact address and no other origin.`
			);
		}
		names.add( text === url.origin ? url.origin : url.href );
	}
	expected.set( info, names );
}

const expectedErrors = new WeakMap< TestInfo, string[] >();

/**
 * Names the errors that the running test causes on purpose, by a part of their
 * text. A thrown one starts with "Page error:", a logged one with "Console
 * error:". Each part excuses one error, the first that holds it, and the test
 * fails when none does.
 */
export function expectErrors( ...parts: string[] ): void {
	const info = base.info();
	expectedErrors.set( info, [
		...( expectedErrors.get( info ) ?? [] ),
		...parts,
	] );
}

const originOf = ( info: TestInfo ) =>
	new URL( info.project.use.baseURL ?? '' ).origin;

/** Collects what goes wrong in a context: its pages, their frames, popups. */
function watch( context: BrowserContext, info: TestInfo ) {
	const own = originOf( info );
	const errors: string[] = [];
	const open = new Set< Request >();

	const isExpected = ( address: string ) => {
		const names = expected.get( info );
		return (
			!! names &&
			URL.canParse( address ) &&
			( names.has( new URL( address ).href.replace( /#.*/, '' ) ) ||
				names.has( new URL( address ).origin ) )
		);
	};
	const report = ( address: string, text: string ) => {
		if ( ! isExpected( address ) ) {
			errors.push( `${ text } ${ address }` );
		}
	};
	const checkOrigin = ( address: string ) => {
		// data: and blob: addresses reach no other server.
		if ( /^(https?|wss?):/.test( address ) ) {
			if ( new URL( address ).origin !== own ) {
				report( address, 'Request to another origin:' );
			}
		}
	};

	context.on( 'weberror', ( error ) => {
		errors.push( `Page error: ${ error.error().stack ?? error.error() }` );
	} );
	context.on( 'console', ( message ) => {
		if ( ! [ 'error', 'assert' ].includes( message.type() ) ) {
			return;
		}
		const { url } = message.location();
		if (
			! message.text().startsWith( 'Failed to load resource:' ) ||
			! isExpected( url )
		) {
			errors.push( `Console error: ${ message.text() } (${ url })` );
		}
	} );
	context.on( 'request', ( request ) => {
		open.add( request );
		checkOrigin( request.url() );
	} );
	context.on( 'page', ( page ) =>
		page.on( 'websocket', ( socket ) => checkOrigin( socket.url() ) )
	);
	context.on( 'response', ( response ) => {
		if ( response.status() >= 400 ) {
			report( response.url(), `Response ${ response.status() }:` );
		}
	} );
	context.on( 'requestfinished', ( request ) => open.delete( request ) );
	context.on( 'requestfailed', ( request ) => {
		open.delete( request );
		const reason = request.failure()?.errorText ?? '';
		// The browser stops a load that nobody waits for any more, such as
		// that of an image that was taken out of the page. Each engine has words
		// of its own for it.
		if ( ! ABORTED.test( reason ) ) {
			report( request.url(), `No response, ${ reason }:` );
		}
	} );

	return {
		errors,
		/** Waits until the last requests of the test have ended. */
		async settle() {
			// One question to each page: what it did before has arrived then.
			await Promise.allSettled(
				context.pages().map( ( page ) => page.title() )
			);
			const end = Date.now() + 2000;
			while ( open.size && Date.now() < end ) {
				await new Promise( ( done ) => setTimeout( done, 20 ) );
			}
		},
	};
}

export const test = base.extend( {
	context: async ( { context }, use, info ) => {
		const { errors, settle } = watch( context, info );
		await use( context );
		await settle();
		for ( const part of expectedErrors.get( info ) ?? [] ) {
			const at = errors.findIndex( ( error ) => error.includes( part ) );
			if ( at < 0 ) {
				errors.push( `Did not come: ${ part }` );
			} else {
				errors.splice( at, 1 );
			}
		}
		expect( errors, 'errors on the page' ).toEqual( [] );
	},
} );

export { expect };
