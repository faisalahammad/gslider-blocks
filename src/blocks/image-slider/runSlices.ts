/* eslint-disable import/no-unresolved */
/**
 * The effect Slices, on the page and in the editor.
 *
 * Swiper counts the slides, moves with the finger and loops. Its row stays where
 * it is: the slides lie on top of each other, and each is cut to the parts of the
 * panels where it shows. slices.ts has the shape.
 */
import { BEHIND } from '@Carousel/focusHold';
import type { Swiper, SwiperOptions } from 'swiper/types';
import announceEnd from './announceEnd';
import { slicePanels, slicePath, SLICES, SLICES_CLASS } from './slices';

/** A text below or beside the picture is not cut. */
const TEXT_OUTSIDE = '[class*="is-caption-below"], [class*="is-caption-split"]';

/**
 * The settings of a slider with the effect. They are not saved. Call it after
 * withSlideEffect(), which gives a slider with several columns the effect Slide.
 *
 * @param settings Swiper settings.
 * @return The same object for any other slider.
 */
export const withRunningSlices = < Settings extends SwiperOptions >(
	settings: Settings
): Settings =>
	( settings.effect as string | undefined ) === SLICES
		? { ...settings, effect: 'slide', virtualTranslate: true }
		: settings;

/**
 * Starts at once and comes to rest slowly.
 * @param time
 */
const ease = ( time: number ) =>
	time + 0.6 * ( 1 - ( 1 - time ) ** 2.6 - time );

/**
 * Cut the slides and move them with the Swiper. Call it right after the Swiper is
 * created. It ends with the Swiper.
 *
 * @param swiper Swiper with the settings of withRunningSlices().
 */
