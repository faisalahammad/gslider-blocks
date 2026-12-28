/* eslint-disable import/no-unresolved */
import { __ } from '@wordpress/i18n';
import { PanelBody } from '@wordpress/components';
import InputControls from '@Components/input-control';
import Select2Control from '@Components/select2-control';
import type { PanelProps } from '../../types';

/** How the add to cart button is drawn. */
const ADD_TO_CART_STYLES = [
	{ value: 'text', label: __( 'Text', 'gslider-blocks' ) },
	{ value: 'icon', label: __( 'Icon', 'gslider-blocks' ) },
];

/** How the quick view button is drawn. */
const QUICK_VIEW_STYLES = [
	{ value: 'text', label: __( 'Text Button', 'gslider-blocks' ) },
	{ value: 'icon', label: __( 'Icon on the Image', 'gslider-blocks' ) },
];

/**
 * General panel for the add to cart button: its text.
 *
 * @param props               Component properties.
 * @param props.attributes    Current block attributes.
 * @param props.setAttributes Block attribute setter callback.
 * @param props.isOpen        Whether panel is expanded.
 * @param props.onToggle      Panel toggle callback.
 * @return Button panel element.
 */
const ButtonPanel = ( {
	attributes,
	setAttributes,
	isOpen,
	onToggle,
}: PanelProps ) => (
	<PanelBody
		title={ __( 'Add to Cart Button', 'gslider-blocks' ) }
		opened={ isOpen }
		onToggle={ onToggle }
	>
		<Select2Control
			label={ __( 'Button Style', 'gslider-blocks' ) }
			options={ ADD_TO_CART_STYLES }
			value={ attributes.addToCartStyle || 'text' }
			onChange={ ( value ) => setAttributes( { addToCartStyle: value } ) }
		/>
		{ attributes.addToCartStyle === 'icon' && (
			<p className="components-base-control__help">
				{ __(
					'A plus adds the product to the cart; an arrow opens it. Screen readers still read the button’s text.',
					'gslider-blocks'
				) }
			</p>
		) }
		<InputControls
			label={ __( 'Button Text', 'gslider-blocks' ) }
			value={ attributes.addToCartText || '' }
			onChangeValue={ ( value ) =>
				setAttributes( { addToCartText: value } )
			}
			helpText={ __(
				'Leave empty to keep WooCommerce’s text for each product: Add to cart, Select options, View products or the external product’s own text.',
				'gslider-blocks'
			) }
		/>
		<InputControls
			label={ __( 'Buy Now Text', 'gslider-blocks' ) }
			value={ attributes.buyNowText || '' }
			onChangeValue={ ( value ) =>
				setAttributes( { buyNowText: value } )
			}
			helpText={ __(
				'Turn the Buy now button on in Show / Hide Elements. It adds the product and opens the checkout; leave empty to keep “Buy now”.',
				'gslider-blocks'
			) }
		/>
		<InputControls
			label={ __( 'Quick View Text', 'gslider-blocks' ) }
			value={ attributes.quickViewText || '' }
			onChangeValue={ ( value ) =>
				setAttributes( { quickViewText: value } )
			}
			helpText={ __(
				'Turn the quick view button on in Show / Hide Elements. It opens the product’s images, price, description and add to cart in a dialog; leave empty to keep “Quick view”.',
				'gslider-blocks'
			) }
		/>
		<Select2Control
			label={ __( 'Quick View Style', 'gslider-blocks' ) }
			options={ QUICK_VIEW_STYLES }
			value={ attributes.quickViewStyle || 'text' }
			onChange={ ( value ) => setAttributes( { quickViewStyle: value } ) }
		/>
	</PanelBody>
);

export default ButtonPanel;
