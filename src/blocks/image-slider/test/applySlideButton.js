import applySlideButton from '../components/applySlideButton';
import slideButton from '../slideButton';

const VALUES = {
	text: '  Shop now ',
	link: ' https://example.com/shop ',
	newTab: true,
	nofollow: false,
	sponsored: true,
};

const images = [
	{ id: 1, url: 'one.jpg', caption: 'One', alt: 'First' },
	{ url: 'two.jpg', caption: 'Two', link: 'https://example.com/' },
	{ url: 'three.jpg' },
];

describe( 'applySlideButton', () => {
	it( 'sets the five keys of one slide and trims the texts', () => {
		const result = applySlideButton( images, 1, VALUES );

		expect( result[ 1 ] ).toEqual( {
			...images[ 1 ],
			buttonText: 'Shop now',
			buttonLink: 'https://example.com/shop',
			buttonTargetLink: true,
			buttonNofollow: false,
			buttonSponsored: true,
		} );
		expect(
			slideButton( { enableSlideButtons: true }, result[ 1 ] )
		).toEqual( expect.objectContaining( { text: 'Shop now' } ) );
	} );

	it( 'leaves the other slides alone, also those without an ID', () => {
		const result = applySlideButton( images, 2, VALUES );

		expect( result[ 0 ] ).toBe( images[ 0 ] );
		expect( result[ 1 ] ).toBe( images[ 1 ] );
		expect( result[ 2 ].buttonText ).toBe( 'Shop now' );
	} );

	it( 'replaces a button that is there', () => {
		const before = applySlideButton( images, 0, VALUES );
		const after = applySlideButton( before, 0, {
			...VALUES,
			text: 'Read more',
			newTab: false,
		} );

		expect( after[ 0 ].buttonText ).toBe( 'Read more' );
		expect( after[ 0 ].buttonTargetLink ).toBe( false );
	} );

	it( 'removes all five keys, so the slide is as before', () => {
		const withButton = applySlideButton( images, 1, VALUES );

		expect( applySlideButton( withButton, 1, null ) ).toStrictEqual(
			images
		);
	} );

	it( 'does not count as an edit of the texts', () => {
		expect( applySlideButton( images, 0, VALUES )[ 0 ] ).not.toHaveProperty(
			'textEdited'
		);
	} );
} );
