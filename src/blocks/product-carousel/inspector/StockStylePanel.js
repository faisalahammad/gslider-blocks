/* eslint-disable import/no-unresolved */
import { __ } from '@wordpress/i18n';
import { PanelBody } from '@wordpress/components';
import ColorControl from '@Components/color-control';
import ResponsiveRangeControl from '@Components/responsive-range-control';
import ResponsiveTypographyControl from '@Components/responsive-typography-control';

/**
 * Style panel for the stock status text and the stock bar.
 *
 * @param {Object}   props               Component properties.
 * @param {Object}   props.attributes    Current block attributes.
 * @param {Function} props.setAttributes Block attribute setter callback.
 * @param {string}   props.deviceType    Active responsive viewport.
 * @param {boolean}  props.isOpen        Whether panel is expanded.
 * @param {Function} props.onToggle      Panel toggle callback.
 * @return {Element} Stock style panel element.
 */
const StockStylePanel = ( {
	attributes,
	setAttributes,
	deviceType,
	isOpen,
	onToggle,
} ) => (
	<PanelBody
		title={ __( 'Stock', 'gslider-blocks' ) }
		opened={ isOpen }
		onToggle={ onToggle }
	>
		<ResponsiveTypographyControl
			fontFamily={ attributes.productStockFontFamily }
			onChangeFontFamily={ ( value ) =>
				setAttributes( { productStockFontFamily: value } )
			}
			fontSize={ attributes.productStockFontSize }
			onChangeFontSize={ ( value ) =>
				setAttributes( { productStockFontSize: value } )
			}
			fontSizeUnits={ attributes.productStockFontSizeUnits }
			onChangeFontSizeUnit={ ( value ) =>
				setAttributes( { productStockFontSizeUnits: value } )
			}
			fontWeight={ attributes.productStockFontWeight }
			onChangeFontWeight={ ( value ) =>
				setAttributes( { productStockFontWeight: value } )
			}
			fontStyle={ attributes.productStockFontStyle }
			onChangeFontStyle={ ( value ) =>
				setAttributes( { productStockFontStyle: value } )
			}
			textTransform={ attributes.productStockTextTransform }
			onChangeTextTransform={ ( value ) =>
				setAttributes( { productStockTextTransform: value } )
			}
			textDecoration={ attributes.productStockTextDecoration }
			onChangeTextDecoration={ ( value ) =>
				setAttributes( { productStockTextDecoration: value } )
			}
			lineHeight={ attributes.productStockLineHeight }
			onChangeLineHeight={ ( value ) =>
				setAttributes( { productStockLineHeight: value } )
			}
			lineHeightUnits={ attributes.productStockLineHeightUnits }
			onChangeLineHeightUnit={ ( value ) =>
				setAttributes( { productStockLineHeightUnits: value } )
			}
			letterSpacing={ attributes.productStockLetterSpacing }
			onChangeLetterSpacing={ ( value ) =>
				setAttributes( { productStockLetterSpacing: value } )
			}
			letterSpacingUnits={ attributes.productStockLetterSpacingUnits }
			onChangeLetterSpacingUnit={ ( value ) =>
				setAttributes( { productStockLetterSpacingUnits: value } )
			}
			wordSpacing={ attributes.productStockWordSpacing }
			onChangeWordSpacing={ ( value ) =>
				setAttributes( { productStockWordSpacing: value } )
			}
			wordSpacingUnits={ attributes.productStockWordSpacingUnits }
			onChangeWordSpacingUnit={ ( value ) =>
				setAttributes( { productStockWordSpacingUnits: value } )
			}
			deviceType={ deviceType }
		/>
		<ColorControl
			label={ __( 'Status Text Color', 'gslider-blocks' ) }
			color={ attributes.productStockColor }
			onChangeColor={ ( value ) =>
				setAttributes( { productStockColor: value } )
			}
			defaultColor=""
		/>
		<ColorControl
			label={ __( 'Bar Color (Sold)', 'gslider-blocks' ) }
			color={ attributes.stockBarColor }
			onChangeColor={ ( value ) =>
				setAttributes( { stockBarColor: value } )
			}
			defaultColor="#b32d2e"
		/>
		<ColorControl
			label={ __( 'Bar Track Color', 'gslider-blocks' ) }
			color={ attributes.stockBarTrackColor }
			onChangeColor={ ( value ) =>
				setAttributes( { stockBarTrackColor: value } )
			}
			defaultColor="#dcdcde"
		/>
		<ResponsiveRangeControl
			min={ 2 }
			max={ 20 }
			label={ __( 'Bar Height (px)', 'gslider-blocks' ) }
			rangeValue={ attributes.stockBarHeight }
			onChangeValue={ ( value ) =>
				setAttributes( { stockBarHeight: value } )
			}
			deviceType={ deviceType }
			resetFallbackValue={ '' }
			isRangeUnit={ false }
		/>
	</PanelBody>
);

export default StockStylePanel;
