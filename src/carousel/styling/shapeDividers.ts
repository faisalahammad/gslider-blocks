import type { Device, Responsive } from '@Utils/types';

export interface ShapeDivider {
	enable?: Responsive< boolean >;
	color?: string;
	height?: Responsive< string >;
	heightUnits?: Responsive< string >;
	opacity?: Responsive< string | number >;
	flip?: Responsive< boolean >;
	invert?: Responsive< boolean >;
}

/**
 * CSS of one shape divider on one device.
 *
 * @param parent   Selector in front of the divider, with its combinator.
 * @param position Edge of the slider.
 * @param divider  Settings of the divider.
 * @param device   Device the CSS is for.
 * @return CSS, or an empty string when the divider is off on every device.
 */
const getShapeDividerCss = (
	parent: string,
	position: 'top' | 'bottom',
	divider: ShapeDivider,
	device: Device
) => {
	const { enable, color, height, heightUnits, opacity, flip, invert } =
		divider;
	const selector = `${ parent } .gslider-shape-divider-${ position }`;

	// No markup is saved when every device is off, so skip the CSS too.
	if ( ! enable?.Desktop && ! enable?.Tablet && ! enable?.Mobile ) {
		return '';
	}

	if ( ! enable?.[ device ] ) {
		return `${ selector } { display: none; }`;
	}

	const scaleX = flip?.[ device ] ? -1 : 1;
	const isInverted = !! invert?.[ device ];
	// Bottom divider is the top shape flipped vertically only, so Flip means the same on both edges.
	const scaleY = ( isInverted ? -1 : 1 ) * ( position === 'bottom' ? -1 : 1 );
	const opacityValue = opacity?.[ device ];

	return `
		${ selector } {
			display: block;
			transform: scale(${ scaleX }, ${ scaleY });
			${
				height?.[ device ]
					? `height: ${ height[ device ] }${
							heightUnits?.[ device ] || 'px'
					  };`
					: ''
			}
			${
				opacityValue !== undefined && opacityValue !== ''
					? `opacity: ${ opacityValue };`
					: ''
			}
		}
		${ selector } path {
			fill: ${ color || '#ffffff' };
		}
		${ selector } .gslider-shape-divider-fill {
			display: ${ isInverted ? 'none' : 'inline' };
		}
		${ selector } .gslider-shape-divider-fill-invert {
			display: ${ isInverted ? 'inline' : 'none' };
		}
	`;
};

export default getShapeDividerCss;

/** The settings of both dividers, as a block stores them. */
export interface ShapeDividerAttributes {
	enableTopDivider?: Responsive< boolean >;
	topDividerColor?: string;
	topDividerHeight?: Responsive< string >;
	topDividerHeightUnits?: Responsive< string >;
	topDividerOpacity?: Responsive< string | number >;
	topDividerFlip?: Responsive< boolean >;
	topDividerInvert?: Responsive< boolean >;
	enableBottomDivider?: Responsive< boolean >;
	bottomDividerColor?: string;
	bottomDividerHeight?: Responsive< string >;
	bottomDividerHeightUnits?: Responsive< string >;
	bottomDividerOpacity?: Responsive< string | number >;
	bottomDividerFlip?: Responsive< boolean >;
	bottomDividerInvert?: Responsive< boolean >;
}

/**
 * @param value What is stored for the devices.
 * @return The devices that have it on, only for a real `true`.
 */
const onDevices = ( value?: Responsive< boolean > ) => ( {
	Desktop: value?.Desktop === true,
	Tablet: value?.Tablet === true,
	Mobile: value?.Mobile === true,
} );

/**
 * CSS of the top and the bottom divider on one device.
 *
 * @param parent     Selector in front of the dividers, with its combinator.
 * @param attributes Attributes of the block.
 * @param device     Device the CSS is for.
 * @return CSS, or an empty string when both are off.
 */
export const getShapeDividersCss = (
	parent: string,
	attributes: ShapeDividerAttributes,
	device: Device
) =>
	getShapeDividerCss(
		parent,
		'top',
		{
			enable: onDevices( attributes.enableTopDivider ),
			color: attributes.topDividerColor,
			height: attributes.topDividerHeight,
			heightUnits: attributes.topDividerHeightUnits,
			opacity: attributes.topDividerOpacity,
			flip: attributes.topDividerFlip,
			invert: attributes.topDividerInvert,
		},
		device
	) +
	getShapeDividerCss(
		parent,
		'bottom',
		{
			enable: onDevices( attributes.enableBottomDivider ),
			color: attributes.bottomDividerColor,
			height: attributes.bottomDividerHeight,
			heightUnits: attributes.bottomDividerHeightUnits,
			opacity: attributes.bottomDividerOpacity,
			flip: attributes.bottomDividerFlip,
			invert: attributes.bottomDividerInvert,
		},
		device
	);
