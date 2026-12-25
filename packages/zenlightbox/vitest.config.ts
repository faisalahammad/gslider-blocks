import { defineConfig } from 'vitest/config';
import manifest from './package.json' with { type: 'json' };

export default defineConfig( {
	define: {
		__ZENLIGHTBOX_VERSION__: JSON.stringify( manifest.version ),
	},
	test: {
		environment: 'jsdom',
		// The browser specs are run by another tool.
		include: [ 'tests/unit/**/*.spec.ts' ],
	},
} );
