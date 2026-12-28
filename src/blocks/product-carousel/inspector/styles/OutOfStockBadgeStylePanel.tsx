/* eslint-disable import/no-unresolved */
import { __ } from '@wordpress/i18n';
import { PanelBody, ToggleControl } from '@wordpress/components';
import ColorControl from '@Components/color-control';
import InputControls from '@Components/input-control';
import Select2Control from '@Components/select2-control';
import ResponsiveTypographyControl from '@Components/responsive-typography-control';
import { BADGE_POSITIONS } from './SaleBadgeStylePanel';
import type { DevicePanelProps } from '../../types';

/** Out-of-stock badge corners; it always has a place of its own. */
const STOCK_BADGE_POSITIONS = BADGE_POSITIONS.filter( ( { value } ) => value );

/**
 * Style panel for the out-of-stock badge: text, position, type, colours and
 * dimmed images. The badge shows instead of the sale badge on sold-out
 * products when "Show Out of Stock Badge" is on.
 *
 * @param props               Component properties.
 * @param props.attributes    Current block attributes.
 * @param props.setAttributes Block attribute setter callback.
 * @param props.deviceType    Active responsive viewport.
 * @param props.isOpen        Whether panel is expanded.
 * @param props.onToggle      Panel toggle callback.
 * @return Out-of-stock badge style panel element.
 */
const OutOfStockBadgeStylePanel = ( {
	attributes,
	setAttributes,
	deviceType,
	isOpen,
	onToggle,
}: DevicePanelProps ) => (
	<PanelBody
		title={ __( 'Out of Stock Badge', 'gslider-blocks' ) }
		opened={ isOpen }
		onToggle={ onToggle }
	>
		<InputControls
			label={ __( 'Badge Text', 'gslider-blocks' ) }
			value={ attributes.outOfStockBadgeText || '' }
			onChangeValue={ ( value ) =>
				setAttributes( { outOfStockBadgeText: value } )
			}
			helpText={ __(
				'Leave empty to keep “Out of stock”. Turn the badge on in Show / Hide Elements.',
				'gslider-blocks'
			) }
		/>
		<Select2Control
			label={ __( 'Position', 'gslider-blocks' ) }
			options={ STOCK_BADGE_POSITIONS }
			value={ attributes.outOfStockBadgePosition || 'top-left' }
			onChange={ ( value ) =>
				setAttributes( { outOfStockBadgePosition: value } )
			}
		/>
		<ResponsiveTypographyControl
			fontFamily={ attributes.outOfStockBadgeFontFamily }
			onChangeFontFamily={ ( value ) =>
				setAttributes( { outOfStockBadgeFontFamily: value } )
			}
			fontSize={ attributes.outOfStockBadgeFontSize }
			onChangeFontSize={ ( value ) =>
				setAttributes( { outOfStockBadgeFontSize: value } )
			}
			fontSizeUnits={ attributes.outOfStockBadgeFontSizeUnits }
			onChangeFontSizeUnit={ ( value ) =>
				setAttributes( { outOfStockBadgeFontSizeUnits: value } )
			}
			fontWeight={ attributes.outOfStockBadgeFontWeight }
			onChangeFontWeight={ ( value ) =>
				setAttributes( { outOfStockBadgeFontWeight: value } )
			}
			fontStyle={ attributes.outOfStockBadgeFontStyle }
			onChangeFontStyle={ ( value ) =>
				setAttributes( { outOfStockBadgeFontStyle: value } )
			}
			textTransform={ attributes.outOfStockBadgeTextTransform }
			onChangeTextTransform={ ( value ) =>
				setAttributes( { outOfStockBadgeTextTransform: value } )
			}
			textDecoration={ attributes.outOfStockBadgeTextDecoration }
			onChangeTextDecoration={ ( value ) =>
				setAttributes( { outOfStockBadgeTextDecoration: value } )
			}
			lineHeight={ attributes.outOfStockBadgeLineHeight }
			onChangeLineHeight={ ( value ) =>
				setAttributes( { outOfStockBadgeLineHeight: value } )
			}
			lineHeightUnits={ attributes.outOfStockBadgeLineHeightUnits }
			onChangeLineHeightUnit={ ( value ) =>
				setAttributes( { outOfStockBadgeLineHeightUnits: value } )
			}
			letterSpacing={ attributes.outOfStockBadgeLetterSpacing }
			onChangeLetterSpacing={ ( value ) =>
				setAttributes( { outOfStockBadgeLetterSpacing: value } )
			}
			letterSpacingUnits={ attributes.outOfStockBadgeLetterSpacingUnits }
			onChangeLetterSpacingUnit={ ( value ) =>
				setAttributes( { outOfStockBadgeLetterSpacingUnits: value } )
			}
			wordSpacing={ attributes.outOfStockBadgeWordSpacing }
			onChangeWordSpacing={ ( value ) =>
				setAttributes( { outOfStockBadgeWordSpacing: value } )
			}
			wordSpacingUnits={ attributes.outOfStockBadgeWordSpacingUnits }
			onChangeWordSpacingUnit={ ( value ) =>
				setAttributes( { outOfStockBadgeWordSpacingUnits: value } )
			}
			deviceType={ deviceType }
		/>
		<ColorControl
			label={ __( 'Text Color', 'gslider-blocks' ) }
			color={ attributes.outOfStockBadgeColor }
			onChangeColor={ ( value ) =>
				setAttributes( { outOfStockBadgeColor: value } )
			}
			defaultColor="#ffffff"
		/>
		<ColorControl
			label={ __( 'Background Color', 'gslider-blocks' ) }
			color={ attributes.outOfStockBadgeBackgroundColor }
			onChangeColor={ ( value ) =>
				setAttributes( { outOfStockBadgeBackgroundColor: value } )
			}
			defaultColor="#1e1e1e"
		/>
		<ToggleControl
			__nextHasNoMarginBottom
			label={ __( 'Dim Out of Stock Images', 'gslider-blocks' ) }
			checked={ !! attributes.dimOutOfStockImage }
			onChange={ ( value ) =>
				setAttributes( { dimOutOfStockImage: value } )
			}
		/>
	</PanelBody>
);

export default OutOfStockBadgeStylePanel;
