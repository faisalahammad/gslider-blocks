import { __ } from '@wordpress/i18n';
import { PanelBody, ToggleControl } from '@wordpress/components';

/**
 * General inspector panel for image lazy loading and the Google Carousel
 * structured data (JSON-LD) output.
 *
 * @param {Object}   props               Component properties.
 * @param {Object}   props.attributes    Current block attributes.
 * @param {Function} props.setAttributes Block attribute setter callback.
 * @param {boolean}  props.isOpen        Whether panel is expanded.
 * @param {Function} props.onToggle      Panel toggle callback.
 * @return {Element} Performance and SEO settings panel element.
 */
const PerformanceSeoPanel = ( {
	attributes,
	setAttributes,
	isOpen,
	onToggle,
} ) => (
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
