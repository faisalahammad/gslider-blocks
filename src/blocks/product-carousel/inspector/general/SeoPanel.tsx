import { __ } from '@wordpress/i18n';
import { PanelBody, ToggleControl } from '@wordpress/components';
import type { PanelProps } from '../../types';

/**
 * Inspector panel for image loading and the optional ItemList structured
 * data, built like Post Carousel's Performance & SEO panel.
 *
 * @param props               Component properties.
 * @param props.attributes    Current block attributes.
 * @param props.setAttributes Block attribute setter callback.
 * @param props.isOpen        Whether panel is expanded.
 * @param props.onToggle      Panel toggle callback.
 * @return SEO settings panel element.
 */
const SeoPanel = ( {
	attributes,
	setAttributes,
	isOpen,
	onToggle,
}: PanelProps ) => (
	<PanelBody
		title={ __( 'Performance & SEO', 'gslider-blocks' ) }
		opened={ isOpen }
		onToggle={ onToggle }
		initialOpen={ false }
	>
		<ToggleControl
			__nextHasNoMarginBottom
			label={ __( 'Above the Fold', 'gslider-blocks' ) }
			help={ __(
				'Turn on when the carousel is in the first screen of the page: the images of its first view load at once. Otherwise they load as they come into view.',
				'gslider-blocks'
			) }
			checked={ attributes.aboveTheFold === true }
			onChange={ ( value ) => setAttributes( { aboveTheFold: value } ) }
		/>
		<ToggleControl
			__nextHasNoMarginBottom
			label={ __(
				'Output ItemList Structured Data (JSON-LD)',
				'gslider-blocks'
			) }
			help={ __(
				'Lists the URLs of the products in the carousel for search engines. Product details stay on the product pages, where WooCommerce prints them.',
				'gslider-blocks'
			) }
			checked={ attributes.enableSchemaMarkup === true }
			onChange={ ( value ) =>
				setAttributes( { enableSchemaMarkup: value } )
			}
		/>
	</PanelBody>
);

export default SeoPanel;
