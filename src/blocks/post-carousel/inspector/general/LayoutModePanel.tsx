/* eslint-disable import/no-unresolved */
import { __ } from '@wordpress/i18n';
import { useEffect, useRef, useState } from '@wordpress/element';
import { PanelBody, ToggleControl } from '@wordpress/components';
import PresetSelector from '@Components/preset-selector';
import SelectControls from '@Components/select-controls';
import SwitcherControl from '@Components/switcher-control';
import GradientColorControl from '@Components/gradient-color-control';
import ColorControl from '@Components/color-control';
import InputControls from '@Components/input-control';
import ResponsiveRangeControl from '@Components/responsive-range-control';
import { POST_CAROUSEL_PRESETS } from '../../preset';
import buildPresetUpdates from '@Carousel/inspector/buildPresetUpdates';
import { gridPostCountUpdates } from '../../gridPages';
import useDerivedAttributes from '@Carousel/inspector/useDerivedAttributes';
import type { HeroHeight, PanelProps, PresetStyles } from '../../types';

const LAYOUT_MODE_OPTIONS = [
	{ label: __( 'Classic', 'gslider-blocks' ), value: 'classic' },
	{ label: __( 'Overlay', 'gslider-blocks' ), value: 'overlay' },
	{ label: __( 'Editorial Split', 'gslider-blocks' ), value: 'horizontal' },
	{ label: __( 'Cinematic Hero', 'gslider-blocks' ), value: 'hero' },
	{
		label: __( 'Minimal Typographic', 'gslider-blocks' ),
		value: 'minimal',
	},
	{
		label: __( 'Newsroom Stage', 'gslider-blocks' ),
		value: 'newsroom',
	},
	{
		label: __( 'Changelog Timeline', 'gslider-blocks' ),
		value: 'timeline',
	},
	{
		label: __( 'Overlay Grid', 'gslider-blocks' ),
		value: 'grid',
	},
];

/**
 * Layouts whose text sits on the photo under a dark scrim. Every other
 * layout puts it on the card surface.
 */
const PHOTO_SURFACE_LAYOUTS = [ 'overlay', 'hero', 'grid' ];

/**
 * The preset designed for each layout, applied when a layout change moves
 * the text between the card surface and the photo.
 */
const LAYOUT_PRESETS: Record< string, string > = {
	classic: 'classic-card',
	overlay: 'modern-overlay',
	horizontal: 'editorial-split',
	hero: 'cinematic-hero',
	minimal: 'minimal-typo',
	newsroom: 'newsroom-stage',
	timeline: 'changelog-timeline',
	grid: 'overlay-grid',
};

const GRID_PAGE_SHAPE_OPTIONS = [
	{
		label: __( 'One large, four small', 'gslider-blocks' ),
		value: '1-4',
	},
	{
		label: __( 'One large, three small', 'gslider-blocks' ),
		value: '1-3',
	},
	{
		label: __( 'One large, two small', 'gslider-blocks' ),
		value: '1-2',
	},
	{ label: __( 'Two large', 'gslider-blocks' ), value: '2' },
];

const TIMELINE_DATE_POSITION_OPTIONS = [
	{ label: __( 'Above Dot', 'gslider-blocks' ), value: 'above' },
	{ label: __( 'Below Dot', 'gslider-blocks' ), value: 'below' },
];

const NEWSROOM_QUEUE_POSITIONS = [
	{ label: __( 'Right', 'gslider-blocks' ), value: 'right' },
	{ label: __( 'Left', 'gslider-blocks' ), value: 'left' },
];

const HERO_ALIGNMENT_OPTIONS = [
	{ label: __( 'Bottom Left', 'gslider-blocks' ), value: 'bottom-left' },
	{ label: __( 'Center', 'gslider-blocks' ), value: 'center' },
	{ label: __( 'Bottom Center', 'gslider-blocks' ), value: 'bottom-center' },
];

const MEDIA_POSITION_OPTIONS = [
	{ label: __( 'Left', 'gslider-blocks' ), value: 'left' },
	{ label: __( 'Right', 'gslider-blocks' ), value: 'right' },
];

