/* eslint-disable import/no-unresolved */
import { __ } from '@wordpress/i18n';
import { PanelBody, ToggleControl } from '@wordpress/components';
import ColorControl from '@Components/color-control';
import SwitcherControl from '@Components/switcher-control';
import InputControls from '@Components/input-control';
import Select2Control from '@Components/select2-control';
import ResponsiveTypographyControl from '@Components/responsive-typography-control';
import ResponsiveSpacingControl from '@Components/responsive-spacing-control';
import { NORMAL_HOVER } from '@Constants';

/** Sale badge corners; left and right mirror on right-to-left sites. */
const BADGE_POSITIONS = [
	{ label: __( 'Theme Default', 'gslider-blocks' ), value: '' },
	{ label: __( 'Top Left', 'gslider-blocks' ), value: 'top-left' },
	{ label: __( 'Top Right', 'gslider-blocks' ), value: 'top-right' },
	{ label: __( 'Bottom Left', 'gslider-blocks' ), value: 'bottom-left' },
	{ label: __( 'Bottom Right', 'gslider-blocks' ), value: 'bottom-right' },
];

/** Out-of-stock badge corners; it always has a place of its own. */
const STOCK_BADGE_POSITIONS = BADGE_POSITIONS.filter( ( { value } ) => value );

/** Sale badge shapes. */
const BADGE_SHAPES = [
	{ label: __( 'Theme Default', 'gslider-blocks' ), value: '' },
	{ label: __( 'Pill', 'gslider-blocks' ), value: 'pill' },
	{ label: __( 'Square', 'gslider-blocks' ), value: 'square' },
	{ label: __( 'Circle', 'gslider-blocks' ), value: 'circle' },
	{ label: __( 'Ribbon', 'gslider-blocks' ), value: 'ribbon' },
];

/**
 * Shared props of the text style panels.
 *
 * @typedef {Object} StylePanelProps
 * @property {Object}   attributes    Current block attributes.
 * @property {Function} setAttributes Block attribute setter callback.
 * @property {string}   deviceType    Active responsive viewport.
 * @property {boolean}  isOpen        Whether panel is expanded.
 * @property {Function} onToggle      Panel toggle callback.
 */

/**
 * Style panel for the product name: typography and normal / hover colour.
 *
 * @param {StylePanelProps} props Component properties.
 * @return {Element} Name style panel element.
 */
