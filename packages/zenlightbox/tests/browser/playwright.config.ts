import { fileURLToPath } from 'node:url';
import { defineConfig, devices } from '@playwright/test';
import { readPort } from '../../scripts/serve.mjs';

const isCI = !! process.env.CI;
const origin = `http://127.0.0.1:${ readPort() }`;

// ZENLIGHTBOX_CHANNEL=chrome uses the Chrome of this computer, with nothing
// to download.
const channel = process.env.ZENLIGHTBOX_CHANNEL || undefined;

export default defineConfig( {
	outputDir: './artifacts/results',
	fullyParallel: true,
	forbidOnly: isCI,
	retries: isCI ? 1 : 0,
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
		baseURL: origin,
		screenshot: 'only-on-failure',
		trace: 'retain-on-failure',
	},
	projects: [
		{
			name: 'chromium',
			use: {
				...devices[ 'Desktop Chrome' ],
				channel,
				viewport: { width: 1280, height: 900 },
			},
		},
		// Every spec, as in Chromium. A pull request runs the journey only, see
		// README.md beside this file. Needs `npx playwright install firefox
		// webkit` once.
		{
			name: 'firefox',
			use: {
				...devices[ 'Desktop Firefox' ],
				viewport: { width: 1280, height: 900 },
			},
		},
		{
			name: 'webkit',
			use: {
				...devices[ 'Desktop Safari' ],
				// As the other two: with 2 an image has half as many pixels to zoom
				// into. The journey takes the 2 of the device again.
				deviceScaleFactor: 1,
				viewport: { width: 1280, height: 900 },
			},
		},
	],
	webServer: {
		command: 'node scripts/serve.mjs',
		cwd: fileURLToPath( new URL( '../..', import.meta.url ) ),
		url: `${ origin }/demo/index.html`,
		// A server that already runs may belong to another copy of the package.
		reuseExistingServer: false,
	},
} );
