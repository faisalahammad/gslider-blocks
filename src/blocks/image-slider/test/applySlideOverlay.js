import applySlideOverlay from '../components/applySlideOverlay';

const images = [
	{ id: 1, url: 'one.jpg', caption: 'One' },
	{ url: 'two.jpg', link: 'https://example.com/' },
	{ url: 'three.jpg' },
];

describe( 'applySlideOverlay', () => {
	it( 'sets the color of one slide and leaves the others alone', () => {
		const result = applySlideOverlay( images, 1, '#00000080' );

		expect( result[ 1 ] ).toEqual( {
			...images[ 1 ],
			overlayColor: '#00000080',
		} );
		expect( result[ 0 ] ).toBe( images[ 0 ] );
		expect( result[ 2 ] ).toBe( images[ 2 ] );
	} );

	it( 'removes the key, so the slide is as before', () => {
		const colored = applySlideOverlay( images, 1, '#00000080' );

		expect( applySlideOverlay( colored, 1, '' ) ).toStrictEqual( images );
	} );
} );
