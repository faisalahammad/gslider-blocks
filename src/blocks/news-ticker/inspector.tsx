/* eslint-disable import/no-unresolved */
/**
 * News Ticker Block - Inspector
 * General (query, content, playback), Styles and Advanced tabs.
 */

import { __ } from '@wordpress/i18n';
import { useState, useCallback, memo } from '@wordpress/element';
import { PanelBody, ToggleControl } from '@wordpress/components';
import InspectorControl from '@Components/inspector-controls';
import QuerySettingsPanel from '@Components/query-settings-panel';
import SwitcherControl from '@Components/switcher-control';
import ResponsiveRangeControl from '@Components/responsive-range-control';
import InputControls from '@Components/input-control';
import ColorControl from '@Components/color-control';
import { syncAllDevices } from '@Carousel/inspector/deviceIndependent';
import AdvancedTab from '@Carousel/inspector/AdvancedTab';
import ResponsiveTypographyControl from '@Components/responsive-typography-control';
import ResponsiveSpacingControl from '@Components/responsive-spacing-control';
import { NORMAL_HOVER } from '@Constants';
import type { Responsive } from '@Carousel/types';
import type {
	InspectorProps,
	NewsTickerAttributes,
	OpenPanels,
	PanelProps,
	Tab,
} from './types';

const STYLE_OPTIONS = [
	{ label: __( 'Step', 'gslider-blocks' ), value: 'step' },
	{ label: __( 'Marquee', 'gslider-blocks' ), value: 'marquee' },
	{ label: __( 'Vertical', 'gslider-blocks' ), value: 'vertical' },
	{ label: __( 'Typewriter', 'gslider-blocks' ), value: 'typewriter' },
];

const STYLE_HELP: Record< string, string > = {
	step: __( 'One headline at a time, sliding or fading.', 'gslider-blocks' ),
	marquee: __(
		'All headlines run as one continuous line. Hovering, keyboard focus and the play/pause button stop it.',
		'gslider-blocks'
	),
	vertical: __( 'One headline at a time, rolling up.', 'gslider-blocks' ),
	typewriter: __(
		'Each headline is typed out, held, then replaced by the next. Screen readers get the whole headline.',
		'gslider-blocks'
	),
};

const EFFECT_OPTIONS = [
	{ label: __( 'Slide', 'gslider-blocks' ), value: 'slide' },
	{ label: __( 'Fade', 'gslider-blocks' ), value: 'fade' },
];

const PLAY_PAUSE_HELP = __(
	'Lets visitors stop the ticker with the keyboard, mouse or touch. Keep it on: headlines that change on their own need a way to pause them.',
	'gslider-blocks'
);

/** Query keys the server reads once per request, from the Desktop value. */
const DEVICE_INDEPENDENT_QUERY_KEYS = [ 'postsPerPage', 'offset' ] as const;

const DEFAULT_OPEN_PANELS = {
	general: 'content',
	styles: 'label',
	advanced: 'layout',
};

/**
 * General tab: query, content and playback.
 *
 * @param props               Component properties.
 * @param props.attributes    Block attributes.
 * @param props.setAttributes Attribute setter.
 * @param props.deviceType    Previewed device.
 * @param props.openPanel     Open panel key.
 * @param props.onTogglePanel Panel toggle callback.
 * @return Tab content.
 */
