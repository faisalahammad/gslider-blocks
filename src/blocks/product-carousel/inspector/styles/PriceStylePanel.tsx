/* eslint-disable import/no-unresolved */
import { __ } from '@wordpress/i18n';
import { PanelBody, ToggleControl } from '@wordpress/components';
import ColorControl from '@Components/color-control';
import ResponsiveTypographyControl from '@Components/responsive-typography-control';
import type { DevicePanelProps } from '../../types';

/**
 * Style panel for the price: typography, price colour and the colour of the
 * crossed-out regular price.
 *
 * @param props               Component properties.
 * @param props.attributes
 * @param props.setAttributes
 * @param props.deviceType
 * @param props.isOpen
 * @param props.onToggle
 * @return Price style panel element.
 */
const PriceStylePanel = ( {
	attributes,
	setAttributes,
	deviceType,
	isOpen,
	onToggle,
}: DevicePanelProps ) => (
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

export default PriceStylePanel;
