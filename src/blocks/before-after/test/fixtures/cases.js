/**
 * Attribute sets for the test that freezes the CSS of the Before/After block.
 *
 * A new option adds a case of its own. The frozen files of the cases that are
 * here stay as they are.
 */

/**
 * Internal dependencies
 */
import allDefinitions from '../../attributes';
import labelDefinitions from '../../attributes/labelAttributes';
import {
	attributeSets,
	DEVICES,
	GRADIENTS,
	plainBackgroundImages,
} from '../../../../test/helpers/styleCases';

const BLOCK_ID = 'gslider-before-after-test0001';

// The settings of a later group have sets of their own, below. So the frozen
// files of the wrapper stay as they are.
const definitions = Object.fromEntries(
	Object.entries( allDefinitions ).filter(
		( [ name ] ) => ! ( name in labelDefinitions )
	)
);
const labels = attributeSets( labelDefinitions, BLOCK_ID, {} );

const sets = attributeSets( definitions, BLOCK_ID, {} );
export const defaults = { ...sets.defaults, ...labels.defaults };
const { shown, empty, withoutDevices, onlyOn, everyBackground } = sets;

export default [
	{ name: 'defaults', attributes: defaults },
	{ name: 'shown', attributes: { ...labels.defaults, ...shown } },
	{ name: 'empty', attributes: { ...labels.defaults, ...empty } },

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
		attributes: { ...labels.defaults, ...shown, ...onlyOn( device ) },
	} ) ),

	...Object.entries( GRADIENTS ).map( ( [ name, values ] ) => ( {
		name,
		attributes: {
			...labels.defaults,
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
		attributes: { ...labels.defaults, ...shown, globalBorder: 'none' },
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
];