const GeneralTab = ( {
	attributes,
	setAttributes,
	deviceType,
	openPanel,
	onTogglePanel,
}: PanelProps ) => {
	const {
		showLabel,
		labelText,
		showDate,
		tickerEffect,
		autoplay,
		autoplayDelay,
		speed,
		pauseOnHover,
		showPlayPause,
		showNavigation,
		allowTouchMove,
		tickerStyle,
		marqueeSpeed,
		typeSpeed,
	} = attributes;
	const style = [ 'marquee', 'vertical', 'typewriter' ].includes(
		tickerStyle
	)
		? tickerStyle
		: 'step';
	const isMarquee = style === 'marquee';
	const isTypewriter = style === 'typewriter';
	// The marquee and the typewriter always move.
	const moves = isMarquee || isTypewriter || autoplay !== false;

	const setQueryAttributes = ( updates: Partial< NewsTickerAttributes > ) => {
		const next = { ...updates };
		DEVICE_INDEPENDENT_QUERY_KEYS.forEach( ( key ) => {
			if ( next[ key ] && typeof next[ key ] === 'object' ) {
				next[ key ] = syncAllDevices(
					attributes[ key ],
					next[ key ],
					deviceType
				) as Responsive< string | number >;
			}
		} );
		setAttributes( next );
	};

	return (
		<>
			<PanelBody
				title={ __( 'Content', 'gslider-blocks' ) }
				opened={ openPanel === 'content' }
				onToggle={ () => onTogglePanel( 'content' ) }
			>
				<ToggleControl
					label={ __( 'Show Label', 'gslider-blocks' ) }
					checked={ showLabel !== false }
					onChange={ ( value ) =>
						setAttributes( { showLabel: value } )
					}
				/>
				{ showLabel !== false && (
					<InputControls
						label={ __( 'Label Text', 'gslider-blocks' ) }
						value={ labelText }
						onChangeValue={ ( value ) =>
							setAttributes( { labelText: value } )
						}
						helpText={ __(
							'Empty shows "Breaking News". The label also names the ticker for screen readers.',
							'gslider-blocks'
						) }
					/>
				) }
				<ToggleControl
					label={ __( 'Show Date', 'gslider-blocks' ) }
					checked={ showDate !== false }
					onChange={ ( value ) =>
						setAttributes( { showDate: value } )
					}
				/>
			</PanelBody>

			<QuerySettingsPanel
				attributes={ attributes }
				setAttributes={ setQueryAttributes }
				opened={ openPanel === 'query-settings' }
				onToggle={ () => onTogglePanel( 'query-settings' ) }
				panelTitle={ __( 'Query Settings', 'gslider-blocks' ) }
				deviceType={ deviceType }
				showRelatedPostsQuery={ true }
			/>

			<PanelBody
				title={ __( 'Playback', 'gslider-blocks' ) }
				opened={ openPanel === 'playback' }
				onToggle={ () => onTogglePanel( 'playback' ) }
			>
				<SwitcherControl
					label={ __( 'Ticker Style', 'gslider-blocks' ) }
					options={ STYLE_OPTIONS }
					value={ style }
					onChange={ ( value ) =>
						setAttributes( { tickerStyle: value } )
					}
					help={ STYLE_HELP[ style ] }
				/>
				{ style === 'step' && (
					<SwitcherControl
						label={ __( 'Transition Effect', 'gslider-blocks' ) }
						options={ EFFECT_OPTIONS }
						value={ tickerEffect || 'slide' }
						onChange={ ( value ) =>
							setAttributes( { tickerEffect: value } )
						}
					/>
				) }
				{ isMarquee ? (
					<ResponsiveRangeControl
						min={ 10 }
						max={ 400 }
						step={ 5 }
						label={ __(
							'Speed (pixels per second)',
							'gslider-blocks'
						) }
						rangeValue={ marqueeSpeed }
						onChangeValue={ ( value ) =>
							setAttributes( { marqueeSpeed: value } )
						}
						deviceType={ deviceType }
						resetFallbackValue={ '60' }
						isRangeUnit={ false }
					/>
				) : null }
				{ isTypewriter && (
					<ResponsiveRangeControl
						min={ 10 }
						max={ 300 }
						step={ 5 }
						label={ __(
							'Typing Speed (ms per letter)',
							'gslider-blocks'
						) }
						rangeValue={ typeSpeed }
						onChangeValue={ ( value ) =>
							setAttributes( { typeSpeed: value } )
						}
						deviceType={ deviceType }
						resetFallbackValue={ '50' }
						isRangeUnit={ false }
					/>
				) }
				{ ! isMarquee && ! isTypewriter && (
					<ToggleControl
						label={ __( 'Autoplay', 'gslider-blocks' ) }
						checked={ autoplay !== false }
						onChange={ ( value ) =>
							setAttributes( { autoplay: value } )
						}
					/>
				) }
				{ ! isMarquee && moves && (
					<ResponsiveRangeControl
						min={ 1000 }
						max={ 30000 }
						step={ 500 }
						label={ __( 'Delay (ms)', 'gslider-blocks' ) }
						rangeValue={ autoplayDelay }
						onChangeValue={ ( value ) =>
							setAttributes( { autoplayDelay: value } )
						}
						deviceType={ deviceType }
						resetFallbackValue={ '4000' }
						isRangeUnit={ false }
					/>
				) }
				{ moves && (
					<>
						<ToggleControl
							label={ __( 'Pause on Hover', 'gslider-blocks' ) }
							checked={ pauseOnHover !== false }
							onChange={ ( value ) =>
								setAttributes( { pauseOnHover: value } )
							}
						/>
						<ToggleControl
							label={ __(
								'Play/Pause Button',
								'gslider-blocks'
							) }
							help={ PLAY_PAUSE_HELP }
							checked={ showPlayPause !== false }
							onChange={ ( value ) =>
								setAttributes( { showPlayPause: value } )
							}
						/>
					</>
				) }
				{ ! isMarquee && ! isTypewriter && (
					<ResponsiveRangeControl
						min={ 0 }
						max={ 5000 }
						step={ 50 }
						label={ __(
							'Transition Speed (ms)',
							'gslider-blocks'
						) }
						rangeValue={ speed }
						onChangeValue={ ( value ) =>
							setAttributes( { speed: value } )
						}
						deviceType={ deviceType }
						resetFallbackValue={ '600' }
						isRangeUnit={ false }
					/>
				) }
				{ ! isMarquee && (
					<ToggleControl
						label={ __(
							'Previous and Next Buttons',
							'gslider-blocks'
						) }
						checked={ showNavigation !== false }
						onChange={ ( value ) =>
							setAttributes( { showNavigation: value } )
						}
					/>
				) }
				{ ! isMarquee && ! isTypewriter && (
					<ToggleControl
						label={ __( 'Touch Swipe Control', 'gslider-blocks' ) }
						checked={ allowTouchMove !== false }
						onChange={ ( value ) =>
							setAttributes( { allowTouchMove: value } )
						}
					/>
				) }
			</PanelBody>
		</>
	);
};

