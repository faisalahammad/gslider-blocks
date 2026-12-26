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
import attributes from './attributes';
import Icon from './icon';
import transforms from './transforms';
import type { BlockConfiguration } from '@wordpress/blocks';

// The title and the category come from block.json, which PHP registers.
registerBlockType( metadata.name, {
	attributes,
	edit: Edit,
	save,
	deprecated,
	icon: Icon,
	transforms,
} as unknown as BlockConfiguration );
