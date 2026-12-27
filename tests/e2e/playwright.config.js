/**
 * Browser tests of the sliders. See tests/e2e/README.md.
 */
const { defineConfig, devices } = require( '@playwright/test' );

const port = process.env.E2E_PORT || '9400';
const baseURL = `http://127.0.0.1:${ port }`;
const isCI = !! process.env.CI;

const BROWSERS = {
	chromium: devices[ 'Desktop Chrome' ],
	firefox: devices[ 'Desktop Firefox' ],
	webkit: devices[ 'Desktop Safari' ],
};
const browsers = ( process.env.E2E_BROWSERS || 'chromium' )
	.split( ',' )
	.map( ( name ) => name.trim() );
const unknown = browsers.filter( ( name ) => ! BROWSERS[ name ] );
if ( unknown.length ) {
	throw new Error( `E2E_BROWSERS: unknown browser "${ unknown.join() }"` );
}

// E2E_CHANNEL=chrome uses the Chrome of this computer, with nothing to download.
const channel = process.env.E2E_CHANNEL;

module.exports = defineConfig( {
	testDir: './specs',
	globalSetup: './site/wait.js',
	outputDir: './artifacts/results',
	fullyParallel: true,
	forbidOnly: isCI,
	retries: isCI ? 1 : 0,
	workers: isCI ? 2 : 5,
	// A GitHub runner is about three times as slow as a laptop.
	timeout: isCI ? 180_000 : 60_000,
	expect: { timeout: isCI ? 30_000 : 10_000 },
	reporter: isCI
		? [
				[ 'github' ],
				[ 'list' ],
				[
					'html',
					{ outputFolder: './artifacts/report', open: 'never' },
				],
		  ]
		: 'list',
	use: {
		baseURL,
		screenshot: 'only-on-failure',
		trace: 'retain-on-failure',
	},
	projects: browsers.map( ( name ) => ( {
		name,
		use: {
			...BROWSERS[ name ],
			...( channel && name === 'chromium' ? { channel } : {} ),
			viewport: { width: 1280, height: 900 },
		},
	} ) ),
	webServer: {
		command: 'node site/server.mjs',
		url: `${ baseURL }/ready/`,
		timeout: 240_000,
		// Killed at once, it would leave its WordPress files on the disk.
		gracefulShutdown: { signal: 'SIGTERM', timeout: 15_000 },
		reuseExistingServer: ! isCI,
	},
} );
