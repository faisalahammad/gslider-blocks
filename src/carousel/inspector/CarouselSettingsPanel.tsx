/* eslint-disable import/no-unresolved */
import { __ } from '@wordpress/i18n';
import { PanelBody, ToggleControl, RangeControl } from '@wordpress/components';
import { CARD_CAROUSEL_EFFECT_OPTIONS, SLIDER_DIRECTION } from '@Constants';
import ResponsiveRangeControl from '@Components/responsive-range-control';
import SelectControls from '@Components/select-controls';
import Select2Control from '@Components/select2-control';
import ColorControl from '@Components/color-control';
import SwitcherControl from '@Components/switcher-control';
import {
	canFade,
	SINGLE_POST_EFFECTS,
	resolveCarouselDirection,
} from '@Carousel/carouselEffect';
import { MAX_ROWS, rowsOf } from '@Carousel/rows';
import type { ReactNode } from 'react';
import type { PanelProps, SlideLayout } from '../types';

interface Props extends PanelProps {
	progressLine?: boolean;
	layout?: SlideLayout;
	allowRows?: boolean;
	mobileCarouselControls?: ReactNode;
	children?: ReactNode;
}

/**
 * Shown under each column control: the frontend and the canvas drop columns
 * the container cannot hold (see fitColumns.ts).
 */
const COLUMN_FIT_NOTE = __(
	'On tablets and desktops a narrow container shows fewer columns, so cards stay readable.',
	'gslider-blocks'
);

/**
 * Shown when Fade is selected but the settings do not allow it, in which
 * case the carousel slides instead (see carouselEffect.ts).
 */
const STEP_NOTE = __(
	'Slides one arrow press or swipe moves. 0 moves a full page; a step never goes past the slides in view, and centred or spotlight carousels move one slide.',
	'gslider-blocks'
);

const ROWS_NOTE = __(
	'Rows slide together and fill column by column, so the last page never starts with an empty row. More than one row turns Infinite Loop and Adaptive Height off and uses the Slide effect. Vertical, centred, spotlight and marquee carousels keep one row.',
	'gslider-blocks'
);

const ADAPTIVE_HEIGHT_HELP = __(
	'The carousel takes the height of the slides in view, which suits one slide per view. It turns Equal Heights off; with reduced motion the height stays the same.',
	'gslider-blocks'
);

const FADE_NOTE = __(
	'Fade, Cube, Flip and Cards show one post at a time. They need the Standard Carousel mode, one column on every device and Highlight Center Slide turned off; until then the carousel slides.',
	'gslider-blocks'
);

/** Shown when Vertical is selected but the settings do not allow it. */
const VERTICAL_NOTE = __(
	'Vertical needs Highlight Center Slide turned off and the Slide or Fade effect. The Newsroom Stage keeps its own layout. Until then the carousel slides sideways.',
	'gslider-blocks'
);

/** Shown under the height of a vertical carousel. */
const VERTICAL_HEIGHT_NOTE = __(
	'Leave it empty to fit the tallest card. A smaller height shrinks the images, never the text.',
	'gslider-blocks'
);

/** Shown instead of the carousel mode and columns for the Overlay Grid. */
const GRID_NOTE = __(
	'Overlay Grid shows one page of up to five posts per slide, so the carousel mode and the number of columns do not apply.',
	'gslider-blocks'
);

const PLAY_PAUSE_HELP = __(
	'Lets visitors stop the movement with the keyboard, mouse or touch. Keep it on: a carousel that moves on its own needs a way to pause it.',
	'gslider-blocks'
);

const CAROUSEL_MODE_OPTIONS = [
	{ label: __( 'Standard Carousel', 'gslider-blocks' ), value: 'carousel' },
	{
		label: __(
			'Marquee Ticker (Continuous Smooth Glide)',
			'gslider-blocks'
		),
		value: 'marquee',
	},
	{
		label: __( 'Desktop Grid / Mobile Carousel', 'gslider-blocks' ),
		value: 'mobile-only',
	},
];

const AUTOPLAY_PROGRESS_POSITION_OPTIONS = [
	{ label: __( 'Top', 'gslider-blocks' ), value: 'top' },
	{ label: __( 'Bottom', 'gslider-blocks' ), value: 'bottom' },
];

