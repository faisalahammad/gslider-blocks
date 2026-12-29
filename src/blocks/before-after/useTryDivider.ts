import { useEffect, useRef } from '@wordpress/element';
import type { RefObject } from 'react';
import { settingsOf } from './cases';
import { POSITION, SECOND_POSITION } from './position';
import { startComparison } from './compareTypes';

/** The buttons that only the canvas has. */
const EDITOR_BUTTONS =
	'.gslider-before-after-case-buttons, .gslider-before-after-add-case';

/** Travel in px after which a press is a drag and its click is none. */
const DRAG = 3;

/**
 * Lets the author move the divider in a selected block. The first press only
 * selects the block. The position is a preview and is not stored.
 *
 * @param wrapperRef Wrapper of the block, or one case of several.
 * @param isActive   Whether the block is selected and shows a comparison.
 * @param start      Changes with the type of the comparison, the start position,
 *                   the direction of the divider, the previewed device and a
 *                   layout that draws the picture anew.
 *                   The divider goes there, also after the author moved it.
 */
const useTryDivider = (
	wrapperRef: RefObject< HTMLElement >,
	isActive: boolean,
	start: string
) => {
	const lastStart = useRef( start );
	useEffect( () => {
		if ( lastStart.current !== start ) {
			lastStart.current = start;
			const frame = wrapperRef.current?.querySelector< HTMLElement >(
				'.gslider-before-after-frame'
			);
			[ POSITION, SECOND_POSITION ].forEach(
				( name ) => frame?.style.removeProperty( name )
			);
		}
	}, [ wrapperRef, start ] );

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
		let pressed: PointerEvent | null = null;
		let isDrag = false;
		const onDown = ( event: PointerEvent ) => {
			// The buttons of the case are not a part of it.
			pressed = ( event.target as Element ).closest( EDITOR_BUTTONS )
				? null
				: event;
			isDrag = false;
		};
		const onMove = ( event: PointerEvent ) => {
			if (
				pressed &&
				event.buttons &&
				Math.hypot(
					event.clientX - pressed.clientX,
					event.clientY - pressed.clientY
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

		// The block itself is what the browser drags, not the case in it.
		const block = settingsOf( wrapper );
		block.addEventListener( 'dragstart', stopBlockDrag, true );
		wrapper.addEventListener( 'pointerdown', onDown, true );
		wrapper.addEventListener( 'pointermove', onMove, true );
		wrapper.addEventListener( 'click', onClick, true );
		const stopComparison = startComparison( wrapper );
		return () => {
			block.removeEventListener( 'dragstart', stopBlockDrag, true );
			wrapper.removeEventListener( 'pointerdown', onDown, true );
			wrapper.removeEventListener( 'pointermove', onMove, true );
			wrapper.removeEventListener( 'click', onClick, true );
			stopComparison();
		};
	}, [ wrapperRef, isActive, start ] );
};

export default useTryDivider;