export const NameStylePanel = ( {
	attributes,
	setAttributes,
	deviceType,
	isOpen,
	onToggle,
} ) => (
	<PanelBody
		title={ __( 'Product Name', 'gslider-blocks' ) }
		opened={ isOpen }
		onToggle={ onToggle }
	>
		<ResponsiveTypographyControl
			fontFamily={ attributes.productNameFontFamily }
			onChangeFontFamily={ ( value ) =>
				setAttributes( { productNameFontFamily: value } )
			}
			fontSize={ attributes.productNameFontSize }
			onChangeFontSize={ ( value ) =>
				setAttributes( { productNameFontSize: value } )
			}
			fontSizeUnits={ attributes.productNameFontSizeUnits }
			onChangeFontSizeUnit={ ( value ) =>
				setAttributes( { productNameFontSizeUnits: value } )
			}
			fontWeight={ attributes.productNameFontWeight }
			onChangeFontWeight={ ( value ) =>
				setAttributes( { productNameFontWeight: value } )
			}
			fontStyle={ attributes.productNameFontStyle }
			onChangeFontStyle={ ( value ) =>
				setAttributes( { productNameFontStyle: value } )
			}
			textTransform={ attributes.productNameTextTransform }
			onChangeTextTransform={ ( value ) =>
				setAttributes( { productNameTextTransform: value } )
			}
			textDecoration={ attributes.productNameTextDecoration }
			onChangeTextDecoration={ ( value ) =>
				setAttributes( { productNameTextDecoration: value } )
			}
			lineHeight={ attributes.productNameLineHeight }
			onChangeLineHeight={ ( value ) =>
				setAttributes( { productNameLineHeight: value } )
			}
			lineHeightUnits={ attributes.productNameLineHeightUnits }
			onChangeLineHeightUnit={ ( value ) =>
				setAttributes( { productNameLineHeightUnits: value } )
			}
			letterSpacing={ attributes.productNameLetterSpacing }
			onChangeLetterSpacing={ ( value ) =>
				setAttributes( { productNameLetterSpacing: value } )
			}
			letterSpacingUnits={ attributes.productNameLetterSpacingUnits }
			onChangeLetterSpacingUnit={ ( value ) =>
				setAttributes( { productNameLetterSpacingUnits: value } )
			}
			wordSpacing={ attributes.productNameWordSpacing }
			onChangeWordSpacing={ ( value ) =>
				setAttributes( { productNameWordSpacing: value } )
			}
			wordSpacingUnits={ attributes.productNameWordSpacingUnits }
			onChangeWordSpacingUnit={ ( value ) =>
				setAttributes( { productNameWordSpacingUnits: value } )
			}
			deviceType={ deviceType }
		/>
		<>
			<SwitcherControl
				label={ __( 'Color', 'gslider-blocks' ) }
				options={ NORMAL_HOVER }
				value={ attributes.productNameColorSwitcher }
				onChange={ ( value ) =>
					setAttributes( { productNameColorSwitcher: value } )
				}
			/>
			{ attributes.productNameColorSwitcher === 'normal' && (
				<ColorControl
					label={ __( 'Normal Color', 'gslider-blocks' ) }
					color={ attributes.productNameColor }
					onChangeColor={ ( value ) =>
						setAttributes( { productNameColor: value } )
					}
					defaultColor=""
				/>
			) }
			{ attributes.productNameColorSwitcher === 'hover' && (
				<ColorControl
					label={ __( 'Hover Color', 'gslider-blocks' ) }
					color={ attributes.productNameColorHover }
					onChangeColor={ ( value ) =>
						setAttributes( { productNameColorHover: value } )
					}
					defaultColor=""
				/>
			) }
		</>
	</PanelBody>
);

/**
 * Style panel for the price: typography, price colour and the colour of the
 * crossed-out regular price.
 *
 * @param {StylePanelProps} props Component properties.
 * @return {Element} Price style panel element.
 */
