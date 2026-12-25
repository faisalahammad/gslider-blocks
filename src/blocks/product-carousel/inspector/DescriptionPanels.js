/* eslint-disable import/no-unresolved */
import { __ } from '@wordpress/i18n';
import { PanelBody, ToggleControl } from '@wordpress/components';
import ColorControl from '@Components/color-control';
import InputControls from '@Components/input-control';
import ResponsiveRangeControl from '@Components/responsive-range-control';
import SwitcherControl from '@Components/switcher-control';
import { syncAllDevices } from '@Carousel/inspector/deviceIndependent';
import ResponsiveTypographyControl from '@Components/responsive-typography-control';
import { NORMAL_HOVER } from '@Constants';

/** Where the text comes from. */
const SOURCES = [
	{ label: __( 'Short', 'gslider-blocks' ), value: 'short' },
	{ label: __( 'Full', 'gslider-blocks' ), value: 'full' },
];

/** How the text is limited. */
const LIMIT_TYPES = [
	{ label: __( 'Words', 'gslider-blocks' ), value: 'words' },
	{ label: __( 'Characters', 'gslider-blocks' ), value: 'characters' },
	{ label: __( 'Lines', 'gslider-blocks' ), value: 'lines' },
];

/** Range and default of each limit type. */
const LIMITS = {
	words: {
		label: __( 'Most Words', 'gslider-blocks' ),
		max: 200,
		fallback: '20',
	},
	characters: {
		label: __( 'Most Characters', 'gslider-blocks' ),
		max: 1000,
		fallback: '120',
	},
	lines: {
		label: __( 'Most Lines', 'gslider-blocks' ),
		max: 10,
		fallback: '2',
	},
};

/**
 * General panel for the description: source, limit and "Read more" link.
 * The description is turned on per device in Show / Hide Elements.
 *
 * @param {Object}   props               Component properties.
 * @param {Object}   props.attributes    Current block attributes.
 * @param {Function} props.setAttributes Block attribute setter callback.
 * @param {string}   props.deviceType    Active responsive viewport.
 * @param {boolean}  props.isOpen        Whether panel is expanded.
 * @param {Function} props.onToggle      Panel toggle callback.
 * @return {Element} Panel element.
 */
export const DescriptionPanel = ( {
	attributes,
	setAttributes,
	deviceType,
	isOpen,
	onToggle,
} ) => {
	const type = LIMITS[ attributes.productDescriptionLimitType ]
		? attributes.productDescriptionLimitType
		: 'words';
	const limit = LIMITS[ type ];
	return (
		<PanelBody
			title={ __( 'Description', 'gslider-blocks' ) }
			opened={ isOpen }
			onToggle={ onToggle }
		>
			<SwitcherControl
				label={ __( 'Text', 'gslider-blocks' ) }
				options={ SOURCES }
				value={ attributes.productDescriptionSource || 'short' }
				onChange={ ( value ) =>
					setAttributes( { productDescriptionSource: value } )
				}
				help={ __(
					'The short description falls back to the start of the full one. Turn the description on in Show / Hide Elements.',
					'gslider-blocks'
				) }
			/>
			<SwitcherControl
				label={ __( 'Limit By', 'gslider-blocks' ) }
				options={ LIMIT_TYPES }
				value={ type }
				onChange={ ( value ) =>
					setAttributes( {
						productDescriptionLimitType: value,
						// Each type has its own range, so start from its default.
						productDescriptionLimit: syncAllDevices(
							undefined,
							{ Desktop: Number( LIMITS[ value ].fallback ) },
							'Desktop'
						),
					} )
				}
			/>
			<ResponsiveRangeControl
				label={ limit.label }
				rangeValue={ attributes.productDescriptionLimit }
				onChangeValue={ ( value ) =>
					setAttributes( {
						productDescriptionLimit: syncAllDevices(
							attributes.productDescriptionLimit,
							value,
							deviceType
						),
					} )
				}
				deviceType={ deviceType }
				min={ 1 }
				max={ limit.max }
				step={ 1 }
				resetFallbackValue={ limit.fallback }
				isRangeUnit={ false }
			/>
			<ToggleControl
				__nextHasNoMarginBottom
				label={ __( 'Show “Read More” Link', 'gslider-blocks' ) }
				checked={ !! attributes.showReadMore }
				onChange={ ( value ) =>
					setAttributes( { showReadMore: value } )
				}
			/>
			{ attributes.showReadMore && (
				<InputControls
					label={ __( 'Link Text', 'gslider-blocks' ) }
					value={ attributes.readMoreText || '' }
					onChangeValue={ ( value ) =>
						setAttributes( { readMoreText: value } )
					}
					helpText={ __(
						'Leave empty to keep “Read more”.',
						'gslider-blocks'
					) }
				/>
			) }
		</PanelBody>
	);
};

