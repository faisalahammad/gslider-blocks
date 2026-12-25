import { expect, it } from 'vitest';
import manifest from '../../package.json' with { type: 'json' };
import { version } from '../../src/index.js';

it( 'exports the version of the package manifest', () => {
	expect( version ).toBe( manifest.version );
} );
