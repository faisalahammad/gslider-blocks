/**
 * Helpers of the browser tests: a slider on a page, used and read the way a
 * visitor does. Nothing here asks Swiper where it is; a slide counts as shown
 * when it can be seen.
 */
const base = require( '@playwright/test' );

const { expect } = base;

/**
 * Fails a test when its page logs an error or one of its files is missing.
 */
const test = base.test.extend( {
	page: async ( { page, baseURL }, use ) => {
		const errors = [];
		page.on( 'pageerror', ( error ) => {
			// The uploader of WordPress starts a moment after the media library
			// opens, and fails when the library is closed before that.
			if ( /^.*\n\s+at .*\/plupload\/moxie\./.test( error.stack ) ) {
				return;
			}
			// WebKit's words for a request to the site itself that was cut off
			// when the page was left.
			if (
				! /due to access control checks/.test( error.message ) ||
				! error.message.includes( new URL( baseURL ).host )
			) {
				errors.push( String( error ) );
			}
		} );
		page.on( 'response', ( response ) => {
			// The editor of an older WordPress asks for settings of the site
			// that an Author may not read, and goes on without them.
			if (
				response.status() === 403 &&
				/\/wp\/v2\/(settings|global-styles)\b/.test( response.url() )
			) {
				return;
			}
			if (
				response.status() >= 400 &&
				response.url().startsWith( baseURL )
			) {
				errors.push( `${ response.status() } ${ response.url() }` );
			}
		} );
		await use( page );
		expect( errors, 'errors on the page' ).toEqual( [] );
	},
} );

const BLOCKS = [
	'base',
	'flexi-content',
	'image-slider',
	'logo-carousel',
	'news-ticker',
	'post-carousel',
	'product-carousel',
	'testimonial',
];

class Slider {
	/**
	 * @param {Object} page  Playwright page.
	 * @param {string} block Folder name of the block; any block when left out.
	 */
	constructor( page, block ) {
		const blocks = block ? [ block ] : BLOCKS;
		this.page = page;
		this.root = page
			.locator(
				blocks
					.map( ( name ) => `.gslider-${ name }-wrapper` )
					.join( ', ' )
			)
			.first();
		// The first one is the slider itself, a second one its thumbnails.
		this.track = this.root.locator( '.swiper' ).first();
		this.next = this.root.locator( '.swiper-button-next' );
		this.prev = this.root.locator( '.swiper-button-prev' );
		this.dots = this.root.locator( '.swiper-pagination-bullet' );
	}

	async ready() {
		await expect( this.track ).toHaveClass( /swiper-initialized/ );
		await this.track.scrollIntoViewIfNeeded();
		await this.settle();
		return this;
	}

	/**
	 * Waits until the slides stand still.
	 */
	async settle() {
		await this.track.evaluate( async ( track ) => {
			const read = () =>
				[ ...track.querySelectorAll( '.swiper-slide' ) ]
					.map( ( slide ) => {
						const { x, y } = slide.getBoundingClientRect();
						const { opacity, transform } =
							window.getComputedStyle( slide );
						return [ x, y, opacity, transform ].join();
					} )
					.join( ';' );
			let last = '';
			let still = 0;
			for ( let i = 0; i < 100 && still < 3; i++ ) {
				const now = read();
				still = now === last ? still + 1 : 0;
				last = now;
				await new Promise( ( done ) => setTimeout( done, 50 ) );
				// Styles change once per frame, and a slow computer needs longer
				// for one than the pause above.
				await new Promise( ( done ) =>
					window.requestAnimationFrame( () =>
						window.requestAnimationFrame( done )
					)
				);
			}
		} );
	}

