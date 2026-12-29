import { useEffect } from '@wordpress/element';
import type { RefObject } from 'react';
import { followComparison } from './compareTypes';

/**
 * Keeps the labels clear of the divider in the canvas, and the text of a fade
 * true, as on the page. Also in a block that is not selected: its comparison
 * stays where the author left it.
 *
 * @param wrapperRef Wrapper of the block, or one case of several.
 * @param isActive   Whether the block shows a comparison.
 * @param type       The type of the comparison. Each one has markup of its own.
 */
const useFollowComparison = (
	wrapperRef: RefObject< HTMLElement >,
	isActive: boolean,
	type: string
) => {
	useEffect( () => {
		const wrapper = wrapperRef.current;
		return isActive && wrapper ? followComparison( wrapper ) : undefined;
	}, [ wrapperRef, isActive, type ] );
};

export default useFollowComparison;
