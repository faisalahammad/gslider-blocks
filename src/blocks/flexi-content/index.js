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
import transforms from './transforms';
import { allDevices, samplePicture } from '@Utils/inserterSamples';

const white = { color: { text: '#ffffff' } };

/** The inserter preview: two slides made of other blocks. */
const example = {
	viewportWidth: 480,
	attributes: {
		layoutHeight: allDevices( '330' ),
		navigationArrowNormalClassicColor: '#ffffffcc',
		navigationArrowDesktopBorderRadiusCssStyle: '50px 50px 50px 50px',
		navigationArrowTabletBorderRadiusCssStyle: '50px 50px 50px 50px',
		navigationArrowMobileBorderRadiusCssStyle: '50px 50px 50px 50px',
		paginationNormalDotsBgColor: '#ffffff',
		paginationActiveDotsBgColor: '#ffffff',
	},
	innerBlocks: [ 5, 6 ].map( ( picture ) => ( {
		name: 'gslider-blocks/flexi-content-item',
		attributes: {
			sliderItemNormalBackgroundImageUrl: allDevices(
				samplePicture( `landscape-${ picture }` )
			),
			sliderItemOverlaySwitcher: true,
		},
		innerBlocks: [
			{
				name: 'core/heading',
				attributes: {
					content: __( 'Any block in a slide', 'gslider-blocks' ),
					style: white,
				},
			},
			{
				name: 'core/paragraph',
				attributes: {
					content: __( 'Text, pictures, buttons', 'gslider-blocks' ),
					style: white,
				},
			},
			{
				name: 'core/buttons',
				attributes: {
					layout: { type: 'flex', justifyContent: 'center' },
				},
				innerBlocks: [
					{
						name: 'core/button',
						attributes: {
							text: __( 'Read more', 'gslider-blocks' ),
						},
					},
				],
			},
		],
	} ) ),
};

registerBlockType( metadata.name, {
	attributes,
	example,
	edit: Edit,
	save,
	icon: Icon,
	deprecated,
	transforms,
} );
