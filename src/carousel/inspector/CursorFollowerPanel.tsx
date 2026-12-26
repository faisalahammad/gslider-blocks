/* eslint-disable import/no-unresolved */
import { __ } from '@wordpress/i18n';
import { BaseControl, PanelBody, ToggleControl } from '@wordpress/components';
import ColorControl from '@Components/color-control';
import IconPicker from '@Components/icon-picker';
import ImageControl from '@Components/image-control';
import InputControls from '@Components/input-control';
import ResponsiveRangeControl from '@Components/responsive-range-control';
import SelectControls from '@Components/select-controls';
import SwitcherControl from '@Components/switcher-control';
import { FONT_WEIGHT, TEXT_TRANSFORM } from '@Constants';
import type { CursorFollowerAttributes } from '../cursorFollowerTypes';
import type { Device } from '../types';

interface Props {
	attributes: CursorFollowerAttributes;
	setAttributes: ( attributes: Partial< CursorFollowerAttributes > ) => void;
	deviceType: Device;
	isOpen: boolean;
	onToggle: () => void;
}

/**
 * Style tab panel of the cursor follower.
 *
 * @param props               Component properties.
 * @param props.attributes    Block attributes.
 * @param props.setAttributes Attribute setter.
 * @param props.deviceType    Active responsive viewport.
 * @param props.isOpen        Whether the panel is expanded.
 * @param props.onToggle      Panel toggle callback.
 * @return The panel.
 */
