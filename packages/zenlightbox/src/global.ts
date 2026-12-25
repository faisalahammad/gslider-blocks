import {
	bindGallery as bind,
	createLightbox as create,
	createSvg,
	isSupported,
	parseVideoUrl,
	version,
	type BindOptions,
	type ZenLightboxOptions,
} from './index.js';
import { swiperEngine } from './engines/swiper.js';
import { allModules } from './modules/index.js';

/**
 * Adds what this build has without being asked. A key that the options hold
 * themselves stays, whatever its value. Nothing is read here: a getter runs
 * once, in createLightbox().
 */
function withDefaults( options: unknown ): ZenLightboxOptions & BindOptions {
	const defaults = { engine: swiperEngine(), modules: allModules };
	try {
		return typeof options === 'object' && ! Array.isArray( options )
			? Object.defineProperties(
					defaults,
					Object.getOwnPropertyDescriptors( options ?? {} )
			  )
			: defaults;
	} catch {
		// A proxy that throws.
		return defaults;
	}
}

const library = Object.freeze( {
	allModules,
	bindGallery: ( root: HTMLElement, options?: BindOptions ) =>
		bind( root, withDefaults( options ) ),
	createLightbox: ( options?: ZenLightboxOptions ) =>
		create( withDefaults( options ) ),
	createSvg,
	isSupported,
	/** The same modules by name. */
	modules: Object.freeze(
		Object.fromEntries(
			allModules.map( ( module ) => [ module.name, module ] )
		)
	),
	parseVideoUrl,
	swiperEngine,
	version,
} );

declare global {
	interface Window {
		ZenLightbox: typeof library;
	}
}

// A server that renders the page has no window. A second copy of the file keeps
// the first object. Only an own property counts: an element with the ID
// "ZenLightbox" is not the library.
if (
	typeof window !== 'undefined' &&
	! Object.hasOwn( window, 'ZenLightbox' )
) {
	window.ZenLightbox = library;
}
