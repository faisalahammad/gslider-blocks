/* eslint-disable import/no-unresolved */
import { __ } from '@wordpress/i18n';
import { PanelBody } from '@wordpress/components';
import ColorControl from '@Components/color-control';
import SwitcherControl from '@Components/switcher-control';
import InputControls from '@Components/input-control';
import Select2Control from '@Components/select2-control';
import ResponsiveTypographyControl from '@Components/responsive-typography-control';
import ResponsiveSpacingControl from '@Components/responsive-spacing-control';
import type { DevicePanelProps } from '../../types';

/** Sale badge corners; left and right mirror on right-to-left sites. */
export const BADGE_POSITIONS = [
	{ label: __( 'Theme Default', 'gslider-blocks' ), value: '' },
	{ label: __( 'Top Left', 'gslider-blocks' ), value: 'top-left' },
	{ label: __( 'Top Right', 'gslider-blocks' ), value: 'top-right' },
	{ label: __( 'Bottom Left', 'gslider-blocks' ), value: 'bottom-left' },
	{ label: __( 'Bottom Right', 'gslider-blocks' ), value: 'bottom-right' },
];

/** Sale badge shapes. */
const BADGE_SHAPES = [
	{ label: __( 'Theme Default', 'gslider-blocks' ), value: '' },
	{ label: __( 'Pill', 'gslider-blocks' ), value: 'pill' },
	{ label: __( 'Square', 'gslider-blocks' ), value: 'square' },
	{ label: __( 'Circle', 'gslider-blocks' ), value: 'circle' },
	{ label: __( 'Ribbon', 'gslider-blocks' ), value: 'ribbon' },
];

/**
 * Style panel for the sale badge: text and background colour, and radius.
 *
 * @param props               Component properties.
 * @param props.attributes
 * @param props.setAttributes
 * @param props.deviceType
 * @param props.isOpen
 * @param props.onToggle
 * @return Sale badge style panel element.
 */
