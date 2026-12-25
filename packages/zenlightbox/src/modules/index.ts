import type { ZenLightboxModule } from '../core/module.js';
import { caption } from './caption.js';
import { counter } from './counter.js';
import { embed } from './embed.js';
import { fullscreen } from './fullscreen.js';
import { idle } from './idle.js';
import { slideshow } from './slideshow.js';
import { thumbnails } from './thumbnails.js';
import { video } from './video.js';
import { zoom } from './zoom.js';

export { caption, counter, embed, fullscreen, idle, slideshow, thumbnails, video, zoom };

/**
 * Every module of the package, in the order of their set-up. Each file of this
 * folder has its line here and is exported by its name above.
 *
 * The mark tells a bundler that the call does nothing else. Without it a page
 * that imports one name of this file gets every module.
 */
export const allModules: readonly ZenLightboxModule[] =
	/* @__PURE__ */ Object.freeze( [
		counter,
		caption,
		fullscreen,
		thumbnails,
		zoom,
		slideshow,
		idle,
		video,
		embed,
	] );
