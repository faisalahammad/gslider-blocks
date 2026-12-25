/**
 * Click-to-load video facade shared by the carousel blocks: the Image Slider
 * and the Product Carousel. The page holds only a poster and a play button;
 * the player loads from the video host when the visitor presses play, so no
 * request goes to the host before that click. A player on a slide that left
 * the view is paused, and the slider's autoplay stops while a video plays and
 * starts again once none is in view.
 *
 * Markup: `.gslider-embed-video[data-embed-type][data-embed-id]` holding a
 * `.gslider-embed-video-play` button and, optionally, a
 * `.gslider-embed-video-poster` image. The PHP version is
 * GSlider\Carousel\EmbedVideoBuilder.
 */

// Privacy friendly players, the ID pattern blocks unsafe values in the iframe src
export const EMBED_VIDEOS = {
	youtube: {
		idPattern: /^[\w-]{11}$/,
		getSrc: ( id ) => {
			const origin =
				window.location.origin && window.location.origin !== 'null'
					? `&origin=${ encodeURIComponent(
							window.location.origin
					  ) }`
					: '';
			return `https://www.youtube-nocookie.com/embed/${ id }?enablejsapi=1&autoplay=1&rel=0${ origin }`;
		},
		title: 'YouTube video player',
		origin: 'https://www.youtube-nocookie.com',
		pauseMessage: { event: 'command', func: 'pauseVideo', args: '' },
	},
	vimeo: {
		// Unlisted videos keep their privacy hash as "id/hash"
		idPattern: /^\d+(\/[\da-f]+)?$/,
		getSrc: ( id ) => {
			const [ videoId, hash ] = id.split( '/' );
			return `https://player.vimeo.com/video/${ videoId }?${
				hash ? `h=${ hash }&` : ''
			}dnt=1&autoplay=1`;
		},
		title: 'Vimeo video player',
		origin: 'https://player.vimeo.com',
		pauseMessage: { method: 'pause' },
	},
};