export const PriceStylePanel = ( {
	attributes,
	setAttributes,
	deviceType,
	isOpen,
	onToggle,
} ) => (
	<PanelBody
		title={ __( 'Price', 'gslider-blocks' ) }
		opened={ isOpen }
		onToggle={ onToggle }
	>
		<ResponsiveTypographyControl
			fontFamily={ attributes.productPriceFontFamily }
			onChangeFontFamily={ ( value ) =>
				setAttributes( { productPriceFontFamily: value } )
			}
			fontSize={ attributes.productPriceFontSize }
			onChangeFontSize={ ( value ) =>
				setAttributes( { productPriceFontSize: value } )
			}
			fontSizeUnits={ attributes.productPriceFontSizeUnits }
			onChangeFontSizeUnit={ ( value ) =>
				setAttributes( { productPriceFontSizeUnits: value } )
			}
			fontWeight={ attributes.productPriceFontWeight }
			onChangeFontWeight={ ( value ) =>
				setAttributes( { productPriceFontWeight: value } )
			}
			fontStyle={ attributes.productPriceFontStyle }
			onChangeFontStyle={ ( value ) =>
				setAttributes( { productPriceFontStyle: value } )
			}
			textTransform={ attributes.productPriceTextTransform }
			onChangeTextTransform={ ( value ) =>
				setAttributes( { productPriceTextTransform: value } )
			}
			textDecoration={ attributes.productPriceTextDecoration }
			onChangeTextDecoration={ ( value ) =>
				setAttributes( { productPriceTextDecoration: value } )
			}
			lineHeight={ attributes.productPriceLineHeight }
			onChangeLineHeight={ ( value ) =>
				setAttributes( { productPriceLineHeight: value } )
			}
			lineHeightUnits={ attributes.productPriceLineHeightUnits }
			onChangeLineHeightUnit={ ( value ) =>
				setAttributes( { productPriceLineHeightUnits: value } )
			}
			letterSpacing={ attributes.productPriceLetterSpacing }
			onChangeLetterSpacing={ ( value ) =>
				setAttributes( { productPriceLetterSpacing: value } )
			}
			letterSpacingUnits={ attributes.productPriceLetterSpacingUnits }
			onChangeLetterSpacingUnit={ ( value ) =>
				setAttributes( { productPriceLetterSpacingUnits: value } )
			}
			wordSpacing={ attributes.productPriceWordSpacing }
			onChangeWordSpacing={ ( value ) =>
				setAttributes( { productPriceWordSpacing: value } )
			}
			wordSpacingUnits={ attributes.productPriceWordSpacingUnits }
			onChangeWordSpacingUnit={ ( value ) =>
				setAttributes( { productPriceWordSpacingUnits: value } )
			}
			deviceType={ deviceType }
		/>
		<ColorControl
			label={ __( 'Price Color', 'gslider-blocks' ) }
			color={ attributes.productPriceColor }
			onChangeColor={ ( value ) =>
				setAttributes( { productPriceColor: value } )
			}
			defaultColor=""
		/>
		<ColorControl
			label={ __( 'Sale Price Color', 'gslider-blocks' ) }
			color={ attributes.productSalePriceColor }
			onChangeColor={ ( value ) =>
				setAttributes( { productSalePriceColor: value } )
			}
			defaultColor=""
		/>
		<ToggleControl
			__nextHasNoMarginBottom
			label={ __( 'Sale Price First', 'gslider-blocks' ) }
			checked={ !! attributes.salePriceFirst }
			onChange={ ( value ) => setAttributes( { salePriceFirst: value } ) }
		/>
		<ToggleControl
			__nextHasNoMarginBottom
			label={ __( 'Show Beside the Name', 'gslider-blocks' ) }
			checked={ !! attributes.priceBesideName }
			onChange={ ( value ) =>
				setAttributes( { priceBesideName: value } )
			}
		/>
		{ ! attributes.priceBesideName && (
			<ToggleControl
				__nextHasNoMarginBottom
				label={ __( 'Show Beside the Button', 'gslider-blocks' ) }
				help={ __(
					'Needs the buttons below the image, not over it.',
					'gslider-blocks'
				) }
				checked={ !! attributes.priceBesideButton }
				onChange={ ( value ) =>
					setAttributes( { priceBesideButton: value } )
				}
			/>
		) }
		<ColorControl
			label={ __( 'Regular Price Color (On Sale)', 'gslider-blocks' ) }
			color={ attributes.productRegularPriceColor }
			onChangeColor={ ( value ) =>
				setAttributes( { productRegularPriceColor: value } )
			}
			defaultColor=""
		/>
	</PanelBody>
);

/**
 * Style panel for the sale badge: text and background colour, and radius.
 *
 * @param {StylePanelProps} props Component properties.
 * @return {Element} Sale badge style panel element.
 */
