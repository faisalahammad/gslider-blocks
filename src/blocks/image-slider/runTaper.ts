/* eslint-disable import/no-unresolved */
/**
 * The effect Taper, on the page and in the editor.
 *
 * Swiper counts the slides, moves with the finger and loops, and its row stays
 * where it is. The whole row here follows from one number, the place in front. So
 * a press, a finger and autoplay move it the same way, and the gaps stay the same.
 * A frame changes transforms and clip paths, and no layout.
 */
import { BEHIND } from '@Carousel/focusHold';
import { originalSlides } from '@Carousel/marqueeFill';
import type { Swiper, SwiperOptions } from 'swiper/types';
import announceEnd from './announceEnd';
import {
	heldPlace,
	nextPlace,
	TAPER,
	TAPER_CLASS,
	taperPlace,
	taperRow,
	taperSize,
	textShare,
	textShift,
} from './taper';
import type { TaperRow } from './taper';

const BOX = '.gslider-image-slider-content-wrapper';
const ITEM = '.gslider-image-item';
const TEXT = '.gslider-image-slider-caption';

/** On the row while the pictures move. */
const MOVING = 'is-taper-moving';

/** On the block: the kind of row, see taperSize(). */
const SIZE = 'data-taper';

/** After a finger the rest of the way takes this share of the time. */
const RELEASE = 0.55;

/**
 * The pace of a move: it starts softly and has a long end.
 *
 * @param share Part of the time.
 */
const pace = ( share: number ) =>
	( ( share < 0.5 ? 4 * share ** 3 : 1 - ( 2 - 2 * share ) ** 3 / 2 ) +
		1 -
		( 1 - share ) ** 4 ) /
	2;

/**
 * The pace after a finger, which has started already.
 *
 * @param share Part of the time.
 */
const release = ( share: number ) => 1 - ( 1 - share ) ** 3;

/** The number of columns, which Swiper takes along for each device. */
type TaperOptions = SwiperOptions & { taperColumns?: number };

/**
 * The settings of a slider with such a row. They are not saved.
 *
 * @param settings Swiper settings.
 * @return The same object for any other slider.
 */
export const withRunningTaper = < Settings extends SwiperOptions >(
	settings: Settings
): Settings => {
	if ( ( settings.effect as string | undefined ) !== TAPER ) {
		return settings;
	}
	const adjust = ( params: SwiperOptions ): TaperOptions => {
		const { grid, ...others } = params;
		const columns = Math.round( Number( params.slidesPerView ) ) || 1;
		return {
			...others,
			taperColumns: columns,
			slidesPerGroup: 1,
			// How far a finger goes for one picture: as far as the front one is
			// wide. The loop of few columns has too few slides for it.
			slidesPerView: columns > 2 ? 1.7 : 1,
		};
	};
	return {
		...settings,
		...adjust( settings ),
		effect: 'slide',
		breakpoints: Object.fromEntries(
			Object.entries( settings.breakpoints ?? {} ).map(
				( [ width, params ] ) => [ width, adjust( params ) ]
			)
		),
		// So that each slide has a place of its own, also the last one.
		centeredSlides: true,
		virtualTranslate: true,
		slideToClickedSlide: true,
		maxBackfaceHiddenSlides: 0,
	};
};

/** A slide, and its place in a row that goes around. */
interface Picture {
	slide: HTMLElement;
	item: HTMLElement;
	text: HTMLElement | null;
	index: number;
}

/** A move that runs by itself. */
interface Move {
	from: number;
	to: number;
	start: number;
	time: number;
	ease: ( share: number ) => number;
}

/**
 * Set the slides in the row and move them with the Swiper. Call it right after
 * the Swiper is created. It ends with the Swiper.
 *
 * @param swiper Swiper with the settings of withRunningTaper().
 */
