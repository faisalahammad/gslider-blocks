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
 * Style inspector panel for post author name visibility, typography, colors, and spacing.
 *
 * @param {Object}   props               Component properties.
 * @param {Object}   props.attributes    Current block attributes.
 * @param {Function} props.setAttributes Block attribute setter callback.
 * @param {string}   props.deviceType    Active responsive viewport.
 * @param {boolean}  props.isOpen        Whether panel is expanded.
 * @param {Function} props.onToggle      Panel toggle callback.
 * @return {Element} Author name style panel element.
 */
const AuthorNameStylePanel = ( {
	attributes,
	setAttributes,
	deviceType,
	isOpen,
	onToggle,
} ) => {
	const { showMetaAuthor } = attributes;

	return (
		<PanelBody
			title={ __( 'Author Name', 'gslider-blocks' ) }
			opened={ isOpen }
			onToggle={ onToggle }
		>
			<ResponsiveToggleControl
				label={ __( 'Show Author Name', 'gslider-blocks' ) }
				toggleValue={ showMetaAuthor }
				setToggleValue={ ( value ) =>
					setAttributes( { showMetaAuthor: value } )
				}
				deviceType={ deviceType }
				setAttributes={ setAttributes }
			/>
			{ ( showMetaAuthor?.[ deviceType ] ?? true ) && (
				<>
					<ResponsiveTypographyControl
						fontFamily={ attributes.authorNameFontFamily }
						onChangeFontFamily={ ( value ) =>
							setAttributes( { authorNameFontFamily: value } )
						}
						fontSize={ attributes.authorNameFontSize }
						onChangeFontSize={ ( value ) =>
							setAttributes( { authorNameFontSize: value } )
						}
						fontSizeUnits={ attributes.authorNameFontSizeUnits }
						onChangeFontSizeUnit={ ( value ) =>
							setAttributes( { authorNameFontSizeUnits: value } )
						}
						fontWeight={ attributes.authorNameFontWeight }
						onChangeFontWeight={ ( value ) =>
							setAttributes( { authorNameFontWeight: value } )
						}
						fontStyle={ attributes.authorNameFontStyle }
						onChangeFontStyle={ ( value ) =>
							setAttributes( { authorNameFontStyle: value } )
						}
						textTransform={ attributes.authorNameTextTransform }
						onChangeTextTransform={ ( value ) =>
							setAttributes( { authorNameTextTransform: value } )
						}
						textDecoration={ attributes.authorNameTextDecoration }
						onChangeTextDecoration={ ( value ) =>
							setAttributes( { authorNameTextDecoration: value } )
						}
						lineHeight={ attributes.authorNameLineHeight }
						onChangeLineHeight={ ( value ) =>
							setAttributes( { authorNameLineHeight: value } )
						}
						lineHeightUnits={ attributes.authorNameLineHeightUnits }
						onChangeLineHeightUnit={ ( value ) =>
							setAttributes( {
								authorNameLineHeightUnits: value,
							} )
						}
						letterSpacing={ attributes.authorNameLetterSpacing }
						onChangeLetterSpacing={ ( value ) =>
							setAttributes( { authorNameLetterSpacing: value } )
						}
						letterSpacingUnits={
							attributes.authorNameLetterSpacingUnits
						}
						onChangeLetterSpacingUnit={ ( value ) =>
							setAttributes( {
								authorNameLetterSpacingUnits: value,
							} )
						}
						wordSpacing={ attributes.authorNameWordSpacing }
						onChangeWordSpacing={ ( value ) =>
							setAttributes( { authorNameWordSpacing: value } )
						}
						wordSpacingUnits={
							attributes.authorNameWordSpacingUnits
						}
						onChangeWordSpacingUnit={ ( value ) =>
							setAttributes( {
								authorNameWordSpacingUnits: value,
							} )
						}
						deviceType={ deviceType }
					/>

					<>
						<SwitcherControl
							label={ __( 'Color', 'gslider-blocks' ) }
							options={ NORMAL_HOVER }
							value={ attributes.authorNameColorSwitcher }
							onChange={ ( value ) =>
								setAttributes( {
									authorNameColorSwitcher: value,
								} )
							}
						/>
						{ attributes.authorNameColorSwitcher === 'normal' && (
							<ColorControl
								label={ __( 'Normal Color', 'gslider-blocks' ) }
								color={ attributes.authorNameColor }
								onChangeColor={ ( value ) =>
									setAttributes( { authorNameColor: value } )
								}
								defaultColor=""
							/>
						) }
						{ attributes.authorNameColorSwitcher === 'hover' && (
							<ColorControl
								label={ __( 'Hover Color', 'gslider-blocks' ) }
								color={ attributes.authorNameColorHover }
								onChangeColor={ ( value ) =>
									setAttributes( {
										authorNameColorHover: value,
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
						units={ attributes.authorNameMarginUnits }
						onChangeUnits={ ( value ) =>
							setAttributes( { authorNameMarginUnits: value } )
						}
						desktopSpacing={ attributes.authorNameDesktopMargin }
						onChangeDesktopSpacing={ ( value ) =>
							setAttributes( { authorNameDesktopMargin: value } )
						}
						desktopSpacingStyle={ ( value ) =>
							setAttributes( {
								authorNameDesktopMarginCssStyle: value,
							} )
						}
						tabletSpacing={ attributes.authorNameTabletMargin }
						onChangeTabletSpacing={ ( value ) =>
							setAttributes( { authorNameTabletMargin: value } )
						}
						tabletSpacingStyle={ ( value ) =>
							setAttributes( {
								authorNameTabletMarginCssStyle: value,
							} )
						}
						mobileSpacing={ attributes.authorNameMobileMargin }
						onChangeMobileSpacing={ ( value ) =>
							setAttributes( { authorNameMobileMargin: value } )
						}
						mobileSpacingStyle={ ( value ) =>
							setAttributes( {
								authorNameMobileMarginCssStyle: value,
							} )
						}
						isLinked={ attributes.authorNameMarginLink }
						onChangeLink={ ( value ) =>
							setAttributes( { authorNameMarginLink: value } )
						}
					/>

					<ResponsiveSpacingControl
						label={ __( 'Padding', 'gslider-blocks' ) }
						deviceType={ deviceType }
						onChangeDeviceType={ ( value ) =>
							setAttributes( { deviceType: value } )
						}
						units={ attributes.authorNamePaddingUnits }
						onChangeUnits={ ( value ) =>
							setAttributes( { authorNamePaddingUnits: value } )
						}
						desktopSpacing={ attributes.authorNameDesktopPadding }
						onChangeDesktopSpacing={ ( value ) =>
							setAttributes( { authorNameDesktopPadding: value } )
						}
						desktopSpacingStyle={ ( value ) =>
							setAttributes( {
								authorNameDesktopPaddingCssStyle: value,
							} )
						}
						tabletSpacing={ attributes.authorNameTabletPadding }
						onChangeTabletSpacing={ ( value ) =>
							setAttributes( { authorNameTabletPadding: value } )
						}
						tabletSpacingStyle={ ( value ) =>
							setAttributes( {
								authorNameTabletPaddingCssStyle: value,
							} )
						}
						mobileSpacing={ attributes.authorNameMobilePadding }
						onChangeMobileSpacing={ ( value ) =>
							setAttributes( { authorNameMobilePadding: value } )
						}
						mobileSpacingStyle={ ( value ) =>
							setAttributes( {
								authorNameMobilePaddingCssStyle: value,
							} )
						}
						isLinked={ attributes.authorNamePaddingLink }
						onChangeLink={ ( value ) =>
							setAttributes( { authorNamePaddingLink: value } )
						}
					/>
				</>
			) }
		</PanelBody>
	);
};

export default AuthorNameStylePanel;
