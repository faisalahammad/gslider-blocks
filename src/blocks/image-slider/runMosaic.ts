/* eslint-disable import/no-unresolved */
/**
 * The effect Mosaic, on the page and in the editor.
 *
 * Swiper counts the slides and moves with the finger, and its row stays where it
 * is. Here each picture gets its place on the wall in every frame. The gaps stay
 * the same only when all pictures are drawn from one moment, so these are no CSS
 * transitions. A frame changes transforms and clip paths, and no layout.
 */
import { BEHIND } from '@Carousel/focusHold';
import type { Swiper, SwiperOptions } from 'swiper/types';
import announceEnd from './announceEnd';
import {
	heldWall,
	isAlone,
	isUpper,
	MOSAIC,
	MOSAIC_CLASS,
	mixWalls,
	partnerOf,
	restingWall,
	smallWidth,
	textShare,
	wallAt,
	wallColumns,
	wallGap,
} from './mosaic';
import type { Tile, Wall } from './mosaic';

const BOX = '.gslider-image-slider-content-wrapper';
const ITEM = '.gslider-image-item';
const TEXT = '.gslider-image-slider-caption';

/** On the row while the pictures move. */
const MOVING = 'is-mosaic-moving';

const ROW_PROPERTIES = [
	'--gslider-mosaic-columns',
	'--gslider-mosaic-front',
	'--gslider-mosaic-gap',
	'--gslider-mosaic-text',
];
const ITEM_PROPERTIES = [
	'--gslider-mosaic-media',
	'--gslider-mosaic-media-width',
	'--gslider-mosaic-media-height',
	'--gslider-mosaic-origin',
	'transform-origin',
	'translate',
	'scale',
	'clip-path',
	'visibility',
];

/** After a finger the rest of the way takes this share of the time. */
const RELEASE = 0.55;

const clamp = ( value: number ) => Math.min( Math.max( value, 0 ), 1 );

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
type MosaicOptions = SwiperOptions & { mosaicColumns?: number };

/**
 * The settings of a slider that is a wall. They are not saved.
 *
 * @param settings Swiper settings.
 * @return The same object for any other slider.
 */
export const withRunningMosaic = < Settings extends SwiperOptions >(
	settings: Settings
): Settings => {
	if ( ( settings.effect as string | undefined ) !== MOSAIC ) {
		return settings;
	}
	const { breakpoints, loop, rewind } = settings;
	const adjust = ( params: SwiperOptions ): MosaicOptions => {
		const { grid, loop: _loop, rewind: _rewind, ...others } = params;
		const columns = Number( params.slidesPerView ) || 1;
		return {
			...others,
			mosaicColumns: columns,
			slidesPerGroup: 1,
			// How far a finger goes for one picture: nearly as far as it grows.
			slidesPerView: 1.2 + 0.2 * Math.min( columns, 6 ),
		};
	};
	return {
		...settings,
		...adjust( settings ),
		effect: 'slide',
		loop: false,
		rewind: !! ( loop || rewind ),
		breakpoints: Object.fromEntries(
			Object.entries( breakpoints ?? {} ).map( ( [ width, params ] ) => [
				width,
				adjust( params ),
			] )
		),
		// So that each slide has a place of its own, also the last one.
		centeredSlides: true,
		virtualTranslate: true,
		slideToClickedSlide: true,
		maxBackfaceHiddenSlides: 0,
	};
};

/** A slide with what does not change while it moves. */
interface Picture {
	slide: HTMLElement;
	item: HTMLElement;
	text: HTMLElement | null;
	/** Whether the text stands on the picture. */
	isOnPicture: boolean;
	/** Size of the picture in front. */
	width: number;
	height: number;
	/** Size of the whole image, of which that is a part, and the part before it. */
	fullWidth: number;
	fullHeight: number;
	before: number;
	above: number;
	/** The part of what is cut off that is before and above the rest. */
	focus: [ number, number ];
}