export const SaleBadgeStylePanel = ( {
	attributes,
	setAttributes,
	deviceType,
	isOpen,
	onToggle,
} ) => (
	<PanelBody
		title={ __( 'Sale Badge', 'gslider-blocks' ) }
		opened={ isOpen }
		onToggle={ onToggle }
	>
		<SwitcherControl
			label={ __( 'Badge Shows', 'gslider-blocks' ) }
			options={ [
				{ label: __( 'Text', 'gslider-blocks' ), value: 'text' },
				{
					label: __( 'Discount', 'gslider-blocks' ),
					value: 'percentage',
				},
				{ label: __( 'Both', 'gslider-blocks' ), value: 'both' },
			] }
			value={ attributes.saleBadgeContent || 'text' }
			onChange={ ( value ) =>
				setAttributes( { saleBadgeContent: value } )
			}
			help={ __(
				'The discount is worked out from the regular and sale price. Variable and grouped products show their largest discount, as "Up to -25%".',
				'gslider-blocks'
			) }
		/>
		<InputControls
			label={ __( 'Badge Text', 'gslider-blocks' ) }
			value={ attributes.saleBadgeText || '' }
			onChangeValue={ ( value ) =>
				setAttributes( { saleBadgeText: value } )
			}
			helpText={ __( 'Leave empty to keep “Sale!”.', 'gslider-blocks' ) }
		/>
		<Select2Control
			label={ __( 'Position', 'gslider-blocks' ) }
			options={ BADGE_POSITIONS }
			value={ attributes.saleBadgePosition || '' }
			onChange={ ( value ) =>
				setAttributes( { saleBadgePosition: value } )
			}
		/>
		<Select2Control
			label={ __( 'Shape', 'gslider-blocks' ) }
			options={ BADGE_SHAPES }
			value={ attributes.saleBadgeShape || '' }
			onChange={ ( value ) => setAttributes( { saleBadgeShape: value } ) }
		/>
		<ResponsiveTypographyControl
			fontFamily={ attributes.saleBadgeFontFamily }
			onChangeFontFamily={ ( value ) =>
				setAttributes( { saleBadgeFontFamily: value } )
			}
			fontSize={ attributes.saleBadgeFontSize }
			onChangeFontSize={ ( value ) =>
				setAttributes( { saleBadgeFontSize: value } )
			}
			fontSizeUnits={ attributes.saleBadgeFontSizeUnits }
			onChangeFontSizeUnit={ ( value ) =>
				setAttributes( { saleBadgeFontSizeUnits: value } )
			}
			fontWeight={ attributes.saleBadgeFontWeight }
			onChangeFontWeight={ ( value ) =>
				setAttributes( { saleBadgeFontWeight: value } )
			}
			fontStyle={ attributes.saleBadgeFontStyle }
			onChangeFontStyle={ ( value ) =>
				setAttributes( { saleBadgeFontStyle: value } )
			}
			textTransform={ attributes.saleBadgeTextTransform }
			onChangeTextTransform={ ( value ) =>
				setAttributes( { saleBadgeTextTransform: value } )
			}
			textDecoration={ attributes.saleBadgeTextDecoration }
			onChangeTextDecoration={ ( value ) =>
				setAttributes( { saleBadgeTextDecoration: value } )
			}
			lineHeight={ attributes.saleBadgeLineHeight }
			onChangeLineHeight={ ( value ) =>
				setAttributes( { saleBadgeLineHeight: value } )
			}
			lineHeightUnits={ attributes.saleBadgeLineHeightUnits }
			onChangeLineHeightUnit={ ( value ) =>
				setAttributes( { saleBadgeLineHeightUnits: value } )
			}
			letterSpacing={ attributes.saleBadgeLetterSpacing }
			onChangeLetterSpacing={ ( value ) =>
				setAttributes( { saleBadgeLetterSpacing: value } )
			}
			letterSpacingUnits={ attributes.saleBadgeLetterSpacingUnits }
			onChangeLetterSpacingUnit={ ( value ) =>
				setAttributes( { saleBadgeLetterSpacingUnits: value } )
			}
			wordSpacing={ attributes.saleBadgeWordSpacing }
			onChangeWordSpacing={ ( value ) =>
				setAttributes( { saleBadgeWordSpacing: value } )
			}
			wordSpacingUnits={ attributes.saleBadgeWordSpacingUnits }
			onChangeWordSpacingUnit={ ( value ) =>
				setAttributes( { saleBadgeWordSpacingUnits: value } )
			}
			deviceType={ deviceType }
		/>
		<ColorControl
			label={ __( 'Text Color', 'gslider-blocks' ) }
			color={ attributes.saleBadgeColor }
			onChangeColor={ ( value ) =>
				setAttributes( { saleBadgeColor: value } )
			}
			defaultColor="#ffffff"
		/>
		<ColorControl
			label={ __( 'Background Color', 'gslider-blocks' ) }
			color={ attributes.saleBadgeBackgroundColor }
			onChangeColor={ ( value ) =>
				setAttributes( { saleBadgeBackgroundColor: value } )
			}
			defaultColor="#b32d2e"
		/>
		<ResponsiveSpacingControl
			label={ __( 'Border Radius', 'gslider-blocks' ) }
			deviceType={ deviceType }
			onChangeDeviceType={ ( value ) =>
				setAttributes( { deviceType: value } )
			}
			units={ attributes.saleBadgeBorderRadiusUnits }
			onChangeUnits={ ( value ) =>
				setAttributes( { saleBadgeBorderRadiusUnits: value } )
			}
			desktopSpacing={ attributes.saleBadgeBorderRadiusDesktop }
			onChangeDesktopSpacing={ ( value ) =>
				setAttributes( { saleBadgeBorderRadiusDesktop: value } )
			}
			desktopSpacingStyle={ ( value ) =>
				setAttributes( { saleBadgeBorderRadiusDesktopCssStyle: value } )
			}
			tabletSpacing={ attributes.saleBadgeBorderRadiusTablet }
			onChangeTabletSpacing={ ( value ) =>
				setAttributes( { saleBadgeBorderRadiusTablet: value } )
			}
			tabletSpacingStyle={ ( value ) =>
				setAttributes( { saleBadgeBorderRadiusTabletCssStyle: value } )
			}
			mobileSpacing={ attributes.saleBadgeBorderRadiusMobile }
			onChangeMobileSpacing={ ( value ) =>
				setAttributes( { saleBadgeBorderRadiusMobile: value } )
			}
			mobileSpacingStyle={ ( value ) =>
				setAttributes( { saleBadgeBorderRadiusMobileCssStyle: value } )
			}
			isLinked={ attributes.saleBadgeBorderRadiusLink }
			onChangeLink={ ( value ) =>
				setAttributes( { saleBadgeBorderRadiusLink: value } )
			}
		/>
	</PanelBody>
);

