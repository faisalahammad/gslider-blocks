/**
 * Starts one News Ticker: its Swiper (or the marquee or typewriter), the previous / next
 * buttons and the play/pause button. Used by view.js on the page and by
 * edit.js in the editor.
 *
 * A ticker that moves on its own must be pausable by keyboard, mouse and
 * touch (WCAG 2.2.2). The play/pause button stops it until it is pressed
 * again; keyboard focus on a headline holds it while the focus stays. Under
 * reduced motion the ticker starts paused and changes without animation.
 */

/* eslint-disable import/no-unresolved */
import {
	prefersReducedMotion,
	onReducedMotionChange,
} from '@Utils/animation-utils';
import { CONTAINER_CLASSES } from '@Carousel/olderSwiper';

/**
 * Only the headline in view can take keyboard focus.
 *
 * @param {Object} swiper Swiper instance.
 */
const syncFocusableHeadlines = ( swiper ) => {
	Array.from( swiper.slides ).forEach( ( slide, index ) => {
		const link = slide.querySelector( '.gslider-news-ticker-link' );
		if ( ! link ) {
			return;
		}
		if ( index === swiper.activeIndex ) {
			link.removeAttribute( 'tabindex' );
		} else {
			link.setAttribute( 'tabindex', '-1' );
		}
	} );
};

/**
 * Breakpoint widths of the per-device settings.
 *
 * @param {Window} view Window of the ticker.
 * @return {string} `Desktop`, `Tablet` or `Mobile`.
 */
const currentDevice = ( view ) => {
	if ( view.matchMedia( '(min-width: 1025px)' ).matches ) {
		return 'Desktop';
	}
	return view.matchMedia( '(min-width: 768px)' ).matches
		? 'Tablet'
		: 'Mobile';
};

/**
 * Start a marquee: the headlines run as one continuous line.
 *
 * The headlines are followed by a copy of themselves, hidden from assistive
 * technology and the keyboard, and a CSS animation moves the line by the
 * width of one set, so it loops without a jump. The animation pauses on
 * hover (when enabled), while a headline has keyboard focus, and with the
 * play/pause button. Its duration follows the speed in pixels per second.
 *
 * @param {HTMLElement} wrapper  The `.gslider-news-ticker-wrapper`.
 * @param {HTMLElement} track    The `.gslider-news-ticker-track`.
 * @param {Object}      settings Marquee settings (see tickerSettings.js).
 * @return {Function} Stops the marquee and removes the copy and listeners.
 */
const initMarquee = ( wrapper, track, settings ) => {
	const line = track.querySelector( '.swiper-wrapper' );
	if ( ! line ) {
		return () => {};
	}
	const toggle = wrapper.querySelector( '.gslider-news-ticker-toggle' );
	const view = wrapper.ownerDocument.defaultView;

	const originals = Array.from( line.children );
	originals.forEach( ( item ) => {
		const copy = item.cloneNode( true );
		copy.classList.add( 'is-marquee-copy' );
		copy.setAttribute( 'aria-hidden', 'true' );
		copy.querySelectorAll( 'a, button' ).forEach( ( el ) =>
			el.setAttribute( 'tabindex', '-1' )
		);
		line.appendChild( copy );
	} );

	wrapper.classList.toggle(
		'is-hover-pause',
		settings.pauseOnHover !== false
	);

	const fit = () => {
		const speed = settings.marqueeSpeed?.[ currentDevice( view ) ] || 60;
		const distance = line.scrollWidth / 2;
		line.style.setProperty(
			'--gslider-news-ticker-duration',
			`${ Math.max( 1, distance / speed ).toFixed( 2 ) }s`
		);
	};
	fit();
	const observer = new view.ResizeObserver( fit );
	observer.observe( track );

	let paused = false;
	const render = () => {
		wrapper.classList.toggle( 'is-paused', paused );
		toggle?.setAttribute(
			'aria-label',
			paused ? toggle.dataset.labelPlay : toggle.dataset.labelPause
		);
	};
	const onToggle = () => {
		paused = ! paused;
		render();
	};
	toggle?.addEventListener( 'click', onToggle );

	const applyReducedMotion = ( reduceMotion ) => {
		if ( reduceMotion ) {
			paused = true;
			render();
		}
	};
	applyReducedMotion( prefersReducedMotion() );
	const stopWatchingMotion = onReducedMotionChange( applyReducedMotion );

	return () => {
		stopWatchingMotion();
		observer.disconnect();
		toggle?.removeEventListener( 'click', onToggle );
		line.querySelectorAll( '.is-marquee-copy' ).forEach( ( copy ) =>
			copy.remove()
		);
		line.style.removeProperty( '--gslider-news-ticker-duration' );
		wrapper.classList.remove( 'is-paused', 'is-hover-pause' );
	};
};

