import { registerBlockType } from '@wordpress/blocks';
import { __ } from '@wordpress/i18n';
import './style.scss';

/**
 * Internal dependencies
 */
import Edit from './edit';
import save from './save';
import metadata from './block.json';
import attributes from './attributes.js';
import Icon from './icon';
import deprecated from './deprecated';
import { allDevices, samplePicture } from '@Utils/inserterSamples';

/** The inserter preview: three slides with a picture behind the text. */
const example = {
	viewportWidth: 480,
	attributes: {
		sliderItems: [ 4, 3, 2 ].map( ( picture ) => ( {
			...attributes.sliderItems.default[ 0 ],
			id: `item-${ picture }`,
			subTitle: __( 'New collection', 'gslider-blocks' ),
			title: __( 'Find your next view', 'gslider-blocks' ),
			description: __(
				'Three quiet places to visit this season.',
				'gslider-blocks'
			),
			primaryButtonText: __( 'Explore', 'gslider-blocks' ),
			normalBackgroundImageUrl: allDevices(
				samplePicture( `landscape-${ picture }` )
			),
			itemBackgroundOverlaySwitcher: true,
			itemBackgroundOverlayOpacity: 0.3,
		} ) ),
		layoutHeight: allDevices( '330' ),
		contentWidth: allDevices( '90' ),
		contentAlignment: allDevices( 'left' ),
		subtitleColor: '#ffffff',
		subtitleFontSize: allDevices( '16' ),
		titleColor: '#ffffff',
		titleFontSize: allDevices( '38' ),
		titleFontWeight: '700',
		titleLineHeight: allDevices( '44' ),
		descriptionColor: '#ffffff',
		descriptionFontSize: allDevices( '18' ),
		primaryButtonColor: '#1b1f3b',
		primaryButtonNormalClassicColor: '#ffffff',
		primaryButtonDesktopPaddingCssStyle: '12px 24px 12px 24px',
		primaryButtonTabletPaddingCssStyle: '12px 24px 12px 24px',
		primaryButtonMobilePaddingCssStyle: '12px 24px 12px 24px',
		primaryButtonDesktopBorderRadiusCssStyle: '6px 6px 6px 6px',
		primaryButtonTabletBorderRadiusCssStyle: '6px 6px 6px 6px',
		primaryButtonMobileBorderRadiusCssStyle: '6px 6px 6px 6px',
		navigationArrowPosition: 'bottom-right',
		navigationArrowPositionRightOffset: allDevices( '5' ),
		navigationArrowPositionBottomOffset: allDevices( '6' ),
		navigationArrowNormalClassicColor: '#ffffffcc',
		navigationArrowDesktopBorderRadiusCssStyle: '50px 50px 50px 50px',
		navigationArrowTabletBorderRadiusCssStyle: '50px 50px 50px 50px',
		navigationArrowMobileBorderRadiusCssStyle: '50px 50px 50px 50px',
		paginationNormalDotsBgColor: '#ffffff',
		paginationActiveDotsBgColor: '#ffffff',
	},
};

registerBlockType( metadata.name, {
	attributes,
	example,
	edit: Edit,
	save,
	icon: Icon,
	deprecated,
} );
