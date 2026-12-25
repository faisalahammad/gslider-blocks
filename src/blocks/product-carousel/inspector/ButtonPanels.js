/* eslint-disable import/no-unresolved */
import { __ } from '@wordpress/i18n';
import { PanelBody } from '@wordpress/components';
import InputControls from '@Components/input-control';
import ResponsiveTypographyControl from '@Components/responsive-typography-control';
import SwitcherControl from '@Components/switcher-control';
import ColorControl from '@Components/color-control';
import ResponsiveSpacingControl from '@Components/responsive-spacing-control';
import Select2Control from '@Components/select2-control';
import { BORDER_STYLES, NORMAL_HOVER } from '@Constants';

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
 * @param {Object}   props               Component properties.
 * @param {Object}   props.attributes    Current block attributes.
 * @param {Function} props.setAttributes Block attribute setter callback.
 * @param {boolean}  props.isOpen        Whether panel is expanded.
 * @param {Function} props.onToggle      Panel toggle callback.
 * @return {Element} Button panel element.
 */
export const ButtonPanel = ( {
	attributes,
	setAttributes,
	isOpen,
	onToggle,
} ) => (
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

/**
 * Style panel for the add to cart button: typography, text and background
 * colours (normal / hover), padding and border.
 *
 * @param {Object}   props               Component properties.
 * @param {Object}   props.attributes    Current block attributes.
 * @param {Function} props.setAttributes Block attribute setter callback.
 * @param {string}   props.deviceType    Active responsive viewport.
 * @param {boolean}  props.isOpen        Whether panel is expanded.
 * @param {Function} props.onToggle      Panel toggle callback.
 * @return {Element} Button style panel element.
 */
export const ButtonStylePanel = ( {
	attributes,
	setAttributes,
	deviceType,
	isOpen,
	onToggle,
} ) => (
	<PanelBody
		title={ __( 'Add to Cart Button', 'gslider-blocks' ) }
		opened={ isOpen }
		onToggle={ onToggle }
	>
		<ResponsiveTypographyControl
			fontFamily={ attributes.productButtonFontFamily }
			onChangeFontFamily={ ( value ) =>
				setAttributes( { productButtonFontFamily: value } )
			}
			fontSize={ attributes.productButtonFontSize }
			onChangeFontSize={ ( value ) =>
				setAttributes( { productButtonFontSize: value } )
			}
			fontSizeUnits={ attributes.productButtonFontSizeUnits }
			onChangeFontSizeUnit={ ( value ) =>
				setAttributes( { productButtonFontSizeUnits: value } )
			}
			fontWeight={ attributes.productButtonFontWeight }
			onChangeFontWeight={ ( value ) =>
				setAttributes( { productButtonFontWeight: value } )
			}
			fontStyle={ attributes.productButtonFontStyle }
			onChangeFontStyle={ ( value ) =>
				setAttributes( { productButtonFontStyle: value } )
			}
			textTransform={ attributes.productButtonTextTransform }
			onChangeTextTransform={ ( value ) =>
				setAttributes( { productButtonTextTransform: value } )
			}
			textDecoration={ attributes.productButtonTextDecoration }
			onChangeTextDecoration={ ( value ) =>
				setAttributes( { productButtonTextDecoration: value } )
			}
			lineHeight={ attributes.productButtonLineHeight }
			onChangeLineHeight={ ( value ) =>
				setAttributes( { productButtonLineHeight: value } )
			}
			lineHeightUnits={ attributes.productButtonLineHeightUnits }
			onChangeLineHeightUnit={ ( value ) =>
				setAttributes( { productButtonLineHeightUnits: value } )
			}
			letterSpacing={ attributes.productButtonLetterSpacing }
			onChangeLetterSpacing={ ( value ) =>
				setAttributes( { productButtonLetterSpacing: value } )
			}
			letterSpacingUnits={ attributes.productButtonLetterSpacingUnits }
			onChangeLetterSpacingUnit={ ( value ) =>
				setAttributes( { productButtonLetterSpacingUnits: value } )
			}
			wordSpacing={ attributes.productButtonWordSpacing }
			onChangeWordSpacing={ ( value ) =>
				setAttributes( { productButtonWordSpacing: value } )
			}
			wordSpacingUnits={ attributes.productButtonWordSpacingUnits }
			onChangeWordSpacingUnit={ ( value ) =>
				setAttributes( { productButtonWordSpacingUnits: value } )
			}
			deviceType={ deviceType }
		/>
		<>
			<SwitcherControl
				label={ __( 'Text Color', 'gslider-blocks' ) }
				options={ NORMAL_HOVER }
				value={ attributes.productButtonColorSwitcher }
				onChange={ ( value ) =>
					setAttributes( { productButtonColorSwitcher: value } )
				}
			/>
			{ attributes.productButtonColorSwitcher === 'normal' && (
				<ColorControl
					label={ __( 'Normal Color', 'gslider-blocks' ) }
					color={ attributes.productButtonColor }
					onChangeColor={ ( value ) =>
						setAttributes( { productButtonColor: value } )
					}
					defaultColor=""
				/>
			) }
			{ attributes.productButtonColorSwitcher === 'hover' && (
				<ColorControl
					label={ __( 'Hover Color', 'gslider-blocks' ) }
					color={ attributes.productButtonColorHover }
					onChangeColor={ ( value ) =>
						setAttributes( { productButtonColorHover: value } )
					}
					defaultColor=""
				/>
			) }
		</>
		<>
			<SwitcherControl
				label={ __( 'Background Color', 'gslider-blocks' ) }
				options={ NORMAL_HOVER }
				value={ attributes.productButtonBackgroundColorSwitcher }
				onChange={ ( value ) =>
					setAttributes( {
						productButtonBackgroundColorSwitcher: value,
					} )
				}
			/>
			{ attributes.productButtonBackgroundColorSwitcher === 'normal' && (
				<ColorControl
					label={ __( 'Normal Color', 'gslider-blocks' ) }
					color={ attributes.productButtonBackgroundColor }
					onChangeColor={ ( value ) =>
						setAttributes( { productButtonBackgroundColor: value } )
					}
					defaultColor=""
				/>
			) }
			{ attributes.productButtonBackgroundColorSwitcher === 'hover' && (
				<ColorControl
					label={ __( 'Hover Color', 'gslider-blocks' ) }
					color={ attributes.productButtonBackgroundColorHover }
					onChangeColor={ ( value ) =>
						setAttributes( {
							productButtonBackgroundColorHover: value,
						} )
					}
					defaultColor=""
				/>
			) }
		</>
		<ResponsiveSpacingControl
			label={ __( 'Padding', 'gslider-blocks' ) }
			deviceType={ deviceType }
			onChangeDeviceType={ ( value ) =>
				setAttributes( { deviceType: value } )
			}
			units={ attributes.productButtonPaddingUnits }
			onChangeUnits={ ( value ) =>
				setAttributes( { productButtonPaddingUnits: value } )
			}
			desktopSpacing={ attributes.productButtonPaddingDesktop }
			onChangeDesktopSpacing={ ( value ) =>
				setAttributes( { productButtonPaddingDesktop: value } )
			}
			desktopSpacingStyle={ ( value ) =>
				setAttributes( { productButtonPaddingDesktopCssStyle: value } )
			}
			tabletSpacing={ attributes.productButtonPaddingTablet }
			onChangeTabletSpacing={ ( value ) =>
				setAttributes( { productButtonPaddingTablet: value } )
			}
			tabletSpacingStyle={ ( value ) =>
				setAttributes( { productButtonPaddingTabletCssStyle: value } )
			}
			mobileSpacing={ attributes.productButtonPaddingMobile }
			onChangeMobileSpacing={ ( value ) =>
				setAttributes( { productButtonPaddingMobile: value } )
			}
			mobileSpacingStyle={ ( value ) =>
				setAttributes( { productButtonPaddingMobileCssStyle: value } )
			}
			isLinked={ attributes.productButtonPaddingLink }
			onChangeLink={ ( value ) =>
				setAttributes( { productButtonPaddingLink: value } )
			}
		/>
		<>
			<Select2Control
				label={ __( 'Border Style', 'gslider-blocks' ) }
				options={ BORDER_STYLES }
				value={ attributes.productButtonBorder }
				onChange={ ( value ) =>
					setAttributes( { productButtonBorder: value } )
				}
			/>
			<SwitcherControl
				label={ __( 'Border Color', 'gslider-blocks' ) }
				options={ NORMAL_HOVER }
				value={ attributes.productButtonBorderColorSwitcher }
				onChange={ ( value ) =>
					setAttributes( { productButtonBorderColorSwitcher: value } )
				}
			/>
			{ attributes.productButtonBorderColorSwitcher === 'normal' && (
				<ColorControl
					label={ __( 'Normal Color', 'gslider-blocks' ) }
					color={ attributes.productButtonBorderColor }
					onChangeColor={ ( value ) =>
						setAttributes( { productButtonBorderColor: value } )
					}
				/>
			) }
			{ attributes.productButtonBorderColorSwitcher === 'hover' && (
				<ColorControl
					label={ __( 'Hover Color', 'gslider-blocks' ) }
					color={ attributes.productButtonBorderHoverColor }
					onChangeColor={ ( value ) =>
						setAttributes( {
							productButtonBorderHoverColor: value,
						} )
					}
				/>
			) }
			<ResponsiveSpacingControl
				label={ __( 'Border Width', 'gslider-blocks' ) }
				deviceType={ deviceType }
				onChangeDeviceType={ ( value ) =>
					setAttributes( { deviceType: value } )
				}
				units={ attributes.productButtonBorderUnits }
				onChangeUnits={ ( value ) =>
					setAttributes( { productButtonBorderUnits: value } )
				}
				desktopSpacing={ attributes.productButtonBorderDesktop }
				onChangeDesktopSpacing={ ( value ) =>
					setAttributes( { productButtonBorderDesktop: value } )
				}
				desktopSpacingStyle={ ( value ) =>
					setAttributes( {
						productButtonBorderDesktopCssStyle: value,
					} )
				}
				tabletSpacing={ attributes.productButtonBorderTablet }
				onChangeTabletSpacing={ ( value ) =>
					setAttributes( { productButtonBorderTablet: value } )
				}
				tabletSpacingStyle={ ( value ) =>
					setAttributes( {
						productButtonBorderTabletCssStyle: value,
					} )
				}
				mobileSpacing={ attributes.productButtonBorderMobile }
				onChangeMobileSpacing={ ( value ) =>
					setAttributes( { productButtonBorderMobile: value } )
				}
				mobileSpacingStyle={ ( value ) =>
					setAttributes( {
						productButtonBorderMobileCssStyle: value,
					} )
				}
				isLinked={ attributes.productButtonBorderLink }
				onChangeLink={ ( value ) =>
					setAttributes( { productButtonBorderLink: value } )
				}
			/>
			<ResponsiveSpacingControl
				label={ __( 'Border Radius', 'gslider-blocks' ) }
				deviceType={ deviceType }
				onChangeDeviceType={ ( value ) =>
					setAttributes( { deviceType: value } )
				}
				units={ attributes.productButtonBorderRadiusUnits }
				onChangeUnits={ ( value ) =>
					setAttributes( { productButtonBorderRadiusUnits: value } )
				}
				desktopSpacing={ attributes.productButtonBorderRadiusDesktop }
				onChangeDesktopSpacing={ ( value ) =>
					setAttributes( { productButtonBorderRadiusDesktop: value } )
				}
				desktopSpacingStyle={ ( value ) =>
					setAttributes( {
						productButtonBorderRadiusDesktopCssStyle: value,
					} )
				}
				tabletSpacing={ attributes.productButtonBorderRadiusTablet }
				onChangeTabletSpacing={ ( value ) =>
					setAttributes( { productButtonBorderRadiusTablet: value } )
				}
				tabletSpacingStyle={ ( value ) =>
					setAttributes( {
						productButtonBorderRadiusTabletCssStyle: value,
					} )
				}
				mobileSpacing={ attributes.productButtonBorderRadiusMobile }
				onChangeMobileSpacing={ ( value ) =>
					setAttributes( { productButtonBorderRadiusMobile: value } )
				}
				mobileSpacingStyle={ ( value ) =>
					setAttributes( {
						productButtonBorderRadiusMobileCssStyle: value,
					} )
				}
				isLinked={ attributes.productButtonBorderRadiusLink }
				onChangeLink={ ( value ) =>
					setAttributes( { productButtonBorderRadiusLink: value } )
				}
			/>
		</>
	</PanelBody>
);
