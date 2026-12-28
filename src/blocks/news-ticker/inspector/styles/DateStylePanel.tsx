/* eslint-disable import/no-unresolved */
import { __ } from '@wordpress/i18n';
import { PanelBody } from '@wordpress/components';
import SwitcherControl from '@Components/switcher-control';
import ColorControl from '@Components/color-control';
import ResponsiveTypographyControl from '@Components/responsive-typography-control';
import { NORMAL_HOVER } from '@Constants';
import type { PanelProps } from '../../types';

/**
 * Styles tab: the date.
 *
 * @param props               Component properties.
 * @param props.attributes    Block attributes.
 * @param props.setAttributes Attribute setter.
 * @param props.deviceType    Previewed device.
 * @param props.openPanel     Open panel key.
 * @param props.onTogglePanel Panel toggle callback.
 * @return The panel.
 */
const DateStylePanel = ( {
	attributes,
	setAttributes,
	deviceType,
	openPanel,
	onTogglePanel,
}: PanelProps ) => (
	<PanelBody
		title={ __( 'Date', 'gslider-blocks' ) }
		opened={ openPanel === 'date' }
		onToggle={ () => onTogglePanel( 'date' ) }
	>
		<ResponsiveTypographyControl
			fontFamily={ attributes.dateFontFamily }
			onChangeFontFamily={ ( value ) =>
				setAttributes( { dateFontFamily: value } )
			}
			fontSize={ attributes.dateFontSize }
			onChangeFontSize={ ( value ) =>
				setAttributes( { dateFontSize: value } )
			}
			fontSizeUnits={ attributes.dateFontSizeUnits }
			onChangeFontSizeUnit={ ( value ) =>
				setAttributes( { dateFontSizeUnits: value } )
			}
			fontWeight={ attributes.dateFontWeight }
			onChangeFontWeight={ ( value ) =>
				setAttributes( { dateFontWeight: value } )
			}
			fontStyle={ attributes.dateFontStyle }
			onChangeFontStyle={ ( value ) =>
				setAttributes( { dateFontStyle: value } )
			}
			textTransform={ attributes.dateTextTransform }
			onChangeTextTransform={ ( value ) =>
				setAttributes( { dateTextTransform: value } )
			}
			textDecoration={ attributes.dateTextDecoration }
			onChangeTextDecoration={ ( value ) =>
				setAttributes( { dateTextDecoration: value } )
			}
			lineHeight={ attributes.dateLineHeight }
			onChangeLineHeight={ ( value ) =>
				setAttributes( { dateLineHeight: value } )
			}
			lineHeightUnits={ attributes.dateLineHeightUnits }
			onChangeLineHeightUnit={ ( value ) =>
				setAttributes( { dateLineHeightUnits: value } )
			}
			letterSpacing={ attributes.dateLetterSpacing }
			onChangeLetterSpacing={ ( value ) =>
				setAttributes( { dateLetterSpacing: value } )
			}
			letterSpacingUnits={ attributes.dateLetterSpacingUnits }
			onChangeLetterSpacingUnit={ ( value ) =>
				setAttributes( { dateLetterSpacingUnits: value } )
			}
			wordSpacing={ attributes.dateWordSpacing }
			onChangeWordSpacing={ ( value ) =>
				setAttributes( { dateWordSpacing: value } )
			}
			wordSpacingUnits={ attributes.dateWordSpacingUnits }
			onChangeWordSpacingUnit={ ( value ) =>
				setAttributes( { dateWordSpacingUnits: value } )
			}
			deviceType={ deviceType }
		/>
		<>
			<SwitcherControl
				label={ __( 'Color', 'gslider-blocks' ) }
				options={ NORMAL_HOVER }
				value={ attributes.dateColorSwitcher }
				onChange={ ( value ) =>
					setAttributes( { dateColorSwitcher: value } )
				}
			/>
			{ attributes.dateColorSwitcher === 'normal' && (
				<ColorControl
					label={ __( 'Normal Color', 'gslider-blocks' ) }
					color={ attributes.dateColor }
					onChangeColor={ ( value ) =>
						setAttributes( { dateColor: value } )
					}
					defaultColor=""
				/>
			) }
			{ attributes.dateColorSwitcher === 'hover' && (
				<ColorControl
					label={ __( 'Hover Color', 'gslider-blocks' ) }
					color={ attributes.dateColorHover }
					onChangeColor={ ( value ) =>
						setAttributes( { dateColorHover: value } )
					}
					defaultColor=""
				/>
			) }
		</>
	</PanelBody>
);

export default DateStylePanel;
