/**
 * Before/After Block - Two videos under one divider.
 * One button plays and pauses both. Nothing plays before it is pressed, unless
 * the author wants it. Out of view they pause.
 */

/* eslint-disable import/no-unresolved */
import {
	onReducedMotionChange,
	prefersReducedMotion,
} from '@Utils/animation-utils';
import isShown from './isShown';
import { pairVideos } from './videoSync';

const FRAME = '.gslider-before-after-frame';
const PLAY = '.gslider-before-after-play';
const VIDEO = 'video.gslider-before-after-image';
const PLAYING = 'is-playing';

/** This part of the frame has to be in view to play on. */
const IN_VIEW = 0.01;

/** And this part of it, or of the window for a tall one, to start by itself. */
const START = 0.5;

/** The events that tell of a first picture. A paused video sends only the first. */
const PICTURE = [ 'loadeddata', 'timeupdate' ];

/** Time in ms between two looks whether a style hides the frame. */
const LOOK = 400;

/**
 * Starts the button of one comparison. A comparison that moves into the large
 * view and back plays on there: a browser only pauses a video that stays out of
 * the page.
 *
 * @param wrapper Wrapper of the block, or one case of several.
 * @return Function that pauses both videos and removes the listeners. Nothing
 *         for a comparison of images.
 */
export const startVideos = (
	wrapper: HTMLElement
): ( () => void ) | undefined => {
	const frame = wrapper.querySelector< HTMLElement >( FRAME );
	const button = wrapper.querySelector< HTMLButtonElement >( PLAY );
	const [ first, second ] =
		wrapper.querySelectorAll< HTMLVideoElement >( VIDEO );
	if ( ! frame || ! button || ! first || ! second ) {
		return undefined;
	}

	const isLoop = frame.dataset.videoLoop !== undefined;
	/** Until a visitor or the browser stops them, or they are over. */
	let startsItself = frame.dataset.videoAutoplay !== undefined;
	let isReduced = prefersReducedMotion();
	/** What the button says. Out of view they pause all the same. */
	let isPlaying = false;
	let isRunning = false;
	let isInView = ! ( 'IntersectionObserver' in window );
	let isStartInView = isInView;
	let timer = 0;

	/**
	 * The after side gives the frame its shape: that of the poster until it plays,
	 * and then that of the file. The page would jump at the press.
	 */
	const holdShape = () => {
		if ( ! second.style.aspectRatio ) {
			const { width, height } = second.getBoundingClientRect();
			second.style.aspectRatio = `${ width } / ${ height }`;
		}
	};

	/**
	 * Safari drops the poster at the press, and shows nothing until the first
	 * picture is there. So the poster stays behind it for that time.
	 *
	 * @param video One of the two.
	 */
	const holdPoster = ( video: HTMLVideoElement ) => {
		if ( ! video.poster || video.readyState >= video.HAVE_CURRENT_DATA ) {
			return;
		}
		const { objectFit, objectPosition } = window.getComputedStyle( video );
		Object.assign( video.style, {
			backgroundImage: `url(${ JSON.stringify( video.poster ) })`,
			backgroundPosition: objectPosition,
			backgroundRepeat: 'no-repeat',
			backgroundSize: objectFit === 'fill' ? '100% 100%' : objectFit,
		} );
		const release = () => {
			if ( video.readyState >= video.HAVE_CURRENT_DATA ) {
				video.style.backgroundImage = '';
				PICTURE.forEach( ( type ) =>
					video.removeEventListener( type, release )
				);
			}
		};
		PICTURE.forEach( ( type ) => video.addEventListener( type, release ) );
	};

	const update = () => {
		window.clearTimeout( timer );
		const isSeen = isInView && ! document.hidden && isShown( frame );
		if ( startsItself ) {
			isPlaying =
				! isReduced && ( isPlaying || ( isSeen && isStartInView ) );
		}
		button.classList.toggle( PLAYING, isPlaying );
		button.setAttribute(
			'aria-label',
			( isPlaying
				? button.dataset.labelPause
				: button.dataset.labelPlay ) ?? ''
		);
		if ( isRunning !== ( isPlaying && isSeen ) ) {
			isRunning = ! isRunning;
			if ( isRunning ) {
				holdShape();
				[ first, second ].forEach( holdPoster );
				pair.play();
			} else {
				pair.pause();
			}
		}
		if ( ( isPlaying || startsItself ) && isInView && ! document.hidden ) {
			// A slider can hide its slide, and nothing tells that.
			timer = window.setTimeout( update, LOOK );
		}
	};

	const setPlaying = ( isOn: boolean ) => {
		startsItself = false;
		isPlaying = isOn;
		update();
	};

	const pair = pairVideos( first, second, () => {
		if ( first.ended && isLoop ) {
			pair.play();
		} else if ( first.ended || ! document.hidden ) {
			setPlaying( false );
		}
		// Else the browser has paused them with the page, before it tells.
	} );

	const onPress = () => setPlaying( ! isPlaying );

	const observer =
		'IntersectionObserver' in window
			? new window.IntersectionObserver(
					( entries ) => {
						const {
							isIntersecting,
							intersectionRatio: part,
							intersectionRect,
						} = entries[ entries.length - 1 ];
						// A slide beside the visible one touches the slider.
						isInView = isIntersecting && part >= IN_VIEW;
						isStartInView =
							part >= START ||
							intersectionRect.height >=
								window.innerHeight * START;
						update();
					},
					{ threshold: [ 0, IN_VIEW, 0.1, 0.2, 0.3, 0.4, START ] }
			  )
			: null;

	const ignoreMotionChange = onReducedMotionChange( ( reduceMotion ) => {
		isReduced = reduceMotion;
		update();
	} );

	const stop = () => {
		setPlaying( false );
		pair.stop();
		observer?.disconnect();
		ignoreMotionChange();
		document.removeEventListener( 'visibilitychange', update );
		button.removeEventListener( 'click', onPress );
		videos.forEach( ( video ) =>
			video.removeEventListener( 'error', stop )
		);
		button.hidden = true;
	};

	const videos = [ first, second ];
	document.addEventListener( 'visibilitychange', update );
	button.addEventListener( 'click', onPress );
	// The posters are left, and no button that does nothing.
	videos.forEach( ( video ) => video.addEventListener( 'error', stop ) );
	button.hidden = false;
	observer?.observe( frame );
	update();
	if ( videos.some( ( { error } ) => error ) ) {
		stop();
	}

	return stop;
};
