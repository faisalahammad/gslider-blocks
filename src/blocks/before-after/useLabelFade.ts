import { useEffect } from '@wordpress/element';
import type { RefObject } from 'react';
import { fadeLabels } from './labels';

/**
 * Keeps the labels clear of the divider in the canvas, as on the page. Also in
 * a block that is not selected: its divider stays where the author left it.
 *
 * @param wrapperRef Wrapper of the block.
 * @param isActive   Whether the block shows a comparison.
 */
const useLabelFade = (
	wrapperRef: RefObject< HTMLElement >,
	isActive: boolean
) => {
	useEffect( () => {
		const wrapper = wrapperRef.current;
		return isActive && wrapper ? fadeLabels( wrapper ) : undefined;
	}, [ wrapperRef, isActive ] );
};

export default useLabelFade;
