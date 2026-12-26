import { __ } from '@wordpress/i18n';
import { PanelBody } from '@wordpress/components';
import ResponsiveRangeControl from '@Components/responsive-range-control';
import SelectControls from '@Components/select-controls';
import type { PanelProps } from '../../types';

/**
 * General tab: the panel that sets what an image does on hover.
 *
 * @param props               Component properties.
 * @param props.attributes    Block attributes.
 * @param props.setAttributes Attribute setter.
 * @param props.openPanels    The open panel of each tab.
 * @param props.togglePanel   Opens or closes a panel.
 * @return The panel.
 */
const HoverEffectPanel = ( {
	attributes,
	setAttributes,
	openPanels,
	togglePanel,
}: PanelProps ) => {
	const {
		deviceType,
		imageLinkHoverEffect,
		imageLinkHoverOpacity,
		imageLinkHoverScale,
		imageLinkHoverLift,
		imageLinkHoverLiftUnits,
		imageLinkTransitionDuration,
	} = attributes;

	return (
		<PanelBody
			title={ __( 'image Hover Effect', 'gslider-blocks' ) }
			opened={ openPanels.general === 'image-hover-effect' }
			onToggle={ () => togglePanel( 'general', 'image-hover-effect' ) }
		>
			<SelectControls
				label={ __( 'Hover Effect', 'gslider-blocks' ) }
				options={ [
					{
						label: __( 'None', 'gslider-blocks' ),
						value: 'none',
					},
					{
						label: __( 'Opacity', 'gslider-blocks' ),
						value: 'opacity',
					},
					{
						label: __( 'Scale', 'gslider-blocks' ),
						value: 'scale',
					},
					{
						label: __( 'Move Up', 'gslider-blocks' ),
						value: 'move-up',
					},
					{
						label: __( 'Grayscale to Color', 'gslider-blocks' ),
						value: 'grayscale',
					},
					{
						label: __( 'Opacity & Scale', 'gslider-blocks' ),
						value: 'both',
					},
				] }
				value={ imageLinkHoverEffect }
				onChange={ ( value ) =>
					setAttributes( { imageLinkHoverEffect: value } )
				}
			/>

			{ ( imageLinkHoverEffect === 'opacity' ||
				imageLinkHoverEffect === 'both' ) && (
				<ResponsiveRangeControl
					min={ 0 }
					max={ 1 }
					step={ 0.05 }
					label={ __( 'Hover Opacity', 'gslider-blocks' ) }
					rangeValue={ imageLinkHoverOpacity }
					onChangeValue={ ( value ) =>
						setAttributes( { imageLinkHoverOpacity: value } )
					}
					deviceType={ deviceType }
					resetFallbackValue={ '0.8' }
					isRangeUnit={ false }
				/>
			) }

			{ ( imageLinkHoverEffect === 'scale' ||
				imageLinkHoverEffect === 'both' ) && (
				<ResponsiveRangeControl
					min={ 0.8 }
					max={ 1.5 }
					step={ 0.05 }
					label={ __( 'Hover Scale', 'gslider-blocks' ) }
					rangeValue={ imageLinkHoverScale }
					onChangeValue={ ( value ) =>
						setAttributes( { imageLinkHoverScale: value } )
					}
					deviceType={ deviceType }
					resetFallbackValue={ '1.05' }
					isRangeUnit={ false }
				/>
			) }

			{ imageLinkHoverEffect === 'move-up' && (
				<ResponsiveRangeControl
					label={ __( 'Lift Amount', 'gslider-blocks' ) }
					rangeValue={ imageLinkHoverLift }
					onChangeValue={ ( value ) =>
						setAttributes( { imageLinkHoverLift: value } )
					}
					onUnitChange={ ( value ) =>
						setAttributes( { imageLinkHoverLiftUnits: value } )
					}
					deviceType={ deviceType }
					units={ imageLinkHoverLiftUnits }
					resetFallbackValue={ {
						px: '10',
						'%': '5',
						em: '1',
						rem: '1',
						vw: '1',
						vh: '1',
					} }
					isRangeUnit={ true }
					unitBounds={ {
						px: { min: 0, max: 200, step: 1 },
						em: { min: 0, max: 10, step: 0.1 },
						rem: { min: 0, max: 10, step: 0.1 },
						'%': { min: 0, max: 100, step: 1 },
					} }
				/>
			) }

			<ResponsiveRangeControl
				min={ 100 }
				max={ 1000 }
				step={ 50 }
				label={ __( 'Transition Duration (ms)', 'gslider-blocks' ) }
				rangeValue={ imageLinkTransitionDuration }
				onChangeValue={ ( value ) =>
					setAttributes( { imageLinkTransitionDuration: value } )
				}
				deviceType={ deviceType }
				resetFallbackValue={ '300' }
				isRangeUnit={ false }
			/>
		</PanelBody>
	);
};

export default HoverEffectPanel;