/**
 * Start a typewriter: each headline is typed out, held, then replaced by
 * the next.
 *
 * The typing is visual only. Each link holds its full title in a visually
 * hidden span, which names the link, and an empty span hidden from assistive
 * technology that the letters are typed into. The link works while it is
 * typed.
 * The track is a polite live region only while the ticker is paused, so a
 * headline chosen with the buttons is announced once, whole, and a running
 * ticker does not interrupt. Pausing stops the typing where it is. Under
 * reduced motion the ticker starts paused and shows whole headlines.
 *
 * @param {HTMLElement} wrapper  The `.gslider-news-ticker-wrapper`.
 * @param {HTMLElement} track    The `.gslider-news-ticker-track`.
 * @param {Object}      settings Typewriter settings (see tickerSettings.js).
 * @return {Function} Stops the typewriter and restores the headlines.
 */
const initTypewriter = ( wrapper, track, settings ) => {
	const headlines = Array.from(
		track.querySelectorAll( '.gslider-news-ticker-item' )
	)
		.map( ( item ) => ( {
			item,
			text:
				item.querySelector( '.gslider-news-ticker-full' )
					?.textContent || '',
			typed: item.querySelector( '.gslider-news-ticker-typed' ),
		} ) )
		.filter( ( { typed } ) => typed );
	if ( ! headlines.length ) {
		return () => {};
	}

	const view = wrapper.ownerDocument.defaultView;
	const toggle = wrapper.querySelector( '.gslider-news-ticker-toggle' );
	const prevEl = wrapper.querySelector( '.gslider-news-ticker-prev' );
	const nextEl = wrapper.querySelector( '.gslider-news-ticker-next' );

	wrapper.classList.add( 'is-typewriter-ready' );
	const device = () => currentDevice( view );
	let index = 0;
	let letters = 0;
	let timer = null;
	let paused = false;
	let hovered = false;
	let focused = false;

	const stopTimer = () => {
		view.clearTimeout( timer );
		timer = null;
	};
	const isHeld = () => paused || hovered || focused;

	const render = () => {
		wrapper.classList.toggle( 'is-paused', paused );
		track.setAttribute( 'aria-live', paused ? 'polite' : 'off' );
		toggle?.setAttribute(
			'aria-label',
			paused ? toggle.dataset.labelPlay : toggle.dataset.labelPause
		);
	};

	const tick = () => {
		stopTimer();
		if ( isHeld() || headlines.length < 2 ) {
			return;
		}
		const current = headlines[ index ];
		if ( letters < current.text.length ) {
			letters += 1;
			current.typed.textContent = current.text.slice( 0, letters );
			current.item.classList.add( 'is-typing' );
			timer = view.setTimeout(
				tick,
				settings.typeSpeed?.[ device() ] || 50
			);
			return;
		}
		current.item.classList.remove( 'is-typing' );
		timer = view.setTimeout( () => {
			// eslint-disable-next-line no-use-before-define
			show( index + 1, true );
		}, settings.delay?.[ device() ] || 4000 );
	};

	const show = ( next, type ) => {
		stopTimer();
		headlines[ index ].item.classList.remove( 'is-active', 'is-typing' );
		index = ( next + headlines.length ) % headlines.length;
		const current = headlines[ index ];
		current.item.classList.add( 'is-active' );
		letters = type ? 0 : current.text.length;
		current.typed.textContent = current.text.slice( 0, letters );
		tick();
	};

	const resume = () => {
		if ( ! isHeld() ) {
			tick();
		}
	};
	const onToggle = () => {
		paused = ! paused;
		render();
		if ( paused ) {
			stopTimer();
			// A paused headline is shown whole, so it can be read.
			show( index, false );
		} else {
			resume();
		}
	};
	const onPrev = () => show( index - 1, ! isHeld() );
	const onNext = () => show( index + 1, ! isHeld() );
	const onEnter = () => {
		hovered = settings.pauseOnHover !== false;
		stopTimer();
	};
	const onLeave = () => {
		hovered = false;
		resume();
	};
	const onFocusIn = () => {
		focused = true;
		stopTimer();
	};
	const onFocusOut = ( event ) => {
		if ( ! track.contains( event.relatedTarget ) ) {
			focused = false;
			resume();
		}
	};

	toggle?.addEventListener( 'click', onToggle );
	prevEl?.addEventListener( 'click', onPrev );
	nextEl?.addEventListener( 'click', onNext );
	track.addEventListener( 'mouseenter', onEnter );
	track.addEventListener( 'mouseleave', onLeave );
	track.addEventListener( 'focusin', onFocusIn );
	track.addEventListener( 'focusout', onFocusOut );

	const applyReducedMotion = ( reduceMotion ) => {
		if ( reduceMotion && ! paused ) {
			paused = true;
			render();
			show( index, false );
		}
	};
	render();
	show( 0, ! prefersReducedMotion() );
	applyReducedMotion( prefersReducedMotion() );
	const stopWatchingMotion = onReducedMotionChange( applyReducedMotion );

	return () => {
		stopWatchingMotion();
		stopTimer();
		toggle?.removeEventListener( 'click', onToggle );
		prevEl?.removeEventListener( 'click', onPrev );
		nextEl?.removeEventListener( 'click', onNext );
		track.removeEventListener( 'mouseenter', onEnter );
		track.removeEventListener( 'mouseleave', onLeave );
		track.removeEventListener( 'focusin', onFocusIn );
		track.removeEventListener( 'focusout', onFocusOut );
		headlines.forEach( ( { item, typed } ) => {
			item.classList.remove( 'is-active', 'is-typing' );
			typed.textContent = '';
		} );
		track.removeAttribute( 'aria-live' );
		wrapper.classList.remove( 'is-paused', 'is-typewriter-ready' );
	};
};

