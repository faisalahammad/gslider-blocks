/* eslint-disable import/no-unresolved */
import { __ } from '@wordpress/i18n';
import { PanelBody } from '@wordpress/components';
import HtmlTagControl from '@Components/html-tag-control';
import ResponsiveRangeControl from '@Components/responsive-range-control';
import SwitcherControl from '@Components/switcher-control';
import { syncAllDevices } from '@Carousel/inspector/deviceIndependent';
import type { DevicePanelProps, Limit, Responsive } from '../../types';

/** Tags the name can use; the card itself is not a heading level of its own. */
const NAME_TAGS = [
	{ label: __( 'H2', 'gslider-blocks' ), value: 'h2' },
	{ label: __( 'H3', 'gslider-blocks' ), value: 'h3' },
	{ label: __( 'H4', 'gslider-blocks' ), value: 'h4' },
	{ label: __( 'H5', 'gslider-blocks' ), value: 'h5' },
	{ label: __( 'H6', 'gslider-blocks' ), value: 'h6' },
	{ label: __( 'P', 'gslider-blocks' ), value: 'p' },
	{ label: __( 'Div', 'gslider-blocks' ), value: 'div' },
];

/** How a long name is limited. */
const LIMIT_TYPES = [
	{ label: __( 'None', 'gslider-blocks' ), value: 'none' },
	{ label: __( 'Lines', 'gslider-blocks' ), value: 'lines' },
	{ label: __( 'Words', 'gslider-blocks' ), value: 'words' },
	{ label: __( 'Characters', 'gslider-blocks' ), value: 'characters' },
];

/** Range and default of each limit type. */
const LIMITS: Record< string, Limit > = {
	lines: {
		label: __( 'Most Lines', 'gslider-blocks' ),
		max: 10,
		fallback: 2,
	},
	words: {
		label: __( 'Most Words', 'gslider-blocks' ),
		max: 200,
		fallback: 6,
	},
	characters: {
		label: __( 'Most Characters', 'gslider-blocks' ),
		max: 1000,
		fallback: 40,
	},
};

/**
 * General panel for the product name: its tag and a limit for long names.
 * A cut name keeps its full text for screen readers.
 *
 * @param props               Component properties.
 * @param props.attributes    Current block attributes.
 * @param props.setAttributes Block attribute setter callback.
 * @param props.deviceType    Active responsive viewport.
 * @param props.isOpen        Whether panel is expanded.
 * @param props.onToggle      Panel toggle callback.
 * @return Panel element.
 */
const NamePanel = ( {
	attributes,
	setAttributes,
	deviceType,
	isOpen,
	onToggle,
}: DevicePanelProps ) => {
	const type = LIMITS[ attributes.productNameLimitType ]
		? attributes.productNameLimitType
		: 'none';
	const limit = LIMITS[ type ];
	return (
		<PanelBody
			title={ __( 'Product Name', 'gslider-blocks' ) }
			opened={ isOpen }
			onToggle={ onToggle }
		>
			<HtmlTagControl
				label={ __( 'Name Tag', 'gslider-blocks' ) }
				options={ NAME_TAGS }
				value={ attributes.productNameTag || 'h3' }
				onChange={ ( value ) =>
					setAttributes( { productNameTag: value } )
				}
			/>
			<SwitcherControl
				label={ __( 'Limit Long Names', 'gslider-blocks' ) }
				options={ LIMIT_TYPES }
				value={ type }
				onChange={ ( value ) =>
					setAttributes( {
						productNameLimitType: value,
						...( LIMITS[ value ]
							? {
									productNameLimit: syncAllDevices(
										undefined,
										{ Desktop: LIMITS[ value ].fallback },
										'Desktop'
									) as Responsive< string | number >,
							  }
							: {} ),
					} )
				}
				help={ __(
					'Lines keep the whole name and show the first lines. Words and characters cut it; screen readers still hear the full name.',
					'gslider-blocks'
				) }
			/>
			{ limit && (
				<ResponsiveRangeControl
					label={ limit.label }
					rangeValue={ attributes.productNameLimit }
					onChangeValue={ ( value ) =>
						setAttributes( {
							productNameLimit: syncAllDevices(
								attributes.productNameLimit,
								value,
								deviceType
							) as Responsive< string | number >,
						} )
					}
					deviceType={ deviceType }
					min={ 1 }
					max={ limit.max }
					step={ 1 }
					resetFallbackValue={ String( limit.fallback ) }
					isRangeUnit={ false }
				/>
			) }
		</PanelBody>
	);
};

export default NamePanel;
