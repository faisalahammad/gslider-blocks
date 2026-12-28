import { __ } from '@wordpress/i18n';
import { PanelBody, ToggleControl } from '@wordpress/components';
import type { PanelProps } from '../../types';

/**
 * General inspector panel for image lazy loading and the Google Carousel
 * structured data (JSON-LD) output.
 *
 * @param props               Component properties.
 * @param props.attributes    Current block attributes.
 * @param props.setAttributes Block attribute setter callback.
 * @param props.isOpen        Whether panel is expanded.
 * @param props.onToggle      Panel toggle callback.
 * @return Performance and SEO settings panel element.
 */
const PerformanceSeoPanel = ( {
	attributes,
	setAttributes,
	isOpen,
	onToggle,
}: Omit< PanelProps, 'deviceType' > ) => (
	<PanelBody
		title={ __( 'Performance & SEO', 'gslider-blocks' ) }
		opened={ isOpen }
		onToggle={ onToggle }
		initialOpen={ false }
	>
		<ToggleControl
			label={ __( 'Enable Lazy Loading', 'gslider-blocks' ) }
			help={ __(
				'Delay loading of images until they are in the viewport.',
				'gslider-blocks'
			) }
			checked={ attributes.enableLazyLoad }
			onChange={ ( value ) => setAttributes( { enableLazyLoad: value } ) }
		/>
		<ToggleControl
			__nextHasNoMarginBottom
			label={ __(
				'Output ItemList Structured Data (JSON-LD)',
				'gslider-blocks'
			) }
			help={ __(
				'Generates ItemList and BlogPosting structured data to help search engines recognize carousel content.',
				'gslider-blocks'
			) }
			checked={ attributes.enableSchemaMarkup ?? true }
			onChange={ ( value ) =>
				setAttributes( { enableSchemaMarkup: value } )
			}
		/>
	</PanelBody>
);

export default PerformanceSeoPanel;
