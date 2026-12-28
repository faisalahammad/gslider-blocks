/* eslint-disable import/no-unresolved */
import { __ } from '@wordpress/i18n';
import { PanelBody, ToggleControl } from '@wordpress/components';
import ResponsiveRangeControl from '@Components/responsive-range-control';
import { syncAllDevices } from '@Carousel/inspector/deviceIndependent';
import ResponsiveTypographyControl from '@Components/responsive-typography-control';
import SwitcherControl from '@Components/switcher-control';
import ColorControl from '@Components/color-control';
import { NORMAL_HOVER } from '@Constants';
import type { DevicePanelProps } from '../types';

/**
 * General panel for the category and tag labels: how many terms show and
 * whether they link to their archives. The labels are turned on per device
 * in Show / Hide Elements.
 *
 * @param props               Component properties.
 * @param props.attributes    Current block attributes.
 * @param props.setAttributes Block attribute setter callback.
 * @param props.deviceType    Active responsive viewport.
 * @param props.isOpen        Whether panel is expanded.
 * @param props.onToggle      Panel toggle callback.
 * @return Panel element.
 */
export const TermsPanel = ( {
	attributes,
	setAttributes,
	deviceType,
	isOpen,
	onToggle,
}: DevicePanelProps ) => {
	const range = (
		key: 'categoryLabelMax' | 'tagLabelMax',
		label: string
	) => (
		<ResponsiveRangeControl
			label={ label }
			rangeValue={ attributes[ key ] }
			onChangeValue={ ( value ) =>
				setAttributes( {
					[ key ]: syncAllDevices(
						attributes[ key ],
						value,
						deviceType
					),
				} )
			}
			deviceType={ deviceType }
			min={ 1 }
			max={ 10 }
			step={ 1 }
			resetFallbackValue="2"
			isRangeUnit={ false }
		/>
	);
	return (
		<PanelBody
			title={ __( 'Categories & Tags', 'gslider-blocks' ) }
			opened={ isOpen }
			onToggle={ onToggle }
		>
			<p className="components-base-control__help">
				{ __(
					'Turn the labels on in Show / Hide Elements. Terms past the limit show as “+2”.',
					'gslider-blocks'
				) }
			</p>
			{ range(
				'categoryLabelMax',
				__( 'Most Categories', 'gslider-blocks' )
			) }
			{ range( 'tagLabelMax', __( 'Most Tags', 'gslider-blocks' ) ) }
			<ToggleControl
				__nextHasNoMarginBottom
				label={ __( 'Link to the Archive', 'gslider-blocks' ) }
				checked={ attributes.termLabelLink !== false }
				onChange={ ( value ) =>
					setAttributes( { termLabelLink: value } )
				}
			/>
		</PanelBody>
	);
};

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
export const TermsStylePanel = ( {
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
