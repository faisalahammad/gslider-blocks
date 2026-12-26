/* eslint-disable jsdoc/require-param, import/no-unresolved */
import { __ } from '@wordpress/i18n';
import { PanelBody, ToggleControl, BaseControl } from '@wordpress/components';
import {
	ARROW_ICON_ALIGN,
	NAVIGATION_ARROW_POSITION_TYPE,
	NAVIGATION_ARROW_POSITION,
	NAVIGATION_ARROW_DIRECTION,
} from '@Constants';
import SwitcherControl from '@Components/switcher-control';
import ResponsiveRangeControl from '@Components/responsive-range-control';
import ImageControl from '@Components/image-control';
import SelectControls from '@Components/select-controls';
import IconPicker from '@Components/icon-picker';
import type { PanelProps } from '../../types';

/**
 * General tab: the panel that sets the icons and the place of the arrows.
 *
 * @param props               Component properties.
 * @param props.attributes    Block attributes.
 * @param props.setAttributes Attribute setter.
 * @param props.openPanels    The open panel of each tab.
 * @param props.togglePanel   Opens or closes a panel.
 * @return The panel.
 */
const NavigationPanel = ( {
	attributes,
	setAttributes,
	openPanels,
	togglePanel,
}: PanelProps ) => {
	const {
		deviceType,
		navigationArrowsIconSwitcher,
		navigationArrowsIconLeftAlign,
		navigationArrowsIconLeft,
		navigationArrowsIconLeftImageUrl,
		navigationArrowsIconLeftImageAlt,
		navigationArrowsIconLeftImageID,
		navigationArrowsIconRightAlign,
		navigationArrowsIconRight,
		navigationArrowsIconRightImageUrl,
		navigationArrowsIconRightImageAlt,
		navigationArrowsIconRightImageID,
		navigationArrowPositionType,
		navigationArrowPosition,
		navigationArrowDirection,
		navigationArrowPositionTopOffset,
		navigationArrowPositionTopOffsetUnits,
		navigationArrowPositionLeftOffset,
		navigationArrowPositionLeftOffsetUnits,
		navigationArrowPositionRightOffset,
		navigationArrowPositionRightOffsetUnits,
		navigationArrowPositionBottomOffset,
		navigationArrowPositionBottomOffsetUnits,
		navigationArrowGap,
		navigationArrowGapUnits,
		navigationArrowPositionOutsidePadding,
		navigationArrowPositionOutsidePaddingUnits,
	} = attributes;

	/** Navigation Custom Arrows */
	const navigationArrowsIconLeftHandler = ( IconName: string ) => {
		setAttributes( { navigationArrowsIconLeft: IconName } );
	};
	const navigationArrowsIconRightHandler = ( IconName: string ) => {
		setAttributes( { navigationArrowsIconRight: IconName } );
	};
	/** End Navigation Custom Arrows */

	return (
		<PanelBody
			title={ __( 'Navigation', 'gslider-blocks' ) }
			opened={ openPanels.general === 'navigation' }
			onToggle={ () => togglePanel( 'general', 'navigation' ) }
		>
			<ToggleControl
				label={ __( 'Custom Icon', 'gslider-blocks' ) }
				checked={ navigationArrowsIconSwitcher }
				onChange={ ( value ) =>
					setAttributes( {
						navigationArrowsIconSwitcher: value,
					} )
				}
			/>

			{ navigationArrowsIconSwitcher && (
				<>
					<BaseControl>
						<SwitcherControl
							label={ __( 'Left Icon', 'gslider-blocks' ) }
							options={ ARROW_ICON_ALIGN }
							value={ navigationArrowsIconLeftAlign }
							onChange={ ( value ) =>
								setAttributes( {
									navigationArrowsIconLeftAlign: value,
								} )
							}
						/>

						{ navigationArrowsIconLeftAlign === 'icon' && (
							<IconPicker
								value={ navigationArrowsIconLeft }
								setIconHandler={
									navigationArrowsIconLeftHandler
								}
							/>
						) }

						{ navigationArrowsIconLeftAlign === 'image' && (
							<ImageControl
								imageUrl={ navigationArrowsIconLeftImageUrl }
								setImageUrl={ ( value ) =>
									setAttributes( {
										navigationArrowsIconLeftImageUrl: value,
									} )
								}
								imageAlt={ navigationArrowsIconLeftImageAlt }
								setImageAlt={ ( value ) =>
									setAttributes( {
										navigationArrowsIconLeftImageAlt: value,
									} )
								}
								imageID={ navigationArrowsIconLeftImageID }
								setImageID={ ( value ) =>
									setAttributes( {
										navigationArrowsIconLeftImageID: value,
									} )
								}
								isImageSize={ false }
							/>
						) }
					</BaseControl>

					<BaseControl>
						<SwitcherControl
							label={ __( 'Right Icon', 'gslider-blocks' ) }
							options={ ARROW_ICON_ALIGN }
							value={ navigationArrowsIconRightAlign }
							onChange={ ( value ) =>
								setAttributes( {
									navigationArrowsIconRightAlign: value,
								} )
							}
						/>

						{ navigationArrowsIconRightAlign === 'icon' && (
							<IconPicker
								value={ navigationArrowsIconRight }
								setIconHandler={
									navigationArrowsIconRightHandler
								}
							/>
						) }

						{ navigationArrowsIconRightAlign === 'image' && (
							<ImageControl
								imageUrl={ navigationArrowsIconRightImageUrl }
								setImageUrl={ ( value ) =>
									setAttributes( {
										navigationArrowsIconRightImageUrl:
											value,
									} )
								}
								imageAlt={ navigationArrowsIconRightImageAlt }
								setImageAlt={ ( value ) =>
									setAttributes( {
										navigationArrowsIconRightImageAlt:
											value,
									} )
								}
								imageID={ navigationArrowsIconRightImageID }
								setImageID={ ( value ) =>
									setAttributes( {
										navigationArrowsIconRightImageID: value,
									} )
								}
								isImageSize={ false }
							/>
						) }
					</BaseControl>
				</>
			) }

			<SwitcherControl
				label={ __( 'Positioning', 'gslider-blocks' ) }
				options={ NAVIGATION_ARROW_POSITION_TYPE }
				value={ navigationArrowPositionType }
				onChange={ ( value ) =>
					setAttributes( {
						navigationArrowPositionType: value,
					} )
				}
			/>

			<SelectControls
				label={ __( 'Position', 'gslider-blocks' ) }
				options={ NAVIGATION_ARROW_POSITION }
				value={ navigationArrowPosition }
				onChange={ ( value ) =>
					setAttributes( { navigationArrowPosition: value } )
				}
			/>

			{ navigationArrowPosition !== 'center' && (
				<SelectControls
					label={ __( 'Arrow Direction', 'gslider-blocks' ) }
					options={ NAVIGATION_ARROW_DIRECTION }
					value={ navigationArrowDirection }
					onChange={ ( value ) =>
						setAttributes( {
							navigationArrowDirection: value,
						} )
					}
				/>
			) }

			{ navigationArrowPosition === 'top-left' && (
				<>
					<ResponsiveRangeControl
						label={ __( 'Top Offset', 'gslider-blocks' ) }
						rangeValue={ navigationArrowPositionTopOffset }
						onChangeValue={ ( value ) =>
							setAttributes( {
								navigationArrowPositionTopOffset: value,
							} )
						}
						onUnitChange={ ( value ) =>
							setAttributes( {
								navigationArrowPositionTopOffsetUnits: value,
							} )
						}
						deviceType={ deviceType }
						units={ navigationArrowPositionTopOffsetUnits }
						resetFallbackValue={ '' }
						unitBounds={ {
							px: { min: 0, max: 1000, step: 1 },
						} }
					/>
					<ResponsiveRangeControl
						label={ __( 'Left Offset', 'gslider-blocks' ) }
						rangeValue={ navigationArrowPositionLeftOffset }
						onChangeValue={ ( value ) =>
							setAttributes( {
								navigationArrowPositionLeftOffset: value,
							} )
						}
						onUnitChange={ ( value ) =>
							setAttributes( {
								navigationArrowPositionLeftOffsetUnits: value,
							} )
						}
						deviceType={ deviceType }
						units={ navigationArrowPositionLeftOffsetUnits }
						resetFallbackValue={ '' }
						unitBounds={ {
							px: { min: 0, max: 1000, step: 1 },
						} }
					/>
				</>
			) }
			{ navigationArrowPosition === 'top-center' && (
				<>
					<ResponsiveRangeControl
						label={ __( 'Top Offset', 'gslider-blocks' ) }
						rangeValue={ navigationArrowPositionTopOffset }
						onChangeValue={ ( value ) =>
							setAttributes( {
								navigationArrowPositionTopOffset: value,
							} )
						}
						onUnitChange={ ( value ) =>
							setAttributes( {
								navigationArrowPositionTopOffsetUnits: value,
							} )
						}
						deviceType={ deviceType }
						units={ navigationArrowPositionTopOffsetUnits }
						resetFallbackValue={ '' }
						unitBounds={ {
							px: { min: 0, max: 1000, step: 1 },
						} }
					/>
					<ResponsiveRangeControl
						label={ __( 'Left Offset', 'gslider-blocks' ) }
						rangeValue={ navigationArrowPositionLeftOffset }
						onChangeValue={ ( value ) =>
							setAttributes( {
								navigationArrowPositionLeftOffset: value,
							} )
						}
						onUnitChange={ ( value ) =>
							setAttributes( {
								navigationArrowPositionLeftOffsetUnits: value,
							} )
						}
						deviceType={ deviceType }
						units={ navigationArrowPositionLeftOffsetUnits }
						resetFallbackValue={ '' }
						unitBounds={ {
							px: { min: 0, max: 1000, step: 1 },
						} }
					/>
				</>
			) }

			{ navigationArrowPosition === 'top-right' && (
				<>
					<ResponsiveRangeControl
						label={ __( 'Top Offset', 'gslider-blocks' ) }
						rangeValue={ navigationArrowPositionTopOffset }
						onChangeValue={ ( value ) =>
							setAttributes( {
								navigationArrowPositionTopOffset: value,
							} )
						}
						onUnitChange={ ( value ) =>
							setAttributes( {
								navigationArrowPositionTopOffsetUnits: value,
							} )
						}
						deviceType={ deviceType }
						units={ navigationArrowPositionTopOffsetUnits }
						resetFallbackValue={ '' }
						unitBounds={ {
							px: { min: 0, max: 1000, step: 1 },
						} }
					/>
					<ResponsiveRangeControl
						label={ __( 'Right Offset', 'gslider-blocks' ) }
						rangeValue={ navigationArrowPositionRightOffset }
						onChangeValue={ ( value ) =>
							setAttributes( {
								navigationArrowPositionRightOffset: value,
							} )
						}
						onUnitChange={ ( value ) =>
							setAttributes( {
								navigationArrowPositionRightOffsetUnits: value,
							} )
						}
						deviceType={ deviceType }
						units={ navigationArrowPositionRightOffsetUnits }
						resetFallbackValue={ '' }
						unitBounds={ {
							px: { min: 0, max: 1000, step: 1 },
						} }
					/>
				</>
			) }

			{ navigationArrowPosition === 'bottom-left' && (
				<>
					<ResponsiveRangeControl
						label={ __( 'Bottom Offset', 'gslider-blocks' ) }
						rangeValue={ navigationArrowPositionBottomOffset }
						onChangeValue={ ( value ) =>
							setAttributes( {
								navigationArrowPositionBottomOffset: value,
							} )
						}
						onUnitChange={ ( value ) =>
							setAttributes( {
								navigationArrowPositionBottomOffsetUnits: value,
							} )
						}
						deviceType={ deviceType }
						units={ navigationArrowPositionBottomOffsetUnits }
						resetFallbackValue={ '' }
						unitBounds={ {
							px: { min: 0, max: 1000, step: 1 },
						} }
					/>
					<ResponsiveRangeControl
						label={ __( 'Left Offset', 'gslider-blocks' ) }
						rangeValue={ navigationArrowPositionLeftOffset }
						onChangeValue={ ( value ) =>
							setAttributes( {
								navigationArrowPositionLeftOffset: value,
							} )
						}
						onUnitChange={ ( value ) =>
							setAttributes( {
								navigationArrowPositionLeftOffsetUnits: value,
							} )
						}
						deviceType={ deviceType }
						units={ navigationArrowPositionLeftOffsetUnits }
						resetFallbackValue={ '' }
						unitBounds={ {
							px: { min: 0, max: 1000, step: 1 },
						} }
					/>
				</>
			) }
			{ navigationArrowPosition === 'bottom-center' && (
				<>
					<ResponsiveRangeControl
						label={ __( 'Bottom Offset', 'gslider-blocks' ) }
						rangeValue={ navigationArrowPositionBottomOffset }
						onChangeValue={ ( value ) =>
							setAttributes( {
								navigationArrowPositionBottomOffset: value,
							} )
						}
						onUnitChange={ ( value ) =>
							setAttributes( {
								navigationArrowPositionBottomOffsetUnits: value,
							} )
						}
						deviceType={ deviceType }
						units={ navigationArrowPositionBottomOffsetUnits }
						resetFallbackValue={ '' }
						unitBounds={ {
							px: { min: 0, max: 1000, step: 1 },
						} }
					/>
					<ResponsiveRangeControl
						label={ __( 'Left Offset', 'gslider-blocks' ) }
						rangeValue={ navigationArrowPositionLeftOffset }
						onChangeValue={ ( value ) =>
							setAttributes( {
								navigationArrowPositionLeftOffset: value,
							} )
						}
						onUnitChange={ ( value ) =>
							setAttributes( {
								navigationArrowPositionLeftOffsetUnits: value,
							} )
						}
						deviceType={ deviceType }
						units={ navigationArrowPositionLeftOffsetUnits }
						resetFallbackValue={ '' }
						unitBounds={ {
							px: { min: 0, max: 1000, step: 1 },
						} }
					/>
				</>
			) }

			{ navigationArrowPosition === 'bottom-right' && (
				<>
					<ResponsiveRangeControl
						label={ __( 'Bottom Offset', 'gslider-blocks' ) }
						rangeValue={ navigationArrowPositionBottomOffset }
						onChangeValue={ ( value ) =>
							setAttributes( {
								navigationArrowPositionBottomOffset: value,
							} )
						}
						onUnitChange={ ( value ) =>
							setAttributes( {
								navigationArrowPositionBottomOffsetUnits: value,
							} )
						}
						deviceType={ deviceType }
						units={ navigationArrowPositionBottomOffsetUnits }
						resetFallbackValue={ '' }
						unitBounds={ {
							px: { min: 0, max: 1000, step: 1 },
						} }
					/>
					<ResponsiveRangeControl
						label={ __( 'Right Offset', 'gslider-blocks' ) }
						rangeValue={ navigationArrowPositionRightOffset }
						onChangeValue={ ( value ) =>
							setAttributes( {
								navigationArrowPositionRightOffset: value,
							} )
						}
						onUnitChange={ ( value ) =>
							setAttributes( {
								navigationArrowPositionRightOffsetUnits: value,
							} )
						}
						deviceType={ deviceType }
						units={ navigationArrowPositionRightOffsetUnits }
						resetFallbackValue={ '' }
						unitBounds={ {
							px: { min: 0, max: 1000, step: 1 },
						} }
					/>
				</>
			) }

			{ navigationArrowPosition !== 'center' && (
				<ResponsiveRangeControl
					label={ __( 'Gap', 'gslider-blocks' ) }
					rangeValue={ navigationArrowGap }
					onChangeValue={ ( value ) =>
						setAttributes( { navigationArrowGap: value } )
					}
					onUnitChange={ ( value ) =>
						setAttributes( {
							navigationArrowGapUnits: value,
						} )
					}
					deviceType={ deviceType }
					units={ navigationArrowGapUnits }
					resetFallbackValue={ {
						px: '10',
						'%': '2',
						vh: '2',
						vw: '2',
						em: '0.75',
						rem: '0.75',
					} }
					unitBounds={ {
						px: { min: 0, max: 200, step: 1 },
					} }
				/>
			) }

			{ navigationArrowPositionType === 'outside' && (
				<ResponsiveRangeControl
					label={ __( 'Padding', 'gslider-blocks' ) }
					rangeValue={ navigationArrowPositionOutsidePadding }
					onChangeValue={ ( value ) =>
						setAttributes( {
							navigationArrowPositionOutsidePadding: value,
						} )
					}
					onUnitChange={ ( value ) =>
						setAttributes( {
							navigationArrowPositionOutsidePaddingUnits: value,
						} )
					}
					deviceType={ deviceType }
					units={ navigationArrowPositionOutsidePaddingUnits }
					resetFallbackValue={ {
						px: '60',
						'%': '5',
						vh: '5',
						vw: '5',
						em: '3.75',
						rem: '3.75',
					} }
					unitBounds={ {
						px: { min: 0, max: 200, step: 1 },
					} }
				/>
			) }
		</PanelBody>
	);
};

export default NavigationPanel;