/**
 * Style panel for the out-of-stock badge: text, position, type, colours and
 * dimmed images. The badge shows instead of the sale badge on sold-out
 * products when "Show Out of Stock Badge" is on.
 *
 * @param {Object}   props               Component properties.
 * @param {Object}   props.attributes    Current block attributes.
 * @param {Function} props.setAttributes Block attribute setter callback.
 * @param {string}   props.deviceType    Active responsive viewport.
 * @param {boolean}  props.isOpen        Whether panel is expanded.
 * @param {Function} props.onToggle      Panel toggle callback.
 * @return {Element} Out-of-stock badge style panel element.
 */
export const OutOfStockBadgeStylePanel = ( {
	attributes,
	setAttributes,
	deviceType,
	isOpen,
	onToggle,
} ) => (
	<PanelBody
		title={ __( 'Out of Stock Badge', 'gslider-blocks' ) }
		opened={ isOpen }
		onToggle={ onToggle }
	>
		<InputControls
			label={ __( 'Badge Text', 'gslider-blocks' ) }
			value={ attributes.outOfStockBadgeText || '' }
			onChangeValue={ ( value ) =>
				setAttributes( { outOfStockBadgeText: value } )
			}
			helpText={ __(
				'Leave empty to keep “Out of stock”. Turn the badge on in Show / Hide Elements.',
				'gslider-blocks'
			) }
		/>
		<Select2Control
			label={ __( 'Position', 'gslider-blocks' ) }
			options={ STOCK_BADGE_POSITIONS }
			value={ attributes.outOfStockBadgePosition || 'top-left' }
			onChange={ ( value ) =>
				setAttributes( { outOfStockBadgePosition: value } )
			}
		/>
		<ResponsiveTypographyControl
			fontFamily={ attributes.outOfStockBadgeFontFamily }
			onChangeFontFamily={ ( value ) =>
				setAttributes( { outOfStockBadgeFontFamily: value } )
			}
			fontSize={ attributes.outOfStockBadgeFontSize }
			onChangeFontSize={ ( value ) =>
				setAttributes( { outOfStockBadgeFontSize: value } )
			}
			fontSizeUnits={ attributes.outOfStockBadgeFontSizeUnits }
			onChangeFontSizeUnit={ ( value ) =>
				setAttributes( { outOfStockBadgeFontSizeUnits: value } )
			}
			fontWeight={ attributes.outOfStockBadgeFontWeight }
			onChangeFontWeight={ ( value ) =>
				setAttributes( { outOfStockBadgeFontWeight: value } )
			}
			fontStyle={ attributes.outOfStockBadgeFontStyle }
			onChangeFontStyle={ ( value ) =>
				setAttributes( { outOfStockBadgeFontStyle: value } )
			}
			textTransform={ attributes.outOfStockBadgeTextTransform }
			onChangeTextTransform={ ( value ) =>
				setAttributes( { outOfStockBadgeTextTransform: value } )
			}
			textDecoration={ attributes.outOfStockBadgeTextDecoration }
			onChangeTextDecoration={ ( value ) =>
				setAttributes( { outOfStockBadgeTextDecoration: value } )
			}
			lineHeight={ attributes.outOfStockBadgeLineHeight }
			onChangeLineHeight={ ( value ) =>
				setAttributes( { outOfStockBadgeLineHeight: value } )
			}
			lineHeightUnits={ attributes.outOfStockBadgeLineHeightUnits }
			onChangeLineHeightUnit={ ( value ) =>
				setAttributes( { outOfStockBadgeLineHeightUnits: value } )
			}
			letterSpacing={ attributes.outOfStockBadgeLetterSpacing }
			onChangeLetterSpacing={ ( value ) =>
				setAttributes( { outOfStockBadgeLetterSpacing: value } )
			}
			letterSpacingUnits={ attributes.outOfStockBadgeLetterSpacingUnits }
			onChangeLetterSpacingUnit={ ( value ) =>
				setAttributes( { outOfStockBadgeLetterSpacingUnits: value } )
			}
			wordSpacing={ attributes.outOfStockBadgeWordSpacing }
			onChangeWordSpacing={ ( value ) =>
				setAttributes( { outOfStockBadgeWordSpacing: value } )
			}
			wordSpacingUnits={ attributes.outOfStockBadgeWordSpacingUnits }
			onChangeWordSpacingUnit={ ( value ) =>
				setAttributes( { outOfStockBadgeWordSpacingUnits: value } )
			}
			deviceType={ deviceType }
		/>
		<ColorControl
			label={ __( 'Text Color', 'gslider-blocks' ) }
			color={ attributes.outOfStockBadgeColor }
			onChangeColor={ ( value ) =>
				setAttributes( { outOfStockBadgeColor: value } )
			}
			defaultColor="#ffffff"
		/>
		<ColorControl
			label={ __( 'Background Color', 'gslider-blocks' ) }
			color={ attributes.outOfStockBadgeBackgroundColor }
			onChangeColor={ ( value ) =>
				setAttributes( { outOfStockBadgeBackgroundColor: value } )
			}
			defaultColor="#1e1e1e"
		/>
		<ToggleControl
			__nextHasNoMarginBottom
			label={ __( 'Dim Out of Stock Images', 'gslider-blocks' ) }
			checked={ !! attributes.dimOutOfStockImage }
			onChange={ ( value ) =>
				setAttributes( { dimOutOfStockImage: value } )
			}
		/>
	</PanelBody>
);
