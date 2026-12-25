/**
 * What src/core/lightbox.ts lends to the modules, without a lightbox: a real
 * tree and real events. It keeps the order of an open and a
 * close, so the tests can later run against the real one.
 */
import { vi } from 'vitest';
import { createEmitter, EVENT_NAMES } from '../../../src/core/events.js';
import {
	startModules,
	type ModuleHost,
	type ModuleSession,
	type ZenLightboxModule,
} from '../../../src/core/module.js';
import { createToolbar, readToolbar } from '../../../src/core/toolbar.js';
import type { ZenLightboxInstance } from '../../../src/core/types.js';
import type { StageEngine } from '../../../src/engines/engine.js';

export function createFakeCore(
	modules: readonly ZenLightboxModule[],
	options: Record< string, unknown >
) {
	let session: ModuleSession | null = null;
	let isDestroyed = false;
	let controller: AbortController;
	let keys: ( ( event: KeyboardEvent ) => boolean )[] = [];
	const navigate = vi.fn( () => true );
	const announced: string[] = [];
	const lightbox = {
		destroy() {
			isDestroyed = true;
			core.close();
		},
		close: () => core.close(),
	} as unknown as ZenLightboxInstance;
	const emitter = createEmitter( EVENT_NAMES, lightbox );

	const core = {
		lightbox,
		emitter,
		navigate,
		announced,
		get session() {
			return session;
		},
		get dialog() {
			return document.querySelector( 'dialog' );
		},
		/** The names of the elements in the wrapper, the toolbar left out. */
		tree: () =>
			[ ...document.querySelectorAll( 'dialog > div > *' ) ]
				.map( ( { className } ) =>
					className.replace( 'zenlightbox-', '' )
				)
				.filter( ( name ) => name !== 'toolbar' ),
		open() {
			const add = ( parent: Element, tag: string, name: string ) => {
				const element = document.createElement( tag );
				element.className = name;
				parent.append( element );
				return element;
			};
			const dialog = add(
				document.body,
				'dialog',
				'zenlightbox'
			) as HTMLDialogElement;
			const wrapper = add( dialog, 'div', 'zenlightbox-wrapper' );
			const stage = add( wrapper, 'div', 'zenlightbox-stage' );
			const toolbar = add( wrapper, 'div', 'zenlightbox-toolbar' );
			add( wrapper, 'button', 'zenlightbox-arrow' );
			const regionEnd = add( wrapper, 'div', 'zenlightbox-live' );
			keys = [];
			controller = new AbortController();
			const host: ModuleHost = {
				lightbox,
				options,
				elements: Object.freeze( {
					dialog,
					wrapper,
					stage,
					toolbar,
				} ),
				engine: {} as StageEngine,
				regionEnd,
				isAlive: () => ! isDestroyed && dialog.isConnected,
				on: ( ...args ) => emitter.on( ...args ),
				emit: ( ...args ) => emitter.emit( ...args ),
				addButton: createToolbar(
					toolbar,
					readToolbar( options.toolbar ),
					lightbox,
					controller.signal
				),
				announce: ( text ) => void announced.push( text ),
				label: ( key ) => key,
				addKeyHandler: ( handler ) => void keys.unshift( handler ),
				getSlide: ( index ) => ( {
					holder: stage,
					media: null,
					item: { src: `${ index }.jpg` },
				} ),
				navigate,
			};
			const started = startModules( modules, host );
			if ( ! host.isAlive() ) {
				started.stop();
				dialog.remove();
				return false;
			}
			session = started;
			emitter.emit( 'open', {
				index: 0,
				item: { src: '' },
				opener: null,
			} );
			return true;
		},
		close() {
			const current = session;
			session = null;
			if ( current ) {
				current.stop();
				controller.abort();
				core.dialog?.remove();
				emitter.emit( 'close', { index: 0, item: { src: '' } } );
			}
		},
		/** Returns whether a handler took the key. */
		press: ( key: string ) =>
			keys.some( ( handler ) =>
				handler( new KeyboardEvent( 'keydown', { key } ) )
			),
		change: () =>
			void emitter.emit( 'change', {
				index: 1,
				previousIndex: 0,
				item: { src: '' },
				cause: 'api',
			} ),
	};
	return core;
}
