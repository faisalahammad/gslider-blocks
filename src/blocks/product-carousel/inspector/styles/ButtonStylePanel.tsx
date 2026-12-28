/* eslint-disable import/no-unresolved */
import { __ } from '@wordpress/i18n';
import { PanelBody } from '@wordpress/components';
import ResponsiveTypographyControl from '@Components/responsive-typography-control';
import SwitcherControl from '@Components/switcher-control';
import ColorControl from '@Components/color-control';
import ResponsiveSpacingControl from '@Components/responsive-spacing-control';
import Select2Control from '@Components/select2-control';
import { BORDER_STYLES, NORMAL_HOVER } from '@Constants';
import type { DevicePanelProps } from '../../types';

/**
 * Style panel for the add to cart button: typography, text and background
 * colours (normal / hover), padding and border.
 *
 * @param props               Component properties.
 * @param props.attributes    Current block attributes.
 * @param props.setAttributes Block attribute setter callback.
 * @param props.deviceType    Active responsive viewport.
 * @param props.isOpen        Whether panel is expanded.
 * @param props.onToggle      Panel toggle callback.
 * @return Button style panel element.
 */
const ButtonStylePanel = ( {
	attributes,
	setAttributes,
	deviceType,
	isOpen,
	onToggle,
}: DevicePanelProps ) => (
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

export default ButtonStylePanel;
