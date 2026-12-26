/* eslint-disable import/no-unresolved */
import { __ } from '@wordpress/i18n';
import { PanelBody } from '@wordpress/components';
import { NORMAL_HOVER } from '@Constants';
import SwitcherControl from '@Components/switcher-control';
import ColorControl from '@Components/color-control';
import ResponsiveTypographyControl from '@Components/responsive-typography-control';
import type { PanelProps } from '../../types';

/**
 * Styles tab: the panel that styles the buttons of the slides.
 *
 * @param props               Component properties.
 * @param props.attributes    Block attributes.
 * @param props.setAttributes Attribute setter.
 * @param props.openPanels    The open panel of each tab.
 * @param props.togglePanel   Opens or closes a panel.
 * @return The panel.
 */
const ButtonStylePanel = ( {
	attributes,
	setAttributes,
	openPanels,
	togglePanel,
}: PanelProps ) => {
	const {
		deviceType,
		imageButtonFontFamily,
		imageButtonFontSize,
		imageButtonFontSizeUnits,
		imageButtonFontWeight,
		imageButtonFontStyle,
		imageButtonTextTransform,
		imageButtonTextDecoration,
		imageButtonLineHeight,
		imageButtonLineHeightUnits,
		imageButtonLetterSpacing,
		imageButtonLetterSpacingUnits,
		imageButtonWordSpacing,
		imageButtonWordSpacingUnits,
		imageButtonColorSwitcher,
		imageButtonColor,
		imageButtonColorHover,
		imageButtonBgColor,
		imageButtonBgColorHover,
	} = attributes;

	return (
		<PanelBody
			title={ __( 'Slide Button', 'gslider-blocks' ) }
			opened={ openPanels.styles === 'slide-button' }
			onToggle={ () => togglePanel( 'styles', 'slide-button' ) }
		>
			<ResponsiveTypographyControl
				fontFamily={ imageButtonFontFamily }
				onChangeFontFamily={ ( value ) =>
					setAttributes( { imageButtonFontFamily: value } )
				}
				fontSize={ imageButtonFontSize }
				onChangeFontSize={ ( value ) =>
					setAttributes( { imageButtonFontSize: value } )
				}
				fontSizeUnits={ imageButtonFontSizeUnits }
				onChangeFontSizeUnit={ ( value ) =>
					setAttributes( {
						imageButtonFontSizeUnits: value,
					} )
				}
				fontWeight={ imageButtonFontWeight }
				onChangeFontWeight={ ( value ) =>
					setAttributes( { imageButtonFontWeight: value } )
				}
				fontStyle={ imageButtonFontStyle }
				onChangeFontStyle={ ( value ) =>
					setAttributes( { imageButtonFontStyle: value } )
				}
				textTransform={ imageButtonTextTransform }
				onChangeTextTransform={ ( value ) =>
					setAttributes( {
						imageButtonTextTransform: value,
					} )
				}
				textDecoration={ imageButtonTextDecoration }
				onChangeTextDecoration={ ( value ) =>
					setAttributes( {
						imageButtonTextDecoration: value,
					} )
				}
				lineHeight={ imageButtonLineHeight }
				onChangeLineHeight={ ( value ) =>
					setAttributes( { imageButtonLineHeight: value } )
				}
				lineHeightUnits={ imageButtonLineHeightUnits }
				onChangeLineHeightUnit={ ( value ) =>
					setAttributes( {
						imageButtonLineHeightUnits: value,
					} )
				}
				letterSpacing={ imageButtonLetterSpacing }
				onChangeLetterSpacing={ ( value ) =>
					setAttributes( {
						imageButtonLetterSpacing: value,
					} )
				}
				letterSpacingUnits={ imageButtonLetterSpacingUnits }
				onChangeLetterSpacingUnit={ ( value ) =>
					setAttributes( {
						imageButtonLetterSpacingUnits: value,
					} )
				}
				wordSpacing={ imageButtonWordSpacing }
				onChangeWordSpacing={ ( value ) =>
					setAttributes( { imageButtonWordSpacing: value } )
				}
				wordSpacingUnits={ imageButtonWordSpacingUnits }
				onChangeWordSpacingUnit={ ( value ) =>
					setAttributes( {
						imageButtonWordSpacingUnits: value,
					} )
				}
				deviceType={ deviceType }
			/>

			<SwitcherControl
				label={ __( 'Color', 'gslider-blocks' ) }
				options={ NORMAL_HOVER }
				value={ imageButtonColorSwitcher }
				onChange={ ( value ) =>
					setAttributes( { imageButtonColorSwitcher: value } )
				}
				help={ __(
					'Keep a contrast of at least 4.5:1 between the text and the background, so that everyone can read the button.',
					'gslider-blocks'
				) }
			/>

			{ imageButtonColorSwitcher === 'normal' && (
				<>
					<ColorControl
						label={ __( 'Text Color', 'gslider-blocks' ) }
						color={ imageButtonColor }
						onChangeColor={ ( value ) =>
							setAttributes( { imageButtonColor: value } )
						}
						defaultColor=""
					/>
					<ColorControl
						label={ __( 'Background Color', 'gslider-blocks' ) }
						color={ imageButtonBgColor }
						onChangeColor={ ( value ) =>
							setAttributes( { imageButtonBgColor: value } )
						}
						defaultColor=""
					/>
				</>
			) }

			{ imageButtonColorSwitcher === 'hover' && (
				<>
					<ColorControl
						label={ __( 'Text Color', 'gslider-blocks' ) }
						color={ imageButtonColorHover }
						onChangeColor={ ( value ) =>
							setAttributes( { imageButtonColorHover: value } )
						}
						defaultColor=""
					/>
					<ColorControl
						label={ __( 'Background Color', 'gslider-blocks' ) }
						color={ imageButtonBgColorHover }
						onChangeColor={ ( value ) =>
							setAttributes( { imageButtonBgColorHover: value } )
						}
						defaultColor=""
					/>
				</>
			) }
		</PanelBody>
	);
};

export default ButtonStylePanel;
