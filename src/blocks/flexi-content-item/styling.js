/* eslint-disable jsdoc/require-param */
/**
 * Flexi Content Item Block - Style Generation
 * Returns Dynamic Generated CSS
 */

/**
 * Generate block styles from attributes
 * @param {Object} attributes - Block attributes
 * @return {string} CSS string
 */
const generateFlexiContentItemStyle = ( attributes ) => {
	const {
		blockId,

		/** Start slider Item Background */
		sliderItemNormalBackgroundType,
		sliderItemNormalClassicColor,
		sliderItemNormalGradientColor,
		sliderItemNormalCustomGradientSwitcher,
		sliderItemNormalCustomGradientInputValue,
		sliderItemNormalBackgroundImageUrl,
		sliderItemNormalBackgroundImagePosition,
		sliderItemNormalBackgroundImageAttachment,
		sliderItemNormalBackgroundImageRepeat,
		sliderItemNormalBackgroundImageSize,

		sliderItemHoverBackgroundType,
		sliderItemHoverClassicColor,
		sliderItemHoverGradientColor,
		sliderItemHoverCustomGradientSwitcher,
		sliderItemHoverCustomGradientInputValue,
		sliderItemHoverBackgroundImageUrl,
		sliderItemHoverBackgroundImagePosition,
		sliderItemHoverBackgroundImageAttachment,
		sliderItemHoverBackgroundImageRepeat,
		sliderItemHoverBackgroundImageSize,
		/** End slider Item Background */

		sliderItemOverlaySwitcher,
		sliderItemOverlayType,
		sliderItemOverlayClassicColor,
		sliderItemOverlayGradientColor,
		sliderItemOverlayCustomGradientSwitcher,
		sliderItemOverlayCustomGradientInputValue,
		sliderItemOverlayOpacity,
	} = attributes;

	/**
	 * Get slider item background normal styles
	 */
	const getSliderItemBackgroundNormalStyles = ( device ) => {
		const bgType = sliderItemNormalBackgroundType;
		const bgColor = sliderItemNormalClassicColor;
		const bgGradient = sliderItemNormalGradientColor;
		const customGradient = sliderItemNormalCustomGradientInputValue;
		const customGradientEnabled = sliderItemNormalCustomGradientSwitcher;

		const bgImageUrl = sliderItemNormalBackgroundImageUrl?.[ device ];
		// A smaller screen without an image of its own shows this one.
		const largerImageUrl =
			( device === 'Mobile' &&
				sliderItemNormalBackgroundImageUrl?.Tablet ) ||
			( device !== 'Desktop' &&
				sliderItemNormalBackgroundImageUrl?.Desktop );
		const bgImagePosition =
			sliderItemNormalBackgroundImagePosition?.[ device ];
		const bgAttachment =
			sliderItemNormalBackgroundImageAttachment?.[ device ];
		const bgRepeat = sliderItemNormalBackgroundImageRepeat?.[ device ];
		const bgSize = sliderItemNormalBackgroundImageSize?.[ device ];

		if ( bgType === 'gradient' ) {
			if ( customGradientEnabled && customGradient ) {
				return { background: customGradient };
			} else if ( bgGradient ) {
				return { background: bgGradient };
			} else if ( bgColor ) {
				return { background: bgColor };
			}
			return {};
		}

		// The `background` shorthand would remove that image.
		const colorProperty =
			! bgImageUrl && largerImageUrl ? 'background-color' : 'background';
		let styles = bgColor ? { [ colorProperty ]: bgColor } : {};

		if ( bgType !== 'gradient' && bgImageUrl ) {
			styles = {
				...styles,
				'background-image': `url(${ bgImageUrl })`,
				'background-position': bgImagePosition
					? `${ bgImagePosition.x * 100 }% ${
							bgImagePosition.y * 100
					  }%`
					: '50% 50%',
				'background-attachment': bgAttachment || undefined,
				'background-repeat': bgRepeat || undefined,
				'background-size': bgSize || undefined,
			};
		}

		return styles;
	};

	/**
	 * Get slider item background hover styles
	 */
	const getSliderItemBackgroundHoverStyles = ( device ) => {
		const bgType = sliderItemHoverBackgroundType;
		const bgColor = sliderItemHoverClassicColor;
		const bgGradient = sliderItemHoverGradientColor;
		const customGradient = sliderItemHoverCustomGradientInputValue;
		const customGradientEnabled = sliderItemHoverCustomGradientSwitcher;

		const bgImageUrl = sliderItemHoverBackgroundImageUrl?.[ device ];
		// A smaller screen without an image of its own shows this one.
		const largerImageUrl =
			( device === 'Mobile' &&
				sliderItemHoverBackgroundImageUrl?.Tablet ) ||
			( device !== 'Desktop' &&
				sliderItemHoverBackgroundImageUrl?.Desktop );
		const bgImagePosition =
			sliderItemHoverBackgroundImagePosition?.[ device ];
		const bgAttachment =
			sliderItemHoverBackgroundImageAttachment?.[ device ];
		const bgRepeat = sliderItemHoverBackgroundImageRepeat?.[ device ];
		const bgSize = sliderItemHoverBackgroundImageSize?.[ device ];

		if ( bgType === 'gradient' ) {
			if ( customGradientEnabled && customGradient ) {
				return { background: customGradient };
			} else if ( bgGradient ) {
				return { background: bgGradient };
			} else if ( bgColor ) {
				return { background: bgColor };
			}
			return {};
		}

		// The `background` shorthand would remove that image.
		const colorProperty =
			! bgImageUrl && largerImageUrl ? 'background-color' : 'background';
		let styles = bgColor ? { [ colorProperty ]: bgColor } : {};

		if ( bgType !== 'gradient' && bgImageUrl ) {
			styles = {
				...styles,
				'background-image': `url(${ bgImageUrl })`,
				'background-position': bgImagePosition
					? `${ bgImagePosition.x * 100 }% ${
							bgImagePosition.y * 100
					  }%`
					: '50% 50%',
				'background-attachment': bgAttachment || undefined,
				'background-repeat': bgRepeat || undefined,
				'background-size': bgSize || undefined,
			};
		}

		return styles;
	};

	/**
	 * Convert object to string
	 */
	const sliderItemBackgroundStyleObjectToString = ( styleObj ) =>
		Object.entries( styleObj )
			.map( ( [ key, value ] ) => `${ key }: ${ value };` )
			.join( ' ' );

	/**
	 * Get slider item background styles
	 */
	const sliderItemDesktopBackgroundNormalStyles =
		sliderItemBackgroundStyleObjectToString(
			getSliderItemBackgroundNormalStyles( 'Desktop' )
		);
	const sliderItemTabletBackgroundNormalStyles =
		sliderItemBackgroundStyleObjectToString(
			getSliderItemBackgroundNormalStyles( 'Tablet' )
		);
	const sliderItemMobileBackgroundNormalStyles =
		sliderItemBackgroundStyleObjectToString(
			getSliderItemBackgroundNormalStyles( 'Mobile' )
		);

	const sliderItemDesktopBackgroundHoverStyles =
		sliderItemBackgroundStyleObjectToString(
			getSliderItemBackgroundHoverStyles( 'Desktop' )
		);
	const sliderItemTabletBackgroundHoverStyles =
		sliderItemBackgroundStyleObjectToString(
			getSliderItemBackgroundHoverStyles( 'Tablet' )
		);
	const sliderItemMobileBackgroundHoverStyles =
		sliderItemBackgroundStyleObjectToString(
			getSliderItemBackgroundHoverStyles( 'Mobile' )
		);

	/** Start All Block Style */
	const flexiContentItemCSS = `
        .${ blockId }.flexi-content-item {
            ${ sliderItemDesktopBackgroundNormalStyles }
            box-sizing: border-box;
            position: relative;
            transition: background 0.3s ease, background-color 0.3s ease, transform 0.3s ease;
        }
        .${ blockId }.flexi-content-item:hover {
            ${ sliderItemDesktopBackgroundHoverStyles }
            box-sizing: border-box;
            position: relative;
        }

        @media only screen and (max-width: 1024px) {

            .${ blockId }.flexi-content-item {
                ${ sliderItemTabletBackgroundNormalStyles }
            }
            .${ blockId }.flexi-content-item:hover {
                ${ sliderItemTabletBackgroundHoverStyles }
            }
        }
        
        @media only screen and (max-width: 767px) {

            .${ blockId }.flexi-content-item {
                ${ sliderItemMobileBackgroundNormalStyles }
            }
            .${ blockId }.flexi-content-item:hover {
                ${ sliderItemMobileBackgroundHoverStyles }
            }
        }
    `;
	/**
	 * Background overlay: a ::before layer between the slide background and
	 * its content, built the same way as the Image Slider item overlay.
	 */
	let sliderItemOverlayCSS = '';
	if ( sliderItemOverlaySwitcher ) {
		const overlayColor =
			sliderItemOverlayType === 'gradient'
				? sliderItemOverlayGradientColor
				: sliderItemOverlayClassicColor;
		const overlayBackground =
			sliderItemOverlayType === 'gradient' &&
			sliderItemOverlayCustomGradientSwitcher &&
			sliderItemOverlayCustomGradientInputValue
				? sliderItemOverlayCustomGradientInputValue
				: overlayColor;

		sliderItemOverlayCSS = `
        .${ blockId }.flexi-content-item::before {
            content: '';
            position: absolute;
            inset: 0;
            background: ${ overlayBackground || 'transparent' };
            opacity: ${ sliderItemOverlayOpacity ?? 0.5 };
            z-index: 1;
            pointer-events: none;
        }
        .${ blockId }.flexi-content-item > * {
            position: relative;
            z-index: 2;
        }`;
	}

	/** End All Block Style */

	return `${ flexiContentItemCSS }${ sliderItemOverlayCSS }`
		.replace( /\s+/g, ' ' )
		.trim();
};

export default generateFlexiContentItemStyle;
