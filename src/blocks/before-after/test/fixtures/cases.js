/**
 * Attribute sets for the test that freezes the CSS of the Before/After block.
 *
 * A new option adds a case of its own. The frozen files of the cases that are
 * here stay as they are.
 */

/**
 * Internal dependencies
 */
import definitions from '../../attributes';
import {
	attributeSets,
	DEVICES,
	GRADIENTS,
	plainBackgroundImages,
} from '../../../../test/helpers/styleCases';

const BLOCK_ID = 'gslider-before-after-test0001';

const sets = attributeSets( definitions, BLOCK_ID, {} );
export const { defaults } = sets;
const { shown, empty, withoutDevices, onlyOn, everyBackground } = sets;

export default [
	{ name: 'defaults', attributes: defaults },
	{ name: 'shown', attributes: shown },
	{ name: 'empty', attributes: empty },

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
		attributes: { ...shown, ...onlyOn( device ) },
	} ) ),

	...Object.entries( GRADIENTS ).map( ( [ name, values ] ) => ( {
		name,
		attributes: { ...shown, ...everyBackground( values ) },
	} ) ),

	// A smaller screen without an image keeps the one of a larger screen.
	...DEVICES.map( ( device ) => ( {
		name: `background-image-${ device.toLowerCase() }`,
		attributes: { ...defaults, ...plainBackgroundImages( device ) },
	} ) ),

	{ name: 'border-none', attributes: { ...shown, globalBorder: 'none' } },
];
