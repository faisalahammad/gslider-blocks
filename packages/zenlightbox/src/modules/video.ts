/**
 * Video files, with the controls of the browser. Nothing here starts a video:
 * only the visitor does.
 */
import { createElement, setAttr, setUrl } from '../core/dom.js';
import type { ItemRenderer, RenderedItem } from '../core/media.js';
import type { ModuleApi, ZenLightboxModule } from '../core/module.js';
import type {
	ErrorReason,
	VideoItem,
	ZenLightboxEventMap,
} from '../core/types.js';

type Detail = ZenLightboxEventMap[ 'video' ];

/** `MediaError.MEDIA_ERR_DECODE`. */
const DECODE_ERROR = 3;

function addTracks( video: HTMLVideoElement, item: Readonly< VideoItem > ) {
	for ( const { src, kind, srclang, label, ...rest } of item.tracks ?? [] ) {
		const track = createElement( 'track' );
		setAttr( track, 'kind', kind ?? 'captions' );
		setAttr( track, 'srclang', srclang ?? false );
		setAttr( track, 'label', label ?? false );
		setAttr( track, 'default', rest.default === true );
		if ( setUrl( track, 'src', src, 'track' ) ) {
			video.append( track );
		}
	}
}

/**
 * Gives the video its files. Returns what sends `error` when none of them can
 * be loaded, or why there is none.
 */
function addFiles(
	video: HTMLVideoElement,
	{ src, sources }: Readonly< VideoItem >,
	allowLocal: boolean
): HTMLElement | ErrorReason {
	if ( ! sources ) {
		return setUrl( video, 'src', src, 'video', { allowLocal } )
			? video
			: 'invalid';
	}
	let reason: ErrorReason = 'invalid';
	let last: HTMLElement | undefined;
	for ( const file of src ? [ { src }, ...sources ] : sources ) {
		const type = 'type' in file ? file.type : undefined;
		// The browser would pass over it too, and maybe not say so.
		if ( type && ! video.canPlayType( type ) ) {
			reason = 'unsupported';
			continue;
		}
		const source = createElement( 'source' );
		setAttr( source, 'type', type ?? false );
		if ( setUrl( source, 'src', file.src, 'video', { allowLocal } ) ) {
			video.append( source );
			last = source;
		}
	}
	// The browser tries them in order, so the last one to fail is this one.
	return last ?? reason;
}

function setup( api: ModuleApi ) {
	const allowLocal = api.options.allowLocalSources === true;
	const videos = new Set< HTMLVideoElement >();
	/** What was not told yet. */
	const waiting: Detail[] = [];

	function flush() {
		while ( waiting.length ) {
			api.emit( 'video', waiting.shift()! );
		}
	}

	/** Later: a listener may close, and the core is in the middle of a move. */
	function tell( detail: Detail ) {
		waiting.push( detail );
		queueMicrotask( flush );
	}

	window.addEventListener(
		'visibilitychange',
		() => {
			// An element of the page may have the name of the property.
			const state: unknown = Reflect.get(
				Document.prototype,
				'visibilityState',
				document
			);
			if ( state === 'hidden' ) {
				videos.forEach( ( video ) => video.pause() );
			}
		},
		{ signal: api.signal }
	);

	function render( item: Readonly< VideoItem > ): RenderedItem {
		const element = createElement( 'div', 'zenlightbox-media' );
		const video = createElement(
			'video',
			'zenlightbox-video zenlightbox-no-drag'
		);
		const { alt, width, height, poster } = item;
		const controller = new AbortController();
		const { signal } = controller;
		let isCurrent = false;
		let isPlaying = false;
		/** The slide with the state class. */
		let slide: Element | null = null;
		let place = {
			index: api.lightbox.index,
			item: item as Detail[ 'item' ],
		};

		/** A new list gives the video another slide, and maybe another index. */
		function mark() {
			const next = isPlaying ? element.parentElement : null;
			if ( next !== slide ) {
				slide?.classList.remove( 'is-video-playing' );
				next?.classList.add( 'is-video-playing' );
				slide = next;
			}
		}

		function setPlaying( playing: boolean ) {
			if ( playing === isPlaying ) {
				return;
			}
			isPlaying = playing;
			mark();
			for ( let index = 0; ; index++ ) {
				const at = api.getSlide( index );
				if ( at?.media === element ) {
					place = { index, item: at.item };
				}
				if ( ! at || at.media === element ) {
					break;
				}
			}
			tell( { ...place, playing } );
		}

		function pause() {
			video.pause();
			// Its event comes later, when the item may be gone.
			setPlaying( false );
		}

		if ( alt ) {
			setAttr( video, 'aria-label', alt );
		}
		setAttr( video, 'controls', true );
		setAttr( video, 'playsinline', true );
		if ( width && height ) {
			const { style } = video;
			style.setProperty(
				'--zenlightbox-media-ratio',
				`${ width } / ${ height }`
			);
			style.setProperty( '--zenlightbox-media-width', `${ width }px` );
		}
		const hasPoster =
			!! poster &&
			setUrl( video, 'poster', poster, 'poster', { allowLocal } );
		// Before the address, or the browser asks for more than it should.
		setAttr( video, 'preload', hasPoster ? 'none' : 'metadata' );

		const listener = { signal };
		video.addEventListener(
			'playing',
			() => {
				// A media key or a script can start one that nobody sees.
				if ( isCurrent ) {
					setPlaying( true );
				} else {
					video.pause();
				}
			},
			listener
		);
		video.addEventListener( 'pause', () => setPlaying( false ), listener );
		video.addEventListener( 'ended', () => setPlaying( false ), listener );
		video.addEventListener( 'timeupdate', mark, listener );

		const ready = new Promise< void >( ( resolve, reject ) => {
			const done = () => resolve();
			video.addEventListener( 'loadedmetadata', done, listener );
			// On a slow or metered connection a browser may ask for nothing
			// before the press, and says so with this event.
			video.addEventListener(
				'suspend',
				() => {
					if ( video.networkState === video.NETWORK_IDLE ) {
						done();
					}
				},
				listener
			);
			addTracks( video, item );
			const last = addFiles( video, item, allowLocal );
			if ( typeof last === 'string' ) {
				reject( last );
				return;
			}
			// A missing file and one that the browser cannot read give the same
			// code, so only a clear case loses the button to try again.
			last.addEventListener(
				'error',
				() =>
					reject(
						video.error?.code === DECODE_ERROR
							? 'unsupported'
							: 'network'
					),
				listener
			);
			if ( hasPoster ) {
				done();
			}
		} );
		element.append( video );
		videos.add( video );

		return {
			element,
			ready,
			activate() {
				isCurrent = true;
			},
			deactivate() {
				isCurrent = false;
				pause();
			},
			destroy() {
				pause();
				videos.delete( video );
				controller.abort();
				// Without a file the browser stops a download that still runs.
				video.removeAttribute( 'src' );
				video.replaceChildren();
				video.load();
				element.remove();
			},
		};
	}

	api.registerType( 'video', { render } as ItemRenderer );
	return flush;
}

/** Shows items of the type `video`. */
export const video: ZenLightboxModule = Object.freeze( {
	name: 'video',
	options: Object.freeze( {
		video: { type: 'boolean', default: true } as const,
	} ),
	setup,
} );