const DEFAULT_OVERLAY_SCRIM =
	'linear-gradient(to top, rgba(0, 0, 0, 0.88) 0%, rgba(0, 0, 0, 0.64) 50%, rgba(0, 0, 0, 0.55) 88%, rgba(0, 0, 0, 0.2) 100%)';

/**
 * Clamp numeric integer input within inclusive bounds.
 *
 * @param raw      Raw input value.
 * @param min      Minimum allowed value.
 * @param max      Maximum allowed value.
 * @param fallback Default fallback value.
 * @return Clamped integer value.
 */
const clampNumber = (
	raw: string,
	min: number,
	max: number,
	fallback: number
) => {
	const parsed = parseInt( raw, 10 );
	if ( Number.isNaN( parsed ) ) {
		return fallback;
	}
	return Math.min( max, Math.max( min, parsed ) );
};

/**
 * Clamp floating-point input within inclusive bounds.
 *
 * @param raw      Raw input value.
 * @param min      Minimum allowed value.
 * @param max      Maximum allowed value.
 * @param fallback Default fallback value.
 * @return Clamped two-decimal float value.
 */
const clampFloat = (
	raw: string,
	min: number,
	max: number,
	fallback: number
) => {
	const parsed = parseFloat( raw );
	if ( Number.isNaN( parsed ) ) {
		return fallback;
	}
	return Number( Math.min( max, Math.max( min, parsed ) ).toFixed( 2 ) );
};

/**
 * Inspector panel for curated card layout presets and contextual archetype controls.
 *
 * @param props               Component properties.
 * @param props.attributes    Current block attributes.
 * @param props.setAttributes Block attribute setter callback.
 * @param props.isOpen        Whether panel is expanded.
 * @param props.onToggle      Panel toggle callback.
 * @param props.deviceType    Active responsive viewport.
 * @return Layout & Presets inspector panel.
 */
