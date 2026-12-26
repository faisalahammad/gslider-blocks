/* eslint-disable import/no-unresolved */
/**
 * Icons printed by a block's save().
 *
 * The editor compares saved content with what save() prints the moment a page
 * opens. When the icon library is not loaded yet, renderSVG() starts a request
 * and prints nothing, so a saved block with icons was reported as invalid in
 * every browser that had not loaded the library before. save() and the deprecated versions print their icons through
 * this module instead. The markup is the same as renderSVG() prints.
 */
import type { SVGProps } from 'react';
import fetchSvgIcons from '@Components/icon-picker/components/fetchSvgicons';
import parseSVG from '@Components/icon-picker/components/icon-picker/controls/parseIcon';
import {
	fallBackToOlderLibrary,
	getLoadedLibrary,
	getPageState,
	keepLibrary,
} from './iconLibrary';
import type { IconLibrary, Save } from './types';

// The drawings renderSVG() has for these icons in place of the library's.
const ALIGN_SHAPES: Record< string, SVGProps< SVGPathElement > > = {
	'align-center': {
		fillRule: 'evenodd',
		clipRule: 'evenodd',
		d: 'M4 2H14V0H4V2ZM0 7H18V5H0V7ZM4 12H14V10H4V12Z',
	},
	'align-left': {
		fillRule: 'evenodd',
		clipRule: 'evenodd',
		d: 'M10 2H0V0H10V2ZM18 7H0V5H18V7ZM10 12H0V10H10V12Z',
	},
	'align-right': {
		fillRule: 'evenodd',
		clipRule: 'evenodd',
		d: 'M8 2H18V0H8V2ZM0 7H18V5H0V7ZM8 12H18V10H8V12Z',
	},
	'align-justify': {
		d: 'M0 0H18V2H0V0ZM0 5.00001H18V7.00001H0V5.00001ZM0 10H18V12H0V10Z',
	},
};

let printsIcons = true;

/**
 * Loads the icon library before returning.
 *
 * save() cannot wait, so this is a synchronous request. It runs at most once
 * per page, only when a block with icons is saved or checked in a browser that
 * has no stored library. The library is then stored for the next time.
 *
 * Only the WordPress editor knows where the file is. Outside it, as in the MCP
 * server, nothing is requested. Where a site does not allow the synchronous
 * request, the library is fetched in the background for the next page, and a
 * copy of an older version of the plugin is used until then.
 *
 * @return Icon library, or null when it cannot be loaded.
 */
const requestLibrary = () => {
	const state = getPageState();
	const url = window.GSliderBlocksData?.iconsUrl;
	if ( state.hasRequested || ! url ) {
		return null;
	}
	state.hasRequested = true;
	let loaded = null;
	try {
		const request = new window.XMLHttpRequest();
		request.open( 'GET', url, false );
		request.send();
		if ( request.status === 200 ) {
			loaded = JSON.parse( request.responseText );
		}
	} catch ( error ) {
		loaded = null;
	}
	if ( ! loaded ) {
		fetchSvgIcons();
		return fallBackToOlderLibrary();
	}
	return keepLibrary( loaded );
};

const getLibrary = () => {
	if ( typeof window === 'undefined' ) {
		return null;
	}
	return getLoadedLibrary() || requestLibrary();
};

/**
 * Prints an icon in saved markup.
 *
 * @param icon Icon slug.
 * @return The same element as renderSVG(), or null without one.
 */
const renderSavedIcon = ( icon?: string ) => {
	if ( ! printsIcons ) {
		return null;
	}
	const name = typeof icon === 'string' ? parseSVG( icon ) : '';
	const svg = ( name && getLibrary()?.[ name ]?.svg ) as
		| IconLibrary[ string ][ 'svg' ]
		| undefined;
	const shape = svg?.brands || svg?.solid;

	if ( ! shape?.path ) {
		return null;
	}

	if ( ALIGN_SHAPES[ name ] ) {
		return (
			<svg
				width="18"
				height="12"
				viewBox="0 0 18 12"
				xmlns="http://www.w3.org/2000/svg"
			>
				<path { ...ALIGN_SHAPES[ name ] } />
			</svg>
		);
	}

	return (
		<svg
			xmlns="https://www.w3.org/2000/svg"
			viewBox={ `0 0 ${ shape.width } ${ shape.height }` }
		>
			<path d={ shape.path }></path>
		</svg>
	);
};

const saveWithoutIcons = ( save: Save ) => ( props: object ) => {
	printsIcons = false;
	try {
		return save( props as never );
	} finally {
		printsIcons = true;
	}
};

/**
 * Adds the versions of a block that were saved before the icon library had
 * loaded, with nothing inside the icon elements.
 *
 * They come last, so content that matches a version with icons is read exactly
 * as before. A block that matches one of them gets its icons on the next save.
 *
 * @param deprecated Deprecated versions of the block, newest first.
 * @param current    Current `attributes`, `supports`, `apiVersion` and `save`.
 * @return Deprecated versions with and without icons.
 */
export const withIconlessVersions = < Version extends { save: Save } >(
	deprecated: Version[],
	current: Version
) => [
	...deprecated,
	...[ current, ...deprecated ].map( ( version ) => ( {
		...version,
		save: saveWithoutIcons( version.save ),
	} ) ),
];

export default renderSavedIcon;
