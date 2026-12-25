/**
 * Both builds load in a real browser. That no error is logged and no request
 * leaves the origin of the page is checked by the test function itself.
 */
import manifest from '../../package.json' with { type: 'json' };
import type {} from '../../src/global.js';
import { expect, test } from './helpers/base.js';

test( 'the classic script defines one frozen global', async ( { page } ) => {
	await page.goto( '/demo/index.html' );
	await expect( page.locator( '#version' ) ).toHaveText( manifest.version );
	expect(
		await page.evaluate( () => ( {
			version: window.ZenLightbox.version,
			isFrozen: Object.isFrozen( window.ZenLightbox ),
		} ) )
	).toEqual( { version: manifest.version, isFrozen: true } );
} );

test( 'a second copy of the classic script changes nothing', async ( {
	page,
} ) => {
	await page.goto( '/demo/index.html' );
	const first = await page.evaluateHandle( () => window.ZenLightbox );
	await page.addScriptTag( { url: '/dist/zenlightbox.min.js' } );
	expect(
		await page.evaluate(
			( library ) => window.ZenLightbox === library,
			first
		)
	).toBe( true );
} );

test( 'the ES module exports the same version', async ( { page } ) => {
	await page.goto( '/demo/module.html' );
	await expect( page.locator( '#version' ) ).toHaveText( manifest.version );
} );
