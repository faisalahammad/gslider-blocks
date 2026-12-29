/* eslint-disable import/no-unresolved */
import buildPresetUpdates from '@Carousel/inspector/buildPresetUpdates';
import attributes from './attributes';
import metadata from './block.json';
import { BEFORE_AFTER_PRESETS, DEFAULT_PRESET } from './preset';

const defaults = Object.fromEntries(
	Object.entries< { type: string; default?: unknown } >( attributes ).map(
		( [ name, definition ] ) => [ name, definition.default ]
	)
);

/**
 * What the inserter puts into a post: the block with the values of the default
 * preset. They are no defaults of the attributes, so a block that is saved without
 * them keeps the look it has.
 */
const variations = [
	{
		name: DEFAULT_PRESET,
		title: metadata.title,
		isDefault: true,
		scope: [ 'inserter' ],
		attributes: buildPresetUpdates(
			DEFAULT_PRESET,
			defaults,
			BEFORE_AFTER_PRESETS
		),
	},
];

export default variations;
