/**
 * The numbers of the preset Split above its text, with 5, 10, 12 and 20
 * slides. The page comes from tests/e2e/site/pages.mjs.
 */
const { test, expect, Slider } = require( '../slider' );

/**
 * What is wrong with the numbers of each slider.
 *
 * @param {Element[]} roots Wrappers of the sliders.
 * @return {string[]} One line per fault, with the number of slides.
 */
const faults = ( roots ) =>
	roots.flatMap( ( root ) => {
		const boxes = [
			...root.querySelectorAll( '.swiper-pagination-bullet' ),
		].map( ( number ) => number.getBoundingClientRect() );
		const bottom = Math.max( ...boxes.map( ( box ) => box.bottom ) );
		const found = [];
		const add = ( fault ) => found.push( `${ boxes.length }: ${ fault }` );

		// Five keep the width they had.
		if ( boxes.length > 5 && boxes.some( ( box ) => box.width < 24 ) ) {
			add( 'a number is narrower than 24px' );
		}
		for ( const caption of root.querySelectorAll(
			'.gslider-image-slider-caption'
		) ) {
			const range = document.createRange();
			range.selectNodeContents( caption );
			const top = Math.min(
				...[ ...range.getClientRects() ]
					.filter( ( { width } ) => width > 1 )
					.map( ( rect ) => rect.top )
			);
			if ( top < bottom ) {
				add( 'the numbers touch a text' );
			}
		}
		const panel = root
			.querySelector(
				'.swiper-slide-active .gslider-image-slider-caption'
			)
			.getBoundingClientRect();
		if (
			boxes.some(
				( box ) =>
					box.left < panel.left ||
					box.right > panel.right ||
					box.top < panel.top ||
					box.bottom > panel.bottom
			)
		) {
			add( 'a number is outside the box of the text' );
		}
		return found;
	} );

for ( const [ name, window, column ] of [
	[ 'a phone of 390px', 390 ],
	[ 'a phone of 360px', 360 ],
	[ 'a phone of 320px', 320 ],
	[ 'a column of 320px', 1200, 320 ],
	[ 'a column of 280px', 1200, 280 ],
	[ 'a column of 250px', 1200, 250 ],
	[ 'a column of 620px', 1200, 620 ],
] ) {
	for ( const dir of [ 'ltr', 'rtl' ] ) {
		test( `split: many numbers have room above the text on ${ name }, ${ dir }`, async ( {
			page,
		} ) => {
			await page.setViewportSize( { width: window, height: 900 } );
			await page.goto( '/image-split-numbers/' );
			await page.evaluate( ( value ) => {
				document.documentElement.dir = value;
			}, dir );
			if ( column ) {
				await page.addStyleTag( {
					content: `.e2e-column.e2e-column { width: ${ column }px; }`,
				} );
			}
			await new Slider( page, 'image-slider' ).ready();
			const sliders = page.locator( '.is-preset-split' );
			for ( const [ index, count ] of [ 5, 10, 12, 20 ].entries() ) {
				await expect(
					sliders.nth( index ).locator( '.swiper-pagination-bullet' )
				).toHaveCount( count );
			}
			await expect
				.poll( () => sliders.evaluateAll( faults ) )
				.toEqual( [] );
		} );
	}
}
