/**
 * Internal dependencies
 */
import { LABELS_ATTRIBUTE, applyA11yLabels, readLabels } from '../labels';

const wrapper = ( value ) => {
	const element = document.createElement( 'div' );
	if ( value !== undefined ) {
		element.setAttribute( LABELS_ATTRIBUTE, value );
	}
	return element;
};

describe( 'readLabels', () => {
	it( 'reads the names', () => {
		const labels = { prev: 'আগের', next: '"<&\'' };
		expect( readLabels( wrapper( JSON.stringify( labels ) ) ) ).toEqual(
			labels
		);
	} );

	it.each( [
		[ 'no attribute', undefined ],
		[ 'an empty one', '' ],
		[ 'broken JSON', '{"prev":' ],
		[ 'null', 'null' ],
		[ 'a number', '5' ],
		[ 'values that are no text', '{"prev":5,"next":null,"slide":" "}' ],
	] )( 'gives nothing for %s', ( name, value ) => {
		expect( readLabels( wrapper( value ) ) ).toEqual( {} );
	} );
} );

describe( 'applyA11yLabels', () => {
	const labels = {
		prev: 'P',
		next: 'N',
		first: 'F',
		last: 'L',
		bullet: 'B {{index}}',
		slide: 'S',
	};

	it( 'sets the messages of Swiper', () => {
		const settings = { loop: true };
		applyA11yLabels( settings, { ...labels, pause: 'other' } );
		expect( settings ).toEqual( {
			loop: true,
			a11y: {
				prevSlideMessage: 'P',
				nextSlideMessage: 'N',
				firstSlideMessage: 'F',
				lastSlideMessage: 'L',
				paginationBulletMessage: 'B {{index}}',
				slideLabelMessage: 'S',
			},
		} );
	} );

	it( 'keeps what the settings have', () => {
		const settings = { a11y: { prevSlideMessage: 'saved', id: 'x' } };
		applyA11yLabels( settings, { prev: 'P', next: 'N' } );
		expect( settings.a11y ).toEqual( {
			prevSlideMessage: 'saved',
			nextSlideMessage: 'N',
			id: 'x',
		} );
	} );

	it( 'changes nothing without names', () => {
		const settings = {};
		applyA11yLabels( settings, {} );
		expect( settings ).toEqual( {} );
	} );
} );
