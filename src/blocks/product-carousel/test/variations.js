/**
 * Internal dependencies
 */
import { matchVariation, isAvailable, bindVariations } from '../variations';

const VARIATIONS = [
	{
		id: 11,
		attributes: { attribute_color: 'red', attribute_size: 's' },
		buyable: true,
		price: '<span>42</span>',
		image: { src: '/red.jpg', srcset: '' },
	},
	{
		id: 12,
		attributes: { attribute_color: 'blue', attribute_size: 's' },
		buyable: false,
		price: '<span>45</span>',
		image: null,
	},
	{
		id: 13,
		attributes: { attribute_color: 'blue', attribute_size: '' },
		buyable: true,
		price: '<span>44</span>',
		image: null,
	},
];
const KEYS = [ 'attribute_color', 'attribute_size' ];

describe( 'Product Carousel variation chooser', () => {
	afterEach( () => {
		document.body.innerHTML = '';
	} );

	it( 'matches a full choice to a buyable variation, with "any" values', () => {
		expect(
			matchVariation(
				VARIATIONS,
				{ attribute_color: 'red', attribute_size: 's' },
				KEYS
			).id
		).toBe( 11 );
		expect(
			matchVariation(
				VARIATIONS,
				{ attribute_color: 'blue', attribute_size: 's' },
				KEYS
			).id
		).toBe( 13 );
		expect(
			matchVariation( VARIATIONS, { attribute_color: 'red' }, KEYS )
		).toBeNull();
	} );

	it( 'marks values no buyable variation has', () => {
		expect(
			isAvailable(
				VARIATIONS,
				{ attribute_color: 'red' },
				'attribute_size',
				'm'
			)
		).toBe( false );
		expect(
			isAvailable(
				VARIATIONS,
				{ attribute_color: 'blue' },
				'attribute_size',
				'm'
			)
		).toBe( true );
	} );

	it( 'turns the link into an add to cart button for the chosen variation, and back', () => {
		const data = JSON.stringify( VARIATIONS ).replace( /"/g, '&quot;' );
		document.body.innerHTML = `<div class="gslider-product-carousel-wrapper"><article class="gslider-product-carousel-card"><div class="gslider-product-carousel-image"><a class="gslider-product-carousel-image-link"><img src="/main.jpg" /></a></div><div class="gslider-product-carousel-price"><span class="price">40–45</span></div><div class="gslider-product-carousel-actions"><div class="gslider-product-carousel-variations" hidden data-variations="${ data }"><div data-attribute="attribute_color"><button type="button" class="gslider-product-carousel-swatch" data-value="red">Red</button><button type="button" class="gslider-product-carousel-swatch" data-value="blue">Blue</button></div><div data-attribute="attribute_size"><button type="button" class="gslider-product-carousel-swatch" data-value="s">S</button><button type="button" class="gslider-product-carousel-swatch" data-value="m">M</button></div></div><a href="/p/" data-gslider-variable="true" data-add-text="Add to cart" aria-label="Select options for Hoodie">Select options</a></div></article></div>`;
		const wrapper = document.querySelector(
			'.gslider-product-carousel-wrapper'
		);
		bindVariations( wrapper );
		const chooser = wrapper.querySelector(
			'.gslider-product-carousel-variations'
		);
		const button = wrapper.querySelector( '[data-gslider-variable]' );
		const swatch = ( value ) =>
			wrapper.querySelector( `[data-value="${ value }"]` );

		expect( chooser.hidden ).toBe( false );
		swatch( 'red' ).click();
		expect( swatch( 'red' ).getAttribute( 'aria-pressed' ) ).toBe( 'true' );
		expect( swatch( 'm' ).disabled ).toBe( true );
		expect( button.dataset.gsliderAddToCart ).toBeUndefined();

		swatch( 's' ).click();
		expect( button.dataset.gsliderAddToCart ).toBe( 'true' );
		expect( button.dataset.product_id ).toBe( '11' );
		expect( JSON.parse( button.dataset.variation ) ).toEqual( [
			{ attribute: 'color', value: 'red' },
			{ attribute: 'size', value: 's' },
		] );
		expect( button.textContent ).toBe( 'Add to cart' );
		expect( button.hasAttribute( 'aria-label' ) ).toBe( false );
		expect( wrapper.querySelector( '.price' ).innerHTML ).toBe(
			'<span>42</span>'
		);
		expect( wrapper.querySelector( 'img' ).getAttribute( 'src' ) ).toBe(
			'/red.jpg'
		);

		swatch( 's' ).click();
		expect( button.dataset.gsliderAddToCart ).toBeUndefined();
		expect( button.textContent ).toBe( 'Select options' );
		expect( button.getAttribute( 'aria-label' ) ).toBe(
			'Select options for Hoodie'
		);
		expect( wrapper.querySelector( '.price' ).textContent ).toBe( '40–45' );
		expect( wrapper.querySelector( 'img' ).getAttribute( 'src' ) ).toBe(
			'/main.jpg'
		);
	} );
} );
