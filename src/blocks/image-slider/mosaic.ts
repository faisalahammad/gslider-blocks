import { autoWidthOf } from '@Carousel/autoWidth';
import type { ImageSliderAttributes } from './types';

/** The effect that sets the slides in one wall, two in each column. */
export const MOSAIC = 'mosaic';

/** The class that asks for it, on the page and in the editor. */
export const MOSAIC_CLASS = 'is-effect-mosaic';

/**
 * Columns that fit into a wall narrower than this. `_mosaic.scss` has the same
 * numbers for the time before the slider runs.
 */
const FITS = [
	{ below: 600, columns: 2 },
	{ below: 960, columns: 3 },
];
const MOST_COLUMNS = 6;

/**
 * The widest gap, as a share of the wall. More would leave the front picture no
 * room between many columns.
 */
const MOST_GAP = 0.04;

/** A column further from the front starts to move a little later. */
const LAG = 0.07;
const MOST_LAGS = 3;

/** What a pull past an end moves at most, as a share of the way back. */
const GIVE = 0.05;

/**
 * Whether the slides are one wall. Call it with the settings the slider runs
 * with, as isRing().
 *
 * @param attributes                Block attributes.
 * @param attributes.carouselEffect
 */
export const isMosaic = ( {
	carouselEffect,
}: Partial< Pick< ImageSliderAttributes, 'carouselEffect' > > ): boolean =>
	carouselEffect === MOSAIC;

/**
 * The settings a wall is saved with. It has a first and a last picture, so it
 * rewinds in place of a loop, moves one picture and rests only on one. The stored
 * settings stay. BlockParser.php has the same rule for the loop.
 *
 * Images of natural width slide, see effectToSave().
 *
 * @param attributes Block attributes, after withRows().
 * @return The same object for any other slider.
 */
export const withMosaic = <
	Attributes extends Partial< ImageSliderAttributes >,
>(
	attributes: Attributes
): Attributes =>
	isMosaic( attributes ) && ! autoWidthOf( attributes.carouselAutoWidth )
		? {
				...attributes,
				centeredSlides: true,
				centerFewSlides: false,
				freeMode: false,
				infiniteLoop: false,
				rewind: !! ( attributes.infiniteLoop || attributes.rewind ),
		  }
		: attributes;

/** A picture on the wall, in pixels from the corner where the wall starts. */
export interface Tile {
	x: number;
	y: number;
	width: number;
	height: number;
}

/** What a wall is made of. */
export interface Wall {
	/** Number of pictures. */
	count: number;
	/** Columns in view. */
	columns: number;
	width: number;
	height: number;
	gap: number;
	/** Height of the picture in front. */
	front: number;
	/** Whether a picture has a text, which needs the corner beside it. */
	texts: boolean[];
	/** Height below an odd last picture in front, for its text and the gap. */
	foot: number;
}

const mix = ( from: number, to: number, share: number ) =>
	from + ( to - from ) * share;

const clamp = ( value: number, from = 0, to = 1 ) =>
	Math.min( Math.max( value, from ), to );

const columnOf = ( index: number ) => Math.floor( index / 2 );

/**
 * The other picture in the column.
 * @param index
 */
export const partnerOf = ( index: number ) =>
	index % 2 ? index - 1 : index + 1;

/**
 * Whether a picture is the upper one. It changes from column to column, so the
 * next picture is always a neighbor.
 *
 * @param index Place of the picture.
 */
export const isUpper = ( index: number ) => columnOf( index ) % 2 === index % 2;

/**
 * Whether a picture has a column alone: the last one of an odd number.
 *
 * @param index Place of the picture.
 * @param count Number of pictures.
 */
export const isAlone = ( index: number, count: number ) =>
	index % 2 === 0 && index === count - 1;

/**
 * The columns in view.
 *
 * @param chosen Columns of the settings.
 * @param width  Width of the wall.
 * @param count  Number of pictures.
 */
export const wallColumns = (
	chosen: number,
	width: number,
	count: number
): number => {
	const fits =
		FITS.find( ( { below } ) => width < below )?.columns ?? MOST_COLUMNS;
	return Math.min(
		Math.max( Math.round( chosen ) || 1, 1 ),
		fits,
		Math.ceil( count / 2 )
	);
};

/**
 * The gap between the pictures. `_mosaic.scss` has the same rule.
 *
 * @param chosen Gap of the settings.
 * @param width  Width of the wall.
 */
export const wallGap = ( chosen: number, width: number ): number =>
	Math.min( chosen, width * MOST_GAP );

/**
 * The width of a column that has not the front, on average. `_mosaic.scss` has
 * the same rule.
 *
 * @param wall         Its measures.
 * @param wall.width
 * @param wall.columns
 * @param wall.count
 * @param wall.chosen
 */
