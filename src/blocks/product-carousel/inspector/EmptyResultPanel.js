/* eslint-disable import/no-unresolved */
import { __ } from '@wordpress/i18n';
import { PanelBody } from '@wordpress/components';
import InputControls from '@Components/input-control';

/**
 * Inspector panel for the message printed when no product matches.
 *
 * @param {Object}   props               Component properties.
 * @param {Object}   props.attributes    Current block attributes.
 * @param {Function} props.setAttributes Block attribute setter callback.
 * @param {boolean}  props.isOpen        Whether panel is expanded.
 * @param {Function} props.onToggle      Panel toggle callback.
 * @return {Element} Empty result panel element.
 */
const EmptyResultPanel = ( {
	attributes,
	setAttributes,
	isOpen,
	onToggle,
} ) => (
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
