/* eslint-disable import/no-unresolved */
import { __ } from '@wordpress/i18n';
import { PanelBody, ToggleControl } from '@wordpress/components';
import { IMAGE_SLIDER_EFFECT_OPTIONS } from '@Constants';
import SelectControls from '@Components/select-controls';
import InputControls from '@Components/input-control';
import SwitcherControl from '@Components/switcher-control';
import ResponsiveRangeControl from '@Components/responsive-range-control';
import { autoWidthOf } from '@Carousel/autoWidth';
import { isSingleSlideEffect, showsSingleSlide } from '../../slideEffect';
import { canZoomOn, hasSlowZoom, playPauseForZoom } from '../../slowZoom';
import { slideRows } from '../../rows';
import { withVertical } from '../../vertical';
import type { PanelProps } from '../../types';

// The names are the ones of creativeTransitions.ts.
const TRANSITION_STYLE_OPTIONS = [
	{ label: __( 'Push', 'gslider-blocks' ), value: 'push' },
	{ label: __( 'Tilt', 'gslider-blocks' ), value: 'tilt' },
	{ label: __( 'Depth', 'gslider-blocks' ), value: 'depth' },
	{ label: __( 'Shift', 'gslider-blocks' ), value: 'shift' },
];

// A positive share only: a negative one opens a gap between two slides.
const PARALLAX_DEPTH_OPTIONS = [ '10%', '20%', '30%', '40%' ].map(
	( value ) => ( { label: value, value } )
);

const SLOW_ZOOM_OPTIONS = [
	{ label: __( 'None', 'gslider-blocks' ), value: 'none' },
	{ label: __( 'Zoom In', 'gslider-blocks' ), value: 'in' },
	{ label: __( 'Zoom Out', 'gslider-blocks' ), value: 'out' },
];

/**
 * General tab: the effect between two slides, and the slow zoom of the active one.
 *
 * @param props               Component properties.
 * @param props.attributes    Block attributes.
 * @param props.setAttributes Attribute setter.
 * @param props.openPanels    The open panel of each tab.
 * @param props.togglePanel   Opens or closes a panel.
 * @return The panel.
 */
