/* eslint-disable import/no-unresolved */
import { __ } from '@wordpress/i18n';
import { PanelBody, ToggleControl } from '@wordpress/components';
import InputControls from '@Components/input-control';
import ResponsiveRangeControl from '@Components/responsive-range-control';
import SwitcherControl from '@Components/switcher-control';
import { syncAllDevices } from '@Carousel/inspector/deviceIndependent';
import type { Limit, DevicePanelProps, Responsive } from '../../types';

/** Where the text comes from. */
const SOURCES = [
	{ label: __( 'Short', 'gslider-blocks' ), value: 'short' },
	{ label: __( 'Full', 'gslider-blocks' ), value: 'full' },
];

/** How the text is limited. */
const LIMIT_TYPES = [
	{ label: __( 'Words', 'gslider-blocks' ), value: 'words' },
	{ label: __( 'Characters', 'gslider-blocks' ), value: 'characters' },
	{ label: __( 'Lines', 'gslider-blocks' ), value: 'lines' },
];

/** Range and default of each limit type. */
const LIMITS: Record< string, Limit > = {
	words: {
		label: __( 'Most Words', 'gslider-blocks' ),
		max: 200,
		fallback: '20',
	},
	characters: {
		label: __( 'Most Characters', 'gslider-blocks' ),
		max: 1000,
		fallback: '120',
	},
	lines: {
		label: __( 'Most Lines', 'gslider-blocks' ),
		max: 10,
		fallback: '2',
	},
};

/**
 * General panel for the description: source, limit and "Read more" link.
 * The description is turned on per device in Show / Hide Elements.
 *
 * @param props               Component properties.
 * @param props.attributes    Current block attributes.
 * @param props.setAttributes Block attribute setter callback.
 * @param props.deviceType    Active responsive viewport.
 * @param props.isOpen        Whether panel is expanded.
 * @param props.onToggle      Panel toggle callback.
 * @return Panel element.
 */
const DescriptionPanel = ( {
	attributes,
	setAttributes,
	deviceType,
	isOpen,
	onToggle,
}: DevicePanelProps ) => {
	const type = LIMITS[ attributes.productDescriptionLimitType ]
		? attributes.productDescriptionLimitType
		: 'words';
	const limit = LIMITS[ type ];
	return (
		<PanelBody
			title={ __( 'Description', 'gslider-blocks' ) }
			opened={ isOpen }
			onToggle={ onToggle }
		>
			<SwitcherControl
				label={ __( 'Text', 'gslider-blocks' ) }
				options={ SOURCES }
				value={ attributes.productDescriptionSource || 'short' }
				onChange={ ( value ) =>
					setAttributes( { productDescriptionSource: value } )
				}
				help={ __(
					'The short description falls back to the start of the full one. Turn the description on in Show / Hide Elements.',
					'gslider-blocks'
				) }
			/>
			<SwitcherControl
				label={ __( 'Limit By', 'gslider-blocks' ) }
				options={ LIMIT_TYPES }
				value={ type }
				onChange={ ( value ) =>
					setAttributes( {
						productDescriptionLimitType: value,
						// Each type has its own range, so start from its default.
						productDescriptionLimit: syncAllDevices(
							undefined,
							{ Desktop: Number( LIMITS[ value ].fallback ) },
							'Desktop'
						) as Responsive< string | number >,
					} )
				}
			/>
			<ResponsiveRangeControl
				label={ limit.label }
				rangeValue={ attributes.productDescriptionLimit }
				onChangeValue={ ( value ) =>
					setAttributes( {
						productDescriptionLimit: syncAllDevices(
							attributes.productDescriptionLimit,
							value,
							deviceType
						) as Responsive< string | number >,
					} )
				}
				deviceType={ deviceType }
				min={ 1 }
				max={ limit.max }
				step={ 1 }
				resetFallbackValue={ limit.fallback }
				isRangeUnit={ false }
			/>
			<ToggleControl
				__nextHasNoMarginBottom
				label={ __( 'Show “Read More” Link', 'gslider-blocks' ) }
				checked={ !! attributes.showReadMore }
				onChange={ ( value ) =>
					setAttributes( { showReadMore: value } )
				}
			/>
			{ attributes.showReadMore && (
				<InputControls
					label={ __( 'Link Text', 'gslider-blocks' ) }
					value={ attributes.readMoreText || '' }
					onChangeValue={ ( value ) =>
						setAttributes( { readMoreText: value } )
					}
					helpText={ __(
						'Leave empty to keep “Read more”.',
						'gslider-blocks'
					) }
				/>
			) }
		</PanelBody>
	);
};

export default DescriptionPanel;
