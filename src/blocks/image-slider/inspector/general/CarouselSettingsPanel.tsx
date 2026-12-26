import { __ } from '@wordpress/i18n';
import { PanelBody, ToggleControl } from '@wordpress/components';
import ResponsiveRangeControl from '@Components/responsive-range-control';
import { setLoop, setRewind, setStopOnLastSlide } from '../../lastSlide';
import { showsSingleSlide } from '../../slideEffect';
import type { PanelProps } from '../../types';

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
		carouselEffect,
		carouselPerColumn,
		carouselPerColumnGap,
		speed,
		autoplay,
		autoplayDelay,
		infiniteLoop,
		rewind,
		centeredSlides,
		allowTouchMove,
		pauseOnHover,
		stopOnLastSlide,
		reverseDirection,
		mousewheelControl,
		keyboardNavigation,
	} = attributes;

	return (
		<PanelBody
			title={ __( 'Carousel Settings', 'gslider-blocks' ) }
			opened={ openPanels.general === 'carousel-settings' }
			onToggle={ () => togglePanel( 'general', 'carousel-settings' ) }
		>
			<ResponsiveRangeControl
				min={ 1 }
				max={ 12 }
				label={ __( 'Number of Columns', 'gslider-blocks' ) }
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
				{ __(
					'A decimal shows a part of the next slide: 1.2 is one slide and a fifth of the next one.',
					'gslider-blocks'
				) }
			</p>
			{ ! showsSingleSlide( carouselEffect, carouselPerColumn ) && (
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
			{ ! showsSingleSlide( carouselEffect, carouselPerColumn ) && (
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
			<ToggleControl
				label={ __( 'Infinite Loop', 'gslider-blocks' ) }
				checked={ infiniteLoop }
				onChange={ ( value ) => setAttributes( setLoop( value ) ) }
			/>
			<ToggleControl
				label={ __( 'Rewind', 'gslider-blocks' ) }
				help={ __(
					'At the last slide, Next goes back to the first one.',
					'gslider-blocks'
				) }
				checked={ rewind }
				onChange={ ( value ) => setAttributes( setRewind( value ) ) }
			/>
			<ToggleControl
				label={ __( 'Touch Swipe Control', 'gslider-blocks' ) }
				checked={ allowTouchMove }
				onChange={ ( value ) =>
					setAttributes( { allowTouchMove: value } )
				}
			/>
			<ToggleControl
				label={ __( 'Pause on Hover', 'gslider-blocks' ) }
				checked={ pauseOnHover }
				onChange={ ( value ) =>
					setAttributes( { pauseOnHover: value } )
				}
			/>
			<ToggleControl
				label={ __( 'Stop Autoplay at Last Slide', 'gslider-blocks' ) }
				checked={ stopOnLastSlide }
				onChange={ ( value ) =>
					setAttributes( setStopOnLastSlide( value ) )
				}
			/>
			<ToggleControl
				label={ __( 'Reverse Autoplay Direction', 'gslider-blocks' ) }
				checked={ reverseDirection }
				onChange={ ( value ) => {
					setAttributes( { reverseDirection: value } );
					if ( value ) {
						setAttributes( { autoplay: true } );
					}
				} }
			/>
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
			<ToggleControl
				label={ __( 'Autoplay', 'gslider-blocks' ) }
				checked={ autoplay }
				onChange={ ( value ) => setAttributes( { autoplay: value } ) }
			/>
			{ autoplay && (
				<ResponsiveRangeControl
					min={ 500 }
					max={ 20000 }
					label={ __( 'Autoplay Delay (ms)', 'gslider-blocks' ) }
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