export const bindSlices = ( swiper: Swiper ) => {
	const { el, wrapperEl } = swiper;
	const wrapper = el.closest( `.${ SLICES_CLASS }` );
	if ( ! wrapper || ! swiper.slides.length ) {
		return;
	}
	const view = el.ownerDocument.defaultView!;
	const cut = new Set< HTMLElement >();
	let time = 0;
	let isLooping = false;
	let frame = 0;
	let end = () => {};
	// Slides that the picture on the screen is away from the one of Swiper.
	let lag = 0;
	// After a jump over several slides: the slide it comes from, and the place
	// where it lies, counted from the new one.
	let from: { slide: HTMLElement; at: number } | null = null;

	const sizeOf = () => ( swiper.slidesSizesGrid as number[] )[ 0 ];
	/** The place in Swiper's row. */
	const target = () =>
		( ( swiper.rtlTranslate ? 1 : -1 ) * swiper.translate ) / sizeOf();
	let last = sizeOf() ? target() : 0;
	const isTouched = () => !! swiper.touchEventsData?.isTouched;

	const boxOf = ( slide: HTMLElement ) =>
		wrapper.matches( TEXT_OUTSIDE )
			? slide.querySelector< HTMLElement >( '.gslider-image-item' ) ??
			  slide
			: slide;

	const draw = () => {
		if ( ! sizeOf() ) {
			return;
		}
		const slides = Array.from( swiper.slides ) as HTMLElement[];
		const at = target() + lag;
		// Not a hair before a slide that is there.
		const base = Math.floor( at + 1e-4 );
		const moved = Math.max( 0, at - base );
		const active = Math.round( target() );
		const slideAt = ( place: number ) =>
			from && place === active + from.at ? from.slide : slides[ place ];
		const old = slideAt( base );
		const next = moved > 1e-3 ? slideAt( base + 1 ) : undefined;
		// Read all first.
		const boxes = [ old, next ].map( ( slide ) => {
			const box = slide && boxOf( slide );
			return (
				box && {
					box,
					width: box.offsetWidth,
					height: box.offsetHeight,
				}
			);
		} );
		slides.forEach( ( slide ) => {
			slide.style.visibility =
				slide === old || slide === next ? '' : 'hidden';
			// Tab and screen readers get the active one alone.
			if ( slide === slides[ active ] ) {
				slide.removeAttribute( BEHIND );
			} else {
				slide.setAttribute( BEHIND, '' );
			}
		} );
		boxes.forEach( ( measured, index ) => {
			if ( ! measured?.width || ! measured.height ) {
				return;
			}
			const { box, width, height } = measured;
			const path = slicePath(
				slicePanels( width ),
				width,
				height,
				moved,
				index === 1,
				!! swiper.rtl
			);
			box.style.clipPath = path ? `path("${ path }")` : 'inset(50%)';
			cut.add( box );
		} );
	};

	const stop = () => view.cancelAnimationFrame( frame );

	const run = ( duration: number ) => {
		stop();
		const start = view.performance.now();
		const first = lag;
		const step = ( now: number ) => {
			const part = Math.min( 1, Math.max( 0, now - start ) / duration );
			lag = first * ( 1 - ease( part ) );
			if ( part === 1 ) {
				lag = 0;
				from = null;
			} else {
				frame = view.requestAnimationFrame( step );
			}
			draw();
		};
		frame = view.requestAnimationFrame( step );
		draw();
	};

	const place = () => {
		if ( ! sizeOf() ) {
			return;
		}
		const now = target();
		if ( isLooping ) {
			// The same slide has another number.
			last = now;
			draw();
			return;
		}
		lag += last - now;
		last = now;
		if ( time > 0 && Math.abs( lag ) > 1e-3 ) {
			if ( Math.abs( lag ) >= 1.999 ) {
				// Not through all the pictures between them.
				const side = Math.sign( lag );
				const shown = now + lag;
				const near =
					side > 0 ? Math.floor( shown ) : Math.ceil( shown );
				const slide = swiper.slides[ near ] as HTMLElement | undefined;
				from = slide ? { slide, at: side } : null;
				lag = side;
			}
			run( time );
		} else {
			stop();
			lag = 0;
			from = null;
			draw();
		}
	};

	// An older Swiper does not pass itself first.
	const setTime = ( ...args: unknown[] ) => {
		if ( isLooping ) {
			return;
		}
		time = Number(
			args.find( ( value ) => typeof value === 'number' ) ?? 0
		);
		end();
		end = announceEnd( wrapperEl, time );
		if ( ! time ) {
			stop();
			// A finger stops the picture where it is.
			if ( lag && ! isTouched() ) {
				lag = 0;
				from = null;
				draw();
			}
		}
	};

	draw();
	// A finger takes the picture where it is, also while it moves.
	const { getTranslate } = swiper;
	swiper.getTranslate = () =>
		getTranslate.call( swiper ) - ( lag ? lag * sizeOf() : 0 );
	swiper.on( 'setTranslate', place );
	swiper.on( 'setTransition', setTime );
	swiper.on( 'beforeLoopFix', () => {
		isLooping = true;
	} );
	swiper.on( 'loopFix', () => {
		last = target();
		draw();
		isLooping = false;
	} );
	// A short touch ends before Swiper moves a slide. The picture goes on.
	swiper.on( 'touchEnd', () =>
		queueMicrotask( () => {
			if ( lag && ! time && ! swiper.destroyed && ! isTouched() ) {
				run( Number( swiper.params.speed ) || 1 );
			}
		} )
	);
	const resize = () => {
		last = sizeOf() ? target() : last;
		draw();
	};
	swiper.on( 'resize', resize );
	// Pictures and fonts that come later make the slides higher.
	const observer = new view.ResizeObserver( () => draw() );
	observer.observe( wrapperEl );
	swiper.on( 'destroy', () => {
		stop();
		end();
		observer.disconnect();
		cut.forEach( ( { style } ) => style.removeProperty( 'clip-path' ) );
		( Array.from( swiper.slides ?? [] ) as HTMLElement[] ).forEach(
			( slide ) => {
				slide.style.removeProperty( 'visibility' );
				slide.removeAttribute( BEHIND );
			}
		);
	} );
};
