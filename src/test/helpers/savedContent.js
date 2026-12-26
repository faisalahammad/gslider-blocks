/**
 * WordPress dependencies
 */
import {
	createBlock,
	registerBlockType,
	serialize,
	unregisterBlockType,
	getBlockType,
	parse,
} from '@wordpress/blocks';
// Adds the filters behind the alignment and the extra class of a block.
import '@wordpress/block-editor';

/**
 * Registers a block from its parts, so no test has to load its edit().
 *
 * @param {Object}   block            Parts of the block.
 * @param {Object}   block.metadata   Content of its block.json.
 * @param {Object}   block.attributes Its attributes.
 * @param {Function} block.save       Its save().
 * @param {Object[]} block.deprecated Its deprecated versions.
 */
export const registerForTest = ( {
	metadata,
	attributes,
	save,
	deprecated = [],
} ) => {
	// Without the category, which only exists in the editor of a site.
	const { name, category, ...settings } = metadata;
	if ( getBlockType( name ) ) {
		unregisterBlockType( name );
	}
	registerBlockType( name, {
		...settings,
		attributes,
		save,
		deprecated,
		edit: () => null,
	} );
};

/**
 * What the editor writes in the post for a block: the comment and the markup.
 *
 * @param {string} name       Name of a registered block.
 * @param {Object} attributes Attributes that are set.
 * @return {string} The serialized block.
 */
export const serializedBlock = ( name, attributes ) =>
	serialize( createBlock( name, attributes ) );

/**
 * Runs something without the messages of the block validation, which logs each
 * version it tries.
 *
 * @param {Function} callback What to run.
 * @return {*} What it returns.
 */
const quietly = ( callback ) => {
	/* eslint-disable no-console */
	const { error, warn, info, groupCollapsed } = console;
	console.error = console.warn = console.info = () => {};
	console.groupCollapsed = () => {};
	try {
		return callback();
	} finally {
		Object.assign( console, { error, warn, info, groupCollapsed } );
	}
	/* eslint-enable no-console */
};

/**
 * Prints an issue of the validation, whose message has places for values.
 *
 * @param {Object} issue        Issue of a block.
 * @param {Array}  issue.args   Message and its values.
 * @param {...any} issue.args.0
 * @param {...any} issue.args.1
 * @return {string} The message.
 */
const describeIssue = ( { args: [ message, ...values ] } ) =>
	message.replace( /%[so]/g, () => {
		const value = values.shift();
		return typeof value === 'string' ? value : JSON.stringify( value );
	} );

/**
 * Opens the content of a post as the editor does: the markup is compared with
 * save(), then with each deprecated version, and migrated.
 *
 * @param {string} html Content that starts with a registered block.
 * @return {{isValid: boolean, issues: string[], attributes: Object, resaved: string}} What
 *         the first block became, and what the editor would save for it.
 */
export const openSavedContent = ( html ) => {
	const [ block ] = quietly( () => parse( html ) );
	return {
		isValid: block.isValid,
		issues: ( block.validationIssues ?? [] ).map( describeIssue ),
		attributes: block.attributes,
		resaved: serialize( block ),
	};
};
