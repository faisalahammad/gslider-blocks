/* eslint-disable import/no-unresolved */
import { PanelBody, ToggleControl } from '@wordpress/components';
import { __ } from '@wordpress/i18n';
import ResponsiveRangeControl from '@Components/responsive-range-control';
import ResponsiveToggleControl from '@Components/responsive-toggle-control';
import useIconMarkup from '@Carousel/inspector/useIconMarkup';
import type { Device, PanelProps } from '../../types';

/** Attributes that hold the icon of an arrow. */
const ICON_KEYS: (
	| 'navigationArrowsIconLeft'
	| 'navigationArrowsIconRight'
)[] = [ 'navigationArrowsIconLeft', 'navigationArrowsIconRight' ];

/**
 * General tab: how many cases the carousel shows, and what moves it.
 *
 * @param props               Component properties.
 * @param props.attributes    Block attributes.
 * @param props.setAttributes Attribute setter.
 * @param props.openPanel     Open panel key.
 * @param props.onTogglePanel Panel toggle callback.
 * @return The panel.
 */
const CarouselPanel = ( {
	attributes,
	setAttributes,
	openPanel,
	onTogglePanel,
}: PanelProps ) => {
	const deviceType = attributes.deviceType as Device;
	// Here and not in the canvas: a block without a carousel stores no arrows.
	useIconMarkup( attributes, setAttributes, ICON_KEYS );

	return (
		<PanelBody
			title={ __( 'Carousel', 'gslider-blocks' ) }
			opened={ openPanel === 'carousel' }
			onToggle={ () => onTogglePanel( 'carousel' ) }
		>
			<ResponsiveRangeControl
				label={ __( 'Cases per View', 'gslider-blocks' ) }
				min={ 1 }
				max={ 3 }
				step={ 1 }
				rangeValue={ attributes.carouselPerColumn }
				onChangeValue={ ( value ) =>
					setAttributes( { carouselPerColumn: value } )
				}
				deviceType={ deviceType }
				resetFallbackValue="1"
				isRangeUnit={ false }
			/>
			<ResponsiveRangeControl
				label={ __( 'Gap (px)', 'gslider-blocks' ) }
				min={ 0 }
				max={ 80 }
				step={ 1 }
				rangeValue={ attributes.carouselPerColumnGap }
				onChangeValue={ ( value ) =>
					setAttributes( { carouselPerColumnGap: value } )
				}
				deviceType={ deviceType }
				resetFallbackValue={ deviceType === 'Mobile' ? '16' : '24' }
				isRangeUnit={ false }
			/>
			<ResponsiveToggleControl
				label={ __( 'Show Arrows', 'gslider-blocks' ) }
				toggleValue={ attributes.showNavigation }
				setToggleValue={ ( value ) =>
					setAttributes( { showNavigation: value } )
				}
				deviceType={ deviceType }
				setAttributes={ setAttributes }
			/>
			<ResponsiveToggleControl
				label={ __( 'Show Pagination', 'gslider-blocks' ) }
				toggleValue={ attributes.showPagination }
				setToggleValue={ ( value ) =>
					setAttributes( { showPagination: value } )
				}
				deviceType={ deviceType }
				setAttributes={ setAttributes }
			/>
			<p className="components-base-control__help">
				{ __(
					'With both off on one device only, the pagination stays there, so that visitors can still change the case.',
					'gslider-blocks'
				) }
			</p>
			<ToggleControl
				label={ __( 'Show Case Count', 'gslider-blocks' ) }
				help={ __(
					'Shows a count such as 01 / 04. With more than five cases it takes the place of the pagination on every device that has arrows.',
					'gslider-blocks'
				) }
				checked={ attributes.showCaseCount === true }
				onChange={ ( value ) =>
					setAttributes( { showCaseCount: value } )
				}
			/>
		</PanelBody>
	);
};

export default CarouselPanel;