const LayoutModePanel = ( {
	attributes,
	setAttributes,
	isOpen,
	onToggle,
	deviceType = 'Desktop',
}: PanelProps ) => {
	const setDerivedAttributes = useDerivedAttributes(
		attributes,
		setAttributes
	);
	const pendingPreset = useRef< string | null >( null );
	const {
		presetStyle = 'classic-card',
		postLayoutMode = 'classic',
		heroHeightDesktop = 520,
		heroHeightTablet = 420,
		heroHeightMobile = 400,
		heroContentAlignment = 'bottom-left',
		enableSpotlight = false,
		spotlightScaleSide = 0.92,
		spotlightOpacitySide = 0.65,
		newsroomMainWidth = 65,
		newsroomQueuePosition = 'right',
		horizontalMediaWidth = 45,
		horizontalMediaPosition = 'left',
		overlayGradientScrim = DEFAULT_OVERLAY_SCRIM,
		overlayScrimHeight = 75,
		timelineStemColor = '#e2e8f0',
		timelineStemThickness = 2,
		timelineDotSize = 16,
		timelineDotColor = '#007cba',
		timelineDatePosition = 'above',
		gridTileGap,
		gridPageShape,
	} = attributes;

	const [ isCustomScrim, setIsCustomScrim ] = useState( false );
	const [ scrimHeightDraft, setScrimHeightDraft ] = useState(
		String( overlayScrimHeight )
	);
	const [ mediaWidthDraft, setMediaWidthDraft ] = useState(
		String( horizontalMediaWidth )
	);
	const [ heroDesktopDraft, setHeroDesktopDraft ] = useState(
		String( heroHeightDesktop )
	);
	const [ heroTabletDraft, setHeroTabletDraft ] = useState(
		String( heroHeightTablet )
	);
	const [ heroMobileDraft, setHeroMobileDraft ] = useState(
		String( heroHeightMobile )
	);
	const [ spotlightScaleDraft, setSpotlightScaleDraft ] = useState(
		Number( spotlightScaleSide ).toFixed( 2 )
	);
	const [ spotlightOpacityDraft, setSpotlightOpacityDraft ] = useState(
		Number( spotlightOpacitySide ).toFixed( 2 )
	);
	const [ newsroomWidthDraft, setNewsroomWidthDraft ] = useState(
		String( newsroomMainWidth )
	);
	const [ timelineThicknessDraft, setTimelineThicknessDraft ] = useState(
		String( timelineStemThickness )
	);
	const [ timelineDotSizeDraft, setTimelineDotSizeDraft ] = useState(
		String( timelineDotSize )
	);

	useEffect( () => {
		setScrimHeightDraft( ( prev ) =>
			parseInt( prev, 10 ) === overlayScrimHeight
				? prev
				: String( overlayScrimHeight )
		);
	}, [ overlayScrimHeight ] );

	useEffect( () => {
		setMediaWidthDraft( ( prev ) =>
			parseInt( prev, 10 ) === horizontalMediaWidth
				? prev
				: String( horizontalMediaWidth )
		);
	}, [ horizontalMediaWidth ] );

	useEffect( () => {
		setHeroDesktopDraft( ( prev ) =>
			parseInt( prev, 10 ) === heroHeightDesktop
				? prev
				: String( heroHeightDesktop )
		);
	}, [ heroHeightDesktop ] );

	useEffect( () => {
		setHeroTabletDraft( ( prev ) =>
			parseInt( prev, 10 ) === heroHeightTablet
				? prev
				: String( heroHeightTablet )
		);
	}, [ heroHeightTablet ] );

	useEffect( () => {
		setHeroMobileDraft( ( prev ) =>
			parseInt( prev, 10 ) === heroHeightMobile
				? prev
				: String( heroHeightMobile )
		);
	}, [ heroHeightMobile ] );

	useEffect( () => {
		setSpotlightScaleDraft( ( prev ) =>
			Math.abs( parseFloat( prev ) - spotlightScaleSide ) < 0.0001
				? prev
				: Number( spotlightScaleSide ).toFixed( 2 )
		);
	}, [ spotlightScaleSide ] );

	useEffect( () => {
		setSpotlightOpacityDraft( ( prev ) =>
			Math.abs( parseFloat( prev ) - spotlightOpacitySide ) < 0.0001
				? prev
				: Number( spotlightOpacitySide ).toFixed( 2 )
		);
	}, [ spotlightOpacitySide ] );

	useEffect( () => {
		setNewsroomWidthDraft( ( prev ) =>
			parseInt( prev, 10 ) === newsroomMainWidth
				? prev
				: String( newsroomMainWidth )
		);
	}, [ newsroomMainWidth ] );

	useEffect( () => {
		setTimelineThicknessDraft( ( prev ) =>
			parseInt( prev, 10 ) === timelineStemThickness
				? prev
				: String( timelineStemThickness )
		);
	}, [ timelineStemThickness ] );

	useEffect( () => {
		setTimelineDotSizeDraft( ( prev ) =>
			parseInt( prev, 10 ) === timelineDotSize
				? prev
				: String( timelineDotSize )
		);
	}, [ timelineDotSize ] );

	const handleScrimHeightChange = ( raw: string | undefined ) => {
		setScrimHeightDraft( raw! );
		const parsed = parseInt( raw!, 10 );
		if ( ! Number.isNaN( parsed ) && parsed >= 40 && parsed <= 100 ) {
			setAttributes( { overlayScrimHeight: parsed } );
		}
	};

	const commitScrimHeight = () => {
		const clamped = clampNumber( scrimHeightDraft, 40, 100, 75 );
		setScrimHeightDraft( String( clamped ) );
		if ( clamped !== overlayScrimHeight ) {
			setAttributes( { overlayScrimHeight: clamped } );
		}
	};

	const handleMediaWidthChange = ( raw: string | undefined ) => {
		setMediaWidthDraft( raw! );
		const parsed = parseInt( raw!, 10 );
		if ( ! Number.isNaN( parsed ) && parsed >= 30 && parsed <= 60 ) {
			setAttributes( { horizontalMediaWidth: parsed } );
		}
	};

	const commitMediaWidth = () => {
		const clamped = clampNumber( mediaWidthDraft, 30, 60, 45 );
		setMediaWidthDraft( String( clamped ) );
		if ( clamped !== horizontalMediaWidth ) {
			setAttributes( { horizontalMediaWidth: clamped } );
		}
	};

	const handleHeroHeightChange = (
		raw: string,
		setter: ( draft: string ) => void,
		key: HeroHeight
	) => {
		setter( raw );
		const parsed = parseInt( raw, 10 );
		if ( ! Number.isNaN( parsed ) && parsed >= 200 && parsed <= 1200 ) {
			setAttributes( { [ key ]: parsed } );
		}
	};

	const commitHeroHeight = (
		draft: string,
		setter: ( draft: string ) => void,
		key: HeroHeight,
		fallback: number,
		currentVal: number
	) => {
		const clamped = clampNumber( draft, 200, 1200, fallback );
		setter( String( clamped ) );
		if ( clamped !== currentVal ) {
			setAttributes( { [ key ]: clamped } );
		}
	};

	const handleSpotlightScaleChange = ( raw: string | undefined ) => {
		setSpotlightScaleDraft( raw! );
		const parsed = parseFloat( raw! );
		if ( ! Number.isNaN( parsed ) && parsed >= 0.8 && parsed <= 0.98 ) {
			setAttributes( {
				spotlightScaleSide: Number( parsed.toFixed( 2 ) ),
			} );
		}
	};

	const commitSpotlightScale = () => {
		const clamped = clampFloat( spotlightScaleDraft, 0.8, 0.98, 0.92 );
		setSpotlightScaleDraft( clamped.toFixed( 2 ) );
		if ( Math.abs( clamped - spotlightScaleSide ) >= 0.0001 ) {
			setAttributes( { spotlightScaleSide: clamped } );
		}
	};

	const handleSpotlightOpacityChange = ( raw: string | undefined ) => {
		setSpotlightOpacityDraft( raw! );
		const parsed = parseFloat( raw! );
		if ( ! Number.isNaN( parsed ) && parsed >= 0.3 && parsed <= 1.0 ) {
			setAttributes( {
				spotlightOpacitySide: Number( parsed.toFixed( 2 ) ),
			} );
		}
	};

	const commitSpotlightOpacity = () => {
		const clamped = clampFloat( spotlightOpacityDraft, 0.3, 1.0, 0.65 );
		setSpotlightOpacityDraft( clamped.toFixed( 2 ) );
		if ( Math.abs( clamped - spotlightOpacitySide ) >= 0.0001 ) {
			setAttributes( { spotlightOpacitySide: clamped } );
		}
	};

	/**
	 * PresetSelector reports the chosen preset first and its attribute
	 * overrides second. Hold the slug so both land in one change, which makes
	 * a preset a single undo step.
	 *
	 * @param value Selected preset slug.
	 */
	const handlePresetChange = ( value: string ) => {
		pendingPreset.current = value;
	};

	/**
	 * Store what PresetSelector writes: the preset overrides as one edit, and
	 * its synced `*CssStyle` strings as derived values outside the history.
	 *
	 * @param updates Attribute updates emitted by PresetSelector.
	 */
	const applyPresetAttributes = ( updates: PresetStyles ) => {
		const keys = Object.keys( updates );
		if ( keys.every( ( key ) => key.endsWith( 'CssStyle' ) ) ) {
			setDerivedAttributes( updates );
			return;
		}
		const preset = pendingPreset.current;
		pendingPreset.current = null;
		const gridCount =
			updates.postLayoutMode === 'grid'
				? gridPostCountUpdates( attributes )
				: {};
		setAttributes(
			preset
				? { ...updates, ...gridCount, presetStyle: preset }
				: { ...updates, ...gridCount }
		);
	};

	/**
	 * Colours are designed per surface, so a layout change that moves the
	 * text between the card surface and the photo also needs the preset
	 * designed for the chosen layout.
	 *
	 * @param value Selected layout mode.
	 * @return The preset's attribute updates, or none when the surface stays.
	 */
	const getSurfacePresetUpdates = ( value: string ) => {
		const changesSurface =
			PHOTO_SURFACE_LAYOUTS.includes( value ) !==
			PHOTO_SURFACE_LAYOUTS.includes( postLayoutMode );
		return (
			( changesSurface &&
				buildPresetUpdates(
					LAYOUT_PRESETS[ value ],
					attributes,
					POST_CAROUSEL_PRESETS
				) ) ||
			{}
		);
	};

	return (
		<PanelBody
			title={ __( 'Presets & Layout', 'gslider-blocks' ) }
			opened={ isOpen }
			onToggle={ onToggle }
		>
			<div className="gslider-post-carousel-preset-picker">
				<PresetSelector
					label={ __( 'Card Preset', 'gslider-blocks' ) }
					presets={ POST_CAROUSEL_PRESETS }
					value={ presetStyle }
					onChange={ handlePresetChange }
					setAttributes={ applyPresetAttributes }
					currentAttributes={ attributes }
					columns={ 2 }
					defaultPresetValue="classic-card"
				/>
			</div>

			<SelectControls
				label={ __( 'Card Layout', 'gslider-blocks' ) }
				options={ LAYOUT_MODE_OPTIONS }
				value={ postLayoutMode }
				onChange={ ( value ) =>
					setAttributes( {
						postLayoutMode: value,
						...getSurfacePresetUpdates( value ),
						...( value === 'grid'
							? gridPostCountUpdates( attributes )
							: {} ),
					} )
				}
			/>

			{ postLayoutMode === 'hero' && (
				<>
					<SelectControls
						label={ __(
							'Hero Content Alignment',
							'gslider-blocks'
						) }
						options={ HERO_ALIGNMENT_OPTIONS }
						value={ heroContentAlignment }
						onChange={ ( value ) =>
							setAttributes( { heroContentAlignment: value } )
						}
					/>

					<div
						onBlur={ () =>
							commitHeroHeight(
								heroDesktopDraft,
								setHeroDesktopDraft,
								'heroHeightDesktop',
								520,
								heroHeightDesktop
							)
						}
					>
						<InputControls
							label={ __(
								'Hero Min Height Desktop (px)',
								'gslider-blocks'
							) }
							value={ heroDesktopDraft }
							onChangeValue={ ( raw ) =>
								handleHeroHeightChange(
									raw!,
									setHeroDesktopDraft,
									'heroHeightDesktop'
								)
							}
							helpText={ __(
								'Minimum hero stage height on desktop (200–1200px).',
								'gslider-blocks'
							) }
						/>
					</div>

					<div
						onBlur={ () =>
							commitHeroHeight(
								heroTabletDraft,
								setHeroTabletDraft,
								'heroHeightTablet',
								420,
								heroHeightTablet
							)
						}
					>
						<InputControls
							label={ __(
								'Hero Min Height Tablet (px)',
								'gslider-blocks'
							) }
							value={ heroTabletDraft }
							onChangeValue={ ( raw ) =>
								handleHeroHeightChange(
									raw!,
									setHeroTabletDraft,
									'heroHeightTablet'
								)
							}
							helpText={ __(
								'Minimum hero stage height on tablet (200–1200px).',
								'gslider-blocks'
							) }
						/>
					</div>

					<div
						onBlur={ () =>
							commitHeroHeight(
								heroMobileDraft,
								setHeroMobileDraft,
								'heroHeightMobile',
								400,
								heroHeightMobile
							)
						}
					>
						<InputControls
							label={ __(
								'Hero Min Height Mobile (px)',
								'gslider-blocks'
							) }
							value={ heroMobileDraft }
							onChangeValue={ ( raw ) =>
								handleHeroHeightChange(
									raw!,
									setHeroMobileDraft,
									'heroHeightMobile'
								)
							}
							helpText={ __(
								'Minimum hero stage height on mobile (200–1200px).',
								'gslider-blocks'
							) }
						/>
					</div>
				</>
			) }

			{ postLayoutMode === 'grid' && (
				<>
					<SelectControls
						label={ __( 'Page Shape', 'gslider-blocks' ) }
						options={ GRID_PAGE_SHAPE_OPTIONS }
						value={ gridPageShape || '1-4' }
						onChange={ ( value ) =>
							setAttributes( {
								gridPageShape: value,
								...gridPostCountUpdates( {
									...attributes,
									gridPageShape: value,
								} ),
							} )
						}
					/>
					<p className="components-base-control__help">
						{ __(
							'Each slide is a page of posts in this shape. Narrow containers stack the large tile above the others.',
							'gslider-blocks'
						) }
					</p>
					<ResponsiveRangeControl
						min={ 0 }
						max={ 48 }
						label={ __( 'Tile Gap (px)', 'gslider-blocks' ) }
						rangeValue={ gridTileGap }
						onChangeValue={ ( value ) =>
							setAttributes( { gridTileGap: value } )
						}
						deviceType={ deviceType }
						step={ 1 }
						resetFallbackValue={ '16' }
						isRangeUnit={ false }
					/>
				</>
			) }

			{ ( postLayoutMode === 'overlay' || postLayoutMode === 'grid' ) && (
				<>
					<GradientColorControl
						label={ __(
							'Overlay Gradient Scrim',
							'gslider-blocks'
						) }
						globalCustomGradientSwitcher={ isCustomScrim }
						setGlobalCustomGradientSwitcher={ setIsCustomScrim }
						globalCustomGradientInputValue={ overlayGradientScrim }
						setGlobalCustomGradientInputValue={ ( value ) =>
							setAttributes( {
								overlayGradientScrim:
									value || DEFAULT_OVERLAY_SCRIM,
							} )
						}
						globalGradientColor={ overlayGradientScrim }
						setGlobalGradientColor={ ( value ) =>
							setAttributes( {
								overlayGradientScrim:
									value || DEFAULT_OVERLAY_SCRIM,
							} )
						}
					/>

					<div onBlur={ commitScrimHeight }>
						<InputControls
							label={ __( 'Scrim Height (%)', 'gslider-blocks' ) }
							value={ scrimHeightDraft }
							onChangeValue={ handleScrimHeightChange }
							helpText={ __(
								'Gradient scrim minimum height percentage (40–100%).',
								'gslider-blocks'
							) }
						/>
					</div>
				</>
			) }

			{ postLayoutMode === 'horizontal' && (
				<>
					<SwitcherControl
						label={ __( 'Media Position', 'gslider-blocks' ) }
						options={ MEDIA_POSITION_OPTIONS }
						value={ horizontalMediaPosition }
						onChange={ ( value ) =>
							setAttributes( { horizontalMediaPosition: value } )
						}
					/>

					<div onBlur={ commitMediaWidth }>
						<InputControls
							label={ __(
								'Media Column Width (%)',
								'gslider-blocks'
							) }
							value={ mediaWidthDraft }
							onChangeValue={ handleMediaWidthChange }
							helpText={ __(
								'Image column width percentage on desktop/tablet (30–60%).',
								'gslider-blocks'
							) }
						/>
					</div>
				</>
			) }

			{ postLayoutMode === 'newsroom' && (
				<>
					<div
						onBlur={ () => {
							const clamped = clampNumber(
								newsroomWidthDraft,
								50,
								80,
								65
							);
							setNewsroomWidthDraft( String( clamped ) );
							if ( clamped !== newsroomMainWidth ) {
								setAttributes( {
									newsroomMainWidth: clamped,
								} );
							}
						} }
					>
						<InputControls
							label={ __(
								'Main Stage Width (%)',
								'gslider-blocks'
							) }
							value={ newsroomWidthDraft }
							onChangeValue={ ( raw ) => {
								setNewsroomWidthDraft( raw! );
								const parsed = parseInt( raw!, 10 );
								if (
									! Number.isNaN( parsed ) &&
									parsed >= 50 &&
									parsed <= 80
								) {
									setAttributes( {
										newsroomMainWidth: parsed,
									} );
								}
							} }
							helpText={ __(
								'Width of the primary story slider on desktop (50–80%).',
								'gslider-blocks'
							) }
						/>
					</div>

					<SelectControls
						label={ __(
							'Headline Queue Position',
							'gslider-blocks'
						) }
						options={ NEWSROOM_QUEUE_POSITIONS }
						value={ newsroomQueuePosition }
						onChange={ ( value ) =>
							setAttributes( {
								newsroomQueuePosition: value,
							} )
						}
					/>
				</>
			) }

			{ postLayoutMode === 'timeline' && (
				<>
					<SwitcherControl
						label={ __( 'Date Position', 'gslider-blocks' ) }
						options={ TIMELINE_DATE_POSITION_OPTIONS }
						value={ timelineDatePosition }
						onChange={ ( value ) =>
							setAttributes( { timelineDatePosition: value } )
						}
					/>

					<div
						onBlur={ () => {
							const clamped = clampNumber(
								timelineThicknessDraft,
								1,
								10,
								2
							);
							setTimelineThicknessDraft( String( clamped ) );
							if ( clamped !== timelineStemThickness ) {
								setAttributes( {
									timelineStemThickness: clamped,
								} );
							}
						} }
					>
						<InputControls
							label={ __(
								'Stem Thickness (px)',
								'gslider-blocks'
							) }
							value={ timelineThicknessDraft }
							onChangeValue={ ( raw ) => {
								setTimelineThicknessDraft( raw! );
								const parsed = parseInt( raw!, 10 );
								if (
									! Number.isNaN( parsed ) &&
									parsed >= 1 &&
									parsed <= 10
								) {
									setAttributes( {
										timelineStemThickness: parsed,
									} );
								}
							} }
							helpText={ __(
								'Horizontal rail stem line thickness (1–10px).',
								'gslider-blocks'
							) }
						/>
					</div>

					<div
						onBlur={ () => {
							const clamped = clampNumber(
								timelineDotSizeDraft,
								8,
								48,
								16
							);
							setTimelineDotSizeDraft( String( clamped ) );
							if ( clamped !== timelineDotSize ) {
								setAttributes( {
									timelineDotSize: clamped,
								} );
							}
						} }
					>
						<InputControls
							label={ __(
								'Milestone Dot Size (px)',
								'gslider-blocks'
							) }
							value={ timelineDotSizeDraft }
							onChangeValue={ ( raw ) => {
								setTimelineDotSizeDraft( raw! );
								const parsed = parseInt( raw!, 10 );
								if (
									! Number.isNaN( parsed ) &&
									parsed >= 8 &&
									parsed <= 48
								) {
									setAttributes( {
										timelineDotSize: parsed,
									} );
								}
							} }
							helpText={ __(
								'Milestone circular node diameter (8–48px).',
								'gslider-blocks'
							) }
						/>
					</div>

					<ColorControl
						label={ __( 'Stem Color', 'gslider-blocks' ) }
						color={ timelineStemColor }
						defaultColor="#e2e8f0"
						onChangeColor={ ( value ) =>
							setAttributes( { timelineStemColor: value } )
						}
					/>

					<ColorControl
						label={ __( 'Milestone Dot Color', 'gslider-blocks' ) }
						color={ timelineDotColor }
						defaultColor="#007cba"
						onChangeColor={ ( value ) =>
							setAttributes( { timelineDotColor: value } )
						}
					/>
				</>
			) }

			{ ( ( postLayoutMode !== 'hero' &&
				postLayoutMode !== 'newsroom' &&
				postLayoutMode !== 'timeline' &&
				postLayoutMode !== 'grid' ) ||
				( enableSpotlight && postLayoutMode !== 'grid' ) ) && (
				<ToggleControl
					__nextHasNoMarginBottom
					label={ __( 'Highlight Center Slide', 'gslider-blocks' ) }
					help={ __(
						'Emphasize the centered slide while scaling and dimming neighbor slides.',
						'gslider-blocks'
					) }
					checked={ Boolean( enableSpotlight ) }
					onChange={ ( value ) =>
						setAttributes( { enableSpotlight: value } )
					}
				/>
			) }

			{ enableSpotlight && (
				<>
					<div onBlur={ commitSpotlightScale }>
						<InputControls
							label={ __( 'Side Slide Scale', 'gslider-blocks' ) }
							value={ spotlightScaleDraft }
							onChangeValue={ handleSpotlightScaleChange }
							helpText={ __(
								'Scale factor for adjacent slides (0.80–0.98).',
								'gslider-blocks'
							) }
						/>
					</div>

					<div onBlur={ commitSpotlightOpacity }>
						<InputControls
							label={ __(
								'Side Slide Opacity',
								'gslider-blocks'
							) }
							value={ spotlightOpacityDraft }
							onChangeValue={ handleSpotlightOpacityChange }
							helpText={ __(
								'Opacity level for adjacent slides (0.30–1.00).',
								'gslider-blocks'
							) }
						/>
					</div>
				</>
			) }
		</PanelBody>
	);
};

export default LayoutModePanel;