export const smallWidth = ( {
	width,
	columns,
	count,
	chosen,
}: Pick< Wall, 'width' | 'columns' | 'count' > & {
	chosen: number;
} ): number => {
	// Few pictures share the wall with less difference.
	const isFew = Math.ceil( count / 2 ) < wallColumns( chosen, width, 99 );
	const share = Math.max( 0.318 - 0.0415 * columns, 0.09 );
	const fewer = Math.min( Math.max( 0.46 - 0.08 * columns, share ), 0.3 );
	return Math.round( width * ( isFew ? fewer : share ) );
};

/**
 * The widths of all columns while one of them has the front. The others are
 * narrower the further away they are, and those in view fill the wall.
 *
 * @param wall  Its measures.
 * @param small Width of a column without the front, on average.
 * @param slot  Place in view of the column with the front.
 * @param first The first column in view.
 */
const columnWidths = (
	wall: Wall,
	small: number,
	slot: number,
	first: number
) => {
	const { count, columns, width, gap } = wall;
	const front = width - ( columns - 1 ) * ( small + gap );
	const weights = Array.from( { length: columns }, ( _, place ) =>
		place === slot ? 0 : 1 / ( 1 + 0.34 * ( Math.abs( place - slot ) - 1 ) )
	);
	const sum = weights.reduce( ( one, other ) => one + other, 0 );
	const widths = Array.from(
		{ length: Math.ceil( count / 2 ) },
		( _, column ) => {
			const place = column - first;
			if ( place === slot || columns === 1 ) {
				return front;
			}
			const share = weights[ place ] ? weights[ place ] / sum : 0.6;
			return Math.round( small * ( columns - 1 ) * share );
		}
	);
	if ( columns > 1 ) {
		// What the rounding left.
		const last = first + ( slot === columns - 1 ? 0 : columns - 1 );
		widths[ last ] +=
			width -
			( columns - 1 ) * gap -
			widths
				.slice( first, first + columns )
				.reduce( ( one, other ) => one + other, 0 );
	}
	return widths;
};

/**
 * The wall while it rests: the column of the picture in front is wide, and its
 * own half high.
 *
 * @param wall  Its measures.
 * @param small Width of a column without the front, on average.
 * @param index The picture in front.
 */
export const restingWall = (
	wall: Wall,
	small: number,
	index: number
): Tile[] => {
	const { count, columns, height, gap, front, texts, foot } = wall;
	const active = columnOf( index );
	const first = clamp(
		active - ( columns > 2 ? 1 : 0 ),
		0,
		Math.ceil( count / 2 ) - columns
	);
	const widths = columnWidths( wall, small, active - first, first );
	const both = height - gap;
	const tiles: Tile[] = [];
	let x = 0;
	for ( let column = 0; column < first; column++ ) {
		x -= widths[ column ] + gap;
	}
	widths.forEach( ( width, column ) => {
		const steps = Math.abs( column - active );
		let upper;
		if ( ! steps ) {
			upper = isUpper( index ) ? front : both - front;
		} else if ( steps % 2 ) {
			upper = Math.round( both * ( isUpper( index ) ? 0.4 : 0.6 ) );
		} else {
			upper = Math.round( both * ( isUpper( index ) ? 0.58 : 0.42 ) );
		}
		[ 2 * column, 2 * column + 1 ].forEach( ( place ) => {
			if ( place >= count ) {
				return;
			}
			if ( isAlone( place, count ) ) {
				const isShort = ! steps && texts[ place ];
				tiles[ place ] = {
					x,
					y: 0,
					width,
					height: height - ( isShort ? foot : 0 ),
				};
				return;
			}
			// Beside the front one is the corner for its text.
			const shown =
				! steps && place !== index && texts[ index ]
					? Math.min( small, width )
					: width;
			tiles[ place ] = {
				x: x + width - shown,
				y: isUpper( place ) ? 0 : upper + gap,
				width: shown,
				height: isUpper( place ) ? upper : both - upper,
			};
		} );
		x += width + gap;
	} );
	return tiles;
};

/**
 * A moment between two walls. All columns take their width together, so the gaps
 * stay the same, and get their heights one after the other.
 *
 * @param from  The wall before.
 * @param to    The wall after it.
 * @param share How far it is, from 0 to 1.
 * @param index The picture that comes to the front.
 * @param ease  The pace.
 */
