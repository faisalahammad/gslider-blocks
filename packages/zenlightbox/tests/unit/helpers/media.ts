import { vi } from 'vitest';

/**
 * Answers the questions for less motion and for forced colours, which jsdom
 * cannot. Any other query gets no. Taken away with vi.unstubAllGlobals().
 */
export function mockMedia( { isReduced = false, isForced = false } = {} ) {
	const answers = new Map( [
		[ '(prefers-reduced-motion: reduce)', isReduced ],
		[ '(forced-colors: active)', isForced ],
	] );
	vi.stubGlobal( 'matchMedia', ( query: string ) => ( {
		matches: answers.get( query ) ?? false,
	} ) );
	return {
		reducedMotion: ( is: boolean ) =>
			void answers.set( '(prefers-reduced-motion: reduce)', is ),
		forcedColors: ( is: boolean ) =>
			void answers.set( '(forced-colors: active)', is ),
	};
}
