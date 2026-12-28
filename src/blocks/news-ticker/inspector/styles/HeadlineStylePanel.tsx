/* eslint-disable import/no-unresolved */
import { __ } from '@wordpress/i18n';
import { PanelBody } from '@wordpress/components';
import SwitcherControl from '@Components/switcher-control';
import ColorControl from '@Components/color-control';
import ResponsiveTypographyControl from '@Components/responsive-typography-control';
import { NORMAL_HOVER } from '@Constants';
import type { PanelProps } from '../../types';

/**
 * Styles tab: the headlines.
 *
 * @param props               Component properties.
 * @param props.attributes    Block attributes.
 * @param props.setAttributes Attribute setter.
 * @param props.deviceType    Previewed device.
 * @param props.openPanel     Open panel key.
 * @param props.onTogglePanel Panel toggle callback.
 * @return The panel.
 */
const HeadlineStylePanel = ( {
	attributes,
	setAttributes,
	deviceType,
	openPanel,
	onTogglePanel,
}: PanelProps ) => (
	<PanelBody
		title={ __( 'Headline', 'gslider-blocks' ) }
		opened={ openPanel === 'headline' }
		onToggle={ () => onTogglePanel( 'headline' ) }
	>
		<ResponsiveTypographyControl
			fontFamily={ attributes.headlineFontFamily }
			onChangeFontFamily={ ( value ) =>
				setAttributes( { headlineFontFamily: value } )
			}
			fontSize={ attributes.headlineFontSize }
			onChangeFontSize={ ( value ) =>
				setAttributes( { headlineFontSize: value } )
			}
			fontSizeUnits={ attributes.headlineFontSizeUnits }
			onChangeFontSizeUnit={ ( value ) =>
				setAttributes( { headlineFontSizeUnits: value } )
			}
			fontWeight={ attributes.headlineFontWeight }
			onChangeFontWeight={ ( value ) =>
				setAttributes( { headlineFontWeight: value } )
			}
			fontStyle={ attributes.headlineFontStyle }
			onChangeFontStyle={ ( value ) =>
				setAttributes( { headlineFontStyle: value } )
			}
			textTransform={ attributes.headlineTextTransform }
			onChangeTextTransform={ ( value ) =>
				setAttributes( { headlineTextTransform: value } )
			}
			textDecoration={ attributes.headlineTextDecoration }
			onChangeTextDecoration={ ( value ) =>
				setAttributes( { headlineTextDecoration: value } )
			}
			lineHeight={ attributes.headlineLineHeight }
			onChangeLineHeight={ ( value ) =>
				setAttributes( { headlineLineHeight: value } )
			}
			lineHeightUnits={ attributes.headlineLineHeightUnits }
			onChangeLineHeightUnit={ ( value ) =>
				setAttributes( { headlineLineHeightUnits: value } )
			}
			letterSpacing={ attributes.headlineLetterSpacing }
			onChangeLetterSpacing={ ( value ) =>
				setAttributes( { headlineLetterSpacing: value } )
			}
			letterSpacingUnits={ attributes.headlineLetterSpacingUnits }
			onChangeLetterSpacingUnit={ ( value ) =>
				setAttributes( { headlineLetterSpacingUnits: value } )
			}
			wordSpacing={ attributes.headlineWordSpacing }
			onChangeWordSpacing={ ( value ) =>
				setAttributes( { headlineWordSpacing: value } )
			}
			wordSpacingUnits={ attributes.headlineWordSpacingUnits }
			onChangeWordSpacingUnit={ ( value ) =>
				setAttributes( { headlineWordSpacingUnits: value } )
			}
			deviceType={ deviceType }
		/>
		<>
			<SwitcherControl
				label={ __( 'Color', 'gslider-blocks' ) }
				options={ NORMAL_HOVER }
				value={ attributes.headlineColorSwitcher }
				onChange={ ( value ) =>
					setAttributes( { headlineColorSwitcher: value } )
				}
			/>
			{ attributes.headlineColorSwitcher === 'normal' && (
				<ColorControl
					label={ __( 'Normal Color', 'gslider-blocks' ) }
					color={ attributes.headlineColor }
					onChangeColor={ ( value ) =>
						setAttributes( { headlineColor: value } )
					}
					defaultColor=""
				/>
			) }
			{ attributes.headlineColorSwitcher === 'hover' && (
				<ColorControl
					label={ __( 'Hover Color', 'gslider-blocks' ) }
					color={ attributes.headlineColorHover }
					onChangeColor={ ( value ) =>
						setAttributes( { headlineColorHover: value } )
					}
					defaultColor=""
				/>
			) }
		</>
	</PanelBody>
);

export default HeadlineStylePanel;
