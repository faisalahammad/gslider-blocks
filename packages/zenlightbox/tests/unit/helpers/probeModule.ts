/** A module that writes down what happens to it and adds one of each thing. */
import type { ModuleApi, ZenLightboxModule } from '../../../src/core/module.js';

export function createProbe(
	name: string,
	{
		log = [],
		setup,
		teardown,
	}: {
		/** Shared by several probes, it gives the order. */
		log?: string[];
		/** Runs at the end of the set-up. */
		setup?: ( api: ModuleApi ) => void;
		teardown?: ( api: ModuleApi ) => void;
	} = {}
) {
	const apis: ModuleApi[] = [];
	const module: ZenLightboxModule = {
		name,
		options: {
			[ name ]: { type: 'boolean', default: false },
			[ `${ name }Size` ]: { type: 'number', default: 5, min: 1, max: 9 },
		},
		setup( api ) {
			log.push( `+${ name }` );
			apis.push( api );
			const element = document.createElement( 'div' );
			element.className = `zenlightbox-${ name }`;
			api.addRegion( 'overlay', element );
			const { signal } = api;
			window.addEventListener( 'resize', () => log.push( name ), {
				signal,
			} );
			signal.addEventListener( 'abort', () => log.push( `!${ name }` ) );
			api.on( 'change', () => log.push( `change ${ name }` ) );
			const timer = setInterval( () => {}, 1000 );
			signal.addEventListener( 'abort', () => clearInterval( timer ) );
			setup?.( api );
			return () => {
				log.push( `-${ name }` );
				teardown?.( api );
			};
		},
	};
	return { module, log, apis };
}
