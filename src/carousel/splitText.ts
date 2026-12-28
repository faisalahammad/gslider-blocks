/**
 * Takes a plain text apart into the lines the browser made of it, and those into
 * words or letters, so each part can move by itself. The text stays the same
 * text, and a screen reader gets it whole.
 */

/** What moves by itself. */
export type TextUnit = 'line' | 'word' | 'letter';

interface Letter {
	text: string;
	/** Where it stands in the window, before the text is taken apart. */
	left: number;
}

/** With more letters than this whole words move, with many more nothing does. */
const MOST_LETTERS = 120;
const LONGEST_TEXT = 500;

const RTL =
	/[\p{Script=Arabic}\p{Script=Hebrew}\p{Script=Syriac}\p{Script=Thaana}\p{Script=Nko}]/u;

/** A letter of these scripts looks the same without the ones beside it. */
const STANDS_ALONE =
	/^[\p{Script=Latin}\p{Script=Greek}\p{Script=Cyrillic}\p{Script=Armenian}\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}\p{Script=Common}\p{Script=Inherited}]*$/u;

/**
 * The parts that can move without a harm to the text.
 *
 * @param text Text.
 * @param unit What should move.
 * @return Words for a script whose letters join, or a line where the text has
 *         two directions, as the words of a line would change places.
 */
export const unitFor = ( text: string, unit: TextUnit ): TextUnit => {
	if ( RTL.test( text ) && /[\p{Script=Latin}\d]/u.test( text ) ) {
		return 'line';
	}
	return unit === 'letter' &&
		( ! STANDS_ALONE.test( text ) || text.length > MOST_LETTERS )
		? 'word'
		: unit;
};

const segment = (
	text: string,
	granularity: 'grapheme' | 'word'
): string[] => {
	if ( 'Segmenter' in Intl ) {
		return Array.from(
			new Intl.Segmenter( undefined, { granularity } ).segment( text ),
			( part ) => part.segment
		);
	}
	return granularity === 'word'
		? text.split( /(\s+)/ ).filter( Boolean )
		: Array.from( text );
};

/**
 * Read where each letter stands, or each word of a script whose letters join.
 *
 * An element for each tells its line also in a slide that turns, where the
 * place in the window does not.
 *
 * @param element Element with the text.
 * @param text    The text.
 * @return Words per line. A word that breaks is in both lines.
 */
const readLines = ( element: HTMLElement, text: string ): Letter[][][] => {
	const pieces = segment(
		text,
		STANDS_ALONE.test( text ) ? 'grapheme' : 'word'
	).map( ( piece ) => {
		if ( ! piece.trim() ) {
			return piece;
		}
		const part = element.ownerDocument.createElement( 'span' );
		part.textContent = piece;
		return part;
	} );
	element.replaceChildren( ...pieces );

	const lines: Letter[][][] = [];
	let top = -Infinity;
	let isNewWord = true;
	pieces.forEach( ( piece ) => {
		if ( typeof piece === 'string' ) {
			isNewWord = true;
			return;
		}
		if ( piece.offsetTop > top + piece.offsetHeight / 2 ) {
			lines.push( [] );
			top = piece.offsetTop;
			isNewWord = true;
		}
		const line = lines[ lines.length - 1 ];
		if ( isNewWord ) {
			line.push( [] );
			isNewWord = false;
		}
		line[ line.length - 1 ].push( {
			text: piece.textContent!,
			left: piece.getBoundingClientRect().left,
		} );
	} );
	return lines;
};

/**
 * Whether a text ends in an ellipsis, which a text in parts would lose.
 *
 * @param element Element with the text.
 * @return False for a box that scrolls or only hides what does not fit, as the
 *         lines stay where they are.
 */
const endsInEllipsis = ( element: HTMLElement ) => {
	const { textOverflow, webkitLineClamp } =
		window.getComputedStyle( element );
	return (
		( textOverflow === 'ellipsis' &&
			element.scrollWidth > element.clientWidth ) ||
		( parseInt( webkitLineClamp, 10 ) > 0 &&
			element.scrollHeight > element.clientHeight )
	);
};

/**
 * Take the text of an element apart.
 *
 * Each part has its number in `--i`. A letter also has `--from-middle`, how far
 * it stands from the middle of its line, and its distance without a sign.
 *
 * @param element Element with nothing but text in it.
 * @param unit    What moves by itself.
 * @return The number of parts and a function that puts the plain text back.
 *         Null where the text has to stay whole.
 */