/** A move that runs by itself. */
interface Move {
	tiles: Tile[];
	texts: number[];
	from: number;
	to: number;
	start: number;
	time: number;
	ease: ( share: number ) => number;
}

/**
 * Hang the slides on the wall and move them with the Swiper. Call it right after
 * the Swiper is created. It ends with the Swiper.
 *
 * @param swiper Swiper with the settings of withRunningMosaic().
 */
export const bindMosaic = ( swiper: Swiper ) => {
	const { el, wrapperEl } = swiper;
	if ( ! el.closest( `.${ MOSAIC_CLASS }` ) || ! swiper.slides.length ) {
		return;
	}
	const view = el.ownerDocument.defaultView!;
	const isRtl = !! swiper.rtlTranslate;
	const direction = isRtl ? -1 : 1;
	// The stylesheet shows and hides those.
	const isOnHover = !! el.closest( '.is-caption-hover' );
	let pictures: Picture[] = [];
	let last = 0;
	let radii: number[] = [];
	let wall: Wall | null = null;
	let measured = '';
	/** Width of a column without the front, on average. */
	let small = 0;
	let resting: ( index: number ) => Tile[] = () => [];
	// What the visitor sees.
	let tiles: Tile[] = [];
	let texts: number[] = [];
	/** The place in front the last time that no move ran. */
	let drawn = 0;
	let end = () => {};
	let time = 0;
	let frame = 0;
	let move: Move | null = null;
	/** The wall that a finger has taken on its way. */
	let taken: { tiles: Tile[]; texts: number[]; place: number } | null = null;
	let isDragged = false;

	const now = () => view.performance.now();
	const isTouched = () => !! swiper.touchEventsData?.isTouched;

	/** The size of a slide of Swiper's own row, with the gap. */
	const step = () =>
		( swiper.slidesSizesGrid as number[] )[ 0 ] +
		( Number( swiper.params.spaceBetween ) || 0 );

	/**
	 * The place of the front in Swiper's row, which has it in the middle.
	 * @param translate
	 */
	const placeOf = ( translate: number ) => {
		const room =
			wrapperEl.clientWidth - ( swiper.slidesSizesGrid as number[] )[ 0 ];
		const place = ( direction * -translate + room / 2 ) / step();
		// Swiper rounds.
		return Math.abs( place - Math.round( place ) ) < 0.005
			? Math.round( place )
			: place;
	};

	/** The place that the visitor sees in front, also while it moves. */
	const shownPlace = () => {
		if ( move ) {
			const { ease, from, start, time: length, to } = move;
			return (
				from +
				( to - from ) * ease( clamp( ( now() - start ) / length ) )
			);
		}
		return drawn;
	};

	/**
	 * Fit an image around its picture in front, which shows a part of it.
	 *
	 * @param picture One of them.
	 */
	const fitImage = ( picture: Picture ) => {
		const { item, width, height } = picture;
		const image = item.querySelector( 'img' );
		// A player needs its whole box.
		const ratio =
			( ! item.querySelector( '.gslider-embed-video' ) &&
				image?.naturalHeight &&
				image.naturalWidth / image.naturalHeight ) ||
			width / height;
		const [ left, top ] = (
			( image && view.getComputedStyle( image ).objectPosition ) ||
			''
		)
			.split( ' ' )
			.map( ( part ) =>
				/^[\d.]+%$/.test( part ) ? parseFloat( part ) / 100 : 0.5
			);
		const x = left ?? 0.5;
		const y = top ?? 0.5;
		picture.fullWidth = Math.max( width, height * ratio );
		picture.fullHeight = picture.fullWidth / ratio;
		picture.focus = [ isRtl ? 1 - x : x, y ];
		const wide = picture.fullWidth - width;
		const high = picture.fullHeight - height;
		picture.before = wide * picture.focus[ 0 ];
		picture.above = high * y;
		(
			[
				[ '', `${ -high * y }px auto auto ${ -wide * x }px` ],
				[ '-width', `${ picture.fullWidth }px` ],
				[ '-height', `${ picture.fullHeight }px` ],
			] as const
		 ).forEach( ( [ name, value ] ) =>
			item.style.setProperty( `--gslider-mosaic-media${ name }`, value )
		);
	};

	/**
	 * Measure the wall. The stylesheet sets its height and that of the front.
	 *
	 * @return Whether it has a size.
	 */
	const measure = () => {
		const slides = Array.from( swiper.slides ) as HTMLElement[];
		const count = slides.length;
		const width = wrapperEl.clientWidth;
		last = count - 1;
		if ( ! width || ! ( swiper.slidesSizesGrid as number[] )[ 0 ] ) {
			return false;
		}
		const chosen =
			( swiper.params as MosaicOptions ).mosaicColumns ||
			Number( swiper.params.slidesPerView ) ||
			1;
		const gap = wallGap( Number( swiper.params.spaceBetween ) || 0, width );
		const columns = wallColumns( chosen, width, count );
		small = smallWidth( { width, columns, count, chosen } );
		const front = width - ( columns - 1 ) * ( small + gap );
		const set = ( name: string, value: string ) =>
			wrapperEl.style.setProperty( `--gslider-mosaic-${ name }`, value );
		// Few pictures make the front wider, and not higher.
		set( 'columns', String( wallColumns( chosen, width, 99 ) ) );
		set( 'front', `${ front }px` );
		set( 'gap', `${ gap }px` );
		set( 'text', `${ front - small - gap }px` );
		slides.forEach( ( slide ) =>
			slide.style.removeProperty( '--gslider-mosaic-height' )
		);
		const parts = slides.flatMap( ( slide ) => {
			const item = slide.querySelector< HTMLElement >( ITEM );
			return item
				? [
						{
							slide,
							item,
							text: slide.querySelector< HTMLElement >( TEXT ),
						},
				  ]
				: [];
		} );
		if ( parts.length < count ) {
			return false;
		}
		const height = wrapperEl.clientHeight;
		const high = parts[ 0 ].item.offsetHeight;
		if ( ! high || ( count > 1 && height < high + gap ) ) {
			return false;
		}
		const heights = parts.map( ( { text } ) => {
			if ( text ) {
				// What scrolls is a stop of the keyboard, so only a long text does.
				const isLong = text.scrollHeight > text.clientHeight + 12;
				text.style.overflow = isLong ? '' : 'visible';
			}
			return text?.offsetHeight ?? 0;
		} );
		const isOnPicture = parts.map(
			( { text } ) =>
				!! text && view.getComputedStyle( text ).position === 'absolute'
		);
		const lines = [
			[ 960, 100 ],
			[ 600, 92 ],
			[ 0, 72 ],
		].find( ( [ from ] ) => width >= from )![ 1 ];
		const foot = Math.min(
			Math.max( heights[ last ] + gap, count > 1 ? lines : 0 ),
			height - gap
		);
		const hasText = heights.map(
			( value, index ) => value > 0 && ! isOnPicture[ index ]
		);
		const next: Wall = {
			count,
			columns,
			width,
			height,
			gap,
			front: high,
			texts: hasText,
			foot,
		};
		const box = slides[ 0 ].querySelector( BOX );
		const style = box && view.getComputedStyle( box );
		radii = [
			style?.borderTopLeftRadius,
			style?.borderTopRightRadius,
			style?.borderBottomRightRadius,
			style?.borderBottomLeftRadius,
		].map( ( radius = '' ) => {
			const size = parseFloat( radius ) || 0;
			return radius.split( ' ' )[ 0 ].endsWith( '%' )
				? ( size / 100 ) * Math.min( front, high )
				: size;
		} );
		wall = next;
		const walls = new Map< number, Tile[] >();
		resting = ( index ) => {
			if ( ! walls.has( index ) ) {
				walls.set( index, restingWall( next, small, index ) );
			}
			return walls.get( index )!;
		};
		pictures = parts.map( ( part, index ) => {
			const picture: Picture = {
				...part,
				isOnPicture: isOnPicture[ index ],
				width: front,
				height: isAlone( index, count )
					? resting( index )[ index ].height
					: high,
				fullWidth: 0,
				fullHeight: 0,
				before: 0,
				above: 0,
				focus: [ 0.5, 0.5 ],
			};
			part.item.style.transformOrigin = isRtl ? '100% 0' : '0 0';
			part.slide.style.setProperty(
				'--gslider-mosaic-height',
				`${ picture.height }px`
			);
			return picture;
		} );
		pictures.forEach( fitImage );
		measured = JSON.stringify( [ next, small, radii ] );
		return true;
	};

	/**
	 * How much of a text can show: none on the other picture of its column, which
	 * comes into the corner or leaves it.
	 *
	 * @param wallNow The places of the pictures.
	 * @param index   Place of the picture that has the text.
	 */
	const roomFor = ( wallNow: Tile[], index: number ) => {
		const partner = wallNow[ partnerOf( index ) ];
		if ( ! partner || pictures[ index ].isOnPicture ) {
			return 1;
		}
		const room = pictures[ index ].width - small;
		const free = ( partner.x - wallNow[ index ].x ) / room;
		return clamp( ( free - 0.85 ) / 0.1 );
	};

	/**
	 * Draw one moment.
	 *
	 * @param wallNow The places of the pictures.
	 * @param shares  How much of each text shows.
	 */
	const paint = ( wallNow: Tile[], shares: number[] ) => {
		tiles = wallNow;
		texts = shares;
		const { gap, width: wide } = wall!;
		const px = ( value: number ) => `${ value.toFixed( 2 ) }px`;
		pictures.forEach( ( picture, index ) => {
			const { slide, item, text, isOnPicture } = picture;
			const { x, y, width, height } = wallNow[ index ];
			slide.style.transform = `translate3d(${ px(
				direction * x
			) }, ${ px( y ) }, 0)`;
			const isOut =
				x > wide + 1 || x + width < -1 || width < 0.5 || height < 0.5;
			item.style.visibility = isOut ? 'hidden' : '';

			if ( text ) {
				const share = isOut
					? 0
					: shares[ index ] * roomFor( wallNow, index );
				text.style.visibility = share ? 'visible' : 'hidden';
				text.style.opacity = isOnHover ? '' : share.toFixed( 3 );
				if ( share && isOnPicture ) {
					text.style.translate = `0 ${ px(
						height - picture.height
					) }`;
				} else if ( share ) {
					// Below the upper picture, or above the lower one.
					const isBelow =
						isUpper( index ) || isAlone( index, last + 1 );
					const slip = ( 1 - share ) * 8;
					text.style.translate = isBelow
						? `0 calc(${ px(
								height - picture.height + slip
						  ) } - var(--gslider-mosaic-trim, 0px))`
						: `0 calc(${ px(
								-picture.height - 2 * gap - slip
						  ) } - 100% + var(--gslider-mosaic-trim, 0px))`;
				}
			}
			if ( isOut ) {
				return;
			}
			// The image covers its place, as large as it has to be.
			const scale = Math.max(
				width / picture.fullWidth,
				height / picture.fullHeight
			);
			const [ across, down ] = picture.focus;
			const start =
				( picture.fullWidth - width / scale ) * across - picture.before;
			const top =
				( picture.fullHeight - height / scale ) * down - picture.above;
			const rest = picture.width - start - width / scale;
			const bottom = picture.height - top - height / scale;
			const [ right, left ] = isRtl ? [ start, rest ] : [ rest, start ];
			item.style.translate = `${ px( -direction * start * scale ) } ${ px(
				-top * scale
			) }`;
			item.style.scale = scale.toFixed( 5 );
			item.style.clipPath = `inset(${ [ top, right, bottom, left ]
				.map( px )
				.join( ' ' ) } round ${ radii
				.map( ( radius ) => px( radius / scale ) )
				.join( ' ' ) })`;
		} );
	};

	/** The wall as Swiper has it, under a finger or at rest. */
	const drawPlace = () => {
		const place = placeOf( swiper.translate );
		drawn = place;
		let wallNow = wallAt( place, last, resting );
		let shares = pictures.map( ( _, index ) =>
			place < 0 || place > last
				? Number( index === ( place < 0 ? 0 : last ) )
				: textShare( index - place )
		);
		if ( taken ) {
			const { place: base, texts: before } = taken;
			const hold = clamp( 1 - 2 * Math.abs( place - base ) );
			wallNow = heldWall(
				wallNow,
				taken.tiles,
				wallAt( base, last, resting ),
				place - base
			);
			shares = shares.map( ( share, index ) =>
				clamp(
					share +
						hold * ( before[ index ] - textShare( index - base ) )
				)
			);
		}
		paint( wallNow, shares );
	};

	/** The pictures are in their places. */
	const rest = () => {
		time = 0;
		move = null;
		taken = null;
		isDragged = false;
		view.cancelAnimationFrame( frame );
		drawPlace();
		wrapperEl.classList.remove( MOVING );
		const { width: wide } = wall!;
		pictures.forEach( ( picture, index ) => {
			const { item } = picture;
			const { x, width, height } = tiles[ index ];
			// The ones that come next are there in time.
			if ( x < 1.5 * wide && x + width > -0.5 * wide ) {
				item.querySelectorAll< HTMLImageElement >(
					'img[loading="lazy"]'
				).forEach( ( image ) =>
					image.setAttribute( 'loading', 'eager' )
				);
			}
			if ( ! width || ! height ) {
				return;
			}
			// An image that grows under the pointer grows from what shows of it.
			const scale = Math.max(
				width / picture.fullWidth,
				height / picture.fullHeight
			);
			const middle = [
				[ picture.fullWidth, width ],
				[ picture.fullHeight, height ],
			].map( ( [ full, part ], side ) => {
				const shown = part / scale;
				const at = ( full - shown ) * picture.focus[ side ] + shown / 2;
				return `${ ( isRtl && ! side ? full - at : at ).toFixed(
					1
				) }px`;
			} );
			item.style.setProperty(
				'--gslider-mosaic-origin',
				middle.join( ' ' )
			);
		} );
	};

	/** The moment of a move that is now. */
	const drawMove = () => {
		const {
			ease,
			start,
			texts: before,
			tiles: from,
			time: length,
			to,
		} = move!;
		const share = clamp( ( now() - start ) / length );
		paint(
			mixWalls(
				from,
				wallAt( to, last, resting ),
				share,
				Math.round( to ),
				ease
			),
			before.map( ( old, index ) =>
				index === to
					? Math.max( old, clamp( ( share - 0.4 ) / 0.3 ) )
					: old * clamp( 1 - share / 0.12 )
			)
		);
		return share < 1;
	};

	const next = () => {
		if ( ! move ) {
			return;
		}
		if ( drawMove() ) {
			frame = view.requestAnimationFrame( next );
		} else {
			rest();
		}
	};

	/** Tab and screen readers get the front one alone. */
	const mark = () => {
		const front = Math.min(
			Math.max( Math.round( placeOf( swiper.translate ) ), 0 ),
			last
		);
		pictures.forEach( ( { slide }, index ) => {
			if ( index === front ) {
				slide.removeAttribute( BEHIND );
			} else {
				slide.setAttribute( BEHIND, 'near' );
			}
		} );
	};

	/**
	 * Move from what shows now to the place of Swiper.
	 *
	 * @param length Time in milliseconds.
	 */
	const start = ( length: number ) => {
		const from = shownPlace();
		const wasHeld = isDragged || !! taken;
		view.cancelAnimationFrame( frame );
		move = {
			tiles,
			texts,
			from,
			to: Math.min( Math.max( placeOf( swiper.translate ), 0 ), last ),
			start: now(),
			time: length,
			ease: wasHeld ? release : pace,
		};
		taken = null;
		isDragged = false;
		wrapperEl.classList.add( MOVING );
		next();
	};

	/** Stop the pictures where they are, for the finger. */
	const take = () => {
		const place = shownPlace();
		if ( move ) {
			drawMove();
		}
		view.cancelAnimationFrame( frame );
		move = null;
		isDragged = false;
		drawn = place;
		taken = { tiles, texts, place };
	};

	const draw = () => {
		if ( ! wall && ! measure() ) {
			return;
		}
		mark();
		if ( time ) {
			const to = placeOf( swiper.translate );
			if ( ! move || Math.abs( move.to - to ) > 0.005 ) {
				start( time );
			}
			return;
		}
		if ( ! isTouched() ) {
			rest();
			return;
		}
		view.cancelAnimationFrame( frame );
		move = null;
		isDragged = true;
		wrapperEl.classList.add( MOVING );
		drawPlace();
	};

	// An older Swiper does not pass itself first.
	const setTime = ( ...args: unknown[] ) => {
		const duration = Number(
			args.find( ( value ) => typeof value === 'number' ) ?? 0
		);
		end();
		time = duration && isDragged ? duration * RELEASE : duration;
		end = announceEnd( wrapperEl, time );
		if ( ! time && move && wall ) {
			if ( isTouched() ) {
				take();
			} else {
				rest();
			}
		}
	};

	// A short touch ends before Swiper moves a slide. They go on to their places.
	const goOn = () => {
		if (
			wall &&
			! move &&
			( taken || isDragged ) &&
			! swiper.destroyed &&
			! isTouched()
		) {
			start( ( Number( swiper.params.speed ) || 1 ) * RELEASE );
		}
	};

	/** Measure again. A move that runs ends at once when the wall is another. */
	const fit = () => {
		const before = measured;
		if ( swiper.destroyed || ! measure() || measured === before ) {
			return;
		}
		end();
		time = 0;
		mark();
		rest();
	};

	draw();
	// A finger takes the pictures where they are, also while they move.
	const getTranslate = swiper.getTranslate;
	swiper.getTranslate = () =>
		getTranslate.call( swiper ) +
		( wall && ( move || taken )
			? ( placeOf( swiper.translate ) - shownPlace() ) * step()
			: 0 );
	swiper.on( 'setTranslate', draw );
	swiper.on( 'setTransition', setTime );
	swiper.on( 'touchEnd', () => queueMicrotask( goOn ) );
	swiper.on( 'resize', fit );
	view.addEventListener( 'resize', fit );
	// The size of an image that loads late.
	const onLoad = ( { target }: Event ) => {
		const picture = pictures.find( ( { item } ) =>
			item.contains( target as Node )
		);
		if ( picture && wall && ( target as Element ).matches( 'img' ) ) {
			fitImage( picture );
			paint( tiles, texts );
			if ( ! move && ! taken && ! isDragged ) {
				rest();
			}
		}
	};
	wrapperEl.addEventListener( 'load', onLoad, true );
	// A text can get higher later, as with its own font.
	const observer = view.ResizeObserver && new view.ResizeObserver( fit );
	observer?.observe( wrapperEl );
	swiper.on( 'destroy', () => {
		end();
		view.cancelAnimationFrame( frame );
		move = null;
		view.removeEventListener( 'resize', fit );
		wrapperEl.removeEventListener( 'load', onLoad, true );
		observer?.disconnect();
		wrapperEl.classList.remove( MOVING );
		ROW_PROPERTIES.forEach( ( name ) =>
			wrapperEl.style.removeProperty( name )
		);
		pictures.forEach( ( { item, slide, text } ) => {
			slide.removeAttribute( BEHIND );
			[ 'transform', '--gslider-mosaic-height' ].forEach( ( name ) =>
				slide.style.removeProperty( name )
			);
			ITEM_PROPERTIES.forEach( ( name ) =>
				item.style.removeProperty( name )
			);
			[ 'translate', 'opacity', 'overflow', 'visibility' ].forEach(
				( name ) => text?.style.removeProperty( name )
			);
		} );
	} );
};
