/**
 * Attribute sets for the test that freezes the CSS of the Before/After block.
 *
 * A new option adds a case of its own. The frozen files of the cases that are
 * here stay as they are.
 */

/**
 * Internal dependencies
 */
import buildPresetUpdates from '../../../../carousel/inspector/buildPresetUpdates';
import allDefinitions from '../../attributes';
import { BEFORE_AFTER_PRESETS } from '../../preset';
import labelDefinitions from '../../attributes/labelAttributes';
import handleDefinitions from '../../attributes/handleAttributes';
import frameDefinitions from '../../attributes/frameAttributes';
import captionDefinitions from '../../attributes/captionAttributes';
import caseCardDefinitions from '../../attributes/caseCardAttributes';
import caseTextDefinitions from '../../attributes/caseTextAttributes';
import caseButtonDefinitions from '../../attributes/caseButtonAttributes';
import motionDefinitions from '../../attributes/motionAttributes';
import categoryFilterDefinitions from '../../attributes/categoryFilterAttributes';
import watermarkDefinitions from '../../attributes/watermarkAttributes';
import {
	attributeSets,
	DEVICES,
	GRADIENTS,
	plainBackgroundImages,
} from '../../../../test/helpers/styleCases';

const BLOCK_ID = 'gslider-before-after-test0001';

const without = ( all, left ) =>
	Object.fromEntries(
		Object.entries( all ).filter( ( [ name ] ) => ! ( name in left ) )
	);

const ratio = ( Desktop = '', Tablet = '', Mobile = '' ) => ( {
	aspectRatio: { Desktop, Tablet, Mobile },
} );

export const { defaults } = attributeSets( allDefinitions, BLOCK_ID, {} );

// A group of settings that came later has sets of its own, so that the files of
// the first cases stay as they are.
const sets = attributeSets(
	without( allDefinitions, {
		...handleDefinitions,
		...labelDefinitions,
		...frameDefinitions,
		...captionDefinitions,
		...motionDefinitions,
		...watermarkDefinitions,
		...caseCardDefinitions,
		...caseTextDefinitions,
		...caseButtonDefinitions,
		...categoryFilterDefinitions,
	} ),
	BLOCK_ID,
	{}
);
const handle = attributeSets( handleDefinitions, BLOCK_ID, {} );
const labels = attributeSets( labelDefinitions, BLOCK_ID, {} );
const frame = attributeSets( frameDefinitions, BLOCK_ID, {} );
const caption = attributeSets( captionDefinitions, BLOCK_ID, {} );
const watermark = attributeSets( watermarkDefinitions, BLOCK_ID, {} );
const categoryFilter = attributeSets( categoryFilterDefinitions, BLOCK_ID, {
	showCategoryFilter: true,
	collectionLayout: 'grid',
	items: [ {}, {} ],
} );
export const caseLook = attributeSets(
	{
		...caseCardDefinitions,
		...caseTextDefinitions,
		...caseButtonDefinitions,
	},
	BLOCK_ID,
	{ contentLayout: 'card' }
);
const { shown, empty, withoutDevices, onlyOn, everyBackground } = sets;

/** Cases with the CSS of another case, which share its file. */
export const sameAs = {
	'gradient-custom-empty': 'gradient-picked',
	empty: 'defaults',
	'without-devices': 'defaults',
	'labels-without-devices': 'defaults',
	'handle-empty': 'defaults',
	'frame-shadow-reset': 'defaults',
	'frame-without-devices': 'defaults',
	'caption-empty': 'defaults',
	'caption-without-devices': 'defaults',
	'sweep-too-short': 'defaults',
	'watermark-none': 'defaults',
	'watermark-without-devices': 'defaults',
};

