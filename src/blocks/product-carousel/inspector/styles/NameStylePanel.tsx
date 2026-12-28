/* eslint-disable import/no-unresolved */
import { __ } from '@wordpress/i18n';
import { PanelBody } from '@wordpress/components';
import ColorControl from '@Components/color-control';
import SwitcherControl from '@Components/switcher-control';
import ResponsiveTypographyControl from '@Components/responsive-typography-control';
import { NORMAL_HOVER } from '@Constants';
import type { DevicePanelProps } from '../../types';

/**
 * Style panel for the product name: typography and normal / hover colour.
 *
 * @param props               Component properties.
 * @param props.attributes
 * @param props.setAttributes
 * @param props.deviceType
 * @param props.isOpen
 * @param props.onToggle
 * @return Name style panel element.
 */
const NameStylePanel = ( {
	attributes,
	setAttributes,
	deviceType,
	isOpen,
	onToggle,
}: DevicePanelProps ) => (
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

export default NameStylePanel;
