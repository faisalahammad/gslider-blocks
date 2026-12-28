/* eslint-disable import/no-unresolved */
import { __ } from '@wordpress/i18n';
import { PanelBody, ToggleControl } from '@wordpress/components';
import { DEVICE_LABELS } from '../../components/deviceVisibility';
import type { Device, PanelProps } from '../../types';

/**
 * Advanced panel that hides the whole block on chosen devices. The page
 * hides it with CSS at the plugin breakpoints; the editor keeps showing it
 * with a note, so it can still be edited.
 *
 * @param props               Component properties.
 * @param props.attributes    Current block attributes.
 * @param props.setAttributes Block attribute setter callback.
 * @param props.isOpen        Whether panel is expanded.
 * @param props.onToggle      Panel toggle callback.
 * @return Panel element.
 */
const VisibilityPanel = ( {
	attributes,
	setAttributes,
	isOpen,
	onToggle,
}: PanelProps ) => {
	const hidden = attributes.hideOnDevice || {};
	return (
		<PanelBody
			title={ __( 'Visibility', 'gslider-blocks' ) }
			opened={ isOpen }
			onToggle={ onToggle }
		>
			{ Object.entries( DEVICE_LABELS ).map( ( [ device, label ] ) => (
				<ToggleControl
					key={ device }
					__nextHasNoMarginBottom
					label={ label }
					checked={ hidden[ device as Device ] === true }
					onChange={ ( value ) =>
						setAttributes( {
							hideOnDevice: { ...hidden, [ device ]: value },
						} )
					}
				/>
			) ) }
			<p className="components-base-control__help">
				{ __(
					'Hidden on a device means the page leaves it out there, for screen readers too. Desktop is wider than 1024px, tablet 768–1024px and mobile up to 767px.',
					'gslider-blocks'
				) }
			</p>
		</PanelBody>
	);
};

export default VisibilityPanel;
