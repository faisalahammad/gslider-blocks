interface Window {
	wp: {
		/** Only on the page of the Customizer. */
		customize?: {
			bind: ( event: string, callback: () => void ) => void;
			previewedDevice: {
				set: ( device: string ) => void;
				bind: ( callback: ( device: string ) => void ) => void;
			};
		};
		/** Where another script of the page loads it. */
		hooks?: {
			addAction: (
				hook: string,
				namespace: string,
				callback: () => void
			) => void;
		};
		/** The media library, in the editor only. */
		media?: {
			/** A file it has loaded. */
			attachment: ( id: number ) => {
				get: ( name: 'type' | 'mime' ) => string | undefined;
			};
		};
	};
	/** WooCommerce prints them in the editor, while it is active. */
	wcSettings?: WooCommerceSettings;
	wc?: { wcSettings?: WooCommerceSettings };
	/** The script `assets/js/swiper-bundle.min.js`. */
	Swiper?: import('../src/utils/animation-utils').SwiperConstructor;
	/** The script `assets/js/zenlightbox.min.js`, where it is loaded. */
	ZenLightbox?: import('../src/carousel/lightbox').LightboxLibrary;
	/** The lightbox that came before it, where it is loaded. */
	FsLightbox?: new () => {
		props: { sources: string[]; types: string[]; onClose: () => void };
		open: () => void;
	};
	/** Where the theme or a plugin loads it. */
	jQuery?: ( element: Element ) => {
		on: ( events: string, listener: () => void ) => void;
		trigger: ( event: string ) => void;
	};
	/** Printed by `includes/Assets/AdminAssets.php`, in the editor only. */
	GSliderBlocksData?: {
		pluginUrl?: string;
		iconsUrl?: string;
		iconsVersion?: string;
		/** From `WooCommerceSupport::editor_status()`. */
		wooCommerce?: {
			active?: boolean;
			supported?: boolean;
			version?: string;
			minVersion?: string;
		};
	};
	/** Shared by the block bundles, see `src/utils/iconLibrary.ts`. */
	gsliderSavedIcons?: import('../src/utils/types').IconLibraryState;
}

interface WooCommerceSettings {
	currency?: { minorUnit?: number };
	CURRENCY?: { minorUnit?: number };
	placeholderImgSrc?: string;
	reviewRatingsEnabled?: boolean;
}

declare const wp: Window[ 'wp' ];

/** From the script `assets/js/swiper-bundle.min.js`, on the page. */
declare const Swiper: import('../src/utils/animation-utils').SwiperConstructor;

/** From the vendored lightbox script, where it is loaded. */
declare const refreshFsLightbox: ( () => void ) | undefined;
