/* eslint-disable import/no-unresolved */
import { __ } from '@wordpress/i18n';
import { PanelBody } from '@wordpress/components';
import InputControls from '@Components/input-control';
import type { PanelProps } from '../../types';

/**
 * Inspector panel for the message printed when no product matches.
 *
 * @param props               Component properties.
 * @param props.attributes    Current block attributes.
 * @param props.setAttributes Block attribute setter callback.
 * @param props.isOpen        Whether panel is expanded.
 * @param props.onToggle      Panel toggle callback.
 * @return Empty result panel element.
 */
const EmptyResultPanel = ( {
	attributes,
	setAttributes,
	isOpen,
	onToggle,
}: PanelProps ) => (
	<PanelBody
		title={ __( 'No Products Found', 'gslider-blocks' ) }
		opened={ isOpen }
		onToggle={ onToggle }
	>
		<InputControls
			label={ __( 'Message', 'gslider-blocks' ) }
			value={ attributes.noProductsMessage || '' }
			onChangeValue={ ( value ) =>
				setAttributes( { noProductsMessage: value } )
			}
			helpText={ __(
				'Shown on the page when no product matches. Leave it empty to show nothing.',
				'gslider-blocks'
			) }
		/>
	</PanelBody>
);

export default EmptyResultPanel;
