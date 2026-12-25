// The build and the unit tests put the version of the manifest here.
declare const __ZENLIGHTBOX_VERSION__: string;

/** The version of the package. */
export const version: string = __ZENLIGHTBOX_VERSION__;

export { bindGallery, type BindOptions, type GalleryBinding } from './bind.js';
export { createSvg } from './core/dom.js';
export { isSupported } from './core/focus.js';
export type { IconName } from './core/icons.js';
export { createLightbox } from './core/lightbox.js';
export type { ItemRenderer, RenderedItem } from './core/media.js';
export type {
	ModuleApi,
	ProvidedMethod,
	StateName,
	ZenLightboxModule,
} from './core/module.js';
export type { ButtonHandle, ToolbarButton } from './core/toolbar.js';
export type {
	ChangeCause,
	CloseCause,
	ElementItem,
	ErrorReason,
	ImageItem,
	ItemType,
	OptionSpec,
	VideoItem,
	VideoSource,
	VideoTrack,
	VimeoItem,
	YouTubeItem,
	ZenLightboxEvent,
	ZenLightboxEventMap,
	ZenLightboxInstance,
	ZenLightboxItem,
	ZenLightboxLabels,
	ZenLightboxOptions,
} from './core/types.js';
export { parseVideoUrl, type ParsedVideo } from './embed/parse.js';
export type { EngineFactory } from './engines/engine.js';