const splitText = (
	element: HTMLElement,
	unit: TextUnit
): { count: number; restore: () => void } | null => {
	const node = element.firstChild;
	const text = node?.nodeValue ?? '';
	if (
		! node ||
		node.nodeType !== 3 ||
		element.childNodes.length > 1 ||
		! text.trim() ||
		text.length > LONGEST_TEXT ||
		endsInEllipsis( element )
	) {
		return null;
	}
	const lines = readLines( element, text );
	const { direction, textTransform } = window.getComputedStyle( element );

	const doc = element.ownerDocument;
	const make = ( name: string, parent: HTMLElement, content = '' ) => {
		const part = doc.createElement( 'span' );
		part.className = `gslider-text-${ name }`;
		part.textContent = content;
		parent.append( part );
		return part;
	};
	let used = unitFor( text, unit );
	// Each letter on its own would begin a word.
	if ( used === 'letter' && textTransform === 'capitalize' ) {
		used = 'word';
	}
	let total = 0;
	let count = 0;
	let place = 0;
	const number = ( part: HTMLElement, length: number ) => {
		const fromMiddle = place + ( length - 1 ) / 2 - ( total - 1 ) / 2;
		part.style.setProperty( '--i', String( count++ ) );
		part.style.setProperty( '--from-middle', String( fromMiddle ) );
		part.style.setProperty(
			'--distance',
			String( Math.abs( fromMiddle ) )
		);
		place += length;
	};

	const whole = doc.createElement( 'span' );
	whole.className = `gslider-text-split is-by-${ used }`;
	// Letters would be spelled out.
	whole.setAttribute( 'role', 'img' );
	whole.setAttribute( 'aria-label', text.trim() );
	const placed: [ HTMLElement, number ][][] = [];
	lines.forEach( ( words, index ) => {
		const line = make( 'line', whole );
		const row: [ HTMLElement, number ][] = [];
		placed.push( row );
		total = words.flat().length;
		place = 0;
		const spell = ( word: Letter[] ) =>
			word.map( ( letter ) => letter.text ).join( '' );
		if ( used === 'line' ) {
			const part = make( 'part', line, words.map( spell ).join( ' ' ) );
			number( part, total );
		} else {
			words.forEach( ( word, at ) => {
				if ( at ) {
					line.append( ' ' );
				}
				if ( used === 'word' ) {
					const part = make( 'part', line, spell( word ) );
					number( part, word.length );
					row.push( [ part, word[ 0 ].left ] );
					return;
				}
				const box = make( 'word', line );
				word.forEach( ( letter ) => {
					const part = make( 'part', box, letter.text );
					number( part, 1 );
					row.push( [ part, letter.left ] );
				} );
			} );
		}
		if ( index < lines.length - 1 ) {
			line.append( ' ' );
		}
	} );
	element.replaceChildren( whole );

	// Parts on their own have no kerning. Each one gets its old place. An effect
	// can make the slide smaller at this moment, or nearly turn it away.
	const scale =
		element.getBoundingClientRect().width / element.offsetWidth || 0;
	if ( scale > 0.2 && direction === 'ltr' ) {
		const changes = placed.flatMap( ( row ) => {
			const now = row.map(
				( [ part ] ) => part.getBoundingClientRect().left
			);
			return row
				.slice( 1 )
				.map( ( [ part, left ], index ): [ HTMLElement, number ] => [
					part,
					( left -
						row[ index ][ 1 ] -
						now[ index + 1 ] +
						now[ index ] ) /
						scale,
				] );
		} );
		changes.forEach( ( [ part, change ] ) => {
			// More than this is no kerning.
			if ( Math.abs( change ) > 0.01 && Math.abs( change ) < 12 ) {
				// The box of a word moves with its first letter.
				const box = part.previousElementSibling
					? part
					: part.closest< HTMLElement >( '.gslider-text-word' ) ??
					  part;
				box.style.marginInlineStart = `${ change.toFixed( 3 ) }px`;
			}
		} );
	}

	return {
		count,
		restore: () => {
			// Not over a text that was changed in the meantime.
			if ( whole.parentElement === element ) {
				element.textContent = text;
			}
		},
	};
};

export default splitText;