export const mixWalls = (
	from: Tile[],
	to: Tile[],
	share: number,
	index: number,
	ease: ( share: number ) => number = ( value ) => value
): Tile[] => {
	const partner = partnerOf( index );
	const edges = ( tiles: Tile[] ) =>
		tiles[ partner ] && [
			Math.min( tiles[ index ].x, tiles[ partner ].x ),
			tiles[ index ].x + tiles[ index ].width,
			tiles[ partner ].x + tiles[ partner ].width,
		];
	const before = edges( from );
	const after = edges( to );
	// The front changes inside a column that stays as it is.
	const isInside =
		!! before &&
		before.every(
			( edge, place ) => Math.abs( edge - after[ place ] ) < 1
		);
	const end = 1 - MOST_LAGS * LAG;
	const sideways = ease( clamp( share / end ) );
	return from.map( ( one, place ) => {
		const other = to[ place ];
		const steps = Math.abs( columnOf( place ) - columnOf( index ) );
		const up = ease(
			clamp( ( share - Math.min( steps, MOST_LAGS ) * LAG ) / end )
		);
		let across = sideways;
		if ( isInside && ! steps ) {
			// The old one gives way when the new one has the whole width, so there
			// is no hole at the start of the column.
			across = ease(
				clamp( place === index ? 2 * share : 2 * share - 1 )
			);
		}
		return {
			x: mix( one.x, other.x, across ),
			width: mix( one.width, other.width, across ),
			y: mix( one.y, other.y, up ),
			height: mix( one.height, other.height, up ),
		};
	} );
};

/**
 * Each tile between two walls, all by the same share.
 *
 * @param from  A wall.
 * @param to    Another one.
 * @param share From 0 to 1, or a little below to go away from the other one.
 */
const blendWalls = ( from: Tile[], to: Tile[], share: number ): Tile[] =>
	from.map( ( one, place ) => {
		const other = to[ place ];
		return {
			x: mix( one.x, other.x, share ),
			y: mix( one.y, other.y, share ),
			width: mix( one.width, other.width, share ),
			height: mix( one.height, other.height, share ),
		};
	} );

/**
 * A wall whose pictures all have the width of their column.
 *
 * @param tiles A wall at rest.
 */
const withoutCorner = ( tiles: Tile[] ): Tile[] =>
	tiles.map( ( tile, index ) => {
		const other = tiles[ partnerOf( index ) ] ?? tile;
		return {
			...tile,
			x: Math.min( tile.x, other.x ),
			width: Math.max( tile.width, other.width ),
		};
	} );

/**
 * The wall under a finger. Past an end it gives a little.
 *
 * @param place   Place of the front, with a part of one while it moves.
 * @param last    Place of the last picture.
 * @param resting The wall with a picture in front.
 */
export const wallAt = (
	place: number,
	last: number,
	resting: ( index: number ) => Tile[]
): Tile[] => {
	const end = clamp( Math.round( place ), 0, last );
	if ( place === end || ! last ) {
		return resting( end );
	}
	const past = Math.abs( place - clamp( place, 0, last ) );
	if ( past ) {
		return blendWalls(
			resting( end ),
			withoutCorner( resting( end ? end - 1 : 1 ) ),
			-GIVE * ( 1 - Math.exp( -3 * past ) )
		);
	}
	const from = Math.floor( place );
	return mixWalls(
		resting( from ),
		resting( from + 1 ),
		place - from,
		from + 1
	);
};

/**
 * The wall that a finger has taken while it moved: it starts as it was, and is
 * the one of the finger half a picture later.
 *
 * @param wall  The wall under the finger.
 * @param taken The wall as it was.
 * @param base  The wall under the finger at that moment.
 * @param away  How far the finger has gone since, in pictures.
 */
export const heldWall = (
	wall: Tile[],
	taken: Tile[],
	base: Tile[],
	away: number
): Tile[] => {
	let share = clamp( 1 - 2 * Math.abs( away ) );
	const [ now, before, then ] = [ wall, taken, base ].map( withoutCorner );
	( [ 'width', 'height' ] as const ).forEach( ( side ) =>
		now.forEach( ( tile, place ) => {
			// No picture gets smaller than nothing on the way.
			const less = then[ place ][ side ] - before[ place ][ side ];
			if ( less > 0 ) {
				share = Math.min( share, tile[ side ] / less );
			}
		} )
	);
	const add = ( walls: Tile[][], place: number, side: keyof Tile ) =>
		walls[ 0 ][ place ][ side ] +
		share * ( walls[ 1 ][ place ][ side ] - walls[ 2 ][ place ][ side ] );
	const starts = wall.map( ( _, place ) =>
		add( [ wall, taken, base ], place, 'x' )
	);
	return wall.map( ( _, place ) => {
		// The column, in which at least one of the two begins at its start.
		const first = add( [ now, before, then ], place, 'x' );
		const width = add( [ now, before, then ], place, 'width' );
		const start = starts[ place ];
		const isFirst = start <= ( starts[ partnerOf( place ) ] ?? start );
		const x = isFirst ? first : clamp( start, first, first + width );
		return {
			x,
			y: add( [ wall, taken, base ], place, 'y' ),
			width: first + width - x,
			height: add( [ wall, taken, base ], place, 'height' ),
		};
	} );
};

/**
 * How much of a text shows under a finger. Two never show at once.
 *
 * @param away Pictures from the front.
 */
export const textShare = ( away: number ): number =>
	clamp( ( 0.35 - Math.abs( away ) ) / 0.23 );
