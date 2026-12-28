/* eslint-disable import/no-unresolved */
import { __ } from '@wordpress/i18n';
import { PanelBody } from '@wordpress/components';
import { SLIDER_DIRECTION, VERTICAL_ALIGN } from '@Constants';
import ResponsiveRangeControl from '@Components/responsive-range-control';
import ResponsiveAlignmentControl from '@Components/responsive-alignment-control';
import ResponsiveToggleControl from '@Components/responsive-toggle-control';
import SwitcherControl from '@Components/switcher-control';
import CaptionPositionControls from './CaptionPositionControls';
import { hasImageFrame } from '../../imageFrame';
import { isMarquee, withMarquee } from '../../marquee';
import { imageFitDeclarations, ratioDeclarations } from '../../styling/helpers';
import { isUnfold, withUnfold } from '../../unfold';
import { canBeVertical, verticalDevices } from '../../vertical';
import type { PanelProps } from '../../types';

const IMAGE_ASPECT_RATIO_OPTIONS = [
	{ label: __( 'Default', 'gslider-blocks' ), value: '' },
	{ label: __( 'Fixed height', 'gslider-blocks' ), value: 'none' },
	{ label: '1:1', value: '1/1' },
	{ label: '4:3', value: '4/3' },
	{ label: '3:2', value: '3/2' },
	{ label: '16:9', value: '16/9' },
	{ label: '21:9', value: '21/9' },
	{ label: '3:4', value: '3/4' },
	{ label: '2:3', value: '2/3' },
	{ label: '9:16', value: '9/16' },
];

const IMAGE_FIT_OPTIONS = [
	{ label: __( 'Default', 'gslider-blocks' ), value: '' },
	{ label: __( 'Cover', 'gslider-blocks' ), value: 'cover' },
	{ label: __( 'Contain', 'gslider-blocks' ), value: 'contain' },
];

/**
 * The label of a button in the grid of positions: a dot for the eye, a name for
 * a screen reader and for the pointer that rests on it.
 *
 * @param name Name of the position.
 * @return The label.
 */
const positionLabel = ( name: string ) => (
	<span className="gslider-image-slider-position-dot" title={ name }>
		<span className="screen-reader-text">{ name }</span>
	</span>
);

const IMAGE_POSITION_OPTIONS = [
	{ label: __( 'Default', 'gslider-blocks' ), value: '' },
	{
		label: positionLabel( __( 'Top left', 'gslider-blocks' ) ),
		value: 'top left',
	},
	{
		label: positionLabel( __( 'Top center', 'gslider-blocks' ) ),
		value: 'top center',
	},
	{
		label: positionLabel( __( 'Top right', 'gslider-blocks' ) ),
		value: 'top right',
	},
	{
		label: positionLabel( __( 'Center left', 'gslider-blocks' ) ),
		value: 'center left',
	},
	{
		label: positionLabel( __( 'Center', 'gslider-blocks' ) ),
		value: 'center center',
	},
	{
		label: positionLabel( __( 'Center right', 'gslider-blocks' ) ),
		value: 'center right',
	},
	{
		label: positionLabel( __( 'Bottom left', 'gslider-blocks' ) ),
		value: 'bottom left',
	},
	{
		label: positionLabel( __( 'Bottom center', 'gslider-blocks' ) ),
		value: 'bottom center',
	},
	{
		label: positionLabel( __( 'Bottom right', 'gslider-blocks' ) ),
		value: 'bottom right',
	},
];

/**
 * General tab: the panel that sets the direction, the ratio or the height of the slides, and
 * how the image is placed in them.
 *
 * @param props               Component properties.
 * @param props.attributes    Block attributes.
 * @param props.setAttributes Attribute setter.
 * @param props.openPanels    The open panel of each tab.
 * @param props.togglePanel   Opens or closes a panel.
 * @return The panel.
 */