/**
 * Inspector panel for Swiper columns, gap, interaction, loop, autoplay, and transition speed.
 *
 * @param props                        Component properties.
 * @param props.attributes             Current block attributes.
 * @param props.setAttributes          Block attribute setter callback.
 * @param props.deviceType             Active responsive viewport.
 * @param props.isOpen                 Whether panel is expanded.
 * @param props.onToggle               Panel toggle callback.
 * @param props.progressLine           Whether the block offers the autoplay progress line.
 * @param props.layout                 What the block's layout fixes (see carouselEffect.ts).
 *                                     A `paged` layout shows one fixed grid per slide and
 *                                     has no carousel mode, columns, step or rows.
 * @param props.allowRows              Whether the block's layout can show more than one row.
 * @param props.mobileCarouselControls Extra controls for the Desktop Grid /
 *                                     Mobile Carousel, printed after its other controls.
 * @param props.children               Extra controls for the Standard Carousel,
 *                                     printed after the transition speed.
 * @return Carousel settings panel element.
 */
const CarouselSettingsPanel = ( {
	attributes,
	setAttributes,
	deviceType,
	isOpen,
	onToggle,
	progressLine = true,
	layout = {},
	allowRows = true,
	mobileCarouselControls = null,
	children = null,
}: Props ) => {
	const {
		carouselMode,
		carouselPerColumn,
		carouselPerColumnGap,
		slidesPerStep,
		adaptiveHeight,
		carouselRows,
		speed,
		autoplay,
		autoplayDelay,
		infiniteLoop,
		allowTouchMove,
		pauseOnHover,
		stopOnLastSlide,
		reverseDirection,
		centeredSlides,
		freeMode,
		mousewheelControl,
		keyboardNavigation,
		marqueeSpeed,
		marqueePauseOnHover,
		showAutoplayProgress,
		showPlayPause,
		autoplayProgressPosition,
		autoplayProgressColor,
		autoplayProgressHeight,
		desktopGridColumns,
		desktopGridGap,
		carouselEffect,
		carouselDirection,
		carouselVerticalHeight,
	} = attributes;

	const isGridLayout = Boolean( layout.paged );
	const activeMode = isGridLayout ? 'carousel' : carouselMode || 'carousel';
	const isVertical =
		resolveCarouselDirection( attributes, layout ) === 'vertical';

	return (
		<PanelBody
			title={ __( 'Carousel Settings', 'gslider-blocks' ) }
			opened={ isOpen }
			onToggle={ onToggle }
		>
			{ isGridLayout ? (
				<p className="components-base-control__help">{ GRID_NOTE }</p>
			) : (
				<SelectControls
					label={ __( 'Carousel Mode', 'gslider-blocks' ) }
					options={ CAROUSEL_MODE_OPTIONS }
					value={ activeMode }
					onChange={ ( value ) =>
						setAttributes( { carouselMode: value } )
					}
				/>
			) }

			{ activeMode !== 'marquee' && (
				<Select2Control
					label={ __( 'Transition Effect', 'gslider-blocks' ) }
					options={ CARD_CAROUSEL_EFFECT_OPTIONS }
					value={ carouselEffect }
					onChange={ ( value ) =>
						setAttributes( { carouselEffect: value } )
					}
				/>
			) }

			{ activeMode !== 'marquee' && ! isGridLayout && (
				<>
					<ResponsiveRangeControl
						min={ 0 }
						max={ 12 }
						label={ __( 'Slides per Step', 'gslider-blocks' ) }
						rangeValue={ slidesPerStep }
						onChangeValue={ ( value ) =>
							setAttributes( { slidesPerStep: value } )
						}
						deviceType={ deviceType }
						step={ 1 }
						resetFallbackValue={ '1' }
						isRangeUnit={ false }
					/>
					<p className="components-base-control__help">
						{ STEP_NOTE }
					</p>
				</>
			) }

			{ activeMode !== 'marquee' &&
				! isVertical &&
				! isGridLayout &&
				allowRows &&
				! attributes.enableSpotlight &&
				! centeredSlides && (
					<>
						<ResponsiveRangeControl
							min={ 1 }
							max={ MAX_ROWS }
							label={ __( 'Rows', 'gslider-blocks' ) }
							rangeValue={ carouselRows }
							onChangeValue={ ( value ) =>
								setAttributes( { carouselRows: value } )
							}
							deviceType={ deviceType }
							step={ 1 }
							resetFallbackValue={ '1' }
							isRangeUnit={ false }
						/>
						<p className="components-base-control__help">
							{ ROWS_NOTE }
						</p>
					</>
				) }

			{ activeMode !== 'marquee' &&
				! isVertical &&
				! rowsOf( carouselRows ) && (
					<ToggleControl
						label={ __( 'Adaptive Height', 'gslider-blocks' ) }
						help={ ADAPTIVE_HEIGHT_HELP }
						checked={
							Boolean( adaptiveHeight ) &&
							attributes.equalHeight === false
						}
						onChange={ ( value ) =>
							setAttributes(
								value
									? {
											adaptiveHeight: true,
											equalHeight: false,
									  }
									: { adaptiveHeight: false }
							)
						}
					/>
				) }

			{ activeMode !== 'marquee' &&
				SINGLE_POST_EFFECTS.includes( carouselEffect ) &&
				! canFade( attributes, layout ) && (
					<p className="components-base-control__help">
						{ FADE_NOTE }
					</p>
				) }

			{ activeMode === 'marquee' && (
				<>
					<ResponsiveRangeControl
						min={ 1 }
						max={ 12 }
						label={ __( 'Number of Columns', 'gslider-blocks' ) }
						rangeValue={ carouselPerColumn }
						onChangeValue={ ( value ) =>
							setAttributes( { carouselPerColumn: value } )
						}
						deviceType={ deviceType }
						step={ 1 }
						resetFallbackValue={ '3' }
						isRangeUnit={ false }
					/>
					<p className="components-base-control__help">
						{ COLUMN_FIT_NOTE }
					</p>
					<ResponsiveRangeControl
						min={ 0 }
						max={ 200 }
						label={ __( 'Column Gap (px)', 'gslider-blocks' ) }
						rangeValue={ carouselPerColumnGap }
						onChangeValue={ ( value ) =>
							setAttributes( { carouselPerColumnGap: value } )
						}
						deviceType={ deviceType }
						step={ 1 }
						resetFallbackValue={ '20' }
						isRangeUnit={ false }
					/>
					<RangeControl
						label={ __( 'Marquee Speed (ms)', 'gslider-blocks' ) }
						value={ marqueeSpeed ?? 6000 }
						min={ 500 }
						max={ 30000 }
						step={ 500 }
						onChange={ ( value ) =>
							setAttributes( { marqueeSpeed: value } )
						}
					/>
					<ToggleControl
						label={ __( 'Pause on Hover', 'gslider-blocks' ) }
						checked={ marqueePauseOnHover ?? true }
						onChange={ ( value ) =>
							setAttributes( { marqueePauseOnHover: value } )
						}
					/>
					<ToggleControl
						label={ __( 'Play/Pause Button', 'gslider-blocks' ) }
						help={ PLAY_PAUSE_HELP }
						checked={ showPlayPause ?? true }
						onChange={ ( value ) =>
							setAttributes( { showPlayPause: value } )
						}
					/>
				</>
			) }

			{ activeMode === 'mobile-only' && (
				<>
					<RangeControl
						label={ __( 'Desktop Grid Columns', 'gslider-blocks' ) }
						value={ desktopGridColumns ?? 3 }
						min={ 1 }
						max={ 6 }
						step={ 1 }
						onChange={ ( value ) =>
							setAttributes( { desktopGridColumns: value } )
						}
					/>
					<RangeControl
						label={ __(
							'Desktop Grid Gap (px)',
							'gslider-blocks'
						) }
						value={ desktopGridGap ?? 24 }
						min={ 0 }
						max={ 100 }
						step={ 1 }
						onChange={ ( value ) =>
							setAttributes( { desktopGridGap: value } )
						}
					/>
					<ResponsiveRangeControl
						min={ 1 }
						max={ 12 }
						label={ __(
							'Mobile/Tablet Columns',
							'gslider-blocks'
						) }
						rangeValue={ carouselPerColumn }
						onChangeValue={ ( value ) =>
							setAttributes( { carouselPerColumn: value } )
						}
						deviceType={ deviceType }
						step={ 1 }
						resetFallbackValue={ '2' }
						isRangeUnit={ false }
					/>
					<p className="components-base-control__help">
						{ COLUMN_FIT_NOTE }
					</p>
					<ResponsiveRangeControl
						min={ 0 }
						max={ 200 }
						label={ __(
							'Mobile/Tablet Gap (px)',
							'gslider-blocks'
						) }
						rangeValue={ carouselPerColumnGap }
						onChangeValue={ ( value ) =>
							setAttributes( { carouselPerColumnGap: value } )
						}
						deviceType={ deviceType }
						step={ 1 }
						resetFallbackValue={ '10' }
						isRangeUnit={ false }
					/>
					<ToggleControl
						label={ __( 'Infinite Loop', 'gslider-blocks' ) }
						checked={ infiniteLoop }
						onChange={ ( value ) =>
							setAttributes( { infiniteLoop: value } )
						}
					/>
					<ToggleControl
						label={ __( 'Touch Swipe Control', 'gslider-blocks' ) }
						checked={ allowTouchMove }
						onChange={ ( value ) =>
							setAttributes( { allowTouchMove: value } )
						}
					/>
					{ mobileCarouselControls }
				</>
			) }

			{ activeMode === 'carousel' && (
				<>
					{ ! isGridLayout && (
						<>
							<SwitcherControl
								label={ __(
									'Slide Direction',
									'gslider-blocks'
								) }
								options={ SLIDER_DIRECTION }
								value={ carouselDirection || 'horizontal' }
								onChange={ ( value ) =>
									setAttributes( {
										carouselDirection: value,
									} )
								}
							/>
							{ carouselDirection === 'vertical' &&
								! isVertical && (
									<p className="components-base-control__help">
										{ VERTICAL_NOTE }
									</p>
								) }
							{ isVertical && (
								<>
									<ResponsiveRangeControl
										min={ 120 }
										max={ 1600 }
										label={ __(
											'Carousel Height (px)',
											'gslider-blocks'
										) }
										rangeValue={ carouselVerticalHeight }
										onChangeValue={ ( value ) =>
											setAttributes( {
												carouselVerticalHeight: value,
											} )
										}
										deviceType={ deviceType }
										step={ 1 }
										resetFallbackValue={ '' }
										isRangeUnit={ false }
									/>
									<p className="components-base-control__help">
										{ VERTICAL_HEIGHT_NOTE }
									</p>
								</>
							) }
							<ResponsiveRangeControl
								min={ 1 }
								max={ 12 }
								label={
									isVertical
										? __(
												'Posts in View',
												'gslider-blocks'
										  )
										: __(
												'Number of Columns',
												'gslider-blocks'
										  )
								}
								rangeValue={ carouselPerColumn }
								onChangeValue={ ( value ) =>
									setAttributes( {
										carouselPerColumn: value,
									} )
								}
								deviceType={ deviceType }
								step={ 0.1 }
								resetFallbackValue={ '2' }
								isRangeUnit={ false }
							/>
							{ ! isVertical && (
								<p className="components-base-control__help">
									{ COLUMN_FIT_NOTE }
								</p>
							) }
						</>
					) }
					<ResponsiveRangeControl
						min={ 0 }
						max={ 200 }
						label={ __( 'Column Gap (px)', 'gslider-blocks' ) }
						rangeValue={ carouselPerColumnGap }
						onChangeValue={ ( value ) =>
							setAttributes( { carouselPerColumnGap: value } )
						}
						deviceType={ deviceType }
						step={ 1 }
						resetFallbackValue={ '' }
						isRangeUnit={ false }
					/>
					<ToggleControl
						label={ __( 'Infinite Loop', 'gslider-blocks' ) }
						checked={ infiniteLoop }
						onChange={ ( value ) =>
							setAttributes( { infiniteLoop: value } )
						}
					/>
					<ToggleControl
						label={ __( 'Touch Swipe Control', 'gslider-blocks' ) }
						checked={ allowTouchMove }
						onChange={ ( value ) =>
							setAttributes( { allowTouchMove: value } )
						}
					/>
					<ToggleControl
						label={ __(
							'Mousewheel Navigation',
							'gslider-blocks'
						) }
						checked={ mousewheelControl }
						onChange={ ( value ) =>
							setAttributes( { mousewheelControl: value } )
						}
					/>
					<ToggleControl
						label={ __( 'Keyboard Navigation', 'gslider-blocks' ) }
						checked={ keyboardNavigation }
						onChange={ ( value ) =>
							setAttributes( { keyboardNavigation: value } )
						}
					/>
					{ ! isGridLayout && ! attributes.enableSpotlight && (
						<ToggleControl
							label={ __(
								'Center the Active Slide',
								'gslider-blocks'
							) }
							help={ __(
								'Keeps the active slide in the middle, with part of the slides on each side in view.',
								'gslider-blocks'
							) }
							checked={ Boolean( centeredSlides ) }
							onChange={ ( value ) =>
								setAttributes( { centeredSlides: value } )
							}
						/>
					) }
					{ ! isGridLayout && (
						<ToggleControl
							label={ __( 'Free Scroll', 'gslider-blocks' ) }
							help={ __(
								'Swiping glides the slides and stops anywhere, instead of snapping to the next slide.',
								'gslider-blocks'
							) }
							checked={ Boolean( freeMode ) }
							onChange={ ( value ) =>
								setAttributes( { freeMode: value } )
							}
						/>
					) }
					<ToggleControl
						label={ __( 'Autoplay', 'gslider-blocks' ) }
						checked={ autoplay }
						onChange={ ( value ) =>
							setAttributes( { autoplay: value } )
						}
					/>
					{ autoplay && (
						<>
							<ResponsiveRangeControl
								min={ 500 }
								max={ 20000 }
								label={ __(
									'Autoplay Delay (ms)',
									'gslider-blocks'
								) }
								rangeValue={ autoplayDelay }
								onChangeValue={ ( value ) =>
									setAttributes( { autoplayDelay: value } )
								}
								deviceType={ deviceType }
								step={ 100 }
								resetFallbackValue={ '5000' }
								isRangeUnit={ false }
							/>
							<ToggleControl
								label={ __(
									'Pause on Hover',
									'gslider-blocks'
								) }
								checked={ pauseOnHover }
								onChange={ ( value ) =>
									setAttributes( { pauseOnHover: value } )
								}
							/>
							<ToggleControl
								label={ __(
									'Stop Autoplay at Last Slide',
									'gslider-blocks'
								) }
								checked={ stopOnLastSlide }
								onChange={ ( value ) => {
									setAttributes( { stopOnLastSlide: value } );
									// Stopping at the last slide needs a carousel that ends.
									if ( value ) {
										setAttributes( {
											infiniteLoop: false,
										} );
									}
								} }
							/>
							<ToggleControl
								label={ __(
									'Reverse Autoplay Direction',
									'gslider-blocks'
								) }
								checked={ reverseDirection }
								onChange={ ( value ) =>
									setAttributes( {
										reverseDirection: value,
									} )
								}
							/>
							<ToggleControl
								label={ __(
									'Play/Pause Button',
									'gslider-blocks'
								) }
								help={ PLAY_PAUSE_HELP }
								checked={ showPlayPause ?? true }
								onChange={ ( value ) =>
									setAttributes( { showPlayPause: value } )
								}
							/>
							{ progressLine && (
								<ToggleControl
									label={ __(
										'Show Autoplay Progress Line',
										'gslider-blocks'
									) }
									checked={ showAutoplayProgress }
									onChange={ ( value ) =>
										setAttributes( {
											showAutoplayProgress: value,
										} )
									}
								/>
							) }
							{ progressLine && showAutoplayProgress && (
								<>
									<SelectControls
										label={ __(
											'Progress Line Position',
											'gslider-blocks'
										) }
										options={
											AUTOPLAY_PROGRESS_POSITION_OPTIONS
										}
										value={
											autoplayProgressPosition || 'top'
										}
										onChange={ ( value ) =>
											setAttributes( {
												autoplayProgressPosition: value,
											} )
										}
									/>
									<ColorControl
										label={ __(
											'Progress Line Color',
											'gslider-blocks'
										) }
										color={
											autoplayProgressColor || '#007cba'
										}
										onChangeColor={ ( value ) =>
											setAttributes( {
												autoplayProgressColor: value,
											} )
										}
										defaultColor="#007cba"
									/>
									<RangeControl
										label={ __(
											'Progress Line Height (px)',
											'gslider-blocks'
										) }
										value={ autoplayProgressHeight ?? 4 }
										min={ 1 }
										max={ 30 }
										step={ 1 }
										onChange={ ( value ) =>
											setAttributes( {
												autoplayProgressHeight: value,
											} )
										}
									/>
								</>
							) }
						</>
					) }
					<ResponsiveRangeControl
						min={ 100 }
						max={ 5000 }
						label={ __(
							'Transition Speed (ms)',
							'gslider-blocks'
						) }
						rangeValue={ speed }
						onChangeValue={ ( value ) =>
							setAttributes( { speed: value } )
						}
						deviceType={ deviceType }
						step={ 50 }
						resetFallbackValue={ '800' }
						isRangeUnit={ false }
					/>
					{ children }
				</>
			) }
		</PanelBody>
	);
};

export default CarouselSettingsPanel;
