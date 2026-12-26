/**
 * Internal dependencies
 */
import { safeColor } from '../styling/cssColor';

describe( 'safeColor', () => {
	it.each( [
		'#000',
		'#0006',
		'#A1b2C3',
		'#00000066',
		'rgb(0, 0, 0)',
		'rgba(0,0,0,.4)',
		'rgb(0 0 0 / 40%)',
		'hsl(210deg 50% 40%)',
		'hsla(210, 50%, 40%, 0.5)',
		'var(--wp--preset--color--contrast)',
	] )( 'keeps %s', ( color ) => {
		expect( safeColor( color ) ).toBe( color );
	} );

	it( 'takes the spaces around a color away', () => {
		expect( safeColor( ' #000 ' ) ).toBe( '#000' );
	} );

	it.each( [
		'',
		' ',
		'#00',
		'#00000',
		'#0000000',
		'#ggg',
		'red',
		'red; } body { display: none',
		'#000; } body { display: none',
		'#000;',
		'rgb(0, 0, 0); color: red',
		'rgb(0, 0, 0',
		'rgb()',
		'rgb(var(--a))',
		'url(x)',
		'var(--a, url(x))',
		'var(a)',
		'linear-gradient(#000, #fff)',
		undefined,
		null,
		0,
		{ Desktop: '#000' },
	] )( 'drops %j', ( value ) => {
		expect( safeColor( value ) ).toBe( '' );
	} );
} );
