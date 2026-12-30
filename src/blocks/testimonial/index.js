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

const review = ( number, title, text, name, role ) => ( {
	...attributes.sliderItems.default[ 0 ],
	id: `item-${ number }`,
	testimonialTitle: title,
	testimonialText: text,
	authorName: name,
	authorDesignation: role,
	authorImage: {
		url: samplePicture( `author-${ number }` ),
		id: '',
		alt: '',
	},
	normalItemClassicColor: '#eef1ff',
} );

/** The inserter preview: two reviews with the face of their author. */
const example = {
	viewportWidth: 480,
	attributes: {
		sliderItems: [
			review(
				1,
				__( 'A joy to work with', 'gslider-blocks' ),
				__(
					'Our new site was live in a week, and sales are up.',
					'gslider-blocks'
				),
				'Maya Lindholm',
				__( 'Studio owner', 'gslider-blocks' )
			),
			review(
				2,
				__( 'Clear and friendly', 'gslider-blocks' ),
				__(
					'Every question had an answer the same day.',
					'gslider-blocks'
				),
				'Jonas Reed',
				__( 'Shop manager', 'gslider-blocks' )
			),
		],
		layoutHeight: allDevices( '340' ),
	},
};

registerBlockType( metadata.name, {
	attributes,
	example,
	edit: Edit,
	save,
	deprecated,
	transforms,
	icon: Icon,
} );
