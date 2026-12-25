/** Writes one line to the console. Never throws. */
export function report(
	method: 'error' | 'warn',
	text: string,
	value: unknown
) {
	try {
		console[ method ]( `ZenLightbox: ${ text }`, value );
	} catch {
		// A page can replace the console, and the value may be anything.
	}
}
