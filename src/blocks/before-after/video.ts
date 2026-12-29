/**
 * Before/After Block - Two videos under one divider.
 * One button plays and pauses both. Nothing plays before it is pressed.
 */

const PLAY = '.gslider-before-after-play';
const VIDEO = 'video.gslider-before-after-image';
const PLAYING = 'is-playing';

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
	const button = wrapper.querySelector< HTMLButtonElement >( PLAY );
	const [ first, second ] =
		wrapper.querySelectorAll< HTMLVideoElement >( VIDEO );
	if ( ! button || ! first || ! second ) {
		return undefined;
	}
	const videos = [ first, second ];

	let isPlaying = false;
	/** Counts the starts: a refusal can arrive after the next one. */
	let starts = 0;

	const show = ( isOn: boolean ) => {
		isPlaying = isOn;
		button.classList.toggle( PLAYING, isOn );
		button.setAttribute(
			'aria-label',
			( isOn ? button.dataset.labelPause : button.dataset.labelPlay ) ??
				''
		);
	};

	const pause = () => {
		show( false );
		videos.forEach( ( video ) => video.pause() );
	};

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

	const play = () => {
		const start = ++starts;
		holdShape();
		if ( first.ended ) {
			first.currentTime = 0;
		}
		const time = first.currentTime;
		second.currentTime = time;
		show( true );
		Promise.all(
			videos
				// One that is over would start again from its beginning.
				.filter( ( { duration } ) => ! ( time >= duration ) )
				.map( ( video ) => video.play() )
		).catch( () => {
			if ( start === starts ) {
				pause();
			}
		} );
	};

	const onPress = () => ( isPlaying ? pause() : play() );

	/**
	 * The first one has ended, or the browser has paused one of them. A shorter
	 * second one keeps its last picture until the first has ended.
	 *
	 * @param event        The event.
	 * @param event.target The video.
	 */
	const onPause = ( { target }: Event ) => {
		const video = target as HTMLVideoElement;
		const isShorter = video === second && second.ended;
		// The event can come after the next start.
		if ( isPlaying && video.paused && ! isShorter ) {
			pause();
		}
	};

	button.addEventListener( 'click', onPress );
	videos.forEach( ( video ) => video.addEventListener( 'pause', onPause ) );
	button.hidden = false;

	return () => {
		pause();
		button.removeEventListener( 'click', onPress );
		videos.forEach( ( video ) =>
			video.removeEventListener( 'pause', onPause )
		);
		button.hidden = true;
	};
};
