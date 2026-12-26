/**
 * Versions of a block for saved markup that WordPress filtered.
 *
 * WordPress takes attributes out of what a user without the unfiltered_html
 * capability saves, and which ones depends on the version of WordPress. The
 * editor then finds fewer attributes than save() prints and calls the block
 * invalid, unless a version of the block prints the same.
 */

/**
 * WordPress dependencies
 */
import { createElement, Fragment, isValidElement } from '@wordpress/element';
import type { ReactElement, ReactNode } from 'react';
import type { Save } from './types';

type Props = Record< string, unknown >;

type Change = ( props: Props, type: ReactElement[ 'type' ] ) => Props;

/**
 * Changes the props of an element and of everything inside it. What a component
 * prints is not known here, so a component stays as it is.
 *
 * @param node   What save() returned, or a part of it.
 * @param change Gets the props of an element without its children,
 *               and its type. Returns the new props.
 * @return The same with the new props. The input is not changed.
 */
const withChangedProps = ( node: ReactNode, change: Change ): ReactNode => {
	if ( Array.isArray( node ) ) {
		return node.map( ( child ) => withChangedProps( child, change ) );
	}
	if (
		! isValidElement( node ) ||
		( typeof node.type !== 'string' && node.type !== Fragment )
	) {
		return node;
	}

	const { children, ...current } = node.props;
	const props = change( current, node.type );
	if ( node.key !== null ) {
		props.key = node.key;
	}
	// Children given one by one need no key, those in an array keep theirs.
	const inside = withChangedProps( children, change );
	return Array.isArray( inside )
		? createElement( node.type, props, ...inside )
		: createElement( node.type, props, inside );
};

const copyVersions = < Version extends { save: Save } >(
	versions: Version[],
	change: Change
) =>
	versions.map( ( version ) => ( {
		...version,
		save: ( props: object ) =>
			withChangedProps( version.save( props as never ), change ),
	} ) );

/**
 * Makes copies of the versions of a block whose save() leaves attributes out.
 *
 * They belong at the end of the deprecated versions, so content that matches a
 * version as it is, is read as before.
 *
 * @param versions      Versions of the block, newest first.
 * @param attributeSets The attributes that one filter takes out,
 *                      as in JSX, one list per filter.
 * @return A copy of each version for each list that is not empty.
 */
export const withoutAttributes = < Version extends { save: Save } >(
	versions: Version[],
	attributeSets: string[][]
) =>
	attributeSets
		.filter( ( names ) => names.length )
		.flatMap( ( names ) =>
			copyVersions( versions, ( props ) =>
				Object.fromEntries(
					Object.entries( props ).filter(
						( [ name ] ) => ! names.includes( name )
					)
				)
			)
		);

/**
 * Makes copies of the versions of a block that print links the way WordPress
 * 6.6 and older store them, for every user: a link with a target gets noopener
 * at the end of its rel, and each word of the rel is there once. The setting of
 * the block keeps what the user entered.
 *
 * They belong at the end of the deprecated versions, like the ones above.
 *
 * @param versions Versions of the block, newest first.
 * @return A copy of each version.
 */
export const withNoopener = < Version extends { save: Save } >(
	versions: Version[]
) =>
	copyVersions( versions, ( props, type ) => {
		if ( type !== 'a' || typeof props.target !== 'string' ) {
			return { ...props };
		}
		const words = ( ( props.rel ?? '' ) as string )
			.split( /\s+/ )
			.filter( Boolean );
		return {
			...props,
			rel: [ ...new Set( [ ...words, 'noopener' ] ) ].join( ' ' ),
		};
	} );
