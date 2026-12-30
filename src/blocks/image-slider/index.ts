import { registerBlockType } from '@wordpress/blocks';
import { __ } from '@wordpress/i18n';
import './style.scss';
import './editor.scss';

/**
 * Internal dependencies
 */
import Edit from './edit';
import save from './save';
import deprecated from './deprecated';
import metadata from './block.json';
import attributes from './attributes';
import Icon from './icon';
import transforms from './transforms';
import type { BlockConfiguration } from '@wordpress/blocks';
import { allDevices, samplePicture } from '@Utils/inserterSamples';

/** The inserter preview: four pictures with a caption. */
const example = {
	viewportWidth: 480,
	attributes: {
		images: [
			__( 'Mountains', 'gslider-blocks' ),
			__( 'Lake', 'gslider-blocks' ),
			__( 'Forest', 'gslider-blocks' ),
			__( 'Desert', 'gslider-blocks' ),
		].map( ( caption, index ) => ( {
			id: index + 1,
			url: samplePicture( `landscape-${ index + 1 }` ),
			alt: '',
			caption,
		} ) ),
		layoutHeight: allDevices( '320' ),
		imageFit: allDevices( 'cover' ),
		showCaption: allDevices( true ),
		navigationArrowNormalClassicColor: '#ffffffcc',
		navigationArrowDesktopBorderRadiusCssStyle: '50px 50px 50px 50px',
		navigationArrowTabletBorderRadiusCssStyle: '50px 50px 50px 50px',
		navigationArrowMobileBorderRadiusCssStyle: '50px 50px 50px 50px',
	},
};

// The title and the category come from block.json, which PHP registers.
registerBlockType( metadata.name, {
	attributes,
	example,
	edit: Edit,
	save,
	deprecated,
	icon: Icon,
	transforms,
} as unknown as BlockConfiguration );
