/**
 * Waits for the last page that seed.php adds. While WordPress is still being
 * set up, the server answers with a redirect and then with the home page, which
 * Playwright takes for ready.
 *
 * @param {Object} config Playwright configuration.
 */
module.exports = async ( config ) => {
	const url = `${ config.projects[ 0 ].use.baseURL }/ready/`;
	const end = Date.now() + 240_000;
	while ( Date.now() < end ) {
		const response = await fetch( url, { redirect: 'manual' } );
		if ( ( await response.text() ).includes( '<title>ready ' ) ) {
			return;
		}
		await new Promise( ( done ) => setTimeout( done, 500 ) );
	}
	throw new Error( `The test site is not ready: ${ url }` );
};
