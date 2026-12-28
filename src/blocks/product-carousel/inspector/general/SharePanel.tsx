/* eslint-disable import/no-unresolved */
import { __ } from '@wordpress/i18n';
import { PanelBody } from '@wordpress/components';
import InputControls from '@Components/input-control';
import Select2Control from '@Components/select2-control';
import { SHARE_NETWORKS } from '../../components/shareNetworks';
import type { PanelProps } from '../../types';

/**
 * General panel for the share button: its text and the network links. The
 * button is turned on per device in Show / Hide Elements.
 *
 * @param props               Component properties.
 * @param props.attributes    Current block attributes.
 * @param props.setAttributes Block attribute setter callback.
 * @param props.isOpen        Whether panel is expanded.
 * @param props.onToggle      Panel toggle callback.
 * @return Panel element.
 */
const SharePanel = ( {
	attributes,
	setAttributes,
	isOpen,
	onToggle,
}: PanelProps ) => (
	<PanelBody
		title={ __( 'Share', 'gslider-blocks' ) }
		opened={ isOpen }
		onToggle={ onToggle }
	>
		<p className="components-base-control__help">
			{ __(
				'Turn the share button on in Show / Hide Elements. It opens the device’s share sheet, or copies the product link where there is none. Nothing loads from a social network until a visitor follows a link.',
				'gslider-blocks'
			) }
		</p>
		<InputControls
			label={ __( 'Button Text', 'gslider-blocks' ) }
			value={ attributes.shareButtonText || '' }
			onChangeValue={ ( value ) =>
				setAttributes( { shareButtonText: value } )
			}
			helpText={ __( 'Leave empty to keep “Share”.', 'gslider-blocks' ) }
		/>
		<Select2Control
			label={ __( 'Network Links', 'gslider-blocks' ) }
			options={ SHARE_NETWORKS }
			value={ attributes.shareNetworks || [] }
			onChange={ ( value ) => setAttributes( { shareNetworks: value } ) }
			isMulti
			isClearable
		/>
	</PanelBody>
);

export default SharePanel;