	/**
	 * The slides a visitor sees, in reading order, each as its text and image
	 * descriptions. An empty slot and an invisible slide are empty strings.
	 *
	 * @return {Promise<string[]>} One entry per slide in view.
	 */
	inView() {
		return this.track.evaluate( ( track ) => {
			const name = ( slide ) =>
				[
					slide.textContent,
					...[ ...slide.querySelectorAll( 'img' ) ].map(
						( image ) => image.alt
					),
				]
					.join( ' ' )
					.replace( /\s+/g, ' ' )
					.trim();
			const frame = track.getBoundingClientRect();
			const slides = [ ...track.querySelectorAll( '.swiper-slide' ) ];

			// These effects stack the slides: the one on top is the one shown.
			if (
				/swiper-(fade|cube|flip|cards|coverflow|creative)/.test(
					track.className
				)
			) {
				const top = document
					.elementsFromPoint(
						frame.x + frame.width / 2,
						Math.min(
							frame.y + frame.height / 2,
							window.innerHeight - 5
						)
					)
					.map( ( element ) => element.closest( '.swiper-slide' ) )
					.find( Boolean );
				return top ? [ name( top ) ] : [];
			}

			const inside = ( slide ) => {
				const box = slide.getBoundingClientRect();
				return (
					box.width > 0 &&
					box.left >= frame.left - 2 &&
					box.right <= frame.right + 2 &&
					box.top >= frame.top - 2 &&
					box.bottom <= frame.bottom + 2
				);
			};
			const isSeen = ( slide ) =>
				slide.checkVisibility( {
					opacityProperty: true,
					visibilityProperty: true,
				} );
			return slides
				.filter( inside )
				.map( ( slide ) => ( isSeen( slide ) ? name( slide ) : '' ) );
		} );
	}

	/**
	 * Every slide of the slider.
	 *
	 * @return {Promise<number>} Slides, empty ones left out.
	 */
	count() {
		return this.track
			.locator( '.swiper-slide:not(.swiper-slide-blank)' )
			.count();
	}

	/**
	 * What a visitor sees once the slides stand still: never nothing at all.
	 *
	 * @return {Promise<string[]>} One entry per slide in view.
	 */
	async view() {
		await this.settle();
		const view = await this.inView();
		expect( view.length, 'slides in view' ).toBeGreaterThan( 0 );
		return view;
	}

	async press( control ) {
		await control.click();
		return this.view();
	}

	/**
	 * Drags the slider across most of its width, like a long swipe. The drag
	 * keeps away from the arrows in the middle: Swiper reads the mouse on an
	 * arrow as a press. On a touch screen it is a finger, where the browser
	 * lets a test do that (Chromium).
	 *
	 * @param {boolean} isVertical Whether the slider moves up and down.
	 * @param {boolean} isBack     Whether to go to the previous slides.
	 */
	async swipe( isVertical = false, isBack = false ) {
		const box = await this.track.boundingBox();
		const point = ( along, across = 0.25 ) =>
			isVertical
				? [ box.x + box.width * across, box.y + box.height * along ]
				: [ box.x + box.width * along, box.y + box.height * across ];
		const path = [ 0.95, 0.8, 0.65, 0.5, 0.35, 0.2, 0.05 ].map( ( along ) =>
			point( isBack ? 1 - along : along )
		);
		if ( await this.hasFinger() ) {
			await this.dragFinger( path );
		} else {
			await this.page.mouse.move( ...path[ 0 ] );
			await this.page.mouse.down();
			for ( const position of path ) {
				await this.page.mouse.move( ...position );
			}
			await this.page.mouse.up();
		}
		return this.view();
	}

	async hasFinger() {
		return (
			this.page.context().browser().browserType().name() === 'chromium' &&
			( await this.page.evaluate(
				() => window.navigator.maxTouchPoints > 0
			) )
		);
	}

	async dragFinger( path ) {
		const session = await this.page.context().newCDPSession( this.page );
		const touch = ( type, touchPoints ) =>
			session.send( 'Input.dispatchTouchEvent', { type, touchPoints } );
		const [ start, ...rest ] = path.map( ( [ x, y ] ) => ( { x, y } ) );
		await touch( 'touchStart', [ start ] );
		for ( const position of rest ) {
			await touch( 'touchMove', [ position ] );
		}
		await touch( 'touchEnd', [] );
		await session.detach();
	}

	/**
	 * Moves on until the first page is back, and collects every page. A slow
	 * swipe on the last page stays there instead of going around: that is the
	 * end as well.
	 *
	 * @param {Function} move Goes one step and returns the slides in view.
	 * @return {Promise<Array<string[]>>} The slides of each page.
	 */
	async goAround( move ) {
		const start = await this.view();
		const pages = [ start ];
		for ( let i = 0; i < 12; i++ ) {
			const view = await move();
			const last = pages[ pages.length - 1 ];
			if ( [ start.join(), last.join() ].includes( view.join() ) ) {
				return pages;
			}
			pages.push( view );
		}
		throw new Error(
			`Not back at the first page after 12 steps: ${ JSON.stringify(
				pages
			) }`
		);
	}
}

module.exports = { test, expect, Slider };