const CarouselEffectPanel = ( {
	attributes,
	setAttributes,
	openPanels,
	togglePanel,
}: PanelProps ) => {
	const {
		carouselAutoWidth,
		carouselEffect,
		carouselPerColumn,
		cardsSlideShadows,
		creativeTransitionStyle,
		deviceType,
		kenBurnsEffect,
		kenBurnsScale,
		enableParallax,
		parallaxImageRatio,
		parallaxCaptionSpeed,
	} = withVertical( attributes );
	const hasNaturalWidth = !! autoWidthOf( carouselAutoWidth );
	// Rows slide, so the notes and options of another effect are not for them.
	const rows = slideRows( attributes );
	const usesEffect = ! rows && isSingleSlideEffect( carouselEffect );
	// The zoom needs a device that shows one slide.
	const offersZoom = ! rows || Object.values( rows ).includes( 1 );

	return (
		<PanelBody
			title={ __( 'Carousel Effect', 'gslider-blocks' ) }
			opened={ openPanels.general === 'carousel-effect' }
			onToggle={ () => togglePanel( 'general', 'carousel-effect' ) }
		>
			<SelectControls
				label={ __( 'Effect Type', 'gslider-blocks' ) }
				options={ IMAGE_SLIDER_EFFECT_OPTIONS }
				value={ carouselEffect }
				onChange={ ( value ) =>
					setAttributes( { carouselEffect: value } )
				}
			/>
			{ rows && carouselEffect !== 'slide' && (
				<p className="components-base-control__help">
					{ __(
						'The slider uses Slide while Rows is above 1 on a device.',
						'gslider-blocks'
					) }
				</p>
			) }
			{ usesEffect && hasNaturalWidth && (
				<p className="components-base-control__help">
					{ __(
						'This effect shows one slide at a time. The slider uses Slide while Natural Image Width is on for a device.',
						'gslider-blocks'
					) }
				</p>
			) }
			{ usesEffect &&
				! hasNaturalWidth &&
				! showsSingleSlide( carouselEffect, carouselPerColumn ) && (
					<p className="components-base-control__help">
						{ __(
							'Fade, Flip, Cube, Cards and Creative show one slide at a time. They need one column on every device; until then the slider slides.',
							'gslider-blocks'
						) }
					</p>
				) }
			{ ! rows && carouselEffect === 'cards' && (
				<ToggleControl
					label={ __( 'Card Shadows', 'gslider-blocks' ) }
					help={ __(
						'Darkens the cards behind the top one.',
						'gslider-blocks'
					) }
					checked={ cardsSlideShadows }
					onChange={ ( value ) =>
						setAttributes( { cardsSlideShadows: value } )
					}
				/>
			) }
			{ ! rows && carouselEffect === 'creative' && (
				<SelectControls
					label={ __( 'Transition Style', 'gslider-blocks' ) }
					options={ TRANSITION_STYLE_OPTIONS }
					value={ creativeTransitionStyle }
					onChange={ ( value ) =>
						setAttributes( { creativeTransitionStyle: value } )
					}
				/>
			) }
			{ offersZoom && (
				<SelectControls
					label={ __( 'Slow Zoom', 'gslider-blocks' ) }
					options={ SLOW_ZOOM_OPTIONS }
					value={ kenBurnsEffect }
					onChange={ ( value ) =>
						setAttributes( {
							kenBurnsEffect: value,
							...playPauseForZoom( value, attributes ),
						} )
					}
				/>
			) }
			{ offersZoom && hasSlowZoom( attributes ) && (
				<>
					<ResponsiveRangeControl
						min={ 1.05 }
						max={ 1.5 }
						step={ 0.05 }
						label={ __( 'Zoom Amount', 'gslider-blocks' ) }
						rangeValue={ kenBurnsScale }
						onChangeValue={ ( value ) =>
							setAttributes( { kenBurnsScale: value } )
						}
						deviceType={ deviceType }
						resetFallbackValue={ '1.15' }
						isRangeUnit={ false }
					/>
					{ ( ( rows?.[ deviceType ] ?? 1 ) > 1 ||
						! canZoomOn(
							carouselPerColumn,
							deviceType,
							carouselAutoWidth
						) ) && (
						<p className="components-base-control__help">
							{ __(
								'The zoom runs only where fewer than two slides show. This device shows two or more.',
								'gslider-blocks'
							) }
						</p>
					) }
				</>
			) }
			<SwitcherControl
				label={ __( 'Parallax Depth', 'gslider-blocks' ) }
				options={ [
					{ label: __( 'Off', 'gslider-blocks' ), value: false },
					{ label: __( 'On', 'gslider-blocks' ), value: true },
				] }
				value={ enableParallax }
				onChange={ ( value ) =>
					setAttributes( { enableParallax: value } )
				}
				help={ __(
					'Works with the Slide effect, where one slide shows at a time.',
					'gslider-blocks'
				) }
			/>
			{ enableParallax && (
				<>
					<SelectControls
						label={ __( 'Image Depth', 'gslider-blocks' ) }
						options={ PARALLAX_DEPTH_OPTIONS }
						value={ parallaxImageRatio }
						onChange={ ( value ) =>
							setAttributes( { parallaxImageRatio: value } )
						}
					/>
					{ hasSlowZoom( attributes ) && (
						<p className="components-base-control__help">
							{ __(
								'With Slow Zoom the images stay in place, only the captions move.',
								'gslider-blocks'
							) }
						</p>
					) }
					<InputControls
						label={ __( 'Caption Speed', 'gslider-blocks' ) }
						value={ parallaxCaptionSpeed }
						onChangeValue={ ( value ) =>
							setAttributes( { parallaxCaptionSpeed: value } )
						}
					/>
				</>
			) }
		</PanelBody>
	);
};

export default CarouselEffectPanel;
