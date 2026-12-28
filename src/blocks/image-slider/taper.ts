import { autoWidthOf } from '@Carousel/autoWidth';
import type { ImageSliderAttributes } from './types';

/** The effect that sets the slides in a row, each smaller than the last. */
export const TAPER = 'taper';

/** The class that asks for it, on the page and in the editor. */
export const TAPER_CLASS = 'is-effect-taper';

/** Below these widths the row is that of a tablet and of a phone. */
const MEDIUM = 960;
const SMALL = 600;

/** The most columns that find room. */
const MOST_COLUMNS = { small: 3, medium: 5, large: 7 };

/** The widest gap, as a share of the row. */
const MOST_GAP = 0.03;

/** The height of each place, as a part of the front one. */
const HEIGHTS = [ 1, 0.62, 0.41, 0.275, 0.19, 0.14, 0.11, 0.09 ];

/** How wide a place is beside the one before it. The last one is half of that. */
const NARROWER = 0.51;

/** The same object each time: the editor starts the slider again for a new one. */
const ONE_STEP = { Desktop: 1, Tablet: 1, Mobile: 1 };

/** What a pull past an end moves. */
const GIVE = 0.12;

/**
 * Whether the slides get smaller along the row. Call it with the settings the
 * slider runs with, as isRing().
 *
 * @param attributes                Block attributes.
 * @param attributes.carouselEffect
 */
export const isTaper = ( {
	carouselEffect,
}: Partial< Pick< ImageSliderAttributes, 'carouselEffect' > > ): boolean =>
	carouselEffect === TAPER;

/**
 * The settings such a row is saved with: it moves one picture, and rests only on
 * one. The front one is at the start, so nothing is centered. The stored settings
 * stay. Images of natural width slide, see effectToSave().
 *
 * @param attributes Block attributes, after withRows().
 * @return The same object for any other slider.
 */
export const withTaper = <
	Attributes extends Partial< ImageSliderAttributes >,
>(
	attributes: Attributes
): Attributes =>
	isTaper( attributes ) && ! autoWidthOf( attributes.carouselAutoWidth )
		? {
				...attributes,
				centeredSlides: false,
				centerFewSlides: false,
				freeMode: false,
				slidesPerStep: ONE_STEP,
		  }
		: attributes;

/** What a row is made of, in pixels. */
export interface TaperRow {
	/** Pictures in view at rest. */
	count: number;
	gap: number;
	/** Width of the front picture. */
	front: number;
	/** Where each place starts, and at the end where one more would. */
	starts: number[];
}

/** Where a slide stands and how much of it shows. */
export interface TaperPlace {
	start: number;
	width: number;
	/** Part of the height of the front one. */
	height: number;
}

/**
 * The kind of row that fits.
 *
 * @param width Width of the row.
 */
export const taperSize = ( width: number ): 'small' | 'medium' | 'large' => {
	if ( width < SMALL ) {
		return 'small';
	}
	return width < MEDIUM ? 'medium' : 'large';
};

/**
 * The row at rest. The front picture takes the larger part, and the others share
 * the rest. `_taper.scss` has the same numbers for the time before the slider
 * runs.
 *
 * @param columns Chosen number of columns.
 * @param slides  Pictures there are for it.
 * @param width   Width of the row.
 * @param space   Chosen gap.
 */
export const taperRow = (
	columns: number,
	slides: number,
	width: number,
	space: number
): TaperRow => {
	const chosen = Math.min(
		Math.max( Math.round( columns ) || 1, 1 ),
		MOST_COLUMNS[ taperSize( width ) ]
	);
	const count = Math.max( Math.min( chosen, slides ), 1 );
	const gap = Math.min( Math.max( space, 0 ), width * MOST_GAP );
	const weights = Array.from(
		{ length: count - 1 },
		( _, index ) =>
			NARROWER ** index * ( index && index === count - 2 ? 0.5 : 1 )
	);
	const sum = weights.reduce( ( one, other ) => one + other, 0 );
	const pictures = width - ( count - 1 ) * gap;
	const chosenFront = {
		// Beside it two arrows find room.
		small: width - Math.max( width * 0.29, 104 ),
		medium: width * 0.554,
		large: width * 0.568,
	}[ taperSize( width ) ];
	// With few others the second one would be wider than the front one is at its
	// height, so the front one takes more.
	const front =
		count > 1
			? Math.max( chosenFront, pictures / ( 1 + HEIGHTS[ 1 ] * sum ) )
			: chosenFront;
	const rest = pictures - front;
	const starts = [ 0, front + gap ];
	weights.forEach( ( weight, index ) => {
		starts.push( starts[ index + 1 ] + ( rest * weight ) / sum + gap );
	} );
	return { count, gap, front, starts };
};

const mix = ( from: number, to: number, share: number ) =>
	from + ( to - from ) * share;

/**
 * Where a place starts. All that has left stands at the start of the row.
 *
 * @param row        The row.
 * @param row.count
 * @param row.starts
 * @param at         Places from the front.
 */
const startOf = ( { count, starts }: TaperRow, at: number ) => {
	const place = Math.min( Math.max( at, 0 ), count );
	const from = Math.min( Math.floor( place ), count - 1 );
	return mix( starts[ from ], starts[ from + 1 ], place - from );
};

/**
 * A slide at any moment. The end of each one is the start of the next one, less
 * the gap, so the row fills its box all the time.
 *
 * @param row The row.
 * @param at  Places from the front, below zero for one that leaves.
 * @return Nothing for a slide that is out of the row.
 */
export const taperPlace = ( row: TaperRow, at: number ): TaperPlace | null => {
	if ( at <= -1 || at >= row.count ) {
		return null;
	}
	const start = startOf( row, at );
	const width = startOf( row, at + 1 ) - row.gap - start;
	const from = Math.max( Math.floor( at ), 0 );
	return width > 0
		? {
				start,
				width,
				height: mix(
					HEIGHTS[ from ],
					HEIGHTS[ from + 1 ],
					Math.max( at, 0 ) - from
				),
		  }
		: null;
};

/**
 * How far the text beside a slide has to go. It stands beside the front one, and
 * moves with the edge of its picture.
 *
 * @param row The row.
 * @param at  Places from the front.
 */
export const textShift = ( row: TaperRow, at: number ): number =>
	startOf( row, at + 1 ) - row.starts[ 1 ] - startOf( row, at );

/**
 * How much of a text shows. The old one is gone before the new one comes.
 *
 * @param at Places of its slide from the front.
 */
export const textShare = ( at: number ): number =>
	Math.min( Math.max( at < 0 ? 1 + at / 0.16 : ( 0.28 - at ) / 0.26, 0 ), 1 );

/**
 * The places of a slide from the front, in a row without an end.
 *
 * @param at    Places from the front, counted in the order of the slides.
 * @param count Number of slides, with the copies.
 * @return From -1 up: a slide that has left comes back at the end.
 */
export const nextPlace = ( at: number, count: number ): number =>
	at - count * Math.floor( ( at + 1 ) / count );

/**
 * Hold a pull past an end of a row.
 *
 * @param place Place in front.
 * @param last  The last place.
 */
export const heldPlace = ( place: number, last: number ): number => {
	const held = Math.min( Math.max( place, 0 ), last );
	return held + ( place - held ) * GIVE;
};
