/* eslint-disable import/no-unresolved */
import { __ } from '@wordpress/i18n';
import { PanelBody } from '@wordpress/components';
import ResponsiveSpacingControl from '@Components/responsive-spacing-control';
import BackgroundControl from '@Components/background-control';
import SwitcherControl from '@Components/switcher-control';
import ColorControl from '@Components/color-control';
import Select2Control from '@Components/select2-control';
import BoxShadowSettingsControl from '@Components/box-shadow-control';
import { BORDER_STYLES, NORMAL_HOVER } from '@Constants';

/**
 * Style inspector panel for the post card container spacing, background, border, and shadow.
 *
 * @param {Object}   props               Component properties.
 * @param {Object}   props.attributes    Current block attributes.
 * @param {Function} props.setAttributes Block attribute setter callback.
 * @param {string}   props.deviceType    Active responsive viewport.
 * @param {boolean}  props.isOpen        Whether panel is expanded.
 * @param {Function} props.onToggle      Panel toggle callback.
 * @return {Element} Post card style panel element.
 */
const CardStylePanel = ( {
	attributes,
	setAttributes,
	deviceType,
	isOpen,
	onToggle,
} ) => (
	<PanelBody
		title={ __( 'Post Card', 'gslider-blocks' ) }
		opened={ isOpen }
		onToggle={ onToggle }
	>
		<ResponsiveSpacingControl
			label={ __( 'Margin', 'gslider-blocks' ) }
			deviceType={ deviceType }
			onChangeDeviceType={ ( value ) =>
				setAttributes( { deviceType: value } )
			}
			units={ attributes.postCardMarginUnits }
			onChangeUnits={ ( value ) =>
				setAttributes( { postCardMarginUnits: value } )
			}
			desktopSpacing={ attributes.postCardMarginDesktop }
			onChangeDesktopSpacing={ ( value ) =>
				setAttributes( { postCardMarginDesktop: value } )
			}
			desktopSpacingStyle={ ( value ) =>
				setAttributes( { postCardMarginDesktopCssStyle: value } )
			}
			tabletSpacing={ attributes.postCardMarginTablet }
			onChangeTabletSpacing={ ( value ) =>
				setAttributes( { postCardMarginTablet: value } )
			}
			tabletSpacingStyle={ ( value ) =>
				setAttributes( { postCardMarginTabletCssStyle: value } )
			}
			mobileSpacing={ attributes.postCardMarginMobile }
			onChangeMobileSpacing={ ( value ) =>
				setAttributes( { postCardMarginMobile: value } )
			}
			mobileSpacingStyle={ ( value ) =>
				setAttributes( { postCardMarginMobileCssStyle: value } )
			}
			isLinked={ attributes.postCardMarginLink }
			onChangeLink={ ( value ) =>
				setAttributes( { postCardMarginLink: value } )
			}
		/>

		<ResponsiveSpacingControl
			label={ __( 'Padding', 'gslider-blocks' ) }
			deviceType={ deviceType }
			onChangeDeviceType={ ( value ) =>
				setAttributes( { deviceType: value } )
			}
			units={ attributes.postCardPaddingUnits }
			onChangeUnits={ ( value ) =>
				setAttributes( { postCardPaddingUnits: value } )
			}
			desktopSpacing={ attributes.postCardPaddingDesktop }
			onChangeDesktopSpacing={ ( value ) =>
				setAttributes( { postCardPaddingDesktop: value } )
			}
			desktopSpacingStyle={ ( value ) =>
				setAttributes( { postCardPaddingDesktopCssStyle: value } )
			}
			tabletSpacing={ attributes.postCardPaddingTablet }
			onChangeTabletSpacing={ ( value ) =>
				setAttributes( { postCardPaddingTablet: value } )
			}
			tabletSpacingStyle={ ( value ) =>
				setAttributes( { postCardPaddingTabletCssStyle: value } )
			}
			mobileSpacing={ attributes.postCardPaddingMobile }
			onChangeMobileSpacing={ ( value ) =>
				setAttributes( { postCardPaddingMobile: value } )
			}
			mobileSpacingStyle={ ( value ) =>
				setAttributes( { postCardPaddingMobileCssStyle: value } )
			}
			isLinked={ attributes.postCardPaddingLink }
			onChangeLink={ ( value ) =>
				setAttributes( { postCardPaddingLink: value } )
			}
		/>

		<BackgroundControl
			label={ __( 'Background Color', 'gslider-blocks' ) }
			deviceType={ deviceType }
			setAttributes={ setAttributes }
			normalBackgroundType={ attributes.postCardNormalBackgroundType }
			setNormalBackgroundType={ ( value ) =>
				setAttributes( { postCardNormalBackgroundType: value } )
			}
			normalClassicColor={ attributes.postCardNormalClassicColor }
			setNormalClassicColor={ ( value ) =>
				setAttributes( { postCardNormalClassicColor: value } )
			}
			normalGradientColor={ attributes.postCardNormalGradientColor }
			setNormalGradientColor={ ( value ) =>
				setAttributes( { postCardNormalGradientColor: value } )
			}
			normalCustomGradientSwitcher={
				attributes.postCardNormalCustomGradientSwitcher
			}
			setNormalCustomGradientSwitcher={ ( value ) =>
				setAttributes( { postCardNormalCustomGradientSwitcher: value } )
			}
			normalCustomGradientInputValue={
				attributes.postCardNormalCustomGradientInputValue
			}
			setNormalCustomGradientInputValue={ ( value ) =>
				setAttributes( {
					postCardNormalCustomGradientInputValue: value,
				} )
			}
			hoverBackgroundType={ attributes.postCardHoverBackgroundType }
			setHoverBackgroundType={ ( value ) =>
				setAttributes( { postCardHoverBackgroundType: value } )
			}
			hoverClassicColor={ attributes.postCardHoverClassicColor }
			setHoverClassicColor={ ( value ) =>
				setAttributes( { postCardHoverClassicColor: value } )
			}
			hoverGradientColor={ attributes.postCardHoverGradientColor }
			setHoverGradientColor={ ( value ) =>
				setAttributes( { postCardHoverGradientColor: value } )
			}
			hoverCustomGradientSwitcher={
				attributes.postCardHoverCustomGradientSwitcher
			}
			setHoverCustomGradientSwitcher={ ( value ) =>
				setAttributes( { postCardHoverCustomGradientSwitcher: value } )
			}
			hoverCustomGradientInputValue={
				attributes.postCardHoverCustomGradientInputValue
			}
			setHoverCustomGradientInputValue={ ( value ) =>
				setAttributes( {
					postCardHoverCustomGradientInputValue: value,
				} )
			}
			isBackgroundImage={ false }
		/>

		<>
			<Select2Control
				label={ __( 'Border Style', 'gslider-blocks' ) }
				options={ BORDER_STYLES }
				value={ attributes.postCardBorder }
				onChange={ ( value ) =>
					setAttributes( { postCardBorder: value } )
				}
			/>
			<SwitcherControl
				label={ __( 'Border Color', 'gslider-blocks' ) }
				options={ NORMAL_HOVER }
				value={ attributes.postCardBorderColorSwitcher }
				onChange={ ( value ) =>
					setAttributes( { postCardBorderColorSwitcher: value } )
				}
			/>
			{ attributes.postCardBorderColorSwitcher === 'normal' && (
				<ColorControl
					label={ __( 'Normal Color', 'gslider-blocks' ) }
					color={ attributes.postCardBorderColor }
					onChangeColor={ ( value ) =>
						setAttributes( { postCardBorderColor: value } )
					}
				/>
			) }
			{ attributes.postCardBorderColorSwitcher === 'hover' && (
				<ColorControl
					label={ __( 'Hover Color', 'gslider-blocks' ) }
					color={ attributes.postCardBorderHoverColor }
					onChangeColor={ ( value ) =>
						setAttributes( { postCardBorderHoverColor: value } )
					}
				/>
			) }
			<ResponsiveSpacingControl
				label={ __( 'Border Width', 'gslider-blocks' ) }
				deviceType={ deviceType }
				onChangeDeviceType={ ( value ) =>
					setAttributes( { deviceType: value } )
				}
				units={ attributes.postCardBorderUnits }
				onChangeUnits={ ( value ) =>
					setAttributes( { postCardBorderUnits: value } )
				}
				desktopSpacing={ attributes.postCardBorderDesktop }
				onChangeDesktopSpacing={ ( value ) =>
					setAttributes( { postCardBorderDesktop: value } )
				}
				desktopSpacingStyle={ ( value ) =>
					setAttributes( { postCardBorderDesktopCssStyle: value } )
				}
				tabletSpacing={ attributes.postCardBorderTablet }
				onChangeTabletSpacing={ ( value ) =>
					setAttributes( { postCardBorderTablet: value } )
				}
				tabletSpacingStyle={ ( value ) =>
					setAttributes( { postCardBorderTabletCssStyle: value } )
				}
				mobileSpacing={ attributes.postCardBorderMobile }
				onChangeMobileSpacing={ ( value ) =>
					setAttributes( { postCardBorderMobile: value } )
				}
				mobileSpacingStyle={ ( value ) =>
					setAttributes( { postCardBorderMobileCssStyle: value } )
				}
				isLinked={ attributes.postCardBorderLink }
				onChangeLink={ ( value ) =>
					setAttributes( { postCardBorderLink: value } )
				}
			/>
			<ResponsiveSpacingControl
				label={ __( 'Border Radius', 'gslider-blocks' ) }
				deviceType={ deviceType }
				onChangeDeviceType={ ( value ) =>
					setAttributes( { deviceType: value } )
				}
				units={ attributes.postCardBorderRadiusUnits }
				onChangeUnits={ ( value ) =>
					setAttributes( { postCardBorderRadiusUnits: value } )
				}
				desktopSpacing={ attributes.postCardBorderRadiusDesktop }
				onChangeDesktopSpacing={ ( value ) =>
					setAttributes( { postCardBorderRadiusDesktop: value } )
				}
				desktopSpacingStyle={ ( value ) =>
					setAttributes( {
						postCardBorderRadiusDesktopCssStyle: value,
					} )
				}
				tabletSpacing={ attributes.postCardBorderRadiusTablet }
				onChangeTabletSpacing={ ( value ) =>
					setAttributes( { postCardBorderRadiusTablet: value } )
				}
				tabletSpacingStyle={ ( value ) =>
					setAttributes( {
						postCardBorderRadiusTabletCssStyle: value,
					} )
				}
				mobileSpacing={ attributes.postCardBorderRadiusMobile }
				onChangeMobileSpacing={ ( value ) =>
					setAttributes( { postCardBorderRadiusMobile: value } )
				}
				mobileSpacingStyle={ ( value ) =>
					setAttributes( {
						postCardBorderRadiusMobileCssStyle: value,
					} )
				}
				isLinked={ attributes.postCardBorderRadiusLink }
				onChangeLink={ ( value ) =>
					setAttributes( { postCardBorderRadiusLink: value } )
				}
			/>
		</>

		<>
			<SwitcherControl
				label={ __( 'Box Shadow', 'gslider-blocks' ) }
				options={ NORMAL_HOVER }
				value={ attributes.postCardBoxShadowValuesSwitcher }
				onChange={ ( value ) =>
					setAttributes( { postCardBoxShadowValuesSwitcher: value } )
				}
			/>
			{ attributes.postCardBoxShadowValuesSwitcher === 'normal' && (
				<BoxShadowSettingsControl
					label={ __( 'Normal Shadow', 'gslider-blocks' ) }
					onBoxShadowChange={ ( value ) =>
						setAttributes( { postCardBoxShadowValues: value } )
					}
					initialShadowValue={ attributes.postCardBoxShadowValues }
					onBoxShadowStyleChange={ ( value ) =>
						setAttributes( { postCardBoxShadowCssValue: value } )
					}
				/>
			) }
			{ attributes.postCardBoxShadowValuesSwitcher === 'hover' && (
				<BoxShadowSettingsControl
					label={ __( 'Hover Shadow', 'gslider-blocks' ) }
					onBoxShadowChange={ ( value ) =>
						setAttributes( { postCardBoxShadowHoverValues: value } )
					}
					initialShadowValue={
						attributes.postCardBoxShadowHoverValues
					}
					onBoxShadowStyleChange={ ( value ) =>
						setAttributes( {
							postCardBoxShadowHoverCssValue: value,
						} )
					}
				/>
			) }
		</>
	</PanelBody>
);

export default CardStylePanel;
