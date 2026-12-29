/* eslint-disable import/no-unresolved */
import { __ } from '@wordpress/i18n';
import { PanelBody } from '@wordpress/components';
import { useRef } from '@wordpress/element';
import ImageControl from '@Components/image-control';
import { setImage } from '../../items';
import type { PanelProps } from '../../types';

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
	// The control tells the address first and the ID last, one by one. The item
	// is written once, with the ID: a second write would undo the first.
	const chosenUrl = useRef< string | null >( null );
	const keepUrl = ( url: string | null ) => {
		chosenUrl.current = url;
	};

	return (
		<PanelBody
			title={ __( 'Images', 'gslider-blocks' ) }
			opened={ openPanel === 'images' }
			onToggle={ () => onTogglePanel( 'images' ) }
		>
			<ImageControl
				label={ __( 'Before image', 'gslider-blocks' ) }
				imageUrl={ item?.beforeUrl }
				setImageUrl={ keepUrl }
				// The page reads the text of the media library itself.
				setImageAlt={ () => {} }
				imageID={ item?.beforeId }
				setImageID={ ( id ) =>
					setAttributes( {
						items: setImage(
							items,
							'before',
							chosenUrl.current,
							id
						),
					} )
				}
				isImageSize={ false }
			/>
			<ImageControl
				label={ __( 'After image', 'gslider-blocks' ) }
				imageUrl={ item?.afterUrl }
				setImageUrl={ keepUrl }
				setImageAlt={ () => {} }
				imageID={ item?.afterId }
				setImageID={ ( id ) =>
					setAttributes( {
						items: setImage(
							items,
							'after',
							chosenUrl.current,
							id
						),
					} )
				}
				isImageSize={ false }
			/>
		</PanelBody>
	);
};

export default ImagesPanel;