/**
 * Style panel for the description text and the "Read more" link.
 *
 * @param {Object}   props               Component properties.
 * @param {Object}   props.attributes    Current block attributes.
 * @param {Function} props.setAttributes Block attribute setter callback.
 * @param {string}   props.deviceType    Active responsive viewport.
 * @param {boolean}  props.isOpen        Whether panel is expanded.
 * @param {Function} props.onToggle      Panel toggle callback.
 * @return {Element} Panel element.
 */
export const DescriptionStylePanel = ( {
	attributes,
	setAttributes,
	deviceType,
	isOpen,
	onToggle,
} ) => (
	<PanelBody
		title={ __( 'Description', 'gslider-blocks' ) }
		opened={ isOpen }
		onToggle={ onToggle }
	>
		<ResponsiveTypographyControl
			fontFamily={ attributes.productDescriptionFontFamily }
			onChangeFontFamily={ ( value ) =>
				setAttributes( { productDescriptionFontFamily: value } )
			}
			fontSize={ attributes.productDescriptionFontSize }
			onChangeFontSize={ ( value ) =>
				setAttributes( { productDescriptionFontSize: value } )
			}
			fontSizeUnits={ attributes.productDescriptionFontSizeUnits }
			onChangeFontSizeUnit={ ( value ) =>
				setAttributes( { productDescriptionFontSizeUnits: value } )
			}
			fontWeight={ attributes.productDescriptionFontWeight }
			onChangeFontWeight={ ( value ) =>
				setAttributes( { productDescriptionFontWeight: value } )
			}
			fontStyle={ attributes.productDescriptionFontStyle }
			onChangeFontStyle={ ( value ) =>
				setAttributes( { productDescriptionFontStyle: value } )
			}
			textTransform={ attributes.productDescriptionTextTransform }
			onChangeTextTransform={ ( value ) =>
				setAttributes( { productDescriptionTextTransform: value } )
			}
			textDecoration={ attributes.productDescriptionTextDecoration }
			onChangeTextDecoration={ ( value ) =>
				setAttributes( { productDescriptionTextDecoration: value } )
			}
			lineHeight={ attributes.productDescriptionLineHeight }
			onChangeLineHeight={ ( value ) =>
				setAttributes( { productDescriptionLineHeight: value } )
			}
			lineHeightUnits={ attributes.productDescriptionLineHeightUnits }
			onChangeLineHeightUnit={ ( value ) =>
				setAttributes( { productDescriptionLineHeightUnits: value } )
			}
			letterSpacing={ attributes.productDescriptionLetterSpacing }
			onChangeLetterSpacing={ ( value ) =>
				setAttributes( { productDescriptionLetterSpacing: value } )
			}
			letterSpacingUnits={
				attributes.productDescriptionLetterSpacingUnits
			}
			onChangeLetterSpacingUnit={ ( value ) =>
				setAttributes( { productDescriptionLetterSpacingUnits: value } )
			}
			wordSpacing={ attributes.productDescriptionWordSpacing }
			onChangeWordSpacing={ ( value ) =>
				setAttributes( { productDescriptionWordSpacing: value } )
			}
			wordSpacingUnits={ attributes.productDescriptionWordSpacingUnits }
			onChangeWordSpacingUnit={ ( value ) =>
				setAttributes( { productDescriptionWordSpacingUnits: value } )
			}
			deviceType={ deviceType }
		/>
		<ColorControl
			label={ __( 'Text Color', 'gslider-blocks' ) }
			color={ attributes.productDescriptionColor }
			onChangeColor={ ( value ) =>
				setAttributes( { productDescriptionColor: value } )
			}
			defaultColor=""
		/>
	</PanelBody>
);

/**
 * Style panel for the "Read more" link: type and colours.
 *
 * @param {Object}   props               Component properties.
 * @param {Object}   props.attributes    Current block attributes.
 * @param {Function} props.setAttributes Block attribute setter callback.
 * @param {string}   props.deviceType    Active responsive viewport.
 * @param {boolean}  props.isOpen        Whether panel is expanded.
 * @param {Function} props.onToggle      Panel toggle callback.
 * @return {Element} Panel element.
 */
export const ReadMoreStylePanel = ( {
	attributes,
	setAttributes,
	deviceType,
	isOpen,
	onToggle,
} ) => (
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
