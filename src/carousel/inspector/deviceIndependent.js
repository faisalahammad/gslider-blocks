const BREAKPOINTS = [ 'Desktop', 'Tablet', 'Mobile' ];

/**
 * Spread one value across every breakpoint.
 *
 * The server renders the query and trims titles and excerpts once per request,
 * so it only reads the Desktop key of these attributes. Storing the same value
 * on all three keys keeps the editor preview and the frontend in step.
 *
 * @param {*} value Value to store on Desktop, Tablet and Mobile.
 * @return {Object} Responsive map carrying the same value on every breakpoint.
 */
export const toAllDevices = ( value ) =>
	Object.fromEntries( BREAKPOINTS.map( ( bp ) => [ bp, value ] ) );

/**
 * Turn a per-device change coming from a responsive control into a
 * device-independent value.
 *
 * A control seeds a missing breakpoint key with its fallback when the preview
 * device changes. That write must not replace the value the server already
 * reads, so a first write to an undefined key keeps the stored Desktop value.
 *
 * @param {Object} previous   Stored responsive map.
 * @param {Object} next       Responsive map emitted by the control.
 * @param {string} deviceType Device the control was edited on.
 * @return {Object} Responsive map carrying the same value on every breakpoint.
 */
export const syncAllDevices = ( previous, next, deviceType ) => {
	const isSeed =
		previous?.[ deviceType ] === undefined &&
		previous?.Desktop !== undefined;

	return toAllDevices( isSeed ? previous.Desktop : next?.[ deviceType ] );
};
