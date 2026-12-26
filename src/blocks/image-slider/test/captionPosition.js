/**
 * Internal dependencies
 */
import captionPositionUpdates from '../captionPosition';
import attributes from '../attributes';

const DEFAULTS = Object.fromEntries(
	[
		'imageCaptionPosition',
		'imageCaptionColor',
		'imageCaptionNormalBackgroundType',
		'imageCaptionNormalClassicColor',
		'imageFit',
	].map( ( name ) => [ name, attributes[ name ].default ] )
);

const BELOW = {
	...DEFAULTS,
	imageCaptionPosition: 'below',
	imageCaptionColor: '#1e1e1e',
	imageCaptionNormalClassicColor: '#00000000',
	imageFit: { Desktop: 'cover', Tablet: '', Mobile: '' },
};

const COLORS = [ 'imageCaptionColor', 'imageCaptionNormalClassicColor' ];

/**
 * The attributes after somebody chose a position.
 *
 * @param {Object} before   Attributes before.
 * @param {string} position The position.
 * @return {Object} Attributes after.
 */
const choose = ( before, position ) => ( {
	...before,
	imageCaptionPosition: position,
	...captionPositionUpdates( before, position ),
} );

describe( 'captionPositionUpdates', () => {
	it.each( [ '', 'hover' ] )(
		'changes the defaults from "%s" to below and back',
		( position ) => {
			const before = { ...DEFAULTS, imageCaptionPosition: position };
			const below = choose( before, 'below' );
			expect( below ).toEqual( BELOW );
			expect( choose( below, position ) ).toEqual( before );
		}
	);

	it( 'treats beside the image like below it', () => {
		const beside = choose( DEFAULTS, 'split' );
		expect( beside ).toEqual( { ...BELOW, imageCaptionPosition: 'split' } );
		expect( choose( beside, '' ) ).toEqual( DEFAULTS );
		expect( captionPositionUpdates( beside, 'below' ) ).toEqual( {} );
		expect( captionPositionUpdates( BELOW, 'split' ) ).toEqual( {} );
	} );

	it.each( [
		[ 'a text colour', { imageCaptionColor: '#ffee00' } ],
		[ 'a background', { imageCaptionNormalClassicColor: '#112233' } ],
		[ 'a gradient', { imageCaptionNormalBackgroundType: 'gradient' } ],
		[ 'no text colour', { imageCaptionColor: undefined } ],
	] )( 'keeps the colours with %s of its own', ( name, picked ) => {
		for ( const [ before, position ] of [
			[ DEFAULTS, 'below' ],
			[ BELOW, '' ],
		] ) {
			const updates = captionPositionUpdates(
				{ ...before, ...picked },
				position
			);
			// The fit is still a default, and changes on its own.
			expect( Object.keys( updates ) ).toEqual( [ 'imageFit' ] );
		}
	} );

	it.each( [
		[ 'Contain', { Desktop: 'contain', Tablet: '', Mobile: '' } ],
		[ 'a fit on a phone', { Desktop: '', Tablet: '', Mobile: 'cover' } ],
		[ 'Cover on two', { Desktop: 'cover', Tablet: 'cover', Mobile: '' } ],
	] )( 'keeps the image fit with %s', ( name, imageFit ) => {
		for ( const [ before, position ] of [
			[ DEFAULTS, 'below' ],
			[ BELOW, '' ],
		] ) {
			const updates = captionPositionUpdates(
				{ ...before, imageFit },
				position
			);
			expect( updates ).not.toHaveProperty( 'imageFit' );
			expect( Object.keys( updates ) ).toEqual(
				expect.arrayContaining( COLORS )
			);
		}
	} );

	it( 'keeps Cover that was there before, and default fit below', () => {
		const cover = { ...DEFAULTS, imageFit: BELOW.imageFit };
		expect( captionPositionUpdates( cover, 'below' ) ).not.toHaveProperty(
			'imageFit'
		);
		const none = { ...BELOW, imageFit: DEFAULTS.imageFit };
		expect( captionPositionUpdates( none, '' ) ).not.toHaveProperty(
			'imageFit'
		);
	} );

	it( 'changes nothing between the positions over the image', () => {
		const dark = { ...BELOW, imageCaptionPosition: '' };
		expect( captionPositionUpdates( dark, 'hover' ) ).toEqual( {} );
	} );
} );
