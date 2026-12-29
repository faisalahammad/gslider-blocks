/* eslint-disable import/no-unresolved */
import { __ } from '@wordpress/i18n';
import { PanelBody } from '@wordpress/components';
import ColorControl from '@Components/color-control';
import ResponsiveSpacingControl from '@Components/responsive-spacing-control';
import ResponsiveTypographyControl from '@Components/responsive-typography-control';
import SwitcherControl from '@Components/switcher-control';
import { NORMAL_HOVER } from '@Constants';
import type { Device, PanelProps } from '../../types';

/**
 * Style tab: the button of a case.
 *
 * @param props               Component properties.
 * @param props.attributes    Block attributes.
 * @param props.setAttributes Attribute setter.
 * @param props.openPanel     Open panel key.
 * @param props.onTogglePanel Panel toggle callback.
 * @return The panel.
 */
const CaseButtonStylePanel = ( {
	attributes,
	setAttributes,
	openPanel,
	onTogglePanel,
}: PanelProps ) => {
	const deviceType = attributes.deviceType as Device;
	const isHover = attributes.caseButtonColorSwitcher === 'hover';

	return (
		<PanelBody
			title={ __( 'Case Button', 'gslider-blocks' ) }
			opened={ openPanel === 'caseButton' }
			onToggle={ () => onTogglePanel( 'caseButton' ) }
		>
			<SwitcherControl
				label={ __( 'Colors', 'gslider-blocks' ) }
				options={ NORMAL_HOVER }
				value={ isHover ? 'hover' : 'normal' }
				onChange={ ( value: string ) =>
					setAttributes( { caseButtonColorSwitcher: value } )
				}
			/>
			{ isHover ? (
				<>
					<ColorControl
						label={ __( 'Text Hover Color', 'gslider-blocks' ) }
						color={ attributes.caseButtonColorHover }
						onChangeColor={ ( value ) =>
							setAttributes( { caseButtonColorHover: value } )
						}
						defaultColor=""
					/>
					<ColorControl
						label={ __(
							'Background Hover Color',
							'gslider-blocks'
						) }
						color={ attributes.caseButtonBackgroundColorHover }
						onChangeColor={ ( value ) =>
							setAttributes( {
								caseButtonBackgroundColorHover: value,
							} )
						}
						defaultColor=""
					/>
				</>
			) : (
				<>
					<ColorControl
						label={ __( 'Text Color', 'gslider-blocks' ) }
						color={ attributes.caseButtonColor }
						onChangeColor={ ( value ) =>
							setAttributes( { caseButtonColor: value } )
						}
						defaultColor=""
					/>
					<ColorControl
						label={ __( 'Background Color', 'gslider-blocks' ) }
						color={ attributes.caseButtonBackgroundColor }
						onChangeColor={ ( value ) =>
							setAttributes( {
								caseButtonBackgroundColor: value,
							} )
						}
						defaultColor=""
					/>
				</>
			) }
			<ResponsiveTypographyControl
				fontFamily={ attributes.caseButtonFontFamily }
				onChangeFontFamily={ ( value ) =>
					setAttributes( { caseButtonFontFamily: value } )
				}
				fontSize={ attributes.caseButtonFontSize }
				onChangeFontSize={ ( value ) =>
					setAttributes( { caseButtonFontSize: value } )
				}
				fontSizeUnits={ attributes.caseButtonFontSizeUnits }
				onChangeFontSizeUnit={ ( value ) =>
					setAttributes( { caseButtonFontSizeUnits: value } )
				}
				fontWeight={ attributes.caseButtonFontWeight }
				onChangeFontWeight={ ( value ) =>
					setAttributes( { caseButtonFontWeight: value } )
				}
				fontStyle={ attributes.caseButtonFontStyle }
				onChangeFontStyle={ ( value ) =>
					setAttributes( { caseButtonFontStyle: value } )
				}
				textTransform={ attributes.caseButtonTextTransform }
				onChangeTextTransform={ ( value ) =>
					setAttributes( { caseButtonTextTransform: value } )
				}
				textDecoration={ attributes.caseButtonTextDecoration }
				onChangeTextDecoration={ ( value ) =>
					setAttributes( { caseButtonTextDecoration: value } )
				}
				lineHeight={ attributes.caseButtonLineHeight }
				onChangeLineHeight={ ( value ) =>
					setAttributes( { caseButtonLineHeight: value } )
				}
				lineHeightUnits={ attributes.caseButtonLineHeightUnits }
				onChangeLineHeightUnit={ ( value ) =>
					setAttributes( { caseButtonLineHeightUnits: value } )
				}
				letterSpacing={ attributes.caseButtonLetterSpacing }
				onChangeLetterSpacing={ ( value ) =>
					setAttributes( { caseButtonLetterSpacing: value } )
				}
				letterSpacingUnits={ attributes.caseButtonLetterSpacingUnits }
				onChangeLetterSpacingUnit={ ( value ) =>
					setAttributes( { caseButtonLetterSpacingUnits: value } )
				}
				wordSpacing={ attributes.caseButtonWordSpacing }
				onChangeWordSpacing={ ( value ) =>
					setAttributes( { caseButtonWordSpacing: value } )
				}
				wordSpacingUnits={ attributes.caseButtonWordSpacingUnits }
				onChangeWordSpacingUnit={ ( value ) =>
					setAttributes( { caseButtonWordSpacingUnits: value } )
				}
				deviceType={ deviceType }
			/>
			<ResponsiveSpacingControl
				label={ __( 'Padding', 'gslider-blocks' ) }
				deviceType={ deviceType }
				units={ attributes.caseButtonPaddingUnits }
				onChangeUnits={ ( value ) =>
					setAttributes( { caseButtonPaddingUnits: value } )
				}
				desktopSpacing={ attributes.caseButtonPaddingDesktop }
				onChangeDesktopSpacing={ ( value ) =>
					setAttributes( { caseButtonPaddingDesktop: value } )
				}
				desktopSpacingStyle={ ( value ) =>
					setAttributes( { caseButtonPaddingDesktopCssStyle: value } )
				}
				tabletSpacing={ attributes.caseButtonPaddingTablet }
				onChangeTabletSpacing={ ( value ) =>
					setAttributes( { caseButtonPaddingTablet: value } )
				}
				tabletSpacingStyle={ ( value ) =>
					setAttributes( { caseButtonPaddingTabletCssStyle: value } )
				}
				mobileSpacing={ attributes.caseButtonPaddingMobile }
				onChangeMobileSpacing={ ( value ) =>
					setAttributes( { caseButtonPaddingMobile: value } )
				}
				mobileSpacingStyle={ ( value ) =>
					setAttributes( { caseButtonPaddingMobileCssStyle: value } )
				}
				isLinked={ attributes.caseButtonPaddingLink }
				onChangeLink={ ( value ) =>
					setAttributes( { caseButtonPaddingLink: value } )
				}
			/>
		</PanelBody>
	);
};

export default CaseButtonStylePanel;
