/**
 * YouTube and Vimeo videos. Before the press on play there is no frame, and
 * nothing is asked for at the video host. The frame has no way to talk to the
 * page, so a video is stopped by taking its frame away.
 */
import { createElement, setAttr, setText, setUrl } from '../core/dom.js';
import { focusedElement, moveFocus } from '../core/focus.js';
import { drawIcon, type Icons } from '../core/icons.js';
import { setMediaSize } from '../core/media.js';
import type { ItemRenderer, RenderedItem } from '../core/media.js';
import type { ModuleApi, ZenLightboxModule } from '../core/module.js';
import type {
	VimeoItem,
	YouTubeItem,
	ZenLightboxEventMap,
} from '../core/types.js';
import {
	buildPlayerUrl,
	EMBED_ORIGINS,
	readVideoItem,
} from '../embed/parse.js';

type Item = Readonly< YouTubeItem | VimeoItem >;
type Detail = ZenLightboxEventMap[ 'video' ];

/** As the visitor knows them. */
const PROVIDERS = { youtube: 'YouTube', vimeo: 'Vimeo' } as const;

const ALLOW = 'autoplay; encrypted-media; picture-in-picture; fullscreen';

/**
 * The `sandbox` of a frame, or null for a frame without one. A provider gets
 * the tokens of demo/embed-check.html when every row of that page passes in
 * three browsers. The result stands in DESIGN.md.
 */
const EMBED_SANDBOX: Readonly< Record< Item[ 'type' ], string | null > > = {
	youtube: null,
	vimeo: null,
};

/** The address of the player, or an empty text. Nothing else goes in a frame. */
function playerAddress( item: Item ) {
	const video = readVideoItem( item );
	const start = 'start' in item ? item.start : undefined;
	const address = video ? buildPlayerUrl( video, { start } ) : '';
	return address && new URL( address ).origin === EMBED_ORIGINS[ item.type ]
		? address
		: '';
}

function buildFrame( type: Item[ 'type' ], address: string, title: string ) {
	const frame = createElement(
		'iframe',
		'zenlightbox-embed-frame zenlightbox-no-drag'
	);
	const sandbox = EMBED_SANDBOX[ type ];
	setAttr( frame, 'title', title );
	setAttr( frame, 'allow', ALLOW );
	setAttr( frame, 'allowfullscreen', true );
	// The player wants to know the site. The option is for images only.
	setAttr( frame, 'referrerpolicy', 'strict-origin-when-cross-origin' );
	if ( sandbox !== null ) {
		setAttr( frame, 'sandbox', sandbox );
	}
	// Last: the others count for what is loaded after them.
	frame.src = address;
	return frame;
}

function setup( api: ModuleApi ) {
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

	function render( item: Item ): RenderedItem {
		const { type, alt, poster, width, height } = item;
		const provider = PROVIDERS[ type ];
		const address = playerAddress( item );
		const element = createElement( 'div', 'zenlightbox-media' );
		const box = createElement( 'div', 'zenlightbox-embed' );
		const button = createElement( 'button', 'zenlightbox-embed-play' );
		const notice = createElement( 'p', 'zenlightbox-embed-notice' );
		const controller = new AbortController();
		const { signal } = controller;
		/** What is in the box as long as there is no frame. */
		let cover: HTMLElement[] = [ button, notice ];
		let isCurrent = false;
		let player: {
			readonly frame: HTMLIFrameElement;
			readonly slide: Element | null;
			readonly place: Omit< Detail, 'playing' >;
		} | null = null;

		function play() {
			const { index } = api.lightbox;
			const slide = element.parentElement;
			const place = { index, item: api.getSlide( index )?.item ?? item };
			const title = api.label( 'embedPlayer', { provider } );
			const frame = buildFrame( type, address, title );
			player = { frame, slide, place };
			// First the frame gets focus, then the button that had it goes.
			box.append( frame );
			moveFocus( frame );
			// A script of the page may answer to the move of focus.
			if ( player?.frame !== frame ) {
				return;
			}
			cover.forEach( ( part ) => part.remove() );
			slide?.classList.add( 'is-video-playing' );
			tell( { ...place, playing: true } );
		}

		function stop() {
			if ( ! player ) {
				return;
			}
			const { frame, slide, place } = player;
			const hadFocus = focusedElement() === frame;
			player = null;
			slide?.classList.remove( 'is-video-playing' );
			box.replaceChildren( ...cover );
			tell( { ...place, playing: false } );
			if ( hadFocus ) {
				moveFocus( api.elements.dialog );
			}
		}

		setAttr( button, 'type', 'button' );
		setAttr(
			button,
			'aria-label',
			alt
				? api.label( 'playVideoNamed', { text: alt } )
				: api.label( 'playVideo' )
		);
		button.append( drawIcon( 'playVideo', api.options.icons as Icons ) );
		// The second half of a double click on the opener may land here, and must
		// not ask the video host for anything.
		let isPressed = false;
		button.addEventListener(
			'click',
			( { defaultPrevented, detail, ctrlKey } ) => {
				isPressed ||= detail < 2;
				// The engine prevents the click that ends a drag. And on a Mac a
				// click with Control opens the context menu.
				if (
					isPressed &&
					! ctrlKey &&
					! defaultPrevented &&
					isCurrent &&
					! player
				) {
					play();
				}
			},
			{ signal }
		);
		setText( notice, api.label( 'embedNotice', { provider } ) );

		if ( poster ) {
			const image = createElement( 'img', 'zenlightbox-embed-poster' );
			setAttr( image, 'alt', '' );
			setAttr( image, 'decoding', 'async' );
			setAttr(
				image,
				'referrerpolicy',
				String( api.options.referrerPolicy )
			);
			image.addEventListener(
				'error',
				() => {
					cover = [ button, notice ];
					image.remove();
				},
				{ signal }
			);
			const allowLocal = api.options.allowLocalSources === true;
			if ( setUrl( image, 'src', poster, 'poster', { allowLocal } ) ) {
				cover = [ image, button, notice ];
			}
		}
		if ( width && height ) {
			setMediaSize( element, width, height );
		}
		box.append( ...cover );
		element.append( box );

		return {
			element,
			// The poster may come later, or not at all.
			ready: address ? Promise.resolve() : Promise.reject( 'invalid' ),
			activate() {
				isCurrent = true;
			},
			deactivate() {
				isCurrent = false;
				stop();
			},
			beforeMove: stop,
			destroy() {
				stop();
				controller.abort();
				element.remove();
			},
		};
	}

	const renderer = { render } as ItemRenderer;
	api.registerType( 'youtube', renderer );
	api.registerType( 'vimeo', renderer );
	return flush;
}

/** Shows items of the types `youtube` and `vimeo`. */
export const embed: ZenLightboxModule = Object.freeze( {
	name: 'embed',
	options: Object.freeze( {
		embed: { type: 'boolean', default: true } as const,
	} ),
	setup,
} );