export const bindTaper = ( swiper: Swiper ) => {
	const { el, wrapperEl } = swiper;
	const block = el.closest< HTMLElement >( `.${ TAPER_CLASS }` );
	if ( ! block || ! swiper.slides.length ) {
		return;
	}
	const view = el.ownerDocument.defaultView!;
	const isRtl = !! swiper.rtlTranslate;
	const direction = isRtl ? -1 : 1;
	// The stylesheet shows and hides those.
	const isOnHover = block.classList.contains( 'is-caption-hover' );
	const pictures = ( Array.from( swiper.slides ) as HTMLElement[] ).flatMap(
		( slide, order ): Picture[] => {
			const item = slide.querySelector< HTMLElement >( ITEM );
			return item
				? [
						{
							slide,
							item,
							text: slide.querySelector< HTMLElement >( TEXT ),
							index: order,
						},
				  ]
				: [];
		}
	);
	const count = pictures.length;
	const originals = originalSlides( wrapperEl ).length;
	let row: TaperRow | null = null;
	let height = 0;
	let radii: string[] = [];
	/** Whether the text stands beside or below the picture, and not on it. */
	let isBeside = false;
	let isSmall = false;
	/**
	 * The place in front that the visitor sees. In a loop it goes on past the last
	 * slide, so that no step goes backward through all of them.
	 */
	let shown = 0;
	/** What to add to a place of Swiper to get one like that. */
	let base = 0;
	let target = 0;
	let isLooping = false;
	let isPressed = false;
	let isDragged = false;
	/** A finger holds the row, or a short touch has just left it. */
	let isHeld = false;
	let end = () => {};
	let time = 0;
	let frame = 0;
	let move: Move | null = null;

	const now = () => view.performance.now();
	const isTouched = () => !! swiper.touchEventsData?.isTouched;
	const loops = () => !! swiper.params.loop;

	/** The size of a slide of Swiper's own row, with the gap. */
	const step = () =>
		( swiper.slidesSizesGrid as number[] )[ 0 ] +
		( Number( swiper.params.spaceBetween ) || 0 );

	/** The place of the front in Swiper's row, which has it in the middle. */
	const placeInRow = () => {
		const room =
			wrapperEl.clientWidth - ( swiper.slidesSizesGrid as number[] )[ 0 ];
		const place = ( direction * -swiper.translate + room / 2 ) / step();
		// Swiper rounds.
		return Math.abs( place - Math.round( place ) ) < 0.005
			? Math.round( place )
			: place;
	};

	/** A slide can change places with its copy, so the order is read again. */
	const findPlaces = () => {
		const order = Array.from( swiper.slides ) as HTMLElement[];
		pictures.forEach( ( picture ) => {
			picture.index =
				( ( ( order.indexOf( picture.slide ) + base ) % count ) +
					count ) %
				count;
		} );
	};

	/** A loop has sorted the slides. The same one stays in front. */
	const findBase = () => {
		const first = pictures.find(
			( { slide } ) => slide === swiper.slides[ 0 ]
		);
		const order = first?.index ?? 0;
		base =
			order +
			count * Math.round( ( target - placeInRow() - order ) / count );
	};

	/**
	 * Measure the row. The settings of the block give the front one its height.
	 *
	 * @return Whether it has a size.
	 */
	const measure = () => {
		const width = wrapperEl.clientWidth;
		if ( ! width || ! ( swiper.slidesSizesGrid as number[] )[ 0 ] ) {
			return false;
		}
		const size = taperSize( width );
		block.setAttribute( SIZE, size );
		row = taperRow(
			( swiper.params as TaperOptions ).taperColumns ?? 1,
			loops() ? Math.min( originals, count - 1 ) : count,
			width,
			Number( swiper.params.spaceBetween ) || 0
		);
		wrapperEl.style.setProperty(
			'--gslider-taper-front',
			`${ row.front }px`
		);
		wrapperEl.style.setProperty( '--gslider-taper-gap', `${ row.gap }px` );
		height = pictures[ 0 ].item.offsetHeight;
		if ( ! height ) {
			return false;
		}
		block.style.setProperty( '--gslider-taper-height', `${ height }px` );
		// For what stands in a corner of the row.
		const side = isRtl
			? el.offsetLeft
			: block.clientWidth - el.offsetLeft - el.offsetWidth;
		block.style.setProperty( '--gslider-taper-top', `${ el.offsetTop }px` );
		block.style.setProperty( '--gslider-taper-side', `${ side }px` );
		isSmall = size === 'small';
		isBeside = block.matches( '.is-caption-below, .is-caption-split' );
		pictures.forEach( ( { text } ) => {
			if ( text ) {
				// What scrolls is a stop of the keyboard, so only a long text does.
				text.style.overflow = '';
				if ( text.scrollHeight <= text.clientHeight + 12 ) {
					text.style.overflow = 'visible';
				}
			}
		} );
		const box = pictures[ 0 ].slide.querySelector( BOX );
		const style = box && view.getComputedStyle( box );
		radii = [
			style?.borderTopLeftRadius,
			style?.borderTopRightRadius,
			style?.borderBottomRightRadius,
			style?.borderBottomLeftRadius,
		].map( ( radius ) => ( radius || '0px' ).split( ' ' )[ 0 ] );
		return true;
	};

	const px = ( value: number ) => `${ value.toFixed( 2 ) }px`;

	/** Draw the row with the place in front that shows now. */
	const paint = () => {
		if ( ! row ) {
			return;
		}
		const { front } = row;
		pictures.forEach( ( { slide, item, text, index } ) => {
			const at = loops()
				? nextPlace( index - shown, count )
				: index - shown;
			const place = taperPlace( row!, at );
			item.style.visibility = place ? '' : 'hidden';
			// The one that leaves is behind the one that comes.
			slide.style.zIndex = at < 0 ? '0' : '1';
			if ( text ) {
				// On a long way the texts between do not flash.
				const isMeant =
					! move ||
					[ move.from, move.to ].some(
						( stop ) => Math.abs( shown + at - stop ) < 0.5
					);
				const share = place && isMeant ? textShare( at ) : 0;
				text.style.visibility = share ? 'visible' : 'hidden';
				text.style.opacity = isOnHover ? '' : share.toFixed( 3 );
				let x = 0;
				if ( isBeside && place ) {
					x = isSmall ? -place.start : textShift( row!, at );
				}
				text.style.translate = px( direction * x );
			}
			if ( ! place ) {
				return;
			}
			const { start, width, height: part } = place;
			slide.style.transform = `translate3d(${ px(
				direction * start
			) }, 0, 0)`;
			// The middle of the front picture shows, and is never stretched.
			const side = Math.max( ( front - width / part ) / 2, 0 );
			item.style.translate = px( ( direction * ( width - front ) ) / 2 );
			item.style.scale = part.toFixed( 5 );
			item.style.clipPath = `inset(0 ${ px( side ) } round ${ radii
				.map(
					( radius ) => `calc(${ radius } / ${ part.toFixed( 4 ) })`
				)
				.join( ' ' ) })`;
		} );
	};

	/** Tab and screen readers get the front one alone. */
	const mark = () => {
		const front = Math.round( target );
		pictures.forEach( ( { slide, index } ) => {
			const at = loops()
				? nextPlace( index - front, count )
				: index - front;
			if ( at === 0 ) {
				slide.removeAttribute( BEHIND );
			} else {
				slide.setAttribute( BEHIND, 'near' );
			}
		} );
	};

	/** The pictures are in their places. */
	const rest = () => {
		view.cancelAnimationFrame( frame );
		move = null;
		isDragged = false;
		isHeld = false;
		shown = target;
		paint();
		wrapperEl.classList.remove( MOVING );
		pictures.forEach( ( { item, index } ) => {
			const at = loops()
				? nextPlace( index - shown, count )
				: index - shown;
			// The ones that come next are there in time.
			if ( at <= row!.count + 1 ) {
				item.querySelectorAll< HTMLImageElement >(
					'img[loading="lazy"]'
				).forEach( ( image ) =>
					image.setAttribute( 'loading', 'eager' )
				);
			}
		} );
	};

	/** One moment of a move. */
	const next = () => {
		if ( ! move ) {
			return;
		}
		const { ease, from, start: begin, time: length, to } = move;
		const share = Math.min( Math.max( ( now() - begin ) / length, 0 ), 1 );
		shown = from + ( to - from ) * ease( share );
		if ( share < 1 ) {
			paint();
			frame = view.requestAnimationFrame( next );
		} else {
			rest();
		}
	};

	/**
	 * Move from what shows now to the place of Swiper.
	 *
	 * @param length Time in milliseconds.
	 */
	const start = ( length: number ) => {
		view.cancelAnimationFrame( frame );
		// All pictures in view come after the front one. Swiper can have a pressed
		// one before it, in a loop.
		if ( isPressed && loops() && target < shown ) {
			base += count;
			target += count;
		}
		isPressed = false;
		move = {
			from: shown,
			to: target,
			start: now(),
			time: length,
			ease: isDragged || isHeld ? release : pace,
		};
		isDragged = false;
		isHeld = false;
		wrapperEl.classList.add( MOVING );
		next();
	};

	const draw = () => {
		if ( isLooping || ( ! row && ! measure() ) ) {
			return;
		}
		const before = target;
		target = placeInRow() + base;
		findPlaces();
		mark();
		if ( time ) {
			if ( ! move || Math.abs( move.to - target ) > 0.005 ) {
				start( time );
			}
			return;
		}
		if ( ! isTouched() ) {
			// Only a loop sorted its slides. The move goes on.
			if ( ! move || Math.abs( before - target ) > 0.005 ) {
				rest();
			}
			return;
		}
		view.cancelAnimationFrame( frame );
		move = null;
		isDragged = true;
		wrapperEl.classList.add( MOVING );
		shown = loops() ? target : heldPlace( target, count - 1 );
		paint();
	};

	// An older Swiper does not pass itself first.
	const setTime = ( ...args: unknown[] ) => {
		if ( isLooping ) {
			return;
		}
		const duration = Number(
			args.find( ( value ) => typeof value === 'number' ) ?? 0
		);
		end();
		time = duration && isDragged ? duration * RELEASE : duration;
		end = announceEnd( wrapperEl, time );
		// A finger takes the row where it is.
		if ( ! time && move && isTouched() ) {
			next();
			view.cancelAnimationFrame( frame );
			move = null;
			isHeld = true;
		}
	};

	// A short touch ends before Swiper moves a slide. The row goes on to its place.
	const goOn = () => {
		if (
			row &&
			! move &&
			( isHeld || isDragged ) &&
			! swiper.destroyed &&
			! isTouched()
		) {
			start( ( Number( swiper.params.speed ) || 1 ) * RELEASE );
		}
	};

	const fit = () => {
		if ( swiper.destroyed || ! measure() ) {
			return;
		}
		if ( ! move && ! isTouched() ) {
			base = 0;
			target = placeInRow();
			findPlaces();
			mark();
			rest();
			return;
		}
		paint();
	};

	const onPress = ( { target: pressed }: Event ) => {
		isPressed = pictures.some(
			( { slide, item } ) =>
				! slide.classList.contains( 'swiper-slide-active' ) &&
				item.contains( pressed as Node )
		);
	};

	draw();
	const getTranslate = swiper.getTranslate;
	swiper.getTranslate = () =>
		getTranslate.call( swiper ) +
		( move || isHeld ? ( target - shown ) * step() : 0 );
	swiper.on( 'setTranslate', draw );
	swiper.on( 'beforeLoopFix', () => {
		findPlaces();
		isLooping = true;
	} );
	swiper.on( 'loopFix', () => {
		isLooping = false;
		findBase();
		draw();
	} );
	swiper.on( 'setTransition', setTime );
	swiper.on( 'touchEnd', () => queueMicrotask( goOn ) );
	swiper.on( 'resize', fit );
	view.addEventListener( 'resize', fit );
	wrapperEl.addEventListener( 'click', onPress, true );
	// A text or an image can get higher later.
	const observer = view.ResizeObserver && new view.ResizeObserver( fit );
	observer?.observe( wrapperEl );
	swiper.on( 'destroy', () => {
		end();
		view.cancelAnimationFrame( frame );
		move = null;
		view.removeEventListener( 'resize', fit );
		wrapperEl.removeEventListener( 'click', onPress, true );
		observer?.disconnect();
		wrapperEl.classList.remove( MOVING );
		block.removeAttribute( SIZE );
		[ 'height', 'top', 'side' ].forEach( ( name ) =>
			block.style.removeProperty( `--gslider-taper-${ name }` )
		);
		[ 'front', 'gap' ].forEach( ( name ) =>
			wrapperEl.style.removeProperty( `--gslider-taper-${ name }` )
		);
		pictures.forEach( ( { slide, item, text } ) => {
			slide.removeAttribute( BEHIND );
			[ 'transform', 'z-index' ].forEach( ( name ) =>
				slide.style.removeProperty( name )
			);
			[ 'translate', 'scale', 'clip-path', 'visibility' ].forEach(
				( name ) => item.style.removeProperty( name )
			);
			[ 'translate', 'opacity', 'overflow', 'visibility' ].forEach(
				( name ) => text?.style.removeProperty( name )
			);
		} );
	} );
};
