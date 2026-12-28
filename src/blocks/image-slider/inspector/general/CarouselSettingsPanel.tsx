import { __ } from '@wordpress/i18n';
import { PanelBody, ToggleControl } from '@wordpress/components';
import { AUTOPLAY_PROGRESS_POSITION } from '@Constants';
import { autoWidthOf } from '@Carousel/autoWidth';
import { MAX_ROWS } from '@Carousel/rows';
import ColorControl from '@Components/color-control';
import ResponsiveRangeControl from '@Components/responsive-range-control';
import ResponsiveToggleControl from '@Components/responsive-toggle-control';
import SelectControls from '@Components/select-controls';
import SwitcherControl from '@Components/switcher-control';
import { canCenterFewSlides } from '../../fewSlides';
import { canFillLoop } from '../../fillLoop';
import { canDragFreely } from '../../freeDrag';
import { setLoop, setRewind, setStopOnLastSlide } from '../../lastSlide';
import { isMarquee, withMarquee } from '../../marquee';
import { isMosaic, withMosaic } from '../../mosaic';
import { hasPlayPause, setAutoplay } from '../../playPause';
import showsProgressLine from '../../progressLine';
import { slideRows, withRows } from '../../rows';
import { effectToSave, showsSingleSlide } from '../../slideEffect';
import { isTaper, withTaper } from '../../taper';
import { CLOSED_SIZE, DOORS, isUnfold, withUnfold } from '../../unfold';
import { verticalDevices, withVertical } from '../../vertical';
import type { PanelProps } from '../../types';
import { hasBackgroundVideo } from '../../videoFile';

const CAROUSEL_MODE_OPTIONS = [
	{ label: __( 'Standard Slider', 'gslider-blocks' ), value: 'carousel' },
	{ label: __( 'Continuous Marquee', 'gslider-blocks' ), value: 'marquee' },
	{ label: __( 'Unfold', 'gslider-blocks' ), value: 'unfold' },
];

const ONE_ROW_NOTES = {
	marquee: __( 'Rows: a marquee always has one row.', 'gslider-blocks' ),
	mosaic: __(
		'Rows: the effect Mosaic has two images in each column.',
		'gslider-blocks'
	),
	vertical: __(
		'Rows: a vertical slider always has one row. Slide Direction is under Layout & Content Setting.',
		'gslider-blocks'
	),
	centered: __(
		'Rows: a slider that centers the active slide always has one row.',
		'gslider-blocks'
	),
	naturalWidth: __(
		'Rows: with Natural Image Width this device has one row.',
		'gslider-blocks'
	),
};

/**
 * General tab: the panel that sets the columns, the autoplay and the speed.
 *
 * @param props               Component properties.
 * @param props.attributes    Block attributes.
 * @param props.setAttributes Attribute setter.
 * @param props.openPanels    The open panel of each tab.
 * @param props.togglePanel   Opens or closes a panel.
 * @return The panel.
 */