/**
 * Styles tab: label, headline, date and buttons.
 *
 * @param props               Component properties.
 * @param props.attributes    Block attributes.
 * @param props.setAttributes Attribute setter.
 * @param props.deviceType    Previewed device.
 * @param props.openPanel     Open panel key.
 * @param props.onTogglePanel Panel toggle callback.
 * @return Tab content.
 */
const StylesTab = ( {
	attributes,
	setAttributes,
	deviceType,
	openPanel,
	onTogglePanel,
}: PanelProps ) => (
	<>
		<PanelBody
			title={ __( 'Label', 'gslider-blocks' ) }
			opened={ openPanel === 'label' }
			onToggle={ () => onTogglePanel( 'label' ) }
		>
			<ColorControl
				label={ __( 'Text Color', 'gslider-blocks' ) }
				color={ attributes.labelColor }
				onChangeColor={ ( value ) =>
					setAttributes( { labelColor: value } )
				}
				defaultColor=""
			/>
			<ColorControl
				label={ __( 'Background Color', 'gslider-blocks' ) }
				color={ attributes.labelBackgroundColor }
				onChangeColor={ ( value ) =>
					setAttributes( { labelBackgroundColor: value } )
				}
				defaultColor=""
			/>
			<ResponsiveTypographyControl
				fontFamily={ attributes.labelFontFamily }
				onChangeFontFamily={ ( value ) =>
					setAttributes( { labelFontFamily: value } )
				}
				fontSize={ attributes.labelFontSize }
				onChangeFontSize={ ( value ) =>
					setAttributes( { labelFontSize: value } )
				}
				fontSizeUnits={ attributes.labelFontSizeUnits }
				onChangeFontSizeUnit={ ( value ) =>
					setAttributes( { labelFontSizeUnits: value } )
				}
				fontWeight={ attributes.labelFontWeight }
				onChangeFontWeight={ ( value ) =>
					setAttributes( { labelFontWeight: value } )
				}
				fontStyle={ attributes.labelFontStyle }
				onChangeFontStyle={ ( value ) =>
					setAttributes( { labelFontStyle: value } )
				}
				textTransform={ attributes.labelTextTransform }
				onChangeTextTransform={ ( value ) =>
					setAttributes( { labelTextTransform: value } )
				}
				textDecoration={ attributes.labelTextDecoration }
				onChangeTextDecoration={ ( value ) =>
					setAttributes( { labelTextDecoration: value } )
				}
				lineHeight={ attributes.labelLineHeight }
				onChangeLineHeight={ ( value ) =>
					setAttributes( { labelLineHeight: value } )
				}
				lineHeightUnits={ attributes.labelLineHeightUnits }
				onChangeLineHeightUnit={ ( value ) =>
					setAttributes( { labelLineHeightUnits: value } )
				}
				letterSpacing={ attributes.labelLetterSpacing }
				onChangeLetterSpacing={ ( value ) =>
					setAttributes( { labelLetterSpacing: value } )
				}
				letterSpacingUnits={ attributes.labelLetterSpacingUnits }
				onChangeLetterSpacingUnit={ ( value ) =>
					setAttributes( { labelLetterSpacingUnits: value } )
				}
				wordSpacing={ attributes.labelWordSpacing }
				onChangeWordSpacing={ ( value ) =>
					setAttributes( { labelWordSpacing: value } )
				}
				wordSpacingUnits={ attributes.labelWordSpacingUnits }
				onChangeWordSpacingUnit={ ( value ) =>
					setAttributes( { labelWordSpacingUnits: value } )
				}
				deviceType={ deviceType }
			/>
			<ResponsiveSpacingControl
				label={ __( 'Padding', 'gslider-blocks' ) }
				deviceType={ deviceType }
				onChangeDeviceType={ ( value ) =>
					setAttributes( { deviceType: value } )
				}
				units={ attributes.labelPaddingUnits }
				onChangeUnits={ ( value ) =>
					setAttributes( { labelPaddingUnits: value } )
				}
				desktopSpacing={ attributes.labelPaddingDesktop }
				onChangeDesktopSpacing={ ( value ) =>
					setAttributes( { labelPaddingDesktop: value } )
				}
				desktopSpacingStyle={ ( value ) =>
					setAttributes( { labelPaddingDesktopCssStyle: value } )
				}
				tabletSpacing={ attributes.labelPaddingTablet }
				onChangeTabletSpacing={ ( value ) =>
					setAttributes( { labelPaddingTablet: value } )
				}
				tabletSpacingStyle={ ( value ) =>
					setAttributes( { labelPaddingTabletCssStyle: value } )
				}
				mobileSpacing={ attributes.labelPaddingMobile }
				onChangeMobileSpacing={ ( value ) =>
					setAttributes( { labelPaddingMobile: value } )
				}
				mobileSpacingStyle={ ( value ) =>
					setAttributes( { labelPaddingMobileCssStyle: value } )
				}
				isLinked={ attributes.labelPaddingLink }
				onChangeLink={ ( value ) =>
					setAttributes( { labelPaddingLink: value } )
				}
			/>
		</PanelBody>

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

		<PanelBody
			title={ __( 'Buttons', 'gslider-blocks' ) }
			opened={ openPanel === 'controls' }
			onToggle={ () => onTogglePanel( 'controls' ) }
		>
			<>
				<SwitcherControl
					label={ __( 'Color', 'gslider-blocks' ) }
					options={ NORMAL_HOVER }
					value={ attributes.controlsColorSwitcher }
					onChange={ ( value ) =>
						setAttributes( { controlsColorSwitcher: value } )
					}
				/>
				{ attributes.controlsColorSwitcher === 'normal' && (
					<ColorControl
						label={ __( 'Normal Color', 'gslider-blocks' ) }
						color={ attributes.controlsColor }
						onChangeColor={ ( value ) =>
							setAttributes( { controlsColor: value } )
						}
						defaultColor=""
					/>
				) }
				{ attributes.controlsColorSwitcher === 'hover' && (
					<ColorControl
						label={ __( 'Hover Color', 'gslider-blocks' ) }
						color={ attributes.controlsColorHover }
						onChangeColor={ ( value ) =>
							setAttributes( { controlsColorHover: value } )
						}
						defaultColor=""
					/>
				) }
			</>
		</PanelBody>
	</>
);

