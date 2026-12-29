const POSITION = '--gslider-ba-position';

/**
 * Whether the stylesheet still moves a comparison to a new position.
 *
 * @param frame The frame.
 * @return True while the position glides.
 */
const isGliding = ( frame: HTMLElement ) =>
	( frame.getAnimations?.() ?? [] ).some(
		( animation ) =>
			( animation as CSSTransition ).transitionProperty === POSITION &&
			animation.playState === 'running'
	);

export default isGliding;