const SaleBadgeStylePanel = ( {
	attributes,
	setAttributes,
	deviceType,
	isOpen,
	onToggle,
}: DevicePanelProps ) => (
	<PanelBody
		title={ __( 'Sale Badge', 'gslider-blocks' ) }
		opened={ isOpen }
		onToggle={ onToggle }
	>
		<SwitcherControl
			label={ __( 'Badge Shows', 'gslider-blocks' ) }
			options={ [
				{ label: __( 'Text', 'gslider-blocks' ), value: 'text' },
				{
					label: __( 'Discount', 'gslider-blocks' ),
					value: 'percentage',
				},
				{ label: __( 'Both', 'gslider-blocks' ), value: 'both' },
			] }
			value={ attributes.saleBadgeContent || 'text' }
			onChange={ ( value ) =>
				setAttributes( { saleBadgeContent: value } )
			}
			help={ __(
				'The discount is worked out from the regular and sale price. Variable and grouped products show their largest discount, as "Up to -25%".',
				'gslider-blocks'
			) }
		/>
		<InputControls
			label={ __( 'Badge Text', 'gslider-blocks' ) }
			value={ attributes.saleBadgeText || '' }
			onChangeValue={ ( value ) =>
				setAttributes( { saleBadgeText: value } )
			}
			helpText={ __( 'Leave empty to keep “Sale!”.', 'gslider-blocks' ) }
		/>
		<Select2Control
			label={ __( 'Position', 'gslider-blocks' ) }
			options={ BADGE_POSITIONS }
			value={ attributes.saleBadgePosition || '' }
			onChange={ ( value ) =>
				setAttributes( { saleBadgePosition: value } )
			}
		/>
		<Select2Control
			label={ __( 'Shape', 'gslider-blocks' ) }
			options={ BADGE_SHAPES }
			value={ attributes.saleBadgeShape || '' }
			onChange={ ( value ) => setAttributes( { saleBadgeShape: value } ) }
		/>
		<ResponsiveTypographyControl
			fontFamily={ attributes.saleBadgeFontFamily }
			onChangeFontFamily={ ( value ) =>
				setAttributes( { saleBadgeFontFamily: value } )
			}
			fontSize={ attributes.saleBadgeFontSize }
			onChangeFontSize={ ( value ) =>
				setAttributes( { saleBadgeFontSize: value } )
			}
			fontSizeUnits={ attributes.saleBadgeFontSizeUnits }
			onChangeFontSizeUnit={ ( value ) =>
				setAttributes( { saleBadgeFontSizeUnits: value } )
			}
			fontWeight={ attributes.saleBadgeFontWeight }
			onChangeFontWeight={ ( value ) =>
				setAttributes( { saleBadgeFontWeight: value } )
			}
			fontStyle={ attributes.saleBadgeFontStyle }
			onChangeFontStyle={ ( value ) =>
				setAttributes( { saleBadgeFontStyle: value } )
			}
			textTransform={ attributes.saleBadgeTextTransform }
			onChangeTextTransform={ ( value ) =>
				setAttributes( { saleBadgeTextTransform: value } )
			}
			textDecoration={ attributes.saleBadgeTextDecoration }
			onChangeTextDecoration={ ( value ) =>
				setAttributes( { saleBadgeTextDecoration: value } )
			}
			lineHeight={ attributes.saleBadgeLineHeight }
			onChangeLineHeight={ ( value ) =>
				setAttributes( { saleBadgeLineHeight: value } )
			}
			lineHeightUnits={ attributes.saleBadgeLineHeightUnits }
			onChangeLineHeightUnit={ ( value ) =>
				setAttributes( { saleBadgeLineHeightUnits: value } )
			}
			letterSpacing={ attributes.saleBadgeLetterSpacing }
			onChangeLetterSpacing={ ( value ) =>
				setAttributes( { saleBadgeLetterSpacing: value } )
			}
			letterSpacingUnits={ attributes.saleBadgeLetterSpacingUnits }
			onChangeLetterSpacingUnit={ ( value ) =>
				setAttributes( { saleBadgeLetterSpacingUnits: value } )
			}
			wordSpacing={ attributes.saleBadgeWordSpacing }
			onChangeWordSpacing={ ( value ) =>
				setAttributes( { saleBadgeWordSpacing: value } )
			}
			wordSpacingUnits={ attributes.saleBadgeWordSpacingUnits }
			onChangeWordSpacingUnit={ ( value ) =>
				setAttributes( { saleBadgeWordSpacingUnits: value } )
			}
			deviceType={ deviceType }
		/>
		<ColorControl
			label={ __( 'Text Color', 'gslider-blocks' ) }
			color={ attributes.saleBadgeColor }
			onChangeColor={ ( value ) =>
				setAttributes( { saleBadgeColor: value } )
			}
			defaultColor="#ffffff"
		/>
		<ColorControl
			label={ __( 'Background Color', 'gslider-blocks' ) }
			color={ attributes.saleBadgeBackgroundColor }
			onChangeColor={ ( value ) =>
				setAttributes( { saleBadgeBackgroundColor: value } )
			}
			defaultColor="#b32d2e"
		/>
		<ResponsiveSpacingControl
			label={ __( 'Border Radius', 'gslider-blocks' ) }
			deviceType={ deviceType }
			onChangeDeviceType={ ( value ) =>
				setAttributes( { deviceType: value } )
			}
			units={ attributes.saleBadgeBorderRadiusUnits }
			onChangeUnits={ ( value ) =>
				setAttributes( { saleBadgeBorderRadiusUnits: value } )
			}
			desktopSpacing={ attributes.saleBadgeBorderRadiusDesktop }
			onChangeDesktopSpacing={ ( value ) =>
				setAttributes( { saleBadgeBorderRadiusDesktop: value } )
			}
			desktopSpacingStyle={ ( value ) =>
				setAttributes( { saleBadgeBorderRadiusDesktopCssStyle: value } )
			}
			tabletSpacing={ attributes.saleBadgeBorderRadiusTablet }
			onChangeTabletSpacing={ ( value ) =>
				setAttributes( { saleBadgeBorderRadiusTablet: value } )
			}
			tabletSpacingStyle={ ( value ) =>
				setAttributes( { saleBadgeBorderRadiusTabletCssStyle: value } )
			}
			mobileSpacing={ attributes.saleBadgeBorderRadiusMobile }
			onChangeMobileSpacing={ ( value ) =>
				setAttributes( { saleBadgeBorderRadiusMobile: value } )
			}
			mobileSpacingStyle={ ( value ) =>
				setAttributes( { saleBadgeBorderRadiusMobileCssStyle: value } )
			}
			isLinked={ attributes.saleBadgeBorderRadiusLink }
			onChangeLink={ ( value ) =>
				setAttributes( { saleBadgeBorderRadiusLink: value } )
			}
		/>
	</PanelBody>
);

export default SaleBadgeStylePanel;
