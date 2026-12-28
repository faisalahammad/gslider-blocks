/* eslint-disable import/no-unresolved */
import { __ } from '@wordpress/i18n';
import { PanelBody, ToggleControl } from '@wordpress/components';
import ResponsiveRangeControl from '@Components/responsive-range-control';
import { syncAllDevices } from '@Carousel/inspector/deviceIndependent';
import type { DevicePanelProps } from '../../types';

/**
 * General panel for the category and tag labels: how many terms show and
 * whether they link to their archives. The labels are turned on per device
 * in Show / Hide Elements.
 *
 * @param props               Component properties.
 * @param props.attributes    Current block attributes.
 * @param props.setAttributes Block attribute setter callback.
 * @param props.deviceType    Active responsive viewport.
 * @param props.isOpen        Whether panel is expanded.
 * @param props.onToggle      Panel toggle callback.
 * @return Panel element.
 */
const TermsPanel = ( {
	attributes,
	setAttributes,
	deviceType,
	isOpen,
	onToggle,
}: DevicePanelProps ) => {
	const range = (
		key: 'categoryLabelMax' | 'tagLabelMax',
		label: string
	) => (
		<ResponsiveRangeControl
			label={ label }
			rangeValue={ attributes[ key ] }
			onChangeValue={ ( value ) =>
				setAttributes( {
					[ key ]: syncAllDevices(
						attributes[ key ],
						value,
						deviceType
					),
				} )
			}
			deviceType={ deviceType }
			min={ 1 }
			max={ 10 }
			step={ 1 }
			resetFallbackValue="2"
			isRangeUnit={ false }
		/>
	);
	return (
		<PanelBody
			title={ __( 'Categories & Tags', 'gslider-blocks' ) }
			opened={ isOpen }
			onToggle={ onToggle }
		>
			<p className="components-base-control__help">
				{ __(
					'Turn the labels on in Show / Hide Elements. Terms past the limit show as “+2”.',
					'gslider-blocks'
				) }
			</p>
			{ range(
				'categoryLabelMax',
				__( 'Most Categories', 'gslider-blocks' )
			) }
			{ range( 'tagLabelMax', __( 'Most Tags', 'gslider-blocks' ) ) }
			<ToggleControl
				__nextHasNoMarginBottom
				label={ __( 'Link to the Archive', 'gslider-blocks' ) }
				checked={ attributes.termLabelLink !== false }
				onChange={ ( value ) =>
					setAttributes( { termLabelLink: value } )
				}
			/>
		</PanelBody>
	);
};

export default TermsPanel;