export default [
	{ name: 'defaults', attributes: defaults },
	{ name: 'shown', attributes: { ...defaults, ...shown } },
	{
		name: 'sweep-times',
		attributes: {
			...defaults,
			autoSweep: true,
			autoSweepSpeed: { Desktop: '2.5', Tablet: '', Mobile: '99' },
		},
	},
	{
		name: 'sweep-too-short',
		attributes: { ...defaults, autoSweep: true, autoSweepTo: 4 },
	},
	{ name: 'empty', attributes: { ...defaults, ...empty } },

	{
		name: 'z-index-zero',
		attributes: {
			...defaults,
			globalZIndex: { Desktop: 5, Tablet: 0, Mobile: '' },
		},
	},

	{
		name: 'without-devices',
		attributes: { ...defaults, ...withoutDevices },
	},

	// These show a condition that asks for another device than the rule prints.
	...DEVICES.map( ( device ) => ( {
		name: `only-${ device.toLowerCase() }`,
		attributes: { ...defaults, ...shown, ...onlyOn( device ) },
	} ) ),

	...Object.entries( GRADIENTS ).map( ( [ name, values ] ) => ( {
		name,
		attributes: {
			...defaults,
			...shown,
			...everyBackground( values ),
		},
	} ) ),

	// A smaller screen without an image keeps the one of a larger screen.
	...DEVICES.map( ( device ) => ( {
		name: `background-image-${ device.toLowerCase() }`,
		attributes: { ...defaults, ...plainBackgroundImages( device ) },
	} ) ),

	{
		name: 'border-none',
		attributes: { ...defaults, ...shown, globalBorder: 'none' },
	},

	{ name: 'labels', attributes: { ...defaults, ...labels.shown } },
	...DEVICES.map( ( device ) => ( {
		name: `labels-only-${ device.toLowerCase() }`,
		attributes: {
			...defaults,
			...labels.shown,
			...labels.onlyOn( device ),
		},
	} ) ),
	{
		name: 'labels-colors',
		attributes: {
			...defaults,
			labelColor: '#111111',
			labelBackgroundColor: 'rgba(255, 255, 255, 0.8)',
		},
	},
	{
		name: 'labels-without-devices',
		attributes: { ...defaults, ...labels.withoutDevices },
	},
	{ name: 'handle', attributes: { ...defaults, ...handle.shown } },
	{ name: 'handle-empty', attributes: { ...defaults, ...handle.empty } },
	...DEVICES.map( ( device ) => ( {
		name: `handle-only-${ device.toLowerCase() }`,
		attributes: { ...defaults, ...handle.onlyOn( device ) },
	} ) ),
	{
		name: 'handle-null',
		attributes: {
			...defaults,
			handleSize: { Desktop: null, Tablet: 40, Mobile: null },
			dividerWidth: { Desktop: 0, Tablet: null, Mobile: null },
		},
	},
	{
		name: 'handle-colors-without-border',
		attributes: {
			...defaults,
			handleColor: '#123456',
			handleBackgroundColor: 'rgba(0, 0, 0, 0.5)',
			dividerColor: '#abcdef',
		},
	},
	{ name: 'ratio', attributes: { ...defaults, ...ratio( '16/9' ) } },
	{
		name: 'ratio-every-device',
		attributes: { ...defaults, ...ratio( '16/9', '4/3', '1/1' ) },
	},
	{
		name: 'ratio-mobile',
		attributes: { ...defaults, ...ratio( '', '', '3/4' ) },
	},
	{
		name: 'ratio-same-again',
		attributes: { ...defaults, ...ratio( '16/9', '16/9', '1/1' ) },
	},

	{ name: 'frame', attributes: { ...defaults, ...frame.shown } },
	...DEVICES.map( ( device ) => ( {
		name: `frame-only-${ device.toLowerCase() }`,
		attributes: {
			...defaults,
			...frame.shown,
			...frame.onlyOn( device ),
		},
	} ) ),
	...Object.entries( {
		'max-width': /^frameMaxWidth/,
		radius: /^frameBorderRadius/,
		'border-width': /^frameBorder(Units|Desktop|Tablet|Mobile)/,
		'border-style': /^frameBorder$/,
		'border-color': /^frameBorderColor$/,
		shadow: /^frameBoxShadow/,
	} ).map( ( [ name, pattern ] ) => ( {
		name: `frame-${ name }`,
		attributes: { ...defaults, ...frame.partOfShown( pattern ) },
	} ) ),
	{
		name: 'frame-border-width-sides',
		attributes: {
			...defaults,
			frameBorder: 'solid',
			frameBorderDesktopCssStyle: '1px 2px 30px 4px',
		},
	},
	{
		// The control writes an empty side as `0`, and offers % for a border.
		name: 'frame-border-width-zero',
		attributes: {
			...defaults,
			frameBorder: 'solid',
			frameBorderDesktopCssStyle: '0 0 20px 0',
			frameBorderTabletCssStyle: '5% 5% 5% 5%',
		},
	},
	{
		// The reset button of the control stores a shadow of no size.
		name: 'frame-shadow-reset',
		attributes: {
			...defaults,
			frameBoxShadowCssValue: '0px 0px 0px 0px ',
		},
	},
	{
		name: 'frame-border-none',
		attributes: { ...defaults, ...frame.shown, frameBorder: 'none' },
	},
	{
		// A width of 0 would hide the comparison.
		name: 'frame-max-width-zero',
		attributes: {
			...defaults,
			frameMaxWidth: { Desktop: '600', Tablet: '0', Mobile: 0 },
			frameMaxWidthUnits: { Desktop: 'px' },
		},
	},
	{
		name: 'frame-without-devices',
		attributes: { ...defaults, ...frame.withoutDevices },
	},
	{ name: 'caption', attributes: { ...defaults, ...caption.shown } },
	{ name: 'caption-empty', attributes: { ...defaults, ...caption.empty } },
	...DEVICES.map( ( device ) => ( {
		name: `caption-only-${ device.toLowerCase() }`,
		attributes: {
			...defaults,
			...caption.shown,
			...caption.onlyOn( device ),
		},
	} ) ),
	...Object.entries( {
		align: { captionAlign: { Desktop: 'center', Tablet: '', Mobile: '' } },
		color: { captionColor: '#123456' },
		'credit-color': { creditColor: '#654321' },
	} ).map( ( [ name, attributes ] ) => ( {
		name: `caption-${ name }`,
		attributes: { ...defaults, ...attributes },
	} ) ),
	{
		name: 'caption-without-devices',
		attributes: { ...defaults, ...caption.withoutDevices },
	},
	{
		// The text on the picture has the look of the labels, the track has the
		// width of the picture, and there is no handle.
		name: 'type-fade',
		attributes: {
			...defaults,
			...labels.shown,
			...handle.shown,
			...frame.shown,
			compareType: 'fade',
		},
	},
	...[ 'none', 'text', 'image' ].map( ( watermarkType ) => ( {
		name: `watermark-${ watermarkType }`,
		attributes: { ...defaults, ...watermark.shown, watermarkType },
	} ) ),
	{
		name: 'watermark-without-devices',
		attributes: {
			...defaults,
			...watermark.withoutDevices,
			watermarkType: 'image',
		},
	},
	{
		// With the two values of the line, which the seam has too.
		name: 'type-diagonal',
		attributes: {
			...defaults,
			compareType: 'diagonal',
			dividerWidth: { Desktop: 4, Tablet: '', Mobile: '' },
			dividerColor: '#123456',
			diagonalAngle: { Desktop: '30', Tablet: '', Mobile: 0 },
		},
	},
	{
		// Each image has the look of the frame and its ratio, there is no
		// handle. An empty gap is that of the larger device.
		name: 'type-side-by-side-frame',
		attributes: {
			...defaults,
			...labels.shown,
			...handle.shown,
			...frame.shown,
			...ratio( '16/9', '', '1/1' ),
			compareType: 'sideBySide',
			sideGap: { Desktop: '40', Tablet: '', Mobile: '0' },
		},
	},
	{
		// The control stores its number as a text. A smaller device without a size
		// has the one of the larger device, and nothing prints for the labels.
		name: 'type-spotlight-size',
		attributes: {
			...defaults,
			...labels.shown,
			...handle.shown,
			compareType: 'spotlight',
			spotlightSize: { Desktop: '300', Tablet: '', Mobile: '90' },
		},
	},
	{
		// The range control writes a text.
		name: 'type-filter-every-device',
		attributes: {
			...defaults,
			compareType: 'filter',
			filterEffect: 'blur',
			filterAmount: { Desktop: '30', Tablet: '', Mobile: '0' },
		},
	},
	{
		// The range controls store a text. An empty device has no rule.
		name: 'split',
		attributes: {
			...defaults,
			contentLayout: 'split',
			splitMediaWidth: { Desktop: '40', Tablet: 60, Mobile: '' },
			splitGap: { Desktop: 0, Tablet: '', Mobile: '16' },
		},
	},
	{
		// The stage has the look of the frame, which it holds.
		name: 'hero',
		attributes: {
			...defaults,
			...frame.shown,
			contentLayout: 'hero',
			heroContentWidth: { Desktop: '40', Tablet: 70, Mobile: '' },
			heroOverlayColor: '#00000099',
			heroContentPaddingDesktopCssStyle: '20px 30px 20px 30px',
			heroContentPaddingMobileCssStyle: '12px 12px 12px 12px',
		},
	},
	{ name: 'case-look', attributes: { ...defaults, ...caseLook.shown } },

	{
		// The control stores a text. The phone has one column again.
		name: 'grid',
		attributes: {
			...defaults,
			collectionLayout: 'grid',
			gridColumns: { Desktop: '', Tablet: '4', Mobile: '' },
			caseContentAlign: { Desktop: 'center', Tablet: '', Mobile: '' },
			items: [ {}, {} ],
		},
	},
	{
		name: 'category-filter',
		attributes: { ...defaults, ...categoryFilter.shown },
	},
	{
		name: 'carousel',
		attributes: {
			...defaults,
			collectionLayout: 'carousel',
			items: [ {}, {} ],
		},
	},
	{
		name: 'preset-slider-classic',
		attributes: {
			...defaults,
			...buildPresetUpdates( 'slider', defaults, BEFORE_AFTER_PRESETS ),
		},
	},
	{
		name: 'preset-slider-editorial',
		attributes: {
			...defaults,
			...BEFORE_AFTER_PRESETS[ 0 ].layouts[ 1 ].styles,
		},
	},
	{
		name: 'preset-fade-track',
		attributes: {
			...defaults,
			...buildPresetUpdates( 'fade', defaults, BEFORE_AFTER_PRESETS ),
		},
	},
	{
		name: 'preset-fade-switch',
		attributes: {
			...defaults,
			...buildPresetUpdates(
				'switch',
				defaults,
				BEFORE_AFTER_PRESETS[ 1 ].layouts
			),
		},
	},
	{
		name: 'preset-spotlight-standard',
		attributes: {
			...defaults,
			...buildPresetUpdates(
				'spotlight',
				defaults,
				BEFORE_AFTER_PRESETS
			),
		},
	},
	{
		name: 'preset-side-by-side-standard',
		attributes: {
			...defaults,
			...buildPresetUpdates(
				'side-by-side',
				defaults,
				BEFORE_AFTER_PRESETS
			),
		},
	},
	{
		name: 'preset-case-split',
		attributes: {
			...defaults,
			...buildPresetUpdates( 'case', defaults, BEFORE_AFTER_PRESETS ),
		},
	},
	{
		name: 'preset-case-hero',
		attributes: {
			...defaults,
			...buildPresetUpdates(
				'hero',
				defaults,
				BEFORE_AFTER_PRESETS.find( ( { value } ) => value === 'case' )
					.layouts
			),
		},
	},
	{
		name: 'preset-collection-carousel',
		attributes: {
			...defaults,
			...buildPresetUpdates(
				'collection',
				defaults,
				BEFORE_AFTER_PRESETS
			),
			items: [ {}, {} ],
		},
	},
	{
		name: 'preset-collection-gallery',
		attributes: {
			...defaults,
			...buildPresetUpdates(
				'gallery',
				defaults,
				BEFORE_AFTER_PRESETS.find(
					( { value } ) => value === 'collection'
				).layouts
			),
			items: [ {}, {} ],
		},
	},
	{
		name: 'preset-collection-cards',
		attributes: {
			...defaults,
			...buildPresetUpdates(
				'cards',
				defaults,
				BEFORE_AFTER_PRESETS.find(
					( { value } ) => value === 'collection'
				).layouts
			),
			items: [ {}, {} ],
		},
	},
];
