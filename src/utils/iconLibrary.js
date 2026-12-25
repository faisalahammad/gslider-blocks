/**
 * The icon library of the editor.
 *
 * It is a file of 2 MB. The browser keeps a copy in localStorage, and each page
 * keeps one in memory, so the copy is read once and icons also show where the
 * storage is full or blocked.
 */
import { __ } from '@wordpress/i18n';

const STORAGE_KEY = 'iconData';
const VERSION_KEY = 'iconDataVersion';

/**
 * The library of this page. Every block bundle has its own copy of this
 * module, so it is kept on the window for all of them.
 *
 * @return {{library: Object|null, hasRequested: boolean, request: Promise|null, hasFailed: boolean}} Shared state.
 */
export const getPageState = () => {
	window.gsliderSavedIcons = window.gsliderSavedIcons || {
		library: null,
		hasRequested: false,
		request: null,
		hasFailed: false,
	};
	return window.gsliderSavedIcons;
};

const getIconsUrl = () => {
	const { iconsUrl, pluginUrl = '/wp-content/plugins/gslider-blocks/' } =
		window.GSliderBlocksData || {};
	return iconsUrl || `${ pluginUrl }assets/icon-library/font-awesome.json`;
};

const getVersion = () => window.GSliderBlocksData?.iconsVersion || '';

const readStorage = () => {
	try {
		const stored = JSON.parse( window.localStorage.getItem( STORAGE_KEY ) );
		return stored && typeof stored === 'object'
			? {
					library: stored,
					version: window.localStorage.getItem( VERSION_KEY ) || '',
			  }
			: null;
	} catch ( error ) {
		// The copy is damaged or the storage is blocked: load the file.
		return null;
	}
};

/**
 * The library, when this page or this browser already has it.
 *
 * @return {Object|null} Icon library.
 */
export const getLoadedLibrary = () => {
	const state = getPageState();
	if ( ! state.library && ! state.hasFailed ) {
		const stored = readStorage();
		if ( stored?.version === getVersion() ) {
			state.library = stored.library;
		}
	}
	return state.library;
};

/**
 * Keeps a loaded library for this page and, where there is room, for the next.
 *
 * @param {Object} library Icon library.
 * @return {Object} The same library.
 */
export const keepLibrary = ( library ) => {
	const state = getPageState();
	state.library = library;
	state.hasFailed = false;
	try {
		window.localStorage.setItem( STORAGE_KEY, JSON.stringify( library ) );
		window.localStorage.setItem( VERSION_KEY, getVersion() );
	} catch ( error ) {
		// Storage is full or blocked: this page has the copy in memory.
	}
	return library;
};

/**
 * What is left when the file cannot be loaded: the copy of an older version of
 * the plugin, if the browser has one.
 *
 * @return {Object|null} Icon library.
 */
export const fallBackToOlderLibrary = () => {
	const state = getPageState();
	state.hasFailed = true;
	state.library = readStorage()?.library || null;
	return state.library;
};

/**
 * Loads the library. Calls made while it loads share one request.
 *
 * @return {Promise<Object|null>} Icon library, or null when it cannot be loaded.
 */
export const fetchLibrary = () => {
	const loaded = getLoadedLibrary();
	if ( loaded ) {
		return Promise.resolve( loaded );
	}
	const state = getPageState();
	if ( ! state.request ) {
		state.request = window
			.fetch( getIconsUrl() )
			.then( ( response ) => {
				if ( ! response.ok ) {
					throw new Error( 'Network response was not ok' );
				}
				return response.json();
			} )
			.then( keepLibrary )
			.catch( ( error ) => {
				// eslint-disable-next-line no-console
				console.error(
					__( 'Error fetching icon data:', 'gslider-blocks' ),
					error
				);
				return fallBackToOlderLibrary();
			} )
			.finally( () => {
				state.request = null;
			} );
	}
	return state.request;
};
