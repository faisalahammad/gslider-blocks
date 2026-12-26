/**
 * Internal dependencies
 */
import { attributeContractProblems } from './helpers/attributeContract';

const CONTRACT = {
	size: { type: 'number', default: 4 },
	width: { type: 'object', default: { Desktop: 1, Mobile: 2 } },
	color: { type: 'string' },
	list: {
		type: 'array',
		default: [],
		items: {
			type: 'object',
			properties: { id: { type: 'number' }, alt: { type: 'string' } },
		},
	},
};

/**
 * The messages after a change to a copy of the frozen attributes.
 *
 * @param {Function} change Changes the copy, or returns another one.
 * @return {string[]} Messages.
 */
const problemsAfter = ( change ) => {
	const attributes = JSON.parse( JSON.stringify( CONTRACT ) );
	return attributeContractProblems(
		change( attributes ) ?? attributes,
		CONTRACT
	);
};

describe( 'attributeContractProblems', () => {
	it( 'finds nothing in the same attributes', () => {
		expect( problemsAfter( () => {} ) ).toEqual( [] );
	} );

	it.each( [
		[
			'an added attribute',
			( { size, ...rest } ) => ( {
				first: { type: 'string', default: '' },
				size,
				between: { type: 'boolean', enum: [ true ] },
				...rest,
			} ),
		],
		[
			'an added property of the items',
			( { list } ) => {
				list.items.properties.url = { type: 'string' };
			},
		],
		[
			'a default that is written out as undefined',
			( { color } ) => {
				color.default = undefined;
			},
		],
	] )( 'accepts %s', ( name, change ) => {
		expect( problemsAfter( change ) ).toEqual( [] );
	} );

	it.each( [
		[
			'a removed attribute',
			( attributes ) => {
				delete attributes.color;
			},
			[ '"color" is missing: renamed or removed.' ],
		],
		[
			'a renamed attribute',
			( { size, ...rest } ) => ( { sizes: size, ...rest } ),
			[ '"size" is missing: renamed or removed.' ],
		],
		[
			'another type',
			( { size } ) => {
				size.type = 'string';
			},
			[ '"size" has another type: "number" became "string".' ],
		],
		[
			'another default',
			( { size } ) => {
				size.default = 5;
			},
			[ '"size" has another default: 4 became 5.' ],
		],
		[
			'a default that appeared',
			( { color } ) => {
				color.default = '';
			},
			[ '"color" has another default: nothing became "".' ],
		],
		[
			'a default that disappeared',
			( { size } ) => {
				delete size.default;
			},
			[ '"size" has another default: 4 became nothing.' ],
		],
		[
			'another order of the keys in a default',
			( { width } ) => {
				width.default = { Mobile: 2, Desktop: 1 };
			},
			[
				'"width" has another default: {"Desktop":1,"Mobile":2} became {"Mobile":2,"Desktop":1}.',
			],
		],
		[
			'a removed property of the items',
			( { list } ) => {
				delete list.items.properties.alt;
			},
			[ '"list" has lost the property "alt" of its items.' ],
		],
		[
			'another type of a property of the items',
			( { list } ) => {
				list.items.properties.id.type = 'string';
			},
			[
				'"list" has another type for the property "id" of its items: "number" became "string".',
			],
		],
		[
			'another type of the items',
			( { list } ) => {
				list.items.type = 'array';
			},
			[
				'"list" has other "items": {"type":"object"} became {"type":"array"}.',
			],
		],
		[
			'items that disappeared',
			( { list } ) => {
				delete list.items;
			},
			[
				'"list" has another "items": {"type":"object","properties":{"id":{"type":"number"},"alt":{"type":"string"}}} became nothing.',
			],
		],
		[
			'another order',
			( { size, width, ...rest } ) => ( { width, size, ...rest } ),
			[ 'The order has changed: "width" stands where "size" was.' ],
		],
		[
			'a key that appeared',
			( { color } ) => {
				color.enum = [ 'red' ];
			},
			[ '"color" has another "enum": nothing became ["red"].' ],
		],
		[
			'a source in a frozen attribute',
			( { color } ) => {
				color.source = 'text';
			},
			[ '"color" has a "source".' ],
		],
		[
			'a source in a new attribute',
			( attributes ) => {
				attributes.title = { type: 'string', source: 'text' };
			},
			[ '"title" has a "source".' ],
		],
	] )( 'reports %s', ( name, change, problems ) => {
		expect( problemsAfter( change ) ).toEqual( problems );
	} );

	it( 'reports a key of the definition that changed or disappeared', () => {
		const contract = { color: { type: 'string', role: 'content' } };
		expect(
			attributeContractProblems(
				{ color: { type: 'string', role: 'local' } },
				contract
			)
		).toEqual( [
			'"color" has another "role": "content" became "local".',
		] );
		expect(
			attributeContractProblems( { color: { type: 'string' } }, contract )
		).toEqual( [
			'"color" has another "role": "content" became nothing.',
		] );
	} );
} );