const CursorFollowerPanel = ( {
	attributes,
	setAttributes,
	deviceType,
	isOpen,
	onToggle,
}: Props ) => {
	const {
		cursorFollowerBg,
		cursorFollowerColor,
		cursorFollowerDirectionalText,
		cursorFollowerFontWeight,
		cursorFollowerInnerSize,
		cursorFollowerLeftIcon,
		cursorFollowerLeftImageAlt,
		cursorFollowerLeftImageID,
		cursorFollowerLeftImageUrl,
		cursorFollowerLeftText,
		cursorFollowerRightIcon,
		cursorFollowerRightImageAlt,
		cursorFollowerRightImageID,
		cursorFollowerRightImageUrl,
		cursorFollowerRightText,
		cursorFollowerSize,
		cursorFollowerText,
		cursorFollowerTextTransform,
		cursorFollowerType,
	} = attributes;

	return (
		<PanelBody
			title={ __( 'Cursor Follower', 'gslider-blocks' ) }
			opened={ isOpen }
			onToggle={ onToggle }
		>
			<p
				className="components-base-control__help"
				style={ { marginTop: 0, marginBottom: '16px' } }
			>
				{ __(
					'Visible on the frontend only. It hides over links, buttons and lightbox images, and is off on touch screens and for visitors who ask for reduced motion.',
					'gslider-blocks'
				) }
			</p>
			<SwitcherControl
				label={ __( 'Type', 'gslider-blocks' ) }
				options={ [
					{
						label: __( 'Icon', 'gslider-blocks' ),
						value: 'icon',
					},
					{
						label: __( 'Image', 'gslider-blocks' ),
						value: 'image',
					},
					{
						label: __( 'Text', 'gslider-blocks' ),
						value: 'text',
					},
				] }
				value={ cursorFollowerType || 'icon' }
				onChange={ ( value ) =>
					setAttributes( { cursorFollowerType: value } )
				}
			/>

			{ ( ! cursorFollowerType || cursorFollowerType === 'icon' ) && (
				<>
					<BaseControl>
						<p className="components-base-control__label">
							{ __( 'Left Icon', 'gslider-blocks' ) }
						</p>
						<IconPicker
							value={ cursorFollowerLeftIcon }
							setIconHandler={ ( value ) =>
								setAttributes( {
									cursorFollowerLeftIcon: value,
								} )
							}
						/>
					</BaseControl>
					<BaseControl>
						<p className="components-base-control__label">
							{ __( 'Right Icon', 'gslider-blocks' ) }
						</p>
						<IconPicker
							value={ cursorFollowerRightIcon }
							setIconHandler={ ( value ) =>
								setAttributes( {
									cursorFollowerRightIcon: value,
								} )
							}
						/>
					</BaseControl>
					<ResponsiveRangeControl
						min={ 12 }
						max={ 48 }
						label={ __( 'Icon Size', 'gslider-blocks' ) }
						rangeValue={ cursorFollowerInnerSize }
						onChangeValue={ ( value ) =>
							setAttributes( {
								cursorFollowerInnerSize: value,
							} )
						}
						deviceType={ deviceType }
						step={ 1 }
						resetFallbackValue="18"
						isRangeUnit={ false }
					/>
				</>
			) }

			{ cursorFollowerType === 'image' && (
				<>
					<BaseControl>
						<p className="components-base-control__label">
							{ __( 'Left Image', 'gslider-blocks' ) }
						</p>
						<ImageControl
							imageUrl={ cursorFollowerLeftImageUrl }
							setImageUrl={ ( value ) =>
								setAttributes( {
									cursorFollowerLeftImageUrl: value,
								} )
							}
							imageAlt={ cursorFollowerLeftImageAlt }
							setImageAlt={ ( value ) =>
								setAttributes( {
									cursorFollowerLeftImageAlt: value,
								} )
							}
							imageID={ cursorFollowerLeftImageID }
							setImageID={ ( value ) =>
								setAttributes( {
									cursorFollowerLeftImageID: value,
								} )
							}
							isImageSize={ false }
						/>
					</BaseControl>
					<BaseControl>
						<p className="components-base-control__label">
							{ __( 'Right Image', 'gslider-blocks' ) }
						</p>
						<ImageControl
							imageUrl={ cursorFollowerRightImageUrl }
							setImageUrl={ ( value ) =>
								setAttributes( {
									cursorFollowerRightImageUrl: value,
								} )
							}
							imageAlt={ cursorFollowerRightImageAlt }
							setImageAlt={ ( value ) =>
								setAttributes( {
									cursorFollowerRightImageAlt: value,
								} )
							}
							imageID={ cursorFollowerRightImageID }
							setImageID={ ( value ) =>
								setAttributes( {
									cursorFollowerRightImageID: value,
								} )
							}
							isImageSize={ false }
						/>
					</BaseControl>
					<ResponsiveRangeControl
						min={ 12 }
						max={ 50 }
						label={ __( 'Image Size', 'gslider-blocks' ) }
						rangeValue={ cursorFollowerInnerSize }
						onChangeValue={ ( value ) =>
							setAttributes( {
								cursorFollowerInnerSize: value,
							} )
						}
						deviceType={ deviceType }
						step={ 1 }
						resetFallbackValue="24"
						isRangeUnit={ false }
					/>
				</>
			) }

			{ cursorFollowerType === 'text' && (
				<>
					<ToggleControl
						label={ __( 'Directional Text', 'gslider-blocks' ) }
						help={
							cursorFollowerDirectionalText
								? __(
										'Shows separate text for left and right halves.',
										'gslider-blocks'
								  )
								: __(
										'Shows static text across the whole slider.',
										'gslider-blocks'
								  )
						}
						checked={ cursorFollowerDirectionalText }
						onChange={ ( value ) =>
							setAttributes( {
								cursorFollowerDirectionalText: value,
							} )
						}
					/>
					{ cursorFollowerDirectionalText ? (
						<>
							<InputControls
								label={ __( 'Left Text', 'gslider-blocks' ) }
								value={ cursorFollowerLeftText }
								onChangeValue={ ( value ) =>
									setAttributes( {
										cursorFollowerLeftText: value,
									} )
								}
							/>
							<InputControls
								label={ __( 'Right Text', 'gslider-blocks' ) }
								value={ cursorFollowerRightText }
								onChangeValue={ ( value ) =>
									setAttributes( {
										cursorFollowerRightText: value,
									} )
								}
							/>
						</>
					) : (
						<InputControls
							label={ __( 'Text', 'gslider-blocks' ) }
							value={ cursorFollowerText }
							onChangeValue={ ( value ) =>
								setAttributes( {
									cursorFollowerText: value,
								} )
							}
						/>
					) }
					<ResponsiveRangeControl
						min={ 10 }
						max={ 28 }
						label={ __( 'Font Size', 'gslider-blocks' ) }
						rangeValue={ cursorFollowerInnerSize }
						onChangeValue={ ( value ) =>
							setAttributes( {
								cursorFollowerInnerSize: value,
							} )
						}
						deviceType={ deviceType }
						step={ 1 }
						resetFallbackValue="13"
						isRangeUnit={ false }
					/>
					<SelectControls
						label={ __( 'Font Weight', 'gslider-blocks' ) }
						options={ FONT_WEIGHT }
						value={ cursorFollowerFontWeight }
						onChange={ ( value ) =>
							setAttributes( {
								cursorFollowerFontWeight: value,
							} )
						}
					/>
					<SelectControls
						label={ __( 'Transform', 'gslider-blocks' ) }
						options={ TEXT_TRANSFORM }
						value={ cursorFollowerTextTransform }
						onChange={ ( value ) =>
							setAttributes( {
								cursorFollowerTextTransform: value,
							} )
						}
					/>
				</>
			) }

			<ResponsiveRangeControl
				min={ 32 }
				max={ 100 }
				label={ __( 'Follower Size', 'gslider-blocks' ) }
				rangeValue={ cursorFollowerSize }
				onChangeValue={ ( value ) =>
					setAttributes( { cursorFollowerSize: value } )
				}
				deviceType={ deviceType }
				step={ 1 }
				resetFallbackValue="48"
				isRangeUnit={ false }
			/>

			<ColorControl
				label={ __( 'Background', 'gslider-blocks' ) }
				color={ cursorFollowerBg }
				onChangeColor={ ( value ) =>
					setAttributes( { cursorFollowerBg: value } )
				}
				defaultColor="rgba(0, 0, 0, 0.75)"
			/>
			<ColorControl
				label={ __( 'Color', 'gslider-blocks' ) }
				color={ cursorFollowerColor }
				onChangeColor={ ( value ) =>
					setAttributes( { cursorFollowerColor: value } )
				}
				defaultColor="#ffffff"
			/>
		</PanelBody>
	);
};

export default CursorFollowerPanel;
