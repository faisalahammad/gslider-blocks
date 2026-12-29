/* eslint-disable import/no-unresolved */
import { __ } from '@wordpress/i18n';
import { PanelBody } from '@wordpress/components';
import { useEffect, useRef } from '@wordpress/element';
import ImageControl from '@Components/image-control';
import savedText from '@Carousel/savedText';
import { isFocusLost } from '../../focus';
import useChangeImage from '../../useChangeImage';
import type { PanelProps, Side } from '../../types';

/**
 * General tab: the before image and the after image.
 *
 * @param props               Component properties.
 * @param props.attributes    Block attributes.
 * @param props.setAttributes Attribute setter.
 * @param props.openPanel     Open panel key.
 * @param props.onTogglePanel Panel toggle callback.
 * @return The panel.
 */
const ImagesPanel = ( {
	attributes,
	setAttributes,
	openPanel,
	onTogglePanel,
}: PanelProps ) => {
	const { items } = attributes;
	const item = items[ 0 ];
	const { chooseImage, storeImage } = useChangeImage( {
		attributes,
		setAttributes,
	} );
	// The control tells the address first and the ID last, one by one. The item
	// is written once, with the ID: a second write would undo the first.
	const chosenUrl = useRef< string | null >( null );
	const keepUrl = ( url: string | null ) => {
		chosenUrl.current = url;
	};
	const panelRef = useRef< HTMLDivElement >( null );
	const changedSide = useRef< Side | null >( null );

	const change = ( side: Side, id?: number | null ) => {
		const url = chosenUrl.current;
		// Removed, or a file that is not in the library: its type is not known.
		if ( ! id || ! url ) {
			storeImage( side, url, null );
			changedSide.current = side;
			return;
		}
		// The control does not tell the type of the file, the library does.
		const file = window.wp.media?.attachment( id );
		const isChanged = chooseImage( side, {
			id,
			url,
			type: file?.get( 'type' ),
			mime: file?.get( 'mime' ),
		} );
		changedSide.current = isChanged ? side : null;
	};

	// The control shows other buttons after a change. The one that had the
	// focus can be gone.
	useEffect( () => {
		const panel = panelRef.current;
		const side = changedSide.current;
		changedSide.current = null;
		if ( side && panel && isFocusLost( panel ) ) {
			panel
				.querySelectorAll( '.gslider-image-control-wrapper' )
				[ side === 'before' ? 0 : 1 ]?.querySelector< HTMLElement >(
					'button:not(.gslider-image-delete)'
				)
				?.focus();
		}
	}, [ items ] );

	return (
		<PanelBody
			ref={ panelRef }
			title={ __( 'Images', 'gslider-blocks' ) }
			opened={ openPanel === 'images' }
			onToggle={ () => onTogglePanel( 'images' ) }
		>
			<ImageControl
				label={ __( 'Before image', 'gslider-blocks' ) }
				imageUrl={ savedText( item?.beforeUrl ?? '' ) }
				setImageUrl={ keepUrl }
				// The page reads the text of the media library itself.
				setImageAlt={ () => {} }
				imageID={ item?.beforeId }
				setImageID={ ( id ) => change( 'before', id ) }
				isImageSize={ false }
			/>
			<ImageControl
				label={ __( 'After image', 'gslider-blocks' ) }
				imageUrl={ savedText( item?.afterUrl ?? '' ) }
				setImageUrl={ keepUrl }
				setImageAlt={ () => {} }
				imageID={ item?.afterId }
				setImageID={ ( id ) => change( 'after', id ) }
				isImageSize={ false }
			/>
		</PanelBody>
	);
};

export default ImagesPanel;
