import { useCallback, useRef } from '@wordpress/element';
import { useDispatch } from '@wordpress/data';
import { store as blockEditorStore } from '@wordpress/block-editor';

/**
 * Returns a setter for attributes that are computed from other attributes
 * or from editor state (generated CSS, synced spacing strings, icon markup,
 * the preview device).
 *
 * Those writes are not edits by the author. Stored as regular changes they
 * add a history entry after every real edit, which Undo then reverts and the
 * effect immediately writes back, so the author's edit is never reached. They
 * also mark the post as edited when only the preview device changed.
 *
 * The setter skips unchanged values and marks the write as non-persistent:
 * no undo level, no dirty state, and the value is still serialized on save.
 *
 * @param attributes    Current block attributes.
 * @param setAttributes Block attribute setter callback.
 * @return Setter taking a map of derived attribute updates.
 */
const useDerivedAttributes = < Attributes extends object >(
	attributes: Attributes,
	setAttributes: ( attributes: Partial< Attributes > ) => void
) => {
	const { __unstableMarkNextChangeAsNotPersistent } =
		useDispatch( blockEditorStore );
	const latestAttributes = useRef( attributes );
	latestAttributes.current = attributes;

	return useCallback(
		( updates: Partial< Attributes > ) => {
			const changed = Object.fromEntries(
				Object.entries( updates ).filter(
					( [ key, value ] ) =>
						latestAttributes.current[ key as keyof Attributes ] !==
						value
				)
			);
			if ( Object.keys( changed ).length === 0 ) {
				return;
			}
			__unstableMarkNextChangeAsNotPersistent();
			setAttributes( changed as Partial< Attributes > );
		},
		[ setAttributes, __unstableMarkNextChangeAsNotPersistent ]
	);
};

export default useDerivedAttributes;