const LayoutContentPanel = ( {
	attributes: stored,
	setAttributes,
	openPanels,
	togglePanel,
}: PanelProps ) => {
	const attributes = withUnfold( stored );
	const unfold = isUnfold( attributes );
	const {
		carouselAutoWidth,
		carouselDirection,
		carouselVerticalDevices,
		carouselVerticalHeight,
		carouselVerticalHeightUnits,
		deviceType,
		imageAspectRatio,
		imageFit,
		imagePosition,
		verticalAlign,
		layoutHeight,
		layoutHeightUnits,
	} = withMarquee( attributes );
	const vertical = verticalDevices( attributes )[ deviceType ];
	const isNaturalWidth =
		! vertical && carouselAutoWidth?.[ deviceType ] === true;
	const hasRatio = !! ratioDeclarations( attributes, deviceType );
	const hasFit = !! imageFitDeclarations( attributes, deviceType );

	return (
		<PanelBody
			title={ __( 'Layout & Content Setting', 'gslider-blocks' ) }
			opened={ openPanels.general === 'layout-content-setting' }
			onToggle={ () =>
				togglePanel( 'general', 'layout-content-setting' )
			}
		>
			{ ! isMarquee( attributes ) && ! unfold && (
				<>
					<SwitcherControl
						label={ __( 'Slide Direction', 'gslider-blocks' ) }
						options={ SLIDER_DIRECTION }
						value={ carouselDirection || 'horizontal' }
						onChange={ ( value ) =>
							setAttributes( {
								carouselDirection: value,
								// The page has to scroll past the slider on a phone.
								...( value === 'vertical' &&
									carouselDirection !== 'vertical' && {
										carouselVerticalDevices: {
											...carouselVerticalDevices,
											Mobile: false,
										},
									} ),
							} )
						}
					/>
					{ canBeVertical( attributes ) && (
						<ResponsiveToggleControl
							label={ __(
								'Vertical on This Device',
								'gslider-blocks'
							) }
							toggleValue={ carouselVerticalDevices }
							setToggleValue={ ( value ) =>
								setAttributes( {
									carouselVerticalDevices: value,
								} )
							}
							deviceType={ deviceType }
							setAttributes={ setAttributes }
						/>
					) }
					{ carouselDirection === 'vertical' && (
						<p className="components-base-control__help">
							{ canBeVertical( attributes )
								? __(
										'Where this is off, the slider is horizontal. It starts off on phones: a swipe on a vertical slider moves the slides, not the page.',
										'gslider-blocks'
								  )
								: __(
										'The slider stays horizontal with the chosen Effect Type. Choose Slide or Fade under Carousel Effect.',
										'gslider-blocks'
								  ) }
						</p>
					) }
				</>
			) }

			{ vertical && (
				<>
					<ResponsiveRangeControl
						label={ __( 'Slider Height', 'gslider-blocks' ) }
						rangeValue={ carouselVerticalHeight }
						onChangeValue={ ( value ) =>
							setAttributes( { carouselVerticalHeight: value } )
						}
						onUnitChange={ ( value ) =>
							setAttributes( {
								carouselVerticalHeightUnits: value,
							} )
						}
						deviceType={ deviceType }
						units={ carouselVerticalHeightUnits }
						resetFallbackValue=""
					/>
					<p className="components-base-control__help">
						{ __(
							'The height of the whole slider, for example in px or vh. The slides in view share it. Leave it empty to keep the height of a horizontal slide.',
							'gslider-blocks'
						) }
					</p>
				</>
			) }

			{ isNaturalWidth && (
				<p className="components-base-control__help">
					{ __(
						'With Natural Image Width the height decides the size of each image. Aspect Ratio, Image Fit and the alignment are not used.',
						'gslider-blocks'
					) }
				</p>
			) }
			{ ! isNaturalWidth && ! vertical && ! unfold && (
				<ResponsiveAlignmentControl
					label={ __( 'Aspect Ratio', 'gslider-blocks' ) }
					options={ IMAGE_ASPECT_RATIO_OPTIONS }
					alignmentValue={ imageAspectRatio }
					setAlignmentValue={ ( value ) =>
						setAttributes( { imageAspectRatio: value } )
					}
					deviceType={ deviceType }
					setAttributes={ setAttributes }
					className="gslider-image-slider-ratio"
				/>
			) }

			{ ! hasRatio && ! vertical && (
				<ResponsiveRangeControl
					label={ __( 'Height', 'gslider-blocks' ) }
					rangeValue={ layoutHeight }
					onChangeValue={ ( value ) =>
						setAttributes( { layoutHeight: value } )
					}
					onUnitChange={ ( value ) =>
						setAttributes( { layoutHeightUnits: value } )
					}
					deviceType={ deviceType }
					units={ layoutHeightUnits }
					resetFallbackValue={ {
						px: '500',
						'%': '50',
						vh: '50',
						vw: '50',
						em: '20',
						rem: '20',
					} }
				/>
			) }

			{ ! isNaturalWidth && (
				<>
					{ hasImageFrame( stored ) && (
						<ResponsiveAlignmentControl
							label={ __( 'Image Fit', 'gslider-blocks' ) }
							options={ IMAGE_FIT_OPTIONS }
							alignmentValue={ imageFit }
							setAlignmentValue={ ( value ) =>
								// Unfold shows a fit that is not saved.
								setAttributes( {
									imageFit: {
										...stored.imageFit,
										[ deviceType ]: value[ deviceType ],
									},
								} )
							}
							deviceType={ deviceType }
							setAttributes={ setAttributes }
						/>
					) }

					{ hasFit ? (
						<ResponsiveAlignmentControl
							label={ __( 'Image Position', 'gslider-blocks' ) }
							options={ IMAGE_POSITION_OPTIONS }
							alignmentValue={ imagePosition }
							setAlignmentValue={ ( value ) =>
								setAttributes( { imagePosition: value } )
							}
							deviceType={ deviceType }
							setAttributes={ setAttributes }
							className="gslider-image-slider-position"
						/>
					) : (
						<ResponsiveAlignmentControl
							label={ __(
								'Vertical Alignment',
								'gslider-blocks'
							) }
							options={ VERTICAL_ALIGN }
							alignmentValue={ verticalAlign }
							setAlignmentValue={ ( value ) =>
								setAttributes( { verticalAlign: value } )
							}
							deviceType={ deviceType }
							setAttributes={ setAttributes }
							className="gslider-vertical-alignment"
						/>
					) }
				</>
			) }

			<CaptionPositionControls
				attributes={ stored }
				setAttributes={ setAttributes }
			/>
		</PanelBody>
	);
};

export default LayoutContentPanel;
