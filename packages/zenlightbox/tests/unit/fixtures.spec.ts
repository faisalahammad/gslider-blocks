// @vitest-environment node
import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';

it( 'has an image as large as a photo in a small file', () => {
	const file = readFileSync(
		new URL( '../fixtures/large.png', import.meta.url )
	);
	expect( file.subarray( 0, 8 ).toString( 'latin1' ) ).toBe(
		'\x89PNG\r\n\x1a\n'
	);
	expect( file.readUInt32BE( 16 ) ).toBe( 6000 );
	expect( file.readUInt32BE( 20 ) ).toBe( 4000 );
	expect( file.length ).toBeLessThan( 50_000 );
} );