/**
 * Start a ticker.
 *
 * @param {Function}    SwiperClass Swiper constructor.
 * @param {HTMLElement} wrapper     The `.gslider-news-ticker-wrapper`.
 * @param {Object}      settings    Swiper settings (see tickerSettings.js).
 * @return {Function} Stops the ticker and removes its listeners.
 */
const initNewsTicker = ( SwiperClass, wrapper, settings ) => {
	const track = wrapper.querySelector( '.gslider-news-ticker-track' );
	if ( track && wrapper.classList.contains( 'is-style-marquee' ) ) {
		return initMarquee( wrapper, track, settings );
	}
	if ( track && wrapper.classList.contains( 'is-style-typewriter' ) ) {
		return initTypewriter( wrapper, track, settings );
	}
	if ( ! track || ! SwiperClass ) {
		return () => {};
	}

	const prevEl = wrapper.querySelector( '.gslider-news-ticker-prev' );
	const nextEl = wrapper.querySelector( '.gslider-news-ticker-next' );
	const toggle = wrapper.querySelector( '.gslider-news-ticker-toggle' );
	const baseSpeed = settings.speed;

	const swiper = new SwiperClass( track, {
		...CONTAINER_CLASSES,
		...settings,
		// The buttons carry their own chevron svg, so no injected icon.
		navigation:
			prevEl || nextEl ? { prevEl, nextEl, addIcons: false } : false,
		// Swiper's a11y module labels the buttons; keep the translated labels.
		a11y: {
			prevSlideMessage: prevEl?.getAttribute( 'aria-label' ) || '',
			nextSlideMessage: nextEl?.getAttribute( 'aria-label' ) || '',
		},
	} );

	let paused = false;
	const render = () => {
		wrapper.classList.toggle( 'is-paused', paused );
		toggle?.setAttribute(
			'aria-label',
			paused ? toggle.dataset.labelPlay : toggle.dataset.labelPause
		);
	};
	const pause = () => {
		paused = true;
		swiper.autoplay?.stop();
		render();
	};
	const play = () => {
		paused = false;
		render();
		if ( swiper.params.autoplay && swiper.autoplay ) {
			// A hover pause may have left this set, which would block the start.
			swiper.autoplay.paused = false;
			swiper.autoplay.start();
		}
	};

	const onToggle = () => ( paused ? play() : pause() );
	toggle?.addEventListener( 'click', onToggle );

	const resume = () => {
		const { autoplay } = swiper;
		if ( autoplay && ! autoplay.resume ) {
			// An older Swiper only has the step that ends its own pause.
			autoplay.paused = false;
			autoplay.run?.();
			return;
		}
		autoplay?.resume();
	};

	// Hold the ticker while a headline has keyboard focus.
	const onFocusIn = () => {
		if ( ! paused && swiper.autoplay?.running ) {
			swiper.autoplay.pause();
		}
	};
	const onFocusOut = ( event ) => {
		if ( ! track.contains( event.relatedTarget ) && ! paused ) {
			resume();
		}
	};
	track.addEventListener( 'focusin', onFocusIn );
	track.addEventListener( 'focusout', onFocusOut );

	syncFocusableHeadlines( swiper );
	swiper.on( 'slideChange', () => syncFocusableHeadlines( swiper ) );

	const applyReducedMotion = ( reduceMotion ) => {
		swiper.params.speed = reduceMotion ? 0 : baseSpeed;
		if ( reduceMotion ) {
			pause();
		}
	};
	applyReducedMotion( prefersReducedMotion() );
	const stopWatchingMotion = onReducedMotionChange( applyReducedMotion );

	return () => {
		stopWatchingMotion();
		toggle?.removeEventListener( 'click', onToggle );
		track.removeEventListener( 'focusin', onFocusIn );
		track.removeEventListener( 'focusout', onFocusOut );
		if ( ! swiper.destroyed ) {
			swiper.destroy( true, true );
		}
		wrapper.classList.remove( 'is-paused' );
	};
};

export default initNewsTicker;
