/**
 * Internal dependencies
 */
import { preInitProperties } from '@Carousel/styling/mediaFrame';

const DEVICES = [ 'Desktop', 'Tablet', 'Mobile' ];

const DEFAULT_HEIGHTS = { Desktop: '500', Tablet: '420', Mobile: '350' };

/**
 * The height of a vertical slider, as the CSS of the block sets it. A device
 * whose height gives no CSS has the height of the next larger one.
 *
 * @param {Object} attributes Block attributes.
 * @param {string} device     `Desktop`, `Tablet` or `Mobile`.
 * @return {string} CSS length, or an empty string without one.
 */
const verticalHeightOf = ( attributes, device ) => {
	const { verticalHeight, verticalHeightUnits } = attributes;
	const larger = DEVICES.slice( 0, DEVICES.indexOf( device ) + 1 ).reverse();
	for ( const name of larger ) {
		const height = verticalHeight?.[ name ] || DEFAULT_HEIGHTS[ name ];
		const unit = verticalHeightUnits?.[ name ] || 'px';
		if ( Number( height ) > 0 && unit !== '%' ) {
			return `${ height }${ unit }`;
		}
	}
	return '';
};

/**
 * The size of a slide before Swiper starts, as custom properties. The style.scss
 * of the block and `src/carousel/styles/_pre-init.scss` read them. The columns
 * and the gap are the ones save.js gives Swiper.
 *
 * @param {Object} attributes Block attributes.
 * @param {string} device     `Desktop`, `Tablet` or `Mobile`.
 * @return {string} CSS declarations.
 */
export const preInitDeclarations = ( attributes, device ) => {
	const { sliderType, direction, carouselPerColumn, carouselPerColumnGap } =
		attributes;

	let perView = 1;
	let gap = 0;
	if ( sliderType === 'carousel' ) {
		const isMobile = device === 'Mobile';
		perView = carouselPerColumn?.[ device ] || ( isMobile ? 1 : 2 );
		gap = carouselPerColumnGap?.[ device ] ?? ( isMobile ? 0 : 20 );
	}
	if ( direction !== 'vertical' ) {
		return preInitProperties( perView, gap );
	}

	// Vertical slides stand below each other, each as wide as the slider.
	const rows = Math.max( 1, parseFloat( perView ) || 1 );
	const space = parseInt( gap, 10 ) || 0;
	const height = verticalHeightOf( attributes, device );
	return `${ preInitProperties(
		1,
		0
	) } --gslider-slide-flow: column; --gslider-slide-space: ${ space }px;${
		height
			? ` --gslider-slide-height: calc((${ height } - ${
					( rows - 1 ) * space
			  }px) / ${ rows });`
			: ''
	}`;
};
