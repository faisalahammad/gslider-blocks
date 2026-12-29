/**
 * The script of each type of comparison, by the class of its wrapper.
 */

import { settingsOf } from '../cases';
import { initComparison } from '../comparison';
import { fadeLabels } from '../labels';
import { curveSeam, diagonalSeam } from '../seam';
import { followFade, initFade } from './fade';
import { typeClass } from './features';
import type { CompareType, TypeClass } from './features';
import { initSpotlight } from './spotlight';
import { initSwitch } from './switch';

/**
 * Starts something in a wrapper, and returns how to stop it. `beforeMove` is
 * called each time before the visitor moves the comparison.
 */
type Start = ( wrapper: HTMLElement, beforeMove?: () => void ) => () => void;

/** Empty for a type that needs none. */
interface TypeScript {
	/** The pointer and the keys. */
	start?: Start;
	/** What goes along with the share that is drawn, whoever changes it. */
	follow?: Start;
}

export const SCRIPTS: Record< TypeClass, TypeScript > = {
	'is-type-wipe': {
		start: initComparison,
		follow: ( wrapper ) => fadeLabels( wrapper ),
	},
	'is-type-fade': { start: initFade, follow: followFade },
	'is-type-switch': { start: initSwitch },
	'is-type-diagonal': {
		start: initComparison,
		follow: ( wrapper ) => fadeLabels( wrapper, diagonalSeam ),
	},
	'is-type-curve': {
		start: initComparison,
		follow: ( wrapper ) => fadeLabels( wrapper, curveSeam( wrapper ) ),
	},
	// The same script: it finds a second divider by its control.
	'is-type-three': {
		start: initComparison,
		follow: ( wrapper ) => fadeLabels( wrapper ),
	},
	// Nothing moves.
	'is-type-side-by-side': {},
	'is-type-spotlight': { start: initSpotlight },
	'is-type-filter': {
		start: initComparison,
		follow: ( wrapper ) => fadeLabels( wrapper ),
	},
};

/**
 * The class of the type stands before the custom ones.
 *
 * @param wrapper Wrapper of the block, or one case of several.
 * @return The script of its type, that of a wipe for a type that is not known.
 */
const scriptOf = ( wrapper: HTMLElement ) => {
	const name = [ ...settingsOf( wrapper ).classList ].find(
		( className ): className is TypeClass =>
			Object.keys( SCRIPTS ).includes( className )
	);
	return SCRIPTS[ name ?? 'is-type-wipe' ];
};

/**
 * Lets a visitor compare the images.
 *
 * @param wrapper    Wrapper of the block, or one case of several.
 * @param beforeMove Called each time before the visitor moves the comparison.
 * @return Function that stops it.
 */
export const startComparison: Start = ( wrapper, beforeMove ) =>
	scriptOf( wrapper ).start?.( wrapper, beforeMove ) ?? ( () => {} );

/**
 * Keeps the texts on the picture in step with it.
 *
 * @param wrapper Wrapper of the block, or one case of several.
 * @return Function that stops it.
 */
export const followComparison: Start = ( wrapper ) =>
	scriptOf( wrapper ).follow?.( wrapper ) ?? ( () => {} );

/**
 * Whether a visitor can move the comparison of a type. For the editor only.
 *
 * @param type Name of the type.
 * @return False for a type that stands still.
 */
export const canMove = ( type: CompareType ) =>
	!! SCRIPTS[ typeClass( type ) as TypeClass ].start;
