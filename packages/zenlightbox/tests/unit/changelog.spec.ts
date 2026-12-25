// @vitest-environment node
import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import manifest from '../../package.json' with { type: 'json' };

const headings = readFileSync(
	new URL( '../../CHANGELOG.md', import.meta.url ),
	'utf8'
)
	.split( '\n' )
	.filter( ( line ) => line.startsWith( '## ' ) );
const versions = headings.map(
	( line ) => /\[(.*?)\]/.exec( line )?.[ 1 ] ?? ''
);

it( 'begins with the version of the package manifest', () => {
	expect( versions[ 0 ] ).toBe( manifest.version );
} );

it( 'gives every version a date or "Unreleased"', () => {
	for ( const line of headings ) {
		expect( line ).toMatch(
			/^## \[\d+\.\d+\.\d+\] - (\d{4}-\d{2}-\d{2}|Unreleased)$/
		);
	}
} );

it( 'has each version once, the newest first', () => {
	const sorted = [ ...new Set( versions ) ].sort( ( a, b ) =>
		b.localeCompare( a, 'en', { numeric: true } )
	);
	expect( versions ).toEqual( sorted );
} );
