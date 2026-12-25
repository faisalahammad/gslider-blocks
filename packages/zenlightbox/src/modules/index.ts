import type { ZenLightboxModule } from '../core/module.js';
import { counter } from './counter.js';
import { video } from './video.js';
import { zoom } from './zoom.js';

export { counter, video, zoom };

/**
 * Every module of the package, in the order of their set-up. Each file of this
 * folder has its line here and is exported by its name above.
 */
export const allModules: readonly ZenLightboxModule[] = Object.freeze( [
	counter,
	zoom,
	video,
] );
