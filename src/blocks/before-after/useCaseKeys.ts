import { useRef } from '@wordpress/element';
import { completeItem } from './items';
import type { ComparisonItem } from './types';

/** The ID of a case, empty without one, and what the editor knows it by. */
interface NamedCase {
	id: string;
	key: string;
}

/**
 * Names each case of a list: by its ID, and by its place when it has none or
 * one that an earlier case has. A case gets its ID with its first change; it
 * keeps the name it had, or its field would lose the focus after one letter.
 *
 * @param items  The comparisons.
 * @param before The names they had until now.
 * @return The names, each one once.
 */
const nameCases = (
	items: ComparisonItem[],
	before: NamedCase[]
): NamedCase[] => {
	const ids = items.map( ( stored ) => completeItem( stored ).id );
	const taken = new Set< string >();
	const take = ( wanted: string ) => {
		let key = wanted;
		while ( taken.has( key ) ) {
			key += '-';
		}
		taken.add( key );
		return key;
	};
	const isNamedById = ( id: string, index: number ) =>
		!! id && ids.indexOf( id ) === index;
	const byId = ids.map( ( id, index ) => {
		if ( ! isNamedById( id, index ) ) {
			return '';
		}
		const known = before.find( ( named ) => named.id === id );
		const old = before[ index ];
		return take( known?.key ?? ( old && ! old.id ? old.key : id ) );
	} );
	return ids.map( ( id, index ) => ( {
		id,
		key: byId[ index ] || take( `place-${ index }` ),
	} ) );
};

/**
 * What React and the text fields of the canvas know each case by, and the
 * selection with them, so that all three follow a case to another place.
 *
 * @param items The comparisons.
 * @return The keys, and a function for the keys of a list that is not drawn yet.
 */
const useCaseKeys = ( items: ComparisonItem[] ) => {
	const named = useRef< NamedCase[] >( [] );
	named.current = nameCases( items, named.current );
	const keysOf = ( changed: ComparisonItem[] ) =>
		nameCases( changed, named.current ).map( ( { key } ) => key );
	return { keys: named.current.map( ( { key } ) => key ), keysOf };
};

export default useCaseKeys;
