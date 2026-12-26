/**
 * Rules for a video that plays inside a slider, for the players that
 * embedVideo.ts puts into a slide: one plays at a time, a video file has a
 * poster and a name, and neither its controls nor an arrow key on it move the
 * slider.
 *
 * The listeners are on the document, so a player need not exist beforehand.
 */

import { EMBED_VIDEOS } from './embedVideo';

const BOX = '.gslider-embed-video';

/**
 * Pause the players inside an element. A player of another site takes the
 * message only once it has answered.
 *
 * @param root     Element to look in, or the document.
 * @param selector The video boxes.
 * @param except   A box to leave alone.
 */
const pausePlayers = (
	root: ParentNode,
	selector: string,
	except?: Element | null
) =>
	root.querySelectorAll< HTMLElement >( selector ).forEach( ( box ) => {
		if ( box === except ) {
			return;
		}
		box.querySelectorAll( 'video' ).forEach( ( video ) => video.pause() );
		const embed = EMBED_VIDEOS[ box.dataset.embedType || '' ];
		if ( ! embed ) {
			return;
		}
		box.querySelectorAll< HTMLIFrameElement >(
			'iframe[data-ready]'
		).forEach(
			( iframe ) =>
				iframe.contentWindow?.postMessage(
					JSON.stringify( embed.pauseMessage ),
					embed.origin
				)
		);
	} );

/**
 * Pause every video inside an element, for a caller that opens something over
 * the slider.
 *
 * @param element Element with the videos.
 */
export const pauseVideosIn = ( element: Element ) =>
	pausePlayers( element, BOX );

/**
 * Keep an arrow key on a player from Swiper, which listens on the document and
 * would show the next slide. It has to reach the player first: Chrome does not
 * seek when it is stopped on its way down.
 *
 * @param event The pressed key.
 */
const keepArrowKeys = ( event: KeyboardEvent ) => {
	if ( event.key === 'ArrowLeft' || event.key === 'ArrowRight' ) {
		event.stopPropagation();
	}
};

/** Height of the controls at the bottom of a player, in the tallest browser. */
const CONTROLS_HEIGHT = 80;

/**
 * Keep a drag on the controls from Swiper. A finger can still swipe on the
 * picture: on a phone the player can fill the slide of a slider without arrows,
 * which could not be left otherwise. Swiper does not move for a drag on the
 * element with the focus, so a mouse never swipes on a player.
 *
 * @param event The press.
 */
const keepControls = ( event: PointerEvent ) => {
	const video = event.currentTarget as HTMLVideoElement;
	const { bottom, height } = video.getBoundingClientRect();
	if ( event.clientY >= bottom - Math.min( CONTROLS_HEIGHT, height / 2 ) ) {
		event.stopPropagation();
	} else if ( event.pointerType !== 'mouse' ) {
		video.blur();
	}
};

const scopes = new Set< string >();

/**
 * Set up the rules for one kind of block wrapper, once for each selector.
 *
 * @param scope Selector of the block wrapper.
 */
export const initVideoPlayback = ( scope: string ) => {
	if ( scopes.has( scope ) ) {
		return;
	}
	scopes.add( scope );

	const boxes = `${ scope } ${ BOX }`;
	const videoOf = ( { target }: Event ) =>
		target instanceof HTMLVideoElement && target.closest( boxes )
			? target
			: null;

	// These events do not bubble, but the document sees them on their way down.
	document.addEventListener(
		'play',
		( event ) => {
			const video = videoOf( event );
			if ( video ) {
				pausePlayers( document, boxes, video.closest( BOX ) );
			}
		},
		true
	);
	document.addEventListener(
		'loadstart',
		( event ) => {
			const video = videoOf( event );
			if ( ! video ) {
				return;
			}
			video.addEventListener( 'pointerdown', keepControls );
			video.addEventListener( 'keydown', keepArrowKeys );
			// For a caption over the image, which would cover the controls.
			video
				.closest( '.swiper-slide' )
				?.classList.add( 'has-video-player' );
			const image = video
				.closest( BOX )!
				.querySelector< HTMLImageElement >(
					'img.gslider-embed-video-poster'
				);
			if ( image && ! video.poster ) {
				video.poster = image.currentSrc || image.src;
			}
			if ( image?.alt && ! video.hasAttribute( 'aria-label' ) ) {
				video.setAttribute( 'aria-label', image.alt );
			}
		},
		true
	);

	// Not on the way down: Swiper prevents the click that ends a drag. The new
	// player may be there already, and a pause would keep it from starting.
	document.addEventListener( 'click', ( event ) => {
		const button = ( event.target as Element ).closest(
			`${ boxes } .gslider-embed-video-play`
		);
		if ( button && ! event.defaultPrevented ) {
			pausePlayers( document, boxes, button.closest( BOX ) );
		}
	} );
};
