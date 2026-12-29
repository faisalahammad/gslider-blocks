/** Written by the stylesheet where a finger on the picture scrolls a row. */
const DRAG = '--gslider-ba-drag';

/**
 * Whether a finger moves the divider by its handle only, whatever way it goes.
 *
 * @param style The computed style of the frame.
 */
const isHandleOnly = ( style: CSSStyleDeclaration ) =>
	style.getPropertyValue( DRAG ).trim() === 'handle';

export default isHandleOnly;
