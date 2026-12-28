/* eslint-disable import/no-unresolved */
import { __ } from '@wordpress/i18n';
import { PanelBody } from '@wordpress/components';
import ColorControl from '@Components/color-control';
import SwitcherControl from '@Components/switcher-control';
import ResponsiveTypographyControl from '@Components/responsive-typography-control';
import { NORMAL_HOVER } from '@Constants';
import type { DevicePanelProps } from '../../types';

/**
 * Style panel for the "Read more" link: type and colours.
 *
 * @param props               Component properties.
 * @param props.attributes    Current block attributes.
 * @param props.setAttributes Block attribute setter callback.
 * @param props.deviceType    Active responsive viewport.
 * @param props.isOpen        Whether panel is expanded.
 * @param props.onToggle      Panel toggle callback.
 * @return Panel element.
 */
const ReadMoreStylePanel = ( {
	attributes,
	setAttributes,
	deviceType,
	isOpen,
	onToggle,
}: DevicePanelProps ) => (
	<PanelBody
		title={ __( 'Read More Link', 'gslider-blocks' ) }
		opened={ isOpen }
		onToggle={ onToggle }
	>
		<ResponsiveTypographyControl
			fontFamily={ attributes.readMoreFontFamily }
			onChangeFontFamily={ ( value ) =>
				setAttributes( { readMoreFontFamily: value } )
			}
			fontSize={ attributes.readMoreFontSize }
			onChangeFontSize={ ( value ) =>
				setAttributes( { readMoreFontSize: value } )
			}
			fontSizeUnits={ attributes.readMoreFontSizeUnits }
			onChangeFontSizeUnit={ ( value ) =>
				setAttributes( { readMoreFontSizeUnits: value } )
			}
			fontWeight={ attributes.readMoreFontWeight }
			onChangeFontWeight={ ( value ) =>
				setAttributes( { readMoreFontWeight: value } )
			}
			fontStyle={ attributes.readMoreFontStyle }
			onChangeFontStyle={ ( value ) =>
				setAttributes( { readMoreFontStyle: value } )
			}
			textTransform={ attributes.readMoreTextTransform }
			onChangeTextTransform={ ( value ) =>
				setAttributes( { readMoreTextTransform: value } )
			}
			textDecoration={ attributes.readMoreTextDecoration }
			onChangeTextDecoration={ ( value ) =>
				setAttributes( { readMoreTextDecoration: value } )
			}
			lineHeight={ attributes.readMoreLineHeight }
			onChangeLineHeight={ ( value ) =>
				setAttributes( { readMoreLineHeight: value } )
			}
			lineHeightUnits={ attributes.readMoreLineHeightUnits }
			onChangeLineHeightUnit={ ( value ) =>
				setAttributes( { readMoreLineHeightUnits: value } )
			}
			letterSpacing={ attributes.readMoreLetterSpacing }
			onChangeLetterSpacing={ ( value ) =>
				setAttributes( { readMoreLetterSpacing: value } )
			}
			letterSpacingUnits={ attributes.readMoreLetterSpacingUnits }
			onChangeLetterSpacingUnit={ ( value ) =>
				setAttributes( { readMoreLetterSpacingUnits: value } )
			}
			wordSpacing={ attributes.readMoreWordSpacing }
			onChangeWordSpacing={ ( value ) =>
				setAttributes( { readMoreWordSpacing: value } )
			}
			wordSpacingUnits={ attributes.readMoreWordSpacingUnits }
			onChangeWordSpacingUnit={ ( value ) =>
				setAttributes( { readMoreWordSpacingUnits: value } )
			}
			deviceType={ deviceType }
		/>
		<>
			<SwitcherControl
				label={ __( 'Color', 'gslider-blocks' ) }
				options={ NORMAL_HOVER }
				value={ attributes.readMoreColorSwitcher }
				onChange={ ( value ) =>
					setAttributes( { readMoreColorSwitcher: value } )
				}
			/>
			{ attributes.readMoreColorSwitcher === 'normal' && (
				<ColorControl
					label={ __( 'Normal Color', 'gslider-blocks' ) }
					color={ attributes.readMoreColor }
					onChangeColor={ ( value ) =>
						setAttributes( { readMoreColor: value } )
					}
					defaultColor=""
				/>
			) }
			{ attributes.readMoreColorSwitcher === 'hover' && (
				<ColorControl
					label={ __( 'Hover Color', 'gslider-blocks' ) }
					color={ attributes.readMoreColorHover }
					onChangeColor={ ( value ) =>
						setAttributes( { readMoreColorHover: value } )
					}
					defaultColor=""
				/>
			) }
		</>
	</PanelBody>
);

export default ReadMoreStylePanel;
