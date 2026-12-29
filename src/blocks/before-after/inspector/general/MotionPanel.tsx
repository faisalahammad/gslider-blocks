/* eslint-disable import/no-unresolved */
import { __ } from '@wordpress/i18n';
import { PanelBody, ToggleControl } from '@wordpress/components';
import ResponsiveRangeControl from '@Components/responsive-range-control';
import { toAllDevices } from '@Carousel/inspector/deviceIndependent';
import sweepPath from '../../sweepPath';
import type { Device, PanelProps } from '../../types';

/**
 * General tab: how the divider moves by itself.
 *
 * @param props               Component properties.
 * @param props.attributes    Block attributes.
 * @param props.setAttributes Attribute setter.
 * @param props.openPanel     Open panel key.
 * @param props.onTogglePanel Panel toggle callback.
 * @return The panel.
 */
const MotionPanel = ( {
	attributes,
	setAttributes,
	openPanel,
	onTogglePanel,
}: PanelProps ) => {
	const {
		hintOnView,
		autoSweep,
		autoSweepFrom,
		autoSweepTo,
		autoSweepSpeed,
		showPauseButton,
		moveWithScroll,
	} = attributes;
	const deviceType = attributes.deviceType as Device;
	const isScrolled = moveWithScroll === true;
	const isOn = autoSweep === true && ! isScrolled;

	return (
		<PanelBody
			title={ __( 'Motion', 'gslider-blocks' ) }
			opened={ openPanel === 'motion' }
			onToggle={ () => onTogglePanel( 'motion' ) }
		>
			<ToggleControl
				label={ __( 'Move With Scroll', 'gslider-blocks' ) }
				help={ __(
					'On the page, the divider goes from before to after as the visitor scrolls past. Visitors who prefer reduced motion see the start position.',
					'gslider-blocks'
				) }
				checked={ isScrolled }
				onChange={ ( value ) =>
					setAttributes( { moveWithScroll: value } )
				}
			/>
			{ /* A divider that moves needs no hint. */ }
			{ ! isScrolled && ! isOn && (
				<ToggleControl
					label={ __( 'Hint Movement', 'gslider-blocks' ) }
					help={ __(
						'On the page, the divider makes one short movement when the comparison first comes into view. Visitors who prefer reduced motion do not see it.',
						'gslider-blocks'
					) }
					checked={ hintOnView === true }
					onChange={ ( value ) =>
						setAttributes( { hintOnView: value } )
					}
				/>
			) }
			{ ! isScrolled && (
				<ToggleControl
					label={ __( 'Automatic Sweep', 'gslider-blocks' ) }
					help={ __(
						'On the page, the divider travels there and back by itself. It waits while a visitor uses the comparison. Visitors who prefer reduced motion do not see it.',
						'gslider-blocks'
					) }
					checked={ isOn }
					onChange={ ( value ) =>
						setAttributes( { autoSweep: value } )
					}
				/>
			) }
			{ isOn && (
				<>
					<ResponsiveRangeControl
						label={ __( 'Sweep From', 'gslider-blocks' ) }
						min={ 0 }
						max={ 100 }
						step={ 1 }
						// One position for all devices.
						rangeValue={ toAllDevices( autoSweepFrom ) }
						onChangeValue={ ( value ) =>
							setAttributes( {
								autoSweepFrom: Number( value[ deviceType ] ),
							} )
						}
						deviceType={ deviceType }
						resetFallbackValue={ 0 }
						isRangeUnit={ false }
					/>
					<ResponsiveRangeControl
						label={ __( 'Sweep To', 'gslider-blocks' ) }
						min={ 0 }
						max={ 100 }
						step={ 1 }
						rangeValue={ toAllDevices( autoSweepTo ) }
						onChangeValue={ ( value ) =>
							setAttributes( {
								autoSweepTo: Number( value[ deviceType ] ),
							} )
						}
						deviceType={ deviceType }
						resetFallbackValue={ 100 }
						isRangeUnit={ false }
					/>
					{ ! sweepPath( attributes ) && (
						<p>
							{ __(
								'The two ends are less than 5 points apart, so the divider stands still.',
								'gslider-blocks'
							) }
						</p>
					) }
					<ResponsiveRangeControl
						label={ __( 'Sweep Time', 'gslider-blocks' ) }
						min={ 1 }
						max={ 20 }
						step={ 0.5 }
						rangeValue={ autoSweepSpeed }
						onChangeValue={ ( value ) =>
							setAttributes( { autoSweepSpeed: value } )
						}
						deviceType={ deviceType }
						resetFallbackValue={ 4 }
						isRangeUnit={ false }
					/>
					<ToggleControl
						label={ __( 'Pause Button', 'gslider-blocks' ) }
						help={ __(
							'Without the button, the movement ends after five seconds.',
							'gslider-blocks'
						) }
						checked={ showPauseButton !== false }
						onChange={ ( value ) =>
							setAttributes( { showPauseButton: value } )
						}
					/>
				</>
			) }
		</PanelBody>
	);
};

export default MotionPanel;
