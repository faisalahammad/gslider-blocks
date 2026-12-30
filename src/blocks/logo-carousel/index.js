import { registerBlockType } from '@wordpress/blocks';
import './style.scss';
import './editor.scss';

/**
 * Internal dependencies
 */
import Edit from './edit';
import save from './save';
import deprecated from './deprecated';
import metadata from './block.json';
import attributes from './attributes.js';
import Icon from './icon';
import transforms from './transforms';
import { allDevices, samplePicture } from '@Utils/inserterSamples';

/** The inserter preview: the first three of six logos. */
const example = {
	viewportWidth: 480,
	attributes: {
		logos: [ 1, 2, 3, 4, 5, 6 ].map( ( id ) => ( {
			id,
			url: samplePicture( `logo-${ id }` ),
			alt: '',
		} ) ),
		carouselPerColumn: allDevices( 3 ),
		showNavigation: allDevices( false ),
		logoNormalClassicColor: '#f3f4f9',
		logoPaddingDesktopCssStyle: '34px 0 34px 0',
		logoPaddingTabletCssStyle: '34px 0 34px 0',
		logoPaddingMobileCssStyle: '34px 0 34px 0',
		logoBorderRadiusDesktopCssStyle: '10px 10px 10px 10px',
		logoBorderRadiusTabletCssStyle: '10px 10px 10px 10px',
		logoBorderRadiusMobileCssStyle: '10px 10px 10px 10px',
	},
};

registerBlockType( metadata.name, {
	attributes,
	example,
	edit: Edit,
	save,
	deprecated,
	icon: Icon,
	transforms,
} );
