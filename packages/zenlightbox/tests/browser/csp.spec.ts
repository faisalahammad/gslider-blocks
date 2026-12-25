/**
 * The library under a strict content security policy with Trusted Types. Every
 * test reads the violations that the page wrote down.
 */
import type { Page, Request } from '@playwright/test';
import { expect, expectErrors, expectFailures, test } from './helpers/base.js';
import { answerPlayers } from './helpers/players.js';
import { findUnwalked, STATES, walkState } from './helpers/walk.js';

const PAGE = '/demo/csp.html';
/** Written out, and not read from the server: it must not become weaker. */
const POLICY =
	"default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; media-src 'self'; frame-src https://www.youtube-nocookie.com https://player.vimeo.com; connect-src 'none'; base-uri 'none'; require-trusted-types-for 'script'; trusted-types 'none'";
const CANARY = 'https://canary.test';

/** What was asked of another origin and would have reached it. */
let outside: Request[];

const violations = ( page: Page ) => page.locator( '#demo-violations li' );

test.beforeEach( async ( { page, baseURL } ) => {
	outside = await answerPlayers( page, baseURL! );
} );

test( 'the page has the policy, and none of it is broken at first', async ( {
	page,
} ) => {
	const response = await page.goto( PAGE );
	expect( await response!.headerValue( 'content-security-policy' ) ).toBe(
		POLICY
	);
	await expect( page.locator( '#demo-trusted-types' ) ).toHaveText(
		'object'
	);
	await expect( page.locator( '#demo-functions' ) ).toContainText(
		'createLightbox'
	);
	await expect( violations( page ) ).toHaveText( [] );
} );

// Each engine has words of its own for the console.
test.describe( 'a violation is seen:', () => {
	for ( const { name, entry, errors } of [
		{
			name: 'image',
			entry: `img-src ${ CANARY }/image.png`,
			errors: {
				chromium: [ "img-src 'self'" ],
				firefox: [ "img-src 'self'" ],
				webkit: [ 'the img-src directive' ],
			},
		},
		{
			name: 'style',
			entry: 'style-src-attr inline',
			errors: {
				chromium: [ "style-src 'self'" ],
				firefox: [ "style-src 'self'" ],
				webkit: [ 'the style-src directive' ],
			},
		},
		{
			name: 'markup',
			entry: 'require-trusted-types-for trusted-types-sink',
			// The thrown one names it too, so it is looked for first.
			errors: {
				chromium: [ 'Page error: TypeError', "'TrustedHTML'" ],
				firefox: [ 'Page error: TypeError', 'an injection sink' ],
				webkit: [ 'Page error: TypeError', 'a TrustedHTML value' ],
			},
		},
		{
			name: 'policy',
			entry: 'trusted-types trusted-types-policy',
			errors: {
				chromium: [ 'Page error: TypeError', "trusted-types 'none'" ],
				firefox: [ 'Page error: TypeError', "trusted-types 'none'" ],
				webkit: [ 'Page error: TypeError', "trusted-types 'none'" ],
			},
		},
	] ) {
		test( name, async ( { page, browserName } ) => {
			// The browser tells of the request, and then does not send it.
			expectFailures( CANARY );
			expectErrors( ...errors[ browserName ] );
			await page.goto( PAGE );
			const target = page.locator( '#demo-canary' );
			await page.locator( `#demo-canary-${ name }` ).click();
			await expect( violations( page ) ).toHaveText( [ entry ] );
			// As demo.css has it for the page, and not red.
			await expect( target ).toHaveCSS( 'color', 'rgb(29, 29, 31)' );
			await expect( target.locator( 'b' ) ).toHaveCount( 0 );
			expect( outside ).toEqual( [] );
		} );
	}
} );

test( 'every module has a state in the walk', async ( { page } ) => {
	await page.goto( PAGE );
	expect( await findUnwalked( page ) ).toEqual( [] );
} );

test.describe( 'the policy holds:', () => {
	for ( const name of Object.keys( STATES ) ) {
		test( name, async ( { page } ) => {
			test.slow();
			await page.goto( PAGE );
			await walkState( page, name );
			await expect( violations( page ) ).toHaveText( [] );
		} );
	}
} );
