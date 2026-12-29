import { useEffect } from '@wordpress/element';
import type { RefObject } from 'react';
import { initComparison } from './comparison';

/** Travel in px after which a press is a drag and its click is none. */
const DRAG = 3;

/**
 * Lets the author move the divider in a selected block. The first press only
 * selects the block. The position is a preview and is not stored.
 *
 * @param wrapperRef Wrapper of the block.
 * @param isActive   Whether the block is selected and shows a comparison.
 */
const useTryDivider = (
	wrapperRef: RefObject< HTMLElement >,
	isActive: boolean
) => {
	useEffect( () => {
		const wrapper = wrapperRef.current;
		if ( ! isActive || ! wrapper ) {
			return undefined;
		}
		// The editor drags a selected block by its content. Here a drag moves
		// the divider; the block moves with the handle of its toolbar.
		const stopBlockDrag = ( event: DragEvent ) => {
			event.preventDefault();
			event.stopImmediatePropagation();
		};
		// A click on the block opens the settings. The click that ends a drag
		// is not meant for that.
		let start: PointerEvent | null = null;
		let isDrag = false;
		const onDown = ( event: PointerEvent ) => {
			start = event;
			isDrag = false;
		};
		const onMove = ( event: PointerEvent ) => {
			if (
				start &&
				event.buttons &&
				Math.hypot(
					event.clientX - start.clientX,
					event.clientY - start.clientY
				) >= DRAG
			) {
				isDrag = true;
			}
		};
		const onClick = ( event: MouseEvent ) => {
			// A key presses a button without a pointer: `detail` is 0.
			if ( isDrag && event.detail ) {
				event.stopPropagation();
			}
			isDrag = false;
		};

		wrapper.addEventListener( 'dragstart', stopBlockDrag, true );
		wrapper.addEventListener( 'pointerdown', onDown, true );
		wrapper.addEventListener( 'pointermove', onMove, true );
		wrapper.addEventListener( 'click', onClick, true );
		const stopComparison = initComparison( wrapper );
		return () => {
			wrapper.removeEventListener( 'dragstart', stopBlockDrag, true );
			wrapper.removeEventListener( 'pointerdown', onDown, true );
			wrapper.removeEventListener( 'pointermove', onMove, true );
			wrapper.removeEventListener( 'click', onClick, true );
			stopComparison();
		};
	}, [ wrapperRef, isActive ] );
};

export default useTryDivider;
