/**
 * Draws the images in tests/fixtures/: colour grids with a number in every
 * cell, so that a test and a person can see which part of which image is
 * shown. "2-07" is cell 7 of image 2. Run it after a change of the table:
 *
 *     node scripts/draw-fixtures.mjs
 */
import { writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { crc32, deflateSync } from 'node:zlib';

const FOLDER = resolve(
	dirname( fileURLToPath( import.meta.url ) ),
	'../tests/fixtures'
);

/** Name, columns, rows, hue, and the cell size of the large and small file. */
const IMAGES = /** @type {const} */ ( [
	[ 'grid-1', 4, 3, 0, 400, 80 ],
	[ 'grid-2', 4, 3, 60, 400, 80 ],
	[ 'grid-3', 4, 3, 120, 400, 80 ],
	[ 'grid-4', 4, 3, 180, 400, 80 ],
	[ 'wide', 8, 2, 240, 300, 60 ],
	[ 'tall', 2, 8, 300, 300, 60 ],
	// As large as the photo of a camera.
	[ 'large', 12, 8, 30, 500, 40 ],
] );

/** Five rows of three points per sign. */
const SIGNS = {
	0: '111101101101111',
	1: '010110010010111',
	2: '111001111100111',
	3: '111001111001111',
	4: '101101111001001',
	5: '111100111001111',
	6: '111100111101111',
	7: '111001001001001',
	8: '111101111101111',
	9: '111101111001111',
	'-': '000000111000000',
};

const BLACK = 0;

/**
 * @param {number} hue       0 to 359.
 * @param {number} lightness 0 to 1.
 * @return {number[]} Red, green and blue at 70 % saturation.
 */
function colour( hue, lightness ) {
	const range = 0.7 * Math.min( lightness, 1 - lightness );
	return [ 0, 8, 4 ].map( ( shift ) => {
		const step = ( shift + hue / 30 ) % 12;
		return Math.round(
			255 *
				( lightness -
					range * Math.max( -1, Math.min( step - 3, 9 - step, 1 ) ) )
		);
	} );
}

/**
 * @param {string} type
 * @param {Buffer} data
 */
function chunk( type, data ) {
	const body = Buffer.concat( [ Buffer.from( type ), data ] );
	const length = Buffer.alloc( 4 );
	length.writeUInt32BE( data.length );
	const sum = Buffer.alloc( 4 );
	sum.writeUInt32BE( crc32( body ) );
	return Buffer.concat( [ length, body, sum ] );
}

/**
 * @param {number} image   Number of the image.
 * @param {number} columns
 * @param {number} rows
 * @param {number} hue
 * @param {number} cell    Width and height of a cell in pixels.
 * @return {Buffer} A PNG file with a palette.
 */
function draw( image, columns, rows, hue, cell ) {
	const width = columns * cell;
	const height = rows * cell;
	const point = Math.floor( cell / 20 );
	const palette = [ [ 0, 0, 0 ] ];
	for ( let index = 0; index < columns * rows; index++ ) {
		palette.push(
			colour( hue + ( index % 4 ) * 12, 0.6 + ( index % 3 ) * 0.1 )
		);
	}

	// One more byte per line: the filter of the line, 0 for none.
	const pixels = Buffer.alloc( ( width + 1 ) * height );
	/** @type {(x: number, y: number, size: number, value: number) => void} */
	const square = ( x, y, size, value ) => {
		for ( let line = y; line < y + size; line++ ) {
			const start = line * ( width + 1 ) + 1 + x;
			pixels.fill( value, start, start + size );
		}
	};
	for ( let index = 0; index < columns * rows; index++ ) {
		const left = ( index % columns ) * cell;
		const top = Math.floor( index / columns ) * cell;
		// A black line around each cell shows an edge that is cut off.
		square( left, top, cell, BLACK );
		square( left + point, top + point, cell - 2 * point, index + 1 );
		const label = `${ image }-${ String( index + 1 ).padStart( 2, '0' ) }`;
		[ ...label ].forEach( ( sign, place ) => {
			const points = SIGNS[ /** @type {keyof typeof SIGNS} */ ( sign ) ];
			[ ...points ].forEach( ( set, at ) => {
				if ( set === '1' ) {
					square(
						left +
							Math.floor( 2.5 * point ) +
							( place * 4 + ( at % 3 ) ) * point,
						top +
							Math.floor( 7.5 * point ) +
							Math.floor( at / 3 ) * point,
						point,
						BLACK
					);
				}
			} );
		} );
	}
	if ( cell >= 500 ) {
		// Filter 2 keeps only the difference to the line above, which is mostly
		// none. From the last line up, or the line above would be changed already.
		for ( let y = height - 1; y > 0; y-- ) {
			const start = y * ( width + 1 );
			pixels[ start ] = 2;
			for ( let at = start + 1; at <= start + width; at++ ) {
				pixels[ at ] -= pixels[ at - width - 1 ];
			}
		}
	}
	const header = Buffer.alloc( 13 );
	header.writeUInt32BE( width, 0 );
	header.writeUInt32BE( height, 4 );
	header.set( [ 8, 3, 0, 0, 0 ], 8 );
	return Buffer.concat( [
		Buffer.from( '\x89PNG\r\n\x1a\n', 'latin1' ),
		chunk( 'IHDR', header ),
		chunk( 'PLTE', Buffer.from( palette.flat() ) ),
		chunk( 'IDAT', deflateSync( pixels, { level: 9 } ) ),
		chunk( 'IEND', Buffer.alloc( 0 ) ),
	] );
}

IMAGES.forEach( ( [ name, columns, rows, hue, large, small ], index ) => {
	for ( const [ file, cell ] of /** @type {const} */ ( [
		[ `${ name }.png`, large ],
		[ `${ name }-small.png`, small ],
	] ) ) {
		writeFileSync(
			resolve( FOLDER, file ),
			draw( index + 1, columns, rows, hue, cell )
		);
	}
} );
