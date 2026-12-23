/* eslint-disable import/no-unresolved */
/**
 * Icons printed by a block's save().
 *
 * The editor compares saved content with what save() prints the moment a page
 * opens. renderSVG() reads the icon library from localStorage and, when it is
 * not there yet, starts a request and prints nothing, so a saved block with
 * icons was reported as invalid in every browser that had not loaded the
 * library before. save() and the deprecated versions print their icons through
 * this module instead. The markup is the same as renderSVG() prints.
 */
import fetchSvgIcons from '@Components/icon-picker/components/fetchSvgicons';
import parseSVG from '@Components/icon-picker/components/icon-picker/controls/parseIcon';

const STORAGE_KEY = 'iconData';

// The drawings renderSVG() has for these icons in place of the library's.
const ALIGN_SHAPES = {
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
 * The library of this page. Every block bundle has its own copy of this
 * module, so it is kept on the window for all of them.
 *
 * @return {{library: Object|null, hasRequested: boolean}} Shared state.
 */
const getPageState = () => {
	window.gsliderSavedIcons = window.gsliderSavedIcons || {
		library: null,
		hasRequested: false,
	};
	return window.gsliderSavedIcons;
};

const readStoredLibrary = () => {
	try {
		return JSON.parse( window.localStorage.getItem( STORAGE_KEY ) );
	} catch ( error ) {
		try {
			// A damaged copy would also stop fetchSvgIcons() from replacing it.
			window.localStorage.removeItem( STORAGE_KEY );
		} catch ( storageError ) {
			// Storage is blocked: there is no copy to remove.
		}
		return null;
	}
};

/**
 * Loads the icon library before returning.
 *
 * save() cannot wait, so this is a synchronous request. It runs at most once
 * per page, only when a block with icons is saved or checked in a browser that
 * has no stored library. The library is then stored for the next time.
 *
 * Only the WordPress editor knows where the file is. Outside it, as in the MCP
 * server, nothing is requested. Where a site does not allow the synchronous
 * request, the library is fetched in the background for the next page.
 *
 * @return {Object|null} Icon library, or null when it cannot be loaded.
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
		fetchSvgIcons().catch( () => {} );
		return null;
	}
	try {
		window.localStorage.setItem( STORAGE_KEY, JSON.stringify( loaded ) );
	} catch ( error ) {
		// Storage is full or blocked: this page keeps the copy in memory.
	}
	return loaded;
};

const getLibrary = () => {
	if ( typeof window === 'undefined' ) {
		return null;
	}
	const state = getPageState();
	if ( ! state.library ) {
		state.library = readStoredLibrary() || requestLibrary();
	}
	return state.library;
};

/**
 * Prints an icon in saved markup.
 *
 * @param {string} icon Icon slug.
 * @return {Element|null} The same element as renderSVG(), or null without one.
 */
const renderSavedIcon = ( icon ) => {
	if ( ! printsIcons ) {
		return null;
	}
	const name = typeof icon === 'string' ? parseSVG( icon ) : '';
	const svg = name && getLibrary()?.[ name ]?.svg;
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

const saveWithoutIcons = ( save ) => ( props ) => {
	printsIcons = false;
	try {
		return save( props );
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
 * @param {Object[]} deprecated Deprecated versions of the block, newest first.
 * @param {Object}   current    Current `attributes`, `supports`, `apiVersion` and `save`.
 * @return {Object[]} Deprecated versions with and without icons.
 */
export const withIconlessVersions = ( deprecated, current ) => [
	...deprecated,
	...[ current, ...deprecated ].map( ( version ) => ( {
		...version,
		save: saveWithoutIcons( version.save ),
	} ) ),
];

export default renderSavedIcon;