/** A video file the site serves (`data-embed-type="file"`, the URL as ID). */
const FILE_PATTERN = /^https?:\/\/[^\s"'<>]+$/i;

/**
 * The provider and ID of a video link: YouTube (watch, short, embed or
 * youtu.be links), Vimeo (with the hash of an unlisted video) or a video file
 * (mp4, webm, ogg, mov). Mirrors EmbedVideoBuilder::parse().
 *
 * @param {string} value Link from the product field.
 * @return {{type: string, id: string}|null} Provider and ID, or null.
 */
export const parseVideo = ( value ) => {
	const text = String( value || '' ).trim();
	let url;
	try {
		url = new URL( text );
	} catch ( error ) {
		return null;
	}
	if ( ! [ 'http:', 'https:' ].includes( url.protocol ) ) {
		return null;
	}
	const host = url.hostname.replace( /^(www|m)\./, '' );
	const path = url.pathname.split( '/' ).filter( Boolean );
	let id = '';
	if ( host === 'youtu.be' ) {
		id = path[ 0 ] || '';
	} else if (
		[ 'youtube.com', 'youtube-nocookie.com', 'music.youtube.com' ].includes(
			host
		)
	) {
		id =
			path[ 0 ] === 'watch'
				? url.searchParams.get( 'v' ) || ''
				: ( [ 'embed', 'shorts', 'live', 'v' ].includes( path[ 0 ] ) &&
						path[ 1 ] ) ||
				  '';
	}
	if ( id ) {
		return EMBED_VIDEOS.youtube.idPattern.test( id )
			? { type: 'youtube', id }
			: null;
	}
	if ( host === 'vimeo.com' || host === 'player.vimeo.com' ) {
		const numbers = path.filter( ( part ) => /^\d+$/.test( part ) );
		const videoId = numbers[ 0 ] || '';
		const after = path[ path.indexOf( videoId ) + 1 ] || '';
		const hash =
			url.searchParams.get( 'h' ) ||
			( /^[\da-f]+$/.test( after ) ? after : '' );
		const vimeoId =
			videoId && ( hash ? `${ videoId }/${ hash }` : videoId );
		return vimeoId && EMBED_VIDEOS.vimeo.idPattern.test( vimeoId )
			? { type: 'vimeo', id: vimeoId }
			: null;
	}
	return /\.(mp4|m4v|webm|ogv|ogg|mov)$/i.test( url.pathname ) &&
		FILE_PATTERN.test( url.href )
		? { type: 'file', id: url.href }
		: null;
};

/**
 * Pause the embed videos on slides that left the view, players load only after a play click.
 *
 * @param {Object} swiper - Swiper instance of this slider.
 * @return {boolean} True when a started video is still in view.
 */
export const pauseEmbedVideos = ( swiper ) => {
	const visibleCount = swiper.slidesPerViewDynamic();
	let hasVisibleVideo = false;

	swiper.slides.forEach( ( slide, index ) => {
		// Carousel mode shows more than one slide, keep those playing
		if (
			index >= swiper.activeIndex &&
			index < swiper.activeIndex + visibleCount
		) {
			if (
				slide.querySelector(
					'.gslider-embed-video iframe, .gslider-embed-video video'
				)
			) {
				hasVisibleVideo = true;
			}
			return;
		}

		// A video file can always take a pause
		slide
			.querySelectorAll( '.gslider-embed-video video' )
			.forEach( ( video ) => video.pause() );

		slide
			.querySelectorAll( '.gslider-embed-video iframe' )
			.forEach( ( iframe ) => {
				// A player can not take a pause command until it has loaded and answered, so remove it and restore facade
				if ( ! iframe.dataset.loaded || ! iframe.dataset.ready ) {
					const box = iframe.parentElement;
					const playBtn = box?.querySelector(
						'.gslider-embed-video-play'
					);
					const posterEl = box?.querySelector(
						'.gslider-embed-video-poster'
					);
					if ( playBtn ) {
						playBtn.hidden = false;
					}
					if ( posterEl ) {
						posterEl.hidden = false;
					}
					iframe.remove();
					return;
				}

				const embed =
					EMBED_VIDEOS[ iframe.parentElement.dataset.embedType ];
				iframe.contentWindow?.postMessage(
					JSON.stringify( embed.pauseMessage ),
					embed.origin
				);
			} );
	} );

	return hasVisibleVideo;
};

// Blocked or failed embeds fire load too, so a pending player gets a bounded wake timeout
const embedWakeTimers = new WeakMap();

/**
 * Pause players that left the view and resume the slider autoplay once none is visible.
 * A resize runs the same pass, because a breakpoint can push a video off-screen without changing the active slide.
 *
 * @param {Object} swiper - Swiper instance of this slider.
 */
export const syncEmbedVideos = ( swiper ) => {
	const hasVisibleVideo = pauseEmbedVideos( swiper );

	// Visitor moved away from the video, so start the autoplay a play click stopped
	if ( swiper.el.dataset.embedAutoplayStopped && ! hasVisibleVideo ) {
		delete swiper.el.dataset.embedAutoplayStopped;
		// Autoplay is false on breakpoints where it is turned off
		if ( swiper.params.autoplay ) {
			swiper.autoplay.start();
		}
	}
};

/**
 * Stop autoplay of the slider, so it does not slide away from the playing video.
 *
 * @param {HTMLElement} element - Element inside the video box.
 */
export const stopEmbedAutoplay = ( element ) => {
	const swiperElement = element.closest( '.swiper' );
	if ( swiperElement?.swiper?.autoplay?.running ) {
		swiperElement.swiper.autoplay.stop();
		swiperElement.dataset.embedAutoplayStopped = 'true';
	}
};

let listensForPlayers = false;
const scopes = new Set();

/**
 * Turn the facades inside one kind of block wrapper into players on click.
 * Each wrapper selector is set up once; the listeners are delegated, so
 * sliders added later work too.
 *
 * @param {string}   scope                  Selector of the block wrapper, such as `.gslider-image-slider-wrapper`.
 * @param {Object}   [options]              Options for blocks that hold autoplay in their own way.
 * @param {Function} [options.stopAutoplay] Stops autoplay, gets an element inside the video box.
 * @param {Function} [options.syncVideos]   Runs after a failed player is removed, gets the Swiper instance.
 */
export const initEmbedVideos = (
	scope,
	{ stopAutoplay = stopEmbedAutoplay, syncVideos = syncEmbedVideos } = {}
) => {
	if ( scopes.has( scope ) ) {
		return;
	}
	scopes.add( scope );

	if ( ! listensForPlayers ) {
		listensForPlayers = true;
		// A player is marked ready only after it answers, so no command is lost on an unstarted iframe
		window.addEventListener( 'message', ( event ) => {
			document
				.querySelectorAll( '.gslider-embed-video iframe[data-pending]' )
				.forEach( ( iframe ) => {
					if ( iframe.contentWindow !== event.source ) {
						return;
					}
					const embed =
						EMBED_VIDEOS[ iframe.parentElement.dataset.embedType ];
					if ( ! embed || event.origin !== embed.origin ) {
						return;
					}
					// Providers post JSON strings, some also send plain objects
					let data = event.data;
					if ( typeof data === 'string' ) {
						try {
							data = JSON.parse( data );
						} catch ( error ) {
							return;
						}
					}
					if ( ! data || typeof data !== 'object' ) {
						return;
					}
					// YouTube answers onReady/initialDelivery, Vimeo answers ready or the ping pong
					if (
						[ 'onReady', 'initialDelivery', 'ready' ].includes(
							data?.event
						) ||
						data?.method === 'ping'
					) {
						clearTimeout( embedWakeTimers.get( iframe ) );
						delete iframe.dataset.pending;
						iframe.dataset.ready = 'true';
					}
				} );
		} );
	}

	// A paused player stays in its slide, a click on its own play control only moves focus into the iframe
	window.addEventListener( 'blur', () => {
		// Focus reaches the iframe after the blur event
		setTimeout( () => {
			const { activeElement } = document;
			// The scope is a block wrapper or the video box itself
			if (
				activeElement?.tagName === 'IFRAME' &&
				activeElement
					.closest( '.gslider-embed-video' )
					?.matches( `${ scope }, ${ scope } .gslider-embed-video` )
			) {
				stopAutoplay( activeElement );
			}
		} );
	} );

	// Delegated, so it also works for sliders added later
	document.addEventListener( 'click', ( event ) => {
		const button = event.target.closest(
			`${ scope } .gslider-embed-video-play`
		);
		// Swiper prevents the click that ends a drag
		if ( ! button || event.defaultPrevented ) {
			return;
		}

		const { embedType, embedId } = button.parentElement.dataset;

		// A video file needs no host and can always take a pause
		if ( embedType === 'file' ) {
			if ( ! FILE_PATTERN.test( embedId || '' ) ) {
				return;
			}
			const filePoster = button.parentElement.querySelector(
				'.gslider-embed-video-poster'
			);
			const video = document.createElement( 'video' );
			video.src = embedId;
			video.controls = true;
			video.autoplay = true;
			video.playsInline = true;
			stopAutoplay( button );
			button.hidden = true;
			if ( filePoster ) {
				filePoster.hidden = true;
			}
			button.after( video );
			video.focus();
			return;
		}

		const embed = EMBED_VIDEOS[ embedType ];
		if ( ! embed || ! embed.idPattern.test( embedId ) ) {
			return;
		}

		const poster = button.parentElement.querySelector(
			'.gslider-embed-video-poster'
		);
		const iframe = document.createElement( 'iframe' );
		iframe.src = embed.getSrc( embedId );
		iframe.title = embed.title;
		iframe.allow =
			'autoplay; encrypted-media; fullscreen; picture-in-picture';
		iframe.allowFullscreen = true;
		// Blocked, failed or silent embeds never announce readiness, so bring the play button back
		const armWakeTimeout = () => {
			clearTimeout( embedWakeTimers.get( iframe ) );
			embedWakeTimers.set(
				iframe,
				setTimeout( () => {
					if ( ! iframe.dataset.ready && iframe.isConnected ) {
						button.hidden = false;
						if ( poster ) {
							poster.hidden = false;
						}
						if ( iframe.ownerDocument?.activeElement === iframe ) {
							button.focus();
						}
						const swiper = iframe.closest( '.swiper' )?.swiper;
						iframe.remove();
						// Autoplay stopped for this video, so restart the slider now that it is gone
						if ( swiper ) {
							syncVideos( swiper );
						}
					}
				}, 8000 )
			);
		};

		iframe.addEventListener( 'load', () => {
			iframe.dataset.loaded = 'true';
			iframe.dataset.pending = 'true';
			// Ask the player to start reporting, its first answer means it can take a pause command
			const wake =
				'youtube' === embedType
					? { event: 'listening', id: 'gslider' }
					: { method: 'ping' };
			iframe.contentWindow?.postMessage(
				JSON.stringify( wake ),
				embed.origin
			);
			// A slow load should not eat the time the player gets to answer
			armWakeTimeout();
		} );
		stopAutoplay( button );
		// Keep the button and poster hidden, they come back when loading is cancelled
		button.hidden = true;
		if ( poster ) {
			poster.hidden = true;
		}
		button.after( iframe );
		iframe.focus();
		armWakeTimeout();
	} );
};
