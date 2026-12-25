/**
 * What the visitor asked the system for. Each answer is read when it is needed:
 * the setting can change while the page is open.
 */

/** Answers a media query, or gives `unknown` where the browser cannot tell. */
export function mediaMatches( query: string, unknown = false ) {
	try {
		return matchMedia( query ).matches === true;
	} catch {
		return unknown;
	}
}

/** Calls `handler` each time the answer changes, until the signal aborts. */
export function watchMedia(
	query: string,
	handler: () => void,
	signal: AbortSignal
) {
	try {
		matchMedia( query ).addEventListener( 'change', handler, { signal } );
	} catch {
		// The answer is then read at the next occasion.
	}
}

export const prefersReducedMotion = () =>
	mediaMatches( '(prefers-reduced-motion: reduce)' );

export const forcedColorsActive = () =>
	mediaMatches( '(forced-colors: active)' );
