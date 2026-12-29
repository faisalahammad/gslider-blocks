import { POSITION, SECOND_POSITION } from './position';

const POSITIONS = [ POSITION, SECOND_POSITION ];

/**
 * Whether the stylesheet still moves a comparison to a new position.
 *
 * @param frame The frame.
 * @return True while the position glides.
 */
const isGliding = ( frame: HTMLElement ) =>
	( frame.getAnimations?.() ?? [] ).some(
		( animation ) =>
			POSITIONS.includes(
				( animation as CSSTransition ).transitionProperty
			) && animation.playState === 'running'
	);

export default isGliding;
