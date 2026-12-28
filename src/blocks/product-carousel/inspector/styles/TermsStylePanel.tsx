/* eslint-disable import/no-unresolved */
import { __ } from '@wordpress/i18n';
import { PanelBody } from '@wordpress/components';
import ResponsiveTypographyControl from '@Components/responsive-typography-control';
import SwitcherControl from '@Components/switcher-control';
import ColorControl from '@Components/color-control';
import { NORMAL_HOVER } from '@Constants';
import type { DevicePanelProps } from '../../types';

/**
 * Style panel for the category and tag labels: type and colour.
 *
 * @param props               Component properties.
 * @param props.attributes    Current block attributes.
 * @param props.setAttributes Block attribute setter callback.
 * @param props.deviceType    Active responsive viewport.
 * @param props.isOpen        Whether panel is expanded.
 * @param props.onToggle      Panel toggle callback.
 * @return Panel element.
 */
const TermsStylePanel = ( {
	attributes,
	setAttributes,
	deviceType,
	isOpen,
	onToggle,
}: DevicePanelProps ) => (
	<PanelBody
		title={ __( 'Categories & Tags', 'gslider-blocks' ) }
		opened={ isOpen }
		onToggle={ onToggle }
	>
		<ResponsiveTypographyControl
			fontFamily={ attributes.termLabelFontFamily }
			onChangeFontFamily={ ( value ) =>
				setAttributes( { termLabelFontFamily: value } )
			}
			fontSize={ attributes.termLabelFontSize }
			onChangeFontSize={ ( value ) =>
				setAttributes( { termLabelFontSize: value } )
			}
			fontSizeUnits={ attributes.termLabelFontSizeUnits }
			onChangeFontSizeUnit={ ( value ) =>
				setAttributes( { termLabelFontSizeUnits: value } )
			}
			fontWeight={ attributes.termLabelFontWeight }
			onChangeFontWeight={ ( value ) =>
				setAttributes( { termLabelFontWeight: value } )
			}
			fontStyle={ attributes.termLabelFontStyle }
			onChangeFontStyle={ ( value ) =>
				setAttributes( { termLabelFontStyle: value } )
			}
			textTransform={ attributes.termLabelTextTransform }
			onChangeTextTransform={ ( value ) =>
				setAttributes( { termLabelTextTransform: value } )
			}
			textDecoration={ attributes.termLabelTextDecoration }
			onChangeTextDecoration={ ( value ) =>
				setAttributes( { termLabelTextDecoration: value } )
			}
			lineHeight={ attributes.termLabelLineHeight }
			onChangeLineHeight={ ( value ) =>
				setAttributes( { termLabelLineHeight: value } )
			}
			lineHeightUnits={ attributes.termLabelLineHeightUnits }
			onChangeLineHeightUnit={ ( value ) =>
				setAttributes( { termLabelLineHeightUnits: value } )
			}
			letterSpacing={ attributes.termLabelLetterSpacing }
			onChangeLetterSpacing={ ( value ) =>
				setAttributes( { termLabelLetterSpacing: value } )
			}
			letterSpacingUnits={ attributes.termLabelLetterSpacingUnits }
			onChangeLetterSpacingUnit={ ( value ) =>
				setAttributes( { termLabelLetterSpacingUnits: value } )
			}
			wordSpacing={ attributes.termLabelWordSpacing }
			onChangeWordSpacing={ ( value ) =>
				setAttributes( { termLabelWordSpacing: value } )
			}
			wordSpacingUnits={ attributes.termLabelWordSpacingUnits }
			onChangeWordSpacingUnit={ ( value ) =>
				setAttributes( { termLabelWordSpacingUnits: value } )
			}
			deviceType={ deviceType }
		/>
		<>
			<SwitcherControl
				label={ __( 'Color', 'gslider-blocks' ) }
				options={ NORMAL_HOVER }
				value={ attributes.termLabelColorSwitcher }
				onChange={ ( value ) =>
					setAttributes( { termLabelColorSwitcher: value } )
				}
			/>
			{ attributes.termLabelColorSwitcher === 'normal' && (
				<ColorControl
					label={ __( 'Normal Color', 'gslider-blocks' ) }
					color={ attributes.termLabelColor }
					onChangeColor={ ( value ) =>
						setAttributes( { termLabelColor: value } )
					}
					defaultColor=""
				/>
			) }
			{ attributes.termLabelColorSwitcher === 'hover' && (
				<ColorControl
					label={ __( 'Hover Color', 'gslider-blocks' ) }
					color={ attributes.termLabelColorHover }
					onChangeColor={ ( value ) =>
						setAttributes( { termLabelColorHover: value } )
					}
					defaultColor=""
				/>
			) }
		</>
	</PanelBody>
);

export default TermsStylePanel;
