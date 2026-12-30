import { useEffect } from '@wordpress/element';
import type { RefObject } from 'react';

/** What the Tab key can reach in the block. */
const STOPS =
	'a[href], button:not([disabled]), input:not([disabled]), [contenteditable="true"], [role="button"][tabindex="0"]';

/**
 * Lets the Tab key go through the whole block. The editor sends it to the
 * sidebar at the first text field, so the next field or case after a title could
 * not be reached with the keyboard. At both ends of the block it does so still.
 *
 * @param wrapperRef Wrapper of the block.
 * @param isActive   Whether the block is selected and has a case.
 */
const useTabInside = (
	wrapperRef: RefObject< HTMLElement >,
	isActive: boolean
) => {
	useEffect( () => {
		const wrapper = wrapperRef.current;
		if ( ! wrapper || ! isActive ) {
			return undefined;
		}
		const onKeyDown = ( event: KeyboardEvent ) => {
			const { key, shiftKey, target } = event;
			if ( key !== 'Tab' || target === wrapper ) {
				return;
			}
			const way = shiftKey
				? Node.DOCUMENT_POSITION_PRECEDING
				: Node.DOCUMENT_POSITION_FOLLOWING;
			const hasNext = [
				...wrapper.querySelectorAll< HTMLElement >( STOPS ),
			].some(
				( stop ) =>
					// eslint-disable-next-line no-bitwise
					( target as Node ).compareDocumentPosition( stop ) & way &&
					// Not in a closed dialog.
					stop.getClientRects().length > 0
			);
			if ( hasNext ) {
				// The browser moves the focus. The editor listens further out.
				event.stopPropagation();
			}
		};
		wrapper.addEventListener( 'keydown', onKeyDown );
		return () => wrapper.removeEventListener( 'keydown', onKeyDown );
	}, [ wrapperRef, isActive ] );
};

export default useTabInside;
