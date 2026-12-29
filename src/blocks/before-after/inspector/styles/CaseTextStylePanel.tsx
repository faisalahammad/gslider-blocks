/* eslint-disable import/no-unresolved */
import { __ } from '@wordpress/i18n';
import { PanelBody } from '@wordpress/components';
import ColorControl from '@Components/color-control';
import ResponsiveAlignmentControl from '@Components/responsive-alignment-control';
import ResponsiveTypographyControl from '@Components/responsive-typography-control';
import { TEXT_ALIGN } from '@Constants';
import { contentLayout } from '../../caseLayout';
import type { Device, PanelProps } from '../../types';

/**
 * Style tab: how the content of a case is aligned, and its title, text and
 * details.
 *
 * @param props               Component properties.
 * @param props.attributes    Block attributes.
 * @param props.setAttributes Attribute setter.
 * @param props.openPanel     Open panel key.
 * @param props.onTogglePanel Panel toggle callback.
 * @return The panel.
 */
const CaseTextStylePanel = ( {
	attributes,
	setAttributes,
	openPanel,
	onTogglePanel,
}: PanelProps ) => {
	const deviceType = attributes.deviceType as Device;

	/* The typography controls all have the same label, so a group has the name. */
	return (
		<PanelBody
			title={ __( 'Case Text', 'gslider-blocks' ) }
			opened={ openPanel === 'caseText' }
			onToggle={ () => onTogglePanel( 'caseText' ) }
		>
			<ResponsiveAlignmentControl
				label={ __( 'Text Alignment', 'gslider-blocks' ) }
				options={ TEXT_ALIGN }
				alignmentValue={ attributes.caseContentAlign }
				setAlignmentValue={ ( value ) =>
					setAttributes( { caseContentAlign: value } )
				}
				deviceType={ deviceType }
				// The control sets an attribute that this block does not have.
				setAttributes={ () => {} }
			/>
			<div role="group" aria-label={ __( 'Title', 'gslider-blocks' ) }>
				<ColorControl
					label={ __( 'Title Color', 'gslider-blocks' ) }
					color={ attributes.caseTitleColor }
					onChangeColor={ ( value ) =>
						setAttributes( { caseTitleColor: value } )
					}
					defaultColor=""
				/>
				<ResponsiveTypographyControl
					fontFamily={ attributes.caseTitleFontFamily }
					onChangeFontFamily={ ( value ) =>
						setAttributes( { caseTitleFontFamily: value } )
					}
					fontSize={ attributes.caseTitleFontSize }
					onChangeFontSize={ ( value ) =>
						setAttributes( { caseTitleFontSize: value } )
					}
					fontSizeUnits={ attributes.caseTitleFontSizeUnits }
					onChangeFontSizeUnit={ ( value ) =>
						setAttributes( { caseTitleFontSizeUnits: value } )
					}
					fontWeight={ attributes.caseTitleFontWeight }
					onChangeFontWeight={ ( value ) =>
						setAttributes( { caseTitleFontWeight: value } )
					}
					fontStyle={ attributes.caseTitleFontStyle }
					onChangeFontStyle={ ( value ) =>
						setAttributes( { caseTitleFontStyle: value } )
					}
					textTransform={ attributes.caseTitleTextTransform }
					onChangeTextTransform={ ( value ) =>
						setAttributes( { caseTitleTextTransform: value } )
					}
					textDecoration={ attributes.caseTitleTextDecoration }
					onChangeTextDecoration={ ( value ) =>
						setAttributes( { caseTitleTextDecoration: value } )
					}
					lineHeight={ attributes.caseTitleLineHeight }
					onChangeLineHeight={ ( value ) =>
						setAttributes( { caseTitleLineHeight: value } )
					}
					lineHeightUnits={ attributes.caseTitleLineHeightUnits }
					onChangeLineHeightUnit={ ( value ) =>
						setAttributes( { caseTitleLineHeightUnits: value } )
					}
					letterSpacing={ attributes.caseTitleLetterSpacing }
					onChangeLetterSpacing={ ( value ) =>
						setAttributes( { caseTitleLetterSpacing: value } )
					}
					letterSpacingUnits={
						attributes.caseTitleLetterSpacingUnits
					}
					onChangeLetterSpacingUnit={ ( value ) =>
						setAttributes( { caseTitleLetterSpacingUnits: value } )
					}
					wordSpacing={ attributes.caseTitleWordSpacing }
					onChangeWordSpacing={ ( value ) =>
						setAttributes( { caseTitleWordSpacing: value } )
					}
					wordSpacingUnits={ attributes.caseTitleWordSpacingUnits }
					onChangeWordSpacingUnit={ ( value ) =>
						setAttributes( { caseTitleWordSpacingUnits: value } )
					}
					deviceType={ deviceType }
				/>
			</div>
			<div role="group" aria-label={ __( 'Text', 'gslider-blocks' ) }>
				<ColorControl
					label={ __( 'Text Color', 'gslider-blocks' ) }
					color={ attributes.caseTextColor }
					onChangeColor={ ( value ) =>
						setAttributes( { caseTextColor: value } )
					}
					defaultColor=""
				/>
				<ResponsiveTypographyControl
					fontFamily={ attributes.caseTextFontFamily }
					onChangeFontFamily={ ( value ) =>
						setAttributes( { caseTextFontFamily: value } )
					}
					fontSize={ attributes.caseTextFontSize }
					onChangeFontSize={ ( value ) =>
						setAttributes( { caseTextFontSize: value } )
					}
					fontSizeUnits={ attributes.caseTextFontSizeUnits }
					onChangeFontSizeUnit={ ( value ) =>
						setAttributes( { caseTextFontSizeUnits: value } )
					}
					fontWeight={ attributes.caseTextFontWeight }
					onChangeFontWeight={ ( value ) =>
						setAttributes( { caseTextFontWeight: value } )
					}
					fontStyle={ attributes.caseTextFontStyle }
					onChangeFontStyle={ ( value ) =>
						setAttributes( { caseTextFontStyle: value } )
					}
					textTransform={ attributes.caseTextTextTransform }
					onChangeTextTransform={ ( value ) =>
						setAttributes( { caseTextTextTransform: value } )
					}
					textDecoration={ attributes.caseTextTextDecoration }
					onChangeTextDecoration={ ( value ) =>
						setAttributes( { caseTextTextDecoration: value } )
					}
					lineHeight={ attributes.caseTextLineHeight }
					onChangeLineHeight={ ( value ) =>
						setAttributes( { caseTextLineHeight: value } )
					}
					lineHeightUnits={ attributes.caseTextLineHeightUnits }
					onChangeLineHeightUnit={ ( value ) =>
						setAttributes( { caseTextLineHeightUnits: value } )
					}
					letterSpacing={ attributes.caseTextLetterSpacing }
					onChangeLetterSpacing={ ( value ) =>
						setAttributes( { caseTextLetterSpacing: value } )
					}
					letterSpacingUnits={ attributes.caseTextLetterSpacingUnits }
					onChangeLetterSpacingUnit={ ( value ) =>
						setAttributes( { caseTextLetterSpacingUnits: value } )
					}
					wordSpacing={ attributes.caseTextWordSpacing }
					onChangeWordSpacing={ ( value ) =>
						setAttributes( { caseTextWordSpacing: value } )
					}
					wordSpacingUnits={ attributes.caseTextWordSpacingUnits }
					onChangeWordSpacingUnit={ ( value ) =>
						setAttributes( { caseTextWordSpacingUnits: value } )
					}
					deviceType={ deviceType }
				/>
			</div>
			{ /* A hero does not show them. */ }
			{ contentLayout( attributes ) !== 'hero' && (
				<div
					role="group"
					aria-label={ __( 'Details', 'gslider-blocks' ) }
				>
					<ColorControl
						label={ __( 'Details Color', 'gslider-blocks' ) }
						color={ attributes.caseDetailsColor }
						onChangeColor={ ( value ) =>
							setAttributes( { caseDetailsColor: value } )
						}
						defaultColor=""
					/>
					<ResponsiveTypographyControl
						fontFamily={ attributes.caseDetailsFontFamily }
						onChangeFontFamily={ ( value ) =>
							setAttributes( { caseDetailsFontFamily: value } )
						}
						fontSize={ attributes.caseDetailsFontSize }
						onChangeFontSize={ ( value ) =>
							setAttributes( { caseDetailsFontSize: value } )
						}
						fontSizeUnits={ attributes.caseDetailsFontSizeUnits }
						onChangeFontSizeUnit={ ( value ) =>
							setAttributes( { caseDetailsFontSizeUnits: value } )
						}
						fontWeight={ attributes.caseDetailsFontWeight }
						onChangeFontWeight={ ( value ) =>
							setAttributes( { caseDetailsFontWeight: value } )
						}
						fontStyle={ attributes.caseDetailsFontStyle }
						onChangeFontStyle={ ( value ) =>
							setAttributes( { caseDetailsFontStyle: value } )
						}
						textTransform={ attributes.caseDetailsTextTransform }
						onChangeTextTransform={ ( value ) =>
							setAttributes( { caseDetailsTextTransform: value } )
						}
						textDecoration={ attributes.caseDetailsTextDecoration }
						onChangeTextDecoration={ ( value ) =>
							setAttributes( {
								caseDetailsTextDecoration: value,
							} )
						}
						lineHeight={ attributes.caseDetailsLineHeight }
						onChangeLineHeight={ ( value ) =>
							setAttributes( { caseDetailsLineHeight: value } )
						}
						lineHeightUnits={
							attributes.caseDetailsLineHeightUnits
						}
						onChangeLineHeightUnit={ ( value ) =>
							setAttributes( {
								caseDetailsLineHeightUnits: value,
							} )
						}
						letterSpacing={ attributes.caseDetailsLetterSpacing }
						onChangeLetterSpacing={ ( value ) =>
							setAttributes( { caseDetailsLetterSpacing: value } )
						}
						letterSpacingUnits={
							attributes.caseDetailsLetterSpacingUnits
						}
						onChangeLetterSpacingUnit={ ( value ) =>
							setAttributes( {
								caseDetailsLetterSpacingUnits: value,
							} )
						}
						wordSpacing={ attributes.caseDetailsWordSpacing }
						onChangeWordSpacing={ ( value ) =>
							setAttributes( { caseDetailsWordSpacing: value } )
						}
						wordSpacingUnits={
							attributes.caseDetailsWordSpacingUnits
						}
						onChangeWordSpacingUnit={ ( value ) =>
							setAttributes( {
								caseDetailsWordSpacingUnits: value,
							} )
						}
						deviceType={ deviceType }
					/>
				</div>
			) }
		</PanelBody>
	);
};

export default CaseTextStylePanel;
