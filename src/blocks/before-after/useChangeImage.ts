/* eslint-disable import/no-unresolved */
import { store as blockEditorStore } from '@wordpress/block-editor';
import type { Media } from '@wordpress/block-editor';
import { useDispatch, useRegistry } from '@wordpress/data';
import { useRef } from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import isImageFile from '@Carousel/isImageFile';
import { setImage } from './items';
import type { InspectorProps, Side } from './types';

interface NoticeActions {
	createErrorNotice: ( text: string, options: { type: string } ) => void;
}

/**
 * The one way a control changes an image, in the canvas and in the inspector.
 *
 * @param props               Component properties.
 * @param props.attributes    Block attributes.
 * @param props.setAttributes Attribute setter.
 * @return `storeImage()` sets an address with its attachment, or removes the
 *         image without one. `chooseImage()` takes a file of the editor and
 *         tells whether the block changed. `showError()` shows a notice.
 */
const useChangeImage = ( { attributes, setAttributes }: InspectorProps ) => {
	const { createErrorNotice } = useDispatch(
		'core/notices'
	) as unknown as NoticeActions;
	const registry = useRegistry();
	const { __unstableMarkLastChangeAsPersistent } =
		useDispatch( blockEditorStore );
	// An upload can end long after another image was chosen.
	const items = useRef( attributes.items );
	items.current = attributes.items;

	const showError = ( error: string | Error ) =>
		createErrorNotice( typeof error === 'string' ? error : error.message, {
			type: 'snackbar',
		} );

	const storeImage = (
		side: Side,
		url: string | null,
		id: number | null
	) => {
		// A second image can come before the block is drawn again.
		items.current = setImage( items.current, side, url, id );
		// The editor would put one choice right after another into one undo step.
		registry.batch( () => {
			setAttributes( { items: items.current } );
			__unstableMarkLastChangeAsPersistent();
		} );
	};

	return {
		showError,
		storeImage,
		chooseImage: ( side: Side, media?: Media ) => {
			// While a file is on its way, the editor hands it over without an ID.
			if ( ! media?.id ) {
				return false;
			}
			if ( ! isImageFile( media ) ) {
				showError(
					__(
						'This file is not an image. Choose an image file.',
						'gslider-blocks'
					)
				);
				return false;
			}
			storeImage( side, media.url, media.id );
			return true;
		},
	};
};

export default useChangeImage;