const CarouselSettingsPanel = ( {
	attributes,
	setAttributes,
	openPanels,
	togglePanel,
}: PanelProps ) => {
	const {
		deviceType,
		carouselMode,
		marqueeSpeed,
		marqueePauseOnHover,
		carouselAutoWidth,
		carouselPerColumn,
		carouselPerColumnGap,
		carouselRows,
		slidesPerStep,
		unfoldDoors,
		unfoldClosedSize,
		speed,
		autoplay,
		showPlayPause,
		autoplayDelay,
		showAutoplayProgress,
		autoplayProgressPosition,
		autoplayProgressColor,
		autoplayProgressHeight,
		infiniteLoop,
		centeredSlides,
		centerFewSlides,
		fillLoop,
		enableRandomOrder,
		allowTouchMove,
		freeMode,
		pauseOnHover,
		stopOnLastSlide,
		reverseDirection,
		mousewheelControl,
		keyboardNavigation,
		enableHashNavigation,
	} = attributes;
	const vertical = verticalDevices( attributes )[ deviceType ];
	const hasLoopingVideo = hasBackgroundVideo( attributes.images );
	const marquee = isMarquee( attributes );
	const unfold = isUnfold( attributes );
	const used = withUnfold( attributes );
	const rows = slideRows( used );
	const shown = withTaper(
		withMosaic( withRows( withVertical( withMarquee( used ) ) ) )
	);
	const autoWidth = autoWidthOf( shown.carouselAutoWidth );
	const isNaturalWidth = !! autoWidth?.[ deviceType ];
	const mosaic = isMosaic( shown ) && ! autoWidth;
	const taper = isTaper( shown ) && ! autoWidth;
	const isSingleSlide = showsSingleSlide(
		effectToSave( shown.carouselEffect, !! autoWidth ),
		carouselPerColumn
	);

	// The setting that keeps the slider at one row, in the order of rows.ts.
	let oneRowNote = '';
	if ( unfold ) {
		oneRowNote = '';
	} else if ( marquee ) {
		oneRowNote = ONE_ROW_NOTES.marquee;
	} else if ( mosaic ) {
		oneRowNote = ONE_ROW_NOTES.mosaic;
	} else if ( vertical ) {
		oneRowNote = ONE_ROW_NOTES.vertical;
	} else if ( centeredSlides ) {
		oneRowNote = ONE_ROW_NOTES.centered;
	} else if ( isNaturalWidth ) {
		oneRowNote = ONE_ROW_NOTES.naturalWidth;
	}

	const hasSteps =
		! unfold &&
		! isNaturalWidth &&
		! taper &&
		! shown.centeredSlides &&
		! isSingleSlide;
	const canCenter =
		! marquee &&
		! unfold &&
		! rows &&
		! mosaic &&
		! taper &&
		( ! isSingleSlide || centeredSlides );

	let columnsHelp: string = __(
		'A decimal shows a part of the next slide: 1.2 is one slide and a fifth of the next one.',
		'gslider-blocks'
	);
	if ( mosaic ) {
		columnsHelp = __(
			'The effect Mosaic takes whole columns, up to 6. A narrow slider has fewer: 3 below 960 pixels and 2 below 600. The gap is 4% of the width at most.',
			'gslider-blocks'
		);
	} else if ( taper ) {
		columnsHelp = __(
			'The effect Taper takes whole columns, up to 7. A narrow slider has fewer: 5 below 960 pixels and 3 below 600. The gap is 3% of the width at most.',
			'gslider-blocks'
		);
	}

	let loopHelp;
	if ( rows ) {
		loopHelp = __(
			'With more than one row the slider rewinds instead: at the last slide, Next goes back to the first one.',
			'gslider-blocks'
		);
	} else if ( mosaic ) {
		loopHelp = __(
			'The effect Mosaic is a wall with a first and a last image, so the slider rewinds instead: at the last slide, Next goes back to the first one.',
			'gslider-blocks'
		);
	} else if ( isNaturalWidth ) {
		loopHelp = __(
			'With Natural Image Width a row that is less than twice as wide as the slider, or is centered, goes back to the first slide at its end.',
			'gslider-blocks'
		);
	}

	// Three controls that a marquee uses too. There they stand above the note.
	const randomOrderSwitch = (
		<ToggleControl
			label={ __( 'Random Order', 'gslider-blocks' ) }
			help={ __(
				"The slides are shuffled in the visitor's browser on each page view, so the first image shows a moment later. The editor keeps your order.",
				'gslider-blocks'
			) }
			checked={ enableRandomOrder }
			onChange={ ( value ) =>
				setAttributes( { enableRandomOrder: value } )
			}
		/>
	);
	const reverseSwitch = (
		<ToggleControl
			label={ __( 'Reverse Autoplay Direction', 'gslider-blocks' ) }
			checked={ reverseDirection }
			onChange={ ( value ) =>
				setAttributes( {
					reverseDirection: value,
					// A marquee moves without it, and the stored one stays.
					...( value &&
						! marquee &&
						setAutoplay( true, showPlayPause ) ),
				} )
			}
		/>
	);
	const playPauseSwitch = ( autoplay || marquee || hasLoopingVideo ) && (
		<ToggleControl
			label={ __( 'Play/Pause Button', 'gslider-blocks' ) }
			help={
				hasLoopingVideo
					? __(
							'A slider with a background video always shows this button, so visitors can stop the video.',
							'gslider-blocks'
					  )
					: __(
							'Visitors who use a keyboard or a touch screen need it to stop the slides.',
							'gslider-blocks'
					  )
			}
			checked={ hasPlayPause( attributes ) }
			disabled={ hasLoopingVideo }
			onChange={ ( value ) => setAttributes( { showPlayPause: value } ) }
		/>
	);

	return (
		<PanelBody
			title={ __( 'Carousel Settings', 'gslider-blocks' ) }
			opened={ openPanels.general === 'carousel-settings' }
			onToggle={ () => togglePanel( 'general', 'carousel-settings' ) }
		>
			<SelectControls
				label={ __( 'Carousel Mode', 'gslider-blocks' ) }
				options={ CAROUSEL_MODE_OPTIONS }
				value={ carouselMode }
				onChange={ ( value ) =>
					setAttributes( {
						carouselMode: value,
						// A button the author turned off stays off.
						...( value === 'marquee' &&
							showPlayPause !== false && {
								showPlayPause: true,
							} ),
					} )
				}
			/>
			{ marquee && (
				<>
					<ResponsiveRangeControl
						min={ 500 }
						max={ 30000 }
						label={ __( 'Marquee Speed (ms)', 'gslider-blocks' ) }
						rangeValue={ marqueeSpeed }
						onChangeValue={ ( value ) =>
							setAttributes( { marqueeSpeed: value } )
						}
						deviceType={ deviceType }
						step={ 500 }
						resetFallbackValue={ '6000' }
						isRangeUnit={ false }
					/>
					<p className="components-base-control__help">
						{ isNaturalWidth
							? __(
									'The time a slide of average width takes to pass. A lower number is faster.',
									'gslider-blocks'
							  )
							: __(
									'The time one slide takes to pass. A lower number is faster.',
									'gslider-blocks'
							  ) }
					</p>
				</>
			) }
			{ unfold && (
				<>
					<ResponsiveRangeControl
						min={ DOORS.min }
						max={ DOORS.max }
						label={ __( 'Doors in View', 'gslider-blocks' ) }
						rangeValue={ unfoldDoors }
						onChangeValue={ ( value ) =>
							setAttributes( { unfoldDoors: value } )
						}
						deviceType={ deviceType }
						step={ 1 }
						resetFallbackValue={ String( DOORS.default ) }
						isRangeUnit={ false }
					/>
					<ResponsiveRangeControl
						min={ CLOSED_SIZE.min }
						max={ CLOSED_SIZE.max }
						label={ __(
							'Closed Door Size (px)',
							'gslider-blocks'
						) }
						rangeValue={ unfoldClosedSize }
						onChangeValue={ ( value ) =>
							setAttributes( { unfoldClosedSize: value } )
						}
						deviceType={ deviceType }
						step={ 1 }
						resetFallbackValue={ String( CLOSED_SIZE.default ) }
						isRangeUnit={ false }
					/>
					<p className="components-base-control__help">
						{ __(
							'One image is open and the others are narrow doors beside it. A press on a door opens it. The number counts the open one. On phones the doors lie on top of each other, and a swipe scrolls the page.',
							'gslider-blocks'
						) }
					</p>
				</>
			) }
			{ ! vertical && ! unfold && (
				<>
					<ResponsiveToggleControl
						label={ __( 'Natural Image Width', 'gslider-blocks' ) }
						toggleValue={ carouselAutoWidth }
						setToggleValue={ ( value ) =>
							setAttributes( { carouselAutoWidth: value } )
						}
						deviceType={ deviceType }
						setAttributes={ setAttributes }
					/>
					<p className="components-base-control__help">
						{ __(
							'Each image keeps its own width at the height of the slider. Set the height under Layout & Content Setting.',
							'gslider-blocks'
						) }
					</p>
				</>
			) }
			{ ! isNaturalWidth && ! unfold && (
				<>
					<ResponsiveRangeControl
						min={ 1 }
						max={ 12 }
						label={
							vertical
								? __( 'Slides in View', 'gslider-blocks' )
								: __( 'Number of Columns', 'gslider-blocks' )
						}
						rangeValue={ carouselPerColumn }
						onChangeValue={ ( value ) =>
							setAttributes( { carouselPerColumn: value } )
						}
						deviceType={ deviceType }
						step={ 0.1 }
						resetFallbackValue={ '1' }
						isRangeUnit={ false }
					/>
					<p className="components-base-control__help">
						{ columnsHelp }
					</p>
				</>
			) }
			{ oneRowNote && (
				<p className="components-base-control__help">{ oneRowNote }</p>
			) }
			{ ! oneRowNote && ! unfold && (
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
						{ __(
							'Rows slide together and fill column by column, and Column Gap is also the gap between them. With more than one row on a device the slider uses the Slide effect, and Rewind in place of Infinite Loop. Slides per Step then counts columns.',
							'gslider-blocks'
						) }
					</p>
				</>
			) }
			{ ! isSingleSlide && (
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
					resetFallbackValue={ '0' }
					isRangeUnit={ false }
				/>
			) }
			{ marquee && (
				<>
					{ randomOrderSwitch }
					<ToggleControl
						label={ __( 'Pause on Hover', 'gslider-blocks' ) }
						checked={ marqueePauseOnHover }
						onChange={ ( value ) =>
							setAttributes( { marqueePauseOnHover: value } )
						}
					/>
					{ reverseSwitch }
					{ playPauseSwitch }
					<p className="components-base-control__help">
						{ __(
							'The settings below, the arrows and the pagination are for visitors who have reduced motion turned on. They get a standard slider.',
							'gslider-blocks'
						) }
					</p>
				</>
			) }
			{ hasSteps && (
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
						{ __(
							'Slides one arrow press or swipe moves. 0 moves a full page; a step never goes past the slides in view.',
							'gslider-blocks'
						) }
					</p>
				</>
			) }
			{ /* Also where it is the setting that holds the rows back. */ }
			{ canCenter && (
				<ToggleControl
					label={ __( 'Center the Active Slide', 'gslider-blocks' ) }
					help={ __(
						'Shows a part of the slides on both sides with a decimal number of columns, such as 1.4. Looks best with Infinite Loop: without it there is empty space beside the first and the last slide.',
						'gslider-blocks'
					) }
					checked={ centeredSlides }
					onChange={ ( value ) =>
						setAttributes( { centeredSlides: value } )
					}
				/>
			) }
			{ ! unfold && canCenterFewSlides( attributes ) && (
				<ToggleControl
					label={ __( 'Center Few Slides', 'gslider-blocks' ) }
					help={ __(
						'Where all slides fit into the slider, they stand together in the middle.',
						'gslider-blocks'
					) }
					checked={ centerFewSlides }
					onChange={ ( value ) =>
						setAttributes( { centerFewSlides: value } )
					}
				/>
			) }
			{ ! unfold && (
				<ToggleControl
					label={ __( 'Infinite Loop', 'gslider-blocks' ) }
					help={ loopHelp }
					checked={ infiniteLoop }
					onChange={ ( value ) => setAttributes( setLoop( value ) ) }
				/>
			) }
			{ canFillLoop( attributes ) && (
				<ToggleControl
					label={ __( 'Fill the Loop', 'gslider-blocks' ) }
					help={ __(
						'With too few images for a loop, a centered slider repeats them, so there is one at both sides from the start. For three images and more.',
						'gslider-blocks'
					) }
					checked={ fillLoop }
					onChange={ ( value ) =>
						setAttributes( { fillLoop: value } )
					}
				/>
			) }
			<ToggleControl
				label={ __( 'Rewind', 'gslider-blocks' ) }
				help={ __(
					'At the last slide, Next goes back to the first one.',
					'gslider-blocks'
				) }
				// Doors rewind in place of a loop, so off means neither.
				checked={ used.rewind }
				onChange={ ( value ) =>
					setAttributes( {
						...( unfold && { infiniteLoop: false } ),
						...setRewind( value ),
					} )
				}
			/>
			{ ! marquee && randomOrderSwitch }
			<ToggleControl
				label={ __( 'Touch Swipe Control', 'gslider-blocks' ) }
				checked={ allowTouchMove }
				onChange={ ( value ) =>
					setAttributes( { allowTouchMove: value } )
				}
			/>
			{ ! unfold && ! mosaic && ! taper && canDragFreely( shown ) && (
				<ToggleControl
					label={ __( 'Free Drag', 'gslider-blocks' ) }
					help={ __(
						'The slider glides with the swipe and stops anywhere. Arrows and dots still go slide by slide.',
						'gslider-blocks'
					) }
					checked={ freeMode }
					onChange={ ( value ) =>
						setAttributes( { freeMode: value } )
					}
				/>
			) }
			{ ! marquee && (
				<>
					<ToggleControl
						label={ __( 'Pause on Hover', 'gslider-blocks' ) }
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
						onChange={ ( value ) =>
							setAttributes(
								setStopOnLastSlide( value, showPlayPause )
							)
						}
					/>
					{ reverseSwitch }
				</>
			) }
			<ToggleControl
				label={ __( 'Mousewheel Navigation', 'gslider-blocks' ) }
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
			{ ! marquee && (
				<>
					<ToggleControl
						label={ __( 'Hash Navigation', 'gslider-blocks' ) }
						help={ __(
							'A slide with an anchor gets its own link. Set the anchor in the slide toolbar, with the caption and alt text. The address follows the slides, also with Autoplay. Use it on one slider per page.',
							'gslider-blocks'
						) }
						checked={ enableHashNavigation }
						onChange={ ( value ) =>
							setAttributes( { enableHashNavigation: value } )
						}
					/>
					<ToggleControl
						label={ __( 'Autoplay', 'gslider-blocks' ) }
						checked={ autoplay }
						onChange={ ( value ) =>
							setAttributes( setAutoplay( value, showPlayPause ) )
						}
					/>
					{ playPauseSwitch }
					{ autoplay && (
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
							resetFallbackValue={ '1000' }
							isRangeUnit={ false }
						/>
					) }
					{ autoplay && (
						<ToggleControl
							label={ __(
								'Autoplay Progress Line',
								'gslider-blocks'
							) }
							checked={ showAutoplayProgress }
							onChange={ ( value ) =>
								setAttributes( { showAutoplayProgress: value } )
							}
						/>
					) }
					{ showsProgressLine( attributes ) && (
						<>
							<SwitcherControl
								label={ __( 'Position', 'gslider-blocks' ) }
								options={ AUTOPLAY_PROGRESS_POSITION }
								value={ autoplayProgressPosition }
								onChange={ ( value ) =>
									setAttributes( {
										autoplayProgressPosition: value,
									} )
								}
							/>
							<ColorControl
								label={ __( 'Color', 'gslider-blocks' ) }
								color={ autoplayProgressColor }
								onChangeColor={ ( value ) =>
									setAttributes( {
										autoplayProgressColor: value,
									} )
								}
								defaultColor="#007cba"
							/>
							<ResponsiveRangeControl
								min={ 1 }
								max={ 20 }
								label={ __( 'Height (px)', 'gslider-blocks' ) }
								rangeValue={ autoplayProgressHeight }
								onChangeValue={ ( value ) =>
									setAttributes( {
										autoplayProgressHeight: value,
									} )
								}
								deviceType={ deviceType }
								resetFallbackValue={ '3' }
								isRangeUnit={ false }
							/>
						</>
					) }
				</>
			) }

			<ResponsiveRangeControl
				min={ 100 }
				max={ 5000 }
				label={ __( 'Transition Speed (ms)', 'gslider-blocks' ) }
				rangeValue={ speed }
				onChangeValue={ ( value ) => setAttributes( { speed: value } ) }
				deviceType={ deviceType }
				step={ 50 }
				resetFallbackValue={ '800' }
				isRangeUnit={ false }
			/>
		</PanelBody>
	);
};

export default CarouselSettingsPanel;
