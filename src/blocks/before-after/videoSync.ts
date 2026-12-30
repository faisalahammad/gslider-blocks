/**
 * Before/After Block - Keeps two playing videos in step. The first one leads,
 * and when one of them has nothing to show, both wait. Paused, both show one
 * moment.
 */

/** Seconds apart that nobody sees. */
export const NEAR = 0.04;

/** Seconds apart from which the second one jumps to the time of the first. */
export const FAR = 0.15;

/** Up to there it plays by this part faster or slower until it is near. */
export const NUDGE = 0.05;

/** Time in ms between two looks. */
const LOOK = 250;

/** Seconds of loaded video below which both wait: more than one look. */
const LOW = 0.3;

/** Seconds of loaded video with which they go on. */
const ENOUGH = 1;

/** Seconds that a paused pair goes back: Chrome ignores a jump to the same time. */
const STEP_BACK = 0.001;

/** The events that can start or end the wait before the next look. */
const NEWS = [ 'waiting', 'seeked', 'canplay', 'progress' ];

/**
 * How the second video gets back in step.
 *
 * @param drift Seconds that it is ahead of the first. Below 0 it is behind.
 * @return Its playback rate, or `seek` for a jump.
 */
export const correctionFor = ( drift: number ): number | 'seek' => {
	const size = Math.abs( drift );
	if ( size > FAR ) {
		return 'seek';
	}
	return size > NEAR ? 1 - Math.sign( drift ) * NUDGE : 1;
};

/**
 * Whether a video has nothing to show soon. A browser can say that it plays, and
 * count its time on, while its picture stands at the end of what has loaded.
 *
 * @param video The video.
 * @param need  Seconds that have to be loaded from its time on.
 * @return True when the other one has to wait for it.
 */
const isLate = ( video: HTMLVideoElement, need: number ) => {
	const { buffered, currentTime, duration, networkState, readyState } = video;
	if ( video.seeking || readyState < video.HAVE_FUTURE_DATA ) {
		return ! video.ended;
	}
	// Without a download there is no more to wait for.
	if ( networkState !== video.NETWORK_LOADING ) {
		return false;
	}
	const end = Math.min( currentTime + need, duration - LOW );
	for ( let index = 0; index < buffered.length; index++ ) {
		if (
			buffered.start( index ) <= currentTime + NEAR &&
			buffered.end( index ) >= end
		) {
			return false;
		}
	}
	return true;
};

/**
 * Moves a video to a time, where it can jump. From a server without range
 * requests every jump would throw it back to the beginning.
 *
 * @param video The video.
 * @param time  Seconds from the beginning, which can always be reached.
 */
const jumpTo = ( video: HTMLVideoElement, time: number ) => {
	const { duration, seekable } = video;
	// A shorter one goes to its end.
	const target = time > duration ? duration : time;
	let canJump = target === 0;
	for ( let index = 0; index < seekable.length; index++ ) {
		canJump ||=
			seekable.start( index ) <= target &&
			target <= seekable.end( index );
	}
	if ( canJump ) {
		video.currentTime = target;
	}
};

/**
 * Makes one player of two videos.
 *
 * @param first  The one that leads.
 * @param second The one that follows. A shorter one keeps its last picture until
 *               the first has ended.
 * @param onStop Called when the first one has ended, or when the browser has
 *               paused or refused one of them.
 * @return `play()` from the time of the first, from the beginning when it is
 *         over, and `pause()`.
 */
export const pairVideos = (
	first: HTMLVideoElement,
	second: HTMLVideoElement,
	onStop: () => void
) => {
	let isOn = false;
	let isWaiting = false;
	/** Whether the last correction was a jump: some servers allow none. */
	let hasJumped = false;
	/** Whether both have jumped to one time since they rest. */
	let hasMet = true;
	let timer = 0;
	/** Whether the first one was over and not paused at the last look. */
	let wasLeft = false;
	const videos = [ first, second ];

	/** Without the second one once it is over: it would start again. */
	const running = () =>
		second.ended || first.currentTime >= second.duration
			? [ first ]
			: videos;

	const run = () => {
		isWaiting = false;
		running().forEach( ( video ) =>
			video.play().catch( ( { name } ) => {
				// Our own pause ends a start too, with this name.
				if ( isOn && name !== 'AbortError' ) {
					onStop();
				}
			} )
		);
	};

	const look = () => {
		if ( ! isOn || first.ended ) {
			return;
		}
		const players = running();
		if ( players.length > 1 && ! second.seeking ) {
			const correction = correctionFor(
				second.currentTime - first.currentTime
			);
			if ( correction !== 'seek' ) {
				hasJumped = false;
				second.playbackRate = correction;
			} else if ( ! hasJumped ) {
				hasJumped = true;
				jumpTo( second, first.currentTime );
			}
		}
		const need = isWaiting ? ENOUGH : LOW;
		if ( ! players.some( ( video ) => isLate( video, need ) ) ) {
			if ( isWaiting ) {
				run();
			}
		} else {
			isWaiting = true;
			// Safari on iOS loads nothing more for a paused video without a picture.
			videos.forEach( ( video ) => {
				if ( video.readyState >= video.HAVE_FUTURE_DATA ) {
					video.pause();
				}
			} );
		}
	};

	/**
	 * Shows one moment on both sides once they rest. Each video stops at a time
	 * of its own, and WebKit tells it only with the event, so not in `pause()`.
	 * The first one jumps too: the picture that a pause leaves can be the one
	 * before or after its time.
	 */
	const meet = () => {
		if ( hasMet || ! videos.every( ( video ) => video.paused ) ) {
			return;
		}
		hasMet = true;
		let time = first.currentTime;
		if ( ! first.ended ) {
			time = Math.max( 0, time - STEP_BACK );
			jumpTo( first, time );
		}
		if ( ! second.ended || time < second.duration ) {
			jumpTo( second, time );
		}
	};

	/**
	 * Safari on iOS can leave a WebM file at its end without an event. A pause
	 * tells it, and only after a second look: elsewhere the event is on its way.
	 */
	const tick = () => {
		const isLeft = first.ended && ! first.paused;
		if ( isLeft && wasLeft ) {
			first.pause();
		}
		wasLeft = isLeft;
		look();
	};

	const pause = () => {
		isOn = false;
		window.clearInterval( timer );
		second.playbackRate = 1;
		// Two that wait rest already, and get no event.
		meet();
		videos.forEach( ( video ) => video.pause() );
	};

	const play = () => {
		if ( first.ended ) {
			first.currentTime = 0;
		}
		if ( correctionFor( second.currentTime - first.currentTime ) !== 1 ) {
			jumpTo( second, first.currentTime );
		}
		isOn = true;
		hasJumped = false;
		hasMet = false;
		// A paused one has to load on while both wait.
		videos.forEach( ( video ) => ( video.preload = 'auto' ) );
		run();
		window.clearInterval( timer );
		timer = window.setInterval( tick, LOOK );
	};

	const onPause = ( { target }: Event ) => {
		if ( ! isOn ) {
			meet();
			return;
		}
		// The event can come after the next start.
		if (
			! isWaiting &&
			running().some( ( video ) => video === target && video.paused )
		) {
			onStop();
		}
	};

	videos.forEach( ( video ) => {
		video.addEventListener( 'pause', onPause );
		NEWS.forEach( ( type ) => video.addEventListener( type, look ) );
	} );

	return {
		play,
		pause,
		stop: () => {
			pause();
			videos.forEach( ( video ) => {
				video.removeEventListener( 'pause', onPause );
				NEWS.forEach( ( type ) =>
					video.removeEventListener( type, look )
				);
			} );
		},
	};
};
