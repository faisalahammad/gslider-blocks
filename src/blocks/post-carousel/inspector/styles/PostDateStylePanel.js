/* eslint-disable import/no-unresolved */
import { __ } from '@wordpress/i18n';
import { PanelBody } from '@wordpress/components';
import ResponsiveToggleControl from '@Components/responsive-toggle-control';
import ResponsiveTypographyControl from '@Components/responsive-typography-control';
import SwitcherControl from '@Components/switcher-control';
import ColorControl from '@Components/color-control';
import ResponsiveSpacingControl from '@Components/responsive-spacing-control';
import { NORMAL_HOVER } from '@Constants';

/**
 * Style inspector panel for post publish date visibility, typography, colors, and spacing.
 *
 * @param {Object}   props               Component properties.
 * @param {Object}   props.attributes    Current block attributes.
 * @param {Function} props.setAttributes Block attribute setter callback.
 * @param {string}   props.deviceType    Active responsive viewport.
 * @param {boolean}  props.isOpen        Whether panel is expanded.
 * @param {Function} props.onToggle      Panel toggle callback.
 * @return {Element} Post date style panel element.
 */
const PostDateStylePanel = ( {
	attributes,
	setAttributes,
	deviceType,
	isOpen,
	onToggle,
} ) => {
	const { showMetaDate } = attributes;

	return (
		<PanelBody
			title={ __( 'Post Date', 'gslider-blocks' ) }
			opened={ isOpen }
			onToggle={ onToggle }
		>
			<ResponsiveToggleControl
				label={ __( 'Show Date', 'gslider-blocks' ) }
				toggleValue={ showMetaDate }
				setToggleValue={ ( value ) =>
					setAttributes( { showMetaDate: value } )
				}
				deviceType={ deviceType }
				setAttributes={ setAttributes }
			/>
			{ ( showMetaDate?.[ deviceType ] ?? true ) && (
				<>
					<ResponsiveTypographyControl
						fontFamily={ attributes.postDateFontFamily }
						onChangeFontFamily={ ( value ) =>
							setAttributes( { postDateFontFamily: value } )
						}
						fontSize={ attributes.postDateFontSize }
						onChangeFontSize={ ( value ) =>
							setAttributes( { postDateFontSize: value } )
						}
						fontSizeUnits={ attributes.postDateFontSizeUnits }
						onChangeFontSizeUnit={ ( value ) =>
							setAttributes( { postDateFontSizeUnits: value } )
						}
						fontWeight={ attributes.postDateFontWeight }
						onChangeFontWeight={ ( value ) =>
							setAttributes( { postDateFontWeight: value } )
						}
						fontStyle={ attributes.postDateFontStyle }
						onChangeFontStyle={ ( value ) =>
							setAttributes( { postDateFontStyle: value } )
						}
						textTransform={ attributes.postDateTextTransform }
						onChangeTextTransform={ ( value ) =>
							setAttributes( { postDateTextTransform: value } )
						}
						textDecoration={ attributes.postDateTextDecoration }
						onChangeTextDecoration={ ( value ) =>
							setAttributes( { postDateTextDecoration: value } )
						}
						lineHeight={ attributes.postDateLineHeight }
						onChangeLineHeight={ ( value ) =>
							setAttributes( { postDateLineHeight: value } )
						}
						lineHeightUnits={ attributes.postDateLineHeightUnits }
						onChangeLineHeightUnit={ ( value ) =>
							setAttributes( { postDateLineHeightUnits: value } )
						}
						letterSpacing={ attributes.postDateLetterSpacing }
						onChangeLetterSpacing={ ( value ) =>
							setAttributes( { postDateLetterSpacing: value } )
						}
						letterSpacingUnits={
							attributes.postDateLetterSpacingUnits
						}
						onChangeLetterSpacingUnit={ ( value ) =>
							setAttributes( {
								postDateLetterSpacingUnits: value,
							} )
						}
						wordSpacing={ attributes.postDateWordSpacing }
						onChangeWordSpacing={ ( value ) =>
							setAttributes( { postDateWordSpacing: value } )
						}
						wordSpacingUnits={ attributes.postDateWordSpacingUnits }
						onChangeWordSpacingUnit={ ( value ) =>
							setAttributes( { postDateWordSpacingUnits: value } )
						}
						deviceType={ deviceType }
						onChangeDeviceType={ ( value ) =>
							setAttributes( { deviceType: value } )
						}
					/>

					<>
						<SwitcherControl
							label={ __( 'Color', 'gslider-blocks' ) }
							options={ NORMAL_HOVER }
							value={ attributes.postDateColorSwitcher }
							onChange={ ( value ) =>
								setAttributes( {
									postDateColorSwitcher: value,
								} )
							}
						/>
						{ attributes.postDateColorSwitcher === 'normal' && (
							<ColorControl
								label={ __( 'Normal Color', 'gslider-blocks' ) }
								color={ attributes.postDateColor }
								onChangeColor={ ( value ) =>
									setAttributes( { postDateColor: value } )
								}
								defaultColor=""
							/>
						) }
						{ attributes.postDateColorSwitcher === 'hover' && (
							<ColorControl
								label={ __( 'Hover Color', 'gslider-blocks' ) }
								color={ attributes.postDateColorHover }
								onChangeColor={ ( value ) =>
									setAttributes( {
										postDateColorHover: value,
									} )
								}
								defaultColor=""
							/>
						) }
					</>

					<ResponsiveSpacingControl
						label={ __( 'Margin', 'gslider-blocks' ) }
						deviceType={ deviceType }
						onChangeDeviceType={ ( value ) =>
							setAttributes( { deviceType: value } )
						}
						units={ attributes.postDateMarginUnits }
						onChangeUnits={ ( value ) =>
							setAttributes( { postDateMarginUnits: value } )
						}
						desktopSpacing={ attributes.postDateDesktopMargin }
						onChangeDesktopSpacing={ ( value ) =>
							setAttributes( { postDateDesktopMargin: value } )
						}
						desktopSpacingStyle={ ( value ) =>
							setAttributes( {
								postDateDesktopMarginCssStyle: value,
							} )
						}
						tabletSpacing={ attributes.postDateTabletMargin }
						onChangeTabletSpacing={ ( value ) =>
							setAttributes( { postDateTabletMargin: value } )
						}
						tabletSpacingStyle={ ( value ) =>
							setAttributes( {
								postDateTabletMarginCssStyle: value,
							} )
						}
						mobileSpacing={ attributes.postDateMobileMargin }
						onChangeMobileSpacing={ ( value ) =>
							setAttributes( { postDateMobileMargin: value } )
						}
						mobileSpacingStyle={ ( value ) =>
							setAttributes( {
								postDateMobileMarginCssStyle: value,
							} )
						}
						isLinked={ attributes.postDateMarginLink }
						onChangeLink={ ( value ) =>
							setAttributes( { postDateMarginLink: value } )
						}
					/>

					<ResponsiveSpacingControl
						label={ __( 'Padding', 'gslider-blocks' ) }
						deviceType={ deviceType }
						onChangeDeviceType={ ( value ) =>
							setAttributes( { deviceType: value } )
						}
						units={ attributes.postDatePaddingUnits }
						onChangeUnits={ ( value ) =>
							setAttributes( { postDatePaddingUnits: value } )
						}
						desktopSpacing={ attributes.postDateDesktopPadding }
						onChangeDesktopSpacing={ ( value ) =>
							setAttributes( { postDateDesktopPadding: value } )
						}
						desktopSpacingStyle={ ( value ) =>
							setAttributes( {
								postDateDesktopPaddingCssStyle: value,
							} )
						}
						tabletSpacing={ attributes.postDateTabletPadding }
						onChangeTabletSpacing={ ( value ) =>
							setAttributes( { postDateTabletPadding: value } )
						}
						tabletSpacingStyle={ ( value ) =>
							setAttributes( {
								postDateTabletPaddingCssStyle: value,
							} )
						}
						mobileSpacing={ attributes.postDateMobilePadding }
						onChangeMobileSpacing={ ( value ) =>
							setAttributes( { postDateMobilePadding: value } )
						}
						mobileSpacingStyle={ ( value ) =>
							setAttributes( {
								postDateMobilePaddingCssStyle: value,
							} )
						}
						isLinked={ attributes.postDatePaddingLink }
						onChangeLink={ ( value ) =>
							setAttributes( { postDatePaddingLink: value } )
						}
					/>
				</>
			) }
		</PanelBody>
	);
};

export default PostDateStylePanel;
