import { registerBlockType } from '@wordpress/blocks';
import './style.scss';
import './editor.scss';

/**
 * Internal dependencies
 */
import Edit from './edit';
import save from './save';
import metadata from './block.json';
import attributes from './attributes';
import icon from './icon';
import deprecated from './deprecated';
import transforms from './transforms';
import type { BlockConfiguration } from '@wordpress/blocks';

registerBlockType( metadata.name, {
	attributes,
	edit: Edit,
	save,
	icon,
	deprecated,
	transforms,
} as unknown as BlockConfiguration );
