/* eslint-disable import/no-unresolved */
import { __ } from '@wordpress/i18n';
import { ToggleControl } from '@wordpress/components';
import ResponsiveRangeControl from '@Components/responsive-range-control';
import SelectControls from '@Components/select-controls';
import SwitcherControl from '@Components/switcher-control';
import captionPositionUpdates from '../../captionPosition';
import { isSplit, PANEL_WIDTH, stackReason } from '../../captionSplit';
import { withMarquee } from '../../marquee';
import { isUnfold, withUnfold } from '../../unfold';
import { withVertical } from '../../vertical';
import type { PanelProps } from '../../types';

const CAPTION_POSITIONS = [
	{ label: __( 'Overlay', 'gslider-blocks' ), value: '' },
	{ label: __( 'Overlay on hover', 'gslider-blocks' ), value: 'hover' },
	{ label: __( 'Below image', 'gslider-blocks' ), value: 'below' },
	{ label: __( 'Beside image', 'gslider-blocks' ), value: 'split' },
];

// On a door there is no room below or beside the image.
const DOOR_CAPTION_POSITIONS = CAPTION_POSITIONS.filter(
	( { value } ) => value !== 'below' && value !== 'split'
);

// The sides change places on a right-to-left page.
const IMAGE_SIDES = [
	{ label: __( 'Before text', 'gslider-blocks' ), value: '' },
	{ label: __( 'After text', 'gslider-blocks' ), value: 'end' },
];

const STACKED_DEVICES = [
	{ label: __( 'Phones', 'gslider-blocks' ), value: '' },
	{ label: __( 'Tablets and phones', 'gslider-blocks' ), value: 'tablet' },
];

/**
 * The settings for where and when the captions show, for a slider that has
 * them on the previewed device.
 *
 * @param props               Component properties.
 * @param props.attributes    Block attributes.
 * @param props.setAttributes Attribute setter.
 * @return The controls, or nothing while the captions are off.
 */
const CaptionPositionControls = ( {
	attributes: stored,
	setAttributes,
}: Pick< PanelProps, 'attributes' | 'setAttributes' > ) => {
	const attributes = withUnfold( stored );
	const {
		deviceType,
		showCaption,
		imageCaptionPosition,
		imageCaptionGradient,
		imageCaptionSplitImageSide,
		imageCaptionSplitStack,
		imageCaptionSplitWidth,
	} = attributes;

	if ( ! showCaption?.[ deviceType ] ) {
		return null;
	}

	const reason = stackReason(
		withMarquee( withVertical( attributes ) ),
		deviceType
	);

	return (
		<>
			<SelectControls
				label={ __( 'Caption Position', 'gslider-blocks' ) }
				options={
					isUnfold( attributes )
						? DOOR_CAPTION_POSITIONS
						: CAPTION_POSITIONS
				}
				value={ imageCaptionPosition }
				onChange={ ( value: string ) =>
					setAttributes( {
						imageCaptionPosition: value,
						...captionPositionUpdates( stored, value ),
					} )
				}
			/>
			{ isSplit( attributes ) && (
				<>
					<SwitcherControl
						label={ __( 'Image Side', 'gslider-blocks' ) }
						options={ IMAGE_SIDES }
						value={ imageCaptionSplitImageSide }
						onChange={ ( value ) =>
							setAttributes( {
								imageCaptionSplitImageSide: value,
							} )
						}
					/>
					{ reason ? (
						<p className="components-base-control__help">
							{ reason === 'lineup' &&
								__(
									'The text is below the image: the effect Lineup has no room beside it. Image Side and Panel Width are not used here.',
									'gslider-blocks'
								) }
							{ reason === 'mosaic' &&
								__(
									'The text is in the corner beside the image in front: the effect Mosaic has a place for it there. Image Side and Panel Width are not used here.',
									'gslider-blocks'
								) }
							{ reason === 'taper' &&
								__(
									'The text is beside the image in front, or below the row on a narrow slider: the effect Taper has a place for it there. Image Side and Panel Width are not used here.',
									'gslider-blocks'
								) }
							{ reason === 'natural-width' &&
								__(
									'The text is below the image on this device: with Natural Image Width a slide is as wide as its image. Image Side and Panel Width are not used here.',
									'gslider-blocks'
								) }
							{ reason === 'chosen' &&
								__(
									'The text is below the image on this device. Image Side and Panel Width are used on wider screens.',
									'gslider-blocks'
								) }
						</p>
					) : (
						<ResponsiveRangeControl
							label={ __( 'Panel Width (%)', 'gslider-blocks' ) }
							min={ PANEL_WIDTH.min }
							max={ PANEL_WIDTH.max }
							step={ 1 }
							rangeValue={ imageCaptionSplitWidth }
							onChangeValue={ ( value ) =>
								setAttributes( {
									imageCaptionSplitWidth: value,
								} )
							}
							deviceType={ deviceType }
							resetFallbackValue={ String( PANEL_WIDTH.default ) }
							isRangeUnit={ false }
						/>
					) }
					<SelectControls
						label={ __( 'Stack Below', 'gslider-blocks' ) }
						options={ STACKED_DEVICES }
						value={ imageCaptionSplitStack }
						onChange={ ( value: string ) =>
							setAttributes( { imageCaptionSplitStack: value } )
						}
					/>
				</>
			) }
			{ ! [ 'below', 'split' ].includes( imageCaptionPosition ) && (
				<ToggleControl
					label={ __( 'Gradient behind caption', 'gslider-blocks' ) }
					help={ __(
						'A dark gradient in place of the caption background. It suits a light caption color.',
						'gslider-blocks'
					) }
					checked={ imageCaptionGradient }
					onChange={ ( value ) =>
						setAttributes( { imageCaptionGradient: value } )
					}
				/>
			) }
		</>
	);
};

export default CaptionPositionControls;
