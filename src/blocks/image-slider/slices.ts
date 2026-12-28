/**
 * The effect Slices: the measures of the panels, and what shows in them.
 *
 * One picture hangs over a few upright panels, each narrower than the one before.
 * The next picture is pushed up through them, from the wide panel to the narrow
 * one. runSlices.ts draws it on the page, and _slices.scss has the same measures
 * for the text and the controls.
 */

export const SLICES = 'slices';

/** The class that asks for it, on the page and in the editor. */
export const SLICES_CLASS = 'is-effect-slices';

export type Panels = {
	/** Room between two panels, and between two pictures in a panel. */
	gap: number;
	radius: number;
	/** Start and width of each panel, from the wide one on. */
	places: [ start: number, width: number ][];
};

/** From this width of the slider on: the shares of the panels. */
const MEASURES: {
	from: number;
	gap: number;
	radius: number;
	parts: number[];
}[] = [
	{ from: 1000, gap: 8, radius: 10, parts: [ 0.44, 0.28, 0.175, 0.105 ] },
	{ from: 600, gap: 8, radius: 10, parts: [ 0.46, 0.26, 0.165, 0.115 ] },
	{ from: 0, gap: 5, radius: 8, parts: [ 0.56, 0.25, 0.19 ] },
];

/** How much later than the one before a panel starts to move. */
const DELAY = 0.12;

/**
 * The panels of a slider.
 *
 * @param width Its width.
 */
export const slicePanels = ( width: number ): Panels => {
	const { gap, radius, parts } = MEASURES.find(
		( { from } ) => width >= from
	)!;
	const room = Math.max( 0, width - gap * ( parts.length - 1 ) );
	let start = 0;
	return {
		gap,
		radius,
		places: parts.map( ( part ) => {
			const place: [ number, number ] = [ start, part * room ];
			start += part * room + gap;
			return place;
		} ),
	};
};

/**
 * How far the next picture is in one of the panels.
 *
 * @param moved Part of the whole move, from 0 to 1.
 * @param index Number of the panel.
 * @param count Number of panels.
 * @return From 0, below the panel, to 1.
 */
export const sliceMoved = ( moved: number, index: number, count: number ) => {
	const part = Math.min(
		1,
		Math.max( 0, ( moved - index * DELAY ) / ( 1 - ( count - 1 ) * DELAY ) )
	);
	// It starts and ends gently.
	return part + 0.85 * ( part * part * ( 3 - 2 * part ) - part );
};

const round = ( value: number ) => Number( value.toFixed( 2 ) );

/**
 * A rectangle with round corners, as a part of a path.
 * @param x
 * @param y
 * @param width
 * @param height
 * @param radius
 */
const rectangle = (
	x: number,
	y: number,
	width: number,
	height: number,
	radius: number
) => {
	if ( height < 0.5 || width < 0.5 ) {
		return '';
	}
	const r = Math.min( radius, height / 2, width / 2 );
	const arc = ( toX: number, toY: number ) =>
		`a${ round( r ) } ${ round( r ) } 0 0 1 ${ round( toX ) } ${ round(
			toY
		) }`;
	return `M${ round( x + r ) } ${ round( y ) }h${ round(
		width - 2 * r
	) }${ arc( r, r ) }v${ round( height - 2 * r ) }${ arc( -r, r ) }h${ round(
		2 * r - width
	) }${ arc( -r, -r ) }v${ round( 2 * r - height ) }${ arc( r, -r ) }Z`;
};

/**
 * What shows of a picture.
 *
 * @param panels  The panels.
 * @param width   Width of the picture.
 * @param height  Height of the picture.
 * @param moved   Part of the move from one picture to the next, from 0 to 1.
 * @param isNext  Whether it is the next picture. The other one gives way.
 * @param isRight Whether the wide panel is at the right.
 * @return A path for `clip-path`. Empty when nothing shows.
 */
export const slicePath = (
	panels: Panels,
	width: number,
	height: number,
	moved: number,
	isNext: boolean,
	isRight: boolean
) => {
	const { gap, radius, places } = panels;
	return places
		.map( ( [ start, size ], index ) => {
			const from =
				( height + gap ) *
				( 1 - sliceMoved( moved, index, places.length ) );
			const x = isRight ? width - start - size : start;
			return isNext
				? rectangle( x, from, size, height - from, radius )
				: rectangle(
						x,
						0,
						size,
						Math.min( height, from - gap ),
						radius
				  );
		} )
		.join( '' );
};
