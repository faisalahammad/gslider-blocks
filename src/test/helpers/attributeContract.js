/**
 * Compares the attributes of a block with a frozen list of them.
 */

const has = ( object, key ) =>
	Object.prototype.hasOwnProperty.call( object ?? {}, key );

// The serializer of the block comment compares defaults the same way, so the
// order of the keys in an object counts.
const print = ( value ) => JSON.stringify( value ) ?? 'nothing';

/** Checked by rules of their own. */
const OWN_RULE = [ 'type', 'default', 'source' ];

/**
 * The part of `items` that may not change at all. New properties are fine.
 *
 * @param {Object} items Definition of the items of an array.
 * @return {Object} The definition without its properties.
 */
const withoutProperties = ( items ) => {
	const { properties, ...rest } = items;
	return rest;
};

const itemProblems = ( name, live, frozen ) => {
	const problems = [];
	const before = print( withoutProperties( frozen ) );
	const now = print( withoutProperties( live ) );
	if ( before !== now ) {
		problems.push(
			`"${ name }" has other "items": ${ before } became ${ now }.`
		);
	}
	for ( const [ key, { type } ] of Object.entries( frozen.properties ) ) {
		if ( ! has( live.properties, key ) ) {
			problems.push(
				`"${ name }" has lost the property "${ key }" of its items.`
			);
		} else if ( print( live.properties[ key ].type ) !== print( type ) ) {
			problems.push(
				`"${ name }" has another type for the property "${ key }" of its items: ${ print(
					type
				) } became ${ print( live.properties[ key ].type ) }.`
			);
		}
	}
	return problems;
};

const definitionProblems = ( name, live, frozen ) => {
	const problems = [];
	for ( const key of [ 'type', 'default' ] ) {
		if ( print( live[ key ] ) !== print( frozen[ key ] ) ) {
			problems.push(
				`"${ name }" has another ${ key }: ${ print(
					frozen[ key ]
				) } became ${ print( live[ key ] ) }.`
			);
		}
	}
	const keys = new Set( [
		...Object.keys( frozen ),
		...Object.keys( live ),
	] );
	for ( const key of keys ) {
		if ( OWN_RULE.includes( key ) ) {
			continue;
		}
		if ( key === 'items' && frozen.items?.properties && live.items ) {
			problems.push( ...itemProblems( name, live.items, frozen.items ) );
		} else if (
			has( live, key ) !== has( frozen, key ) ||
			print( live[ key ] ) !== print( frozen[ key ] )
		) {
			problems.push(
				`"${ name }" has another "${ key }": ${ print(
					frozen[ key ]
				) } became ${ print( live[ key ] ) }.`
			);
		}
	}
	return problems;
};

/**
 * What would break content saved with the frozen attributes. An attribute that
 * was added is no problem.
 *
 * @param {Object} attributes Attributes of the block now.
 * @param {Object} contract   The frozen attributes, by name.
 * @return {string[]} One message for each problem.
 */
export const attributeContractProblems = ( attributes, contract ) => {
	const problems = [];

	for ( const [ name, frozen ] of Object.entries( contract ) ) {
		if ( has( attributes, name ) ) {
			problems.push(
				...definitionProblems( name, attributes[ name ], frozen )
			);
		} else {
			problems.push( `"${ name }" is missing: renamed or removed.` );
		}
	}

	for ( const [ name, definition ] of Object.entries( attributes ) ) {
		if ( has( definition, 'source' ) ) {
			problems.push( `"${ name }" has a "source".` );
		}
	}

	// The block comment and the defaults of the REST API follow this order.
	const now = Object.keys( attributes ).filter( ( name ) =>
		has( contract, name )
	);
	const before = Object.keys( contract ).filter( ( name ) =>
		has( attributes, name )
	);
	const at = before.findIndex( ( name, index ) => name !== now[ index ] );
	if ( at !== -1 ) {
		problems.push(
			`The order has changed: "${ now[ at ] }" stands where "${ before[ at ] }" was.`
		);
	}

	return problems;
};
