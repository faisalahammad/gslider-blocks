/* eslint-disable import/no-unresolved */
import { __ } from '@wordpress/i18n';
import { PanelBody } from '@wordpress/components';
import ColorControl from '@Components/color-control';
import ResponsiveAlignmentControl from '@Components/responsive-alignment-control';
import ResponsiveTypographyControl from '@Components/responsive-typography-control';
import { HORIZONTAL_ALIGN } from '@Constants';
import type { Device, PanelProps } from '../../types';

/**
 * Style tab: the row of buttons over a grid.
 *
 * @param props               Component properties.
 * @param props.attributes    Block attributes.
 * @param props.setAttributes Attribute setter.
 * @param props.openPanel     Open panel key.
 * @param props.onTogglePanel Panel toggle callback.
 * @return The panel.
 */
const CategoryFilterStylePanel = ( {
	attributes,
	setAttributes,
	openPanel,
	onTogglePanel,
}: PanelProps ) => {
	const deviceType = attributes.deviceType as Device;

	return (
		<PanelBody
			title={ __( 'Category Filter', 'gslider-blocks' ) }
			opened={ openPanel === 'categoryFilter' }
			onToggle={ () => onTogglePanel( 'categoryFilter' ) }
		>
			<ResponsiveAlignmentControl
				label={ __( 'Alignment', 'gslider-blocks' ) }
				options={ HORIZONTAL_ALIGN }
				alignmentValue={ attributes.filterAlign }
				setAlignmentValue={ ( value ) =>
					setAttributes( { filterAlign: value } )
				}
				deviceType={ deviceType }
				// The control also writes a name of its own, which is no attribute.
				setAttributes={ () => {} }
			/>
			<ColorControl
				label={ __( 'Text Color', 'gslider-blocks' ) }
				color={ attributes.filterButtonColor }
				onChangeColor={ ( value ) =>
					setAttributes( { filterButtonColor: value ?? '' } )
				}
				defaultColor=""
			/>
			<ColorControl
				label={ __( 'Background Color', 'gslider-blocks' ) }
				color={ attributes.filterButtonBackgroundColor }
				onChangeColor={ ( value ) =>
					setAttributes( {
						filterButtonBackgroundColor: value ?? '',
					} )
				}
				defaultColor=""
			/>
			<ColorControl
				label={ __( 'Active Text Color', 'gslider-blocks' ) }
				color={ attributes.filterButtonActiveColor }
				onChangeColor={ ( value ) =>
					setAttributes( { filterButtonActiveColor: value ?? '' } )
				}
				defaultColor=""
			/>
			<ColorControl
				label={ __( 'Active Background Color', 'gslider-blocks' ) }
				color={ attributes.filterButtonActiveBackgroundColor }
				onChangeColor={ ( value ) =>
					setAttributes( {
						filterButtonActiveBackgroundColor: value ?? '',
					} )
				}
				defaultColor=""
			/>
			<ResponsiveTypographyControl
				fontFamily={ attributes.filterButtonFontFamily }
				onChangeFontFamily={ ( value ) =>
					setAttributes( { filterButtonFontFamily: value } )
				}
				fontSize={ attributes.filterButtonFontSize }
				onChangeFontSize={ ( value ) =>
					setAttributes( { filterButtonFontSize: value } )
				}
				fontSizeUnits={ attributes.filterButtonFontSizeUnits }
				onChangeFontSizeUnit={ ( value ) =>
					setAttributes( { filterButtonFontSizeUnits: value } )
				}
				fontWeight={ attributes.filterButtonFontWeight }
				onChangeFontWeight={ ( value ) =>
					setAttributes( { filterButtonFontWeight: value } )
				}
				fontStyle={ attributes.filterButtonFontStyle }
				onChangeFontStyle={ ( value ) =>
					setAttributes( { filterButtonFontStyle: value } )
				}
				textTransform={ attributes.filterButtonTextTransform }
				onChangeTextTransform={ ( value ) =>
					setAttributes( { filterButtonTextTransform: value } )
				}
				textDecoration={ attributes.filterButtonTextDecoration }
				onChangeTextDecoration={ ( value ) =>
					setAttributes( { filterButtonTextDecoration: value } )
				}
				lineHeight={ attributes.filterButtonLineHeight }
				onChangeLineHeight={ ( value ) =>
					setAttributes( { filterButtonLineHeight: value } )
				}
				lineHeightUnits={ attributes.filterButtonLineHeightUnits }
				onChangeLineHeightUnit={ ( value ) =>
					setAttributes( { filterButtonLineHeightUnits: value } )
				}
				letterSpacing={ attributes.filterButtonLetterSpacing }
				onChangeLetterSpacing={ ( value ) =>
					setAttributes( { filterButtonLetterSpacing: value } )
				}
				letterSpacingUnits={ attributes.filterButtonLetterSpacingUnits }
				onChangeLetterSpacingUnit={ ( value ) =>
					setAttributes( { filterButtonLetterSpacingUnits: value } )
				}
				wordSpacing={ attributes.filterButtonWordSpacing }
				onChangeWordSpacing={ ( value ) =>
					setAttributes( { filterButtonWordSpacing: value } )
				}
				wordSpacingUnits={ attributes.filterButtonWordSpacingUnits }
				onChangeWordSpacingUnit={ ( value ) =>
					setAttributes( { filterButtonWordSpacingUnits: value } )
				}
				deviceType={ deviceType }
			/>
		</PanelBody>
	);
};

export default CategoryFilterStylePanel;
