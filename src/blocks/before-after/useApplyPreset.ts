import { store as blockEditorStore } from '@wordpress/block-editor';
import { useDispatch, useRegistry } from '@wordpress/data';
import type { BeforeAfterAttributes, SetAttributes } from './types';

/**
 * Sets the attributes of a preset or a layout as one undo step.
 *
 * Every preset sets the same attributes, and the editor takes two changes of the
 * same attributes for typing: without the mark one Undo would take back the choice
 * before it too.
 *
 * @param setAttributes Attribute setter.
 * @return Takes the attributes. Nothing happens without any.
 */
const useApplyPreset = ( setAttributes: SetAttributes ) => {
	const registry = useRegistry();
	const { __unstableMarkLastChangeAsPersistent } =
		useDispatch( blockEditorStore );

	return ( updates: Partial< BeforeAfterAttributes > | null ) => {
		if ( updates ) {
			registry.batch( () => {
				setAttributes( updates );
				__unstableMarkLastChangeAsPersistent();
			} );
		}
	};
};

export default useApplyPreset;
