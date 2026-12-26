/**
 * External dependencies
 */
const fs = require( 'fs' );
const path = require( 'path' );

/** How much of each text a message shows before and after the first difference. */
const CONTEXT = 80;

const firstDifference = ( frozen, actual ) => {
	let at = 0;
	while ( at < frozen.length && frozen[ at ] === actual[ at ] ) {
		at++;
	}
	return at;
};

/**
 * Compares a text with a file that holds what it was once. A missing file is
 * written, except in CI, where it fails. A file that is there is never written:
 * to freeze a new text on purpose, delete the file and run the test again.
 *
 * @param {string} filePath Absolute path of the file.
 * @param {string} actual   The text now.
 */
export const expectFrozenFile = ( filePath, actual ) => {
	if ( ! fs.existsSync( filePath ) ) {
		if ( process.env.CI ) {
			throw new Error(
				`${ filePath } is missing. Run the test locally to write it, and commit it.`
			);
		}
		fs.mkdirSync( path.dirname( filePath ), { recursive: true } );
		// The flag refuses a file that appeared in the meantime.
		fs.writeFileSync( filePath, actual, { flag: 'wx' } );
		return;
	}

	const frozen = fs.readFileSync( filePath, 'utf8' );
	if ( frozen === actual ) {
		return;
	}
	const at = firstDifference( frozen, actual );
	const excerpt = ( text ) =>
		JSON.stringify(
			text.slice( Math.max( 0, at - CONTEXT ), at + CONTEXT )
		);
	throw new Error(
		[
			`${ path.basename( filePath ) } differs from character ${ at } on.`,
			`Frozen: ${ excerpt( frozen ) }`,
			`Now:    ${ excerpt( actual ) }`,
		].join( '\n' )
	);
};