/**
 * News Ticker inspector.
 *
 * @param props               Component properties.
 * @param props.attributes    Block attributes.
 * @param props.setAttributes Attribute setter.
 * @return Inspector tabs.
 */
const Inspector = ( { attributes, setAttributes }: InspectorProps ) => {
	const { deviceType } = attributes;
	const [ openPanels, setOpenPanels ] =
		useState< OpenPanels >( DEFAULT_OPEN_PANELS );
	const togglePanel = useCallback( ( tabName: Tab, panelKey: string ) => {
		setOpenPanels( ( prev ) => ( {
			...prev,
			[ tabName ]: prev[ tabName ] === panelKey ? null : panelKey,
		} ) );
	}, [] );

	return (
		<InspectorControl
			generalControls={
				<GeneralTab
					attributes={ attributes }
					setAttributes={ setAttributes }
					deviceType={ deviceType }
					openPanel={ openPanels.general }
					onTogglePanel={ ( key ) => togglePanel( 'general', key ) }
				/>
			}
			styleControls={
				<StylesTab
					attributes={ attributes }
					setAttributes={ setAttributes }
					deviceType={ deviceType }
					openPanel={ openPanels.styles }
					onTogglePanel={ ( key ) => togglePanel( 'styles', key ) }
				/>
			}
			advancedControls={
				<AdvancedTab
					attributes={ attributes }
					setAttributes={ setAttributes }
					deviceType={ deviceType }
					openPanel={ openPanels.advanced }
					onTogglePanel={ ( key ) => togglePanel( 'advanced', key ) }
				/>
			}
		/>
	);
};

export default memo( Inspector );
