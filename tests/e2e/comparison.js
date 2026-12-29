/**
 * One Before/After block on a page: what a visitor can do with it and what they see.
 */
const { expect, Slider } = require( './slider' );

/** The center of the handle keeps this distance in px from the edges. */
const EDGE = 28;

class Comparison {
	/**
	 * @param {Object}  page       Playwright page.
	 * @param {number}  index      Which one on the page.
	 * @param {boolean} isVertical Whether the divider goes up and down.
	 * @param {string}  selector   What holds it: the block, or a case of several.
	 */
	constructor(
		page,
		index = 0,
		isVertical = false,
		selector = '.gslider-before-after-wrapper'
	) {
		this.page = page;
		this.isVertical = isVertical;
		this.root = page.locator( selector ).nth( index );
		this.frame = this.root.locator( '.gslider-before-after-frame' );
		this.images = this.root.locator( '.gslider-before-after-image' );
		this.handle = this.root.locator( '.gslider-before-after-handle' );
		this.input = this.root.locator( '.gslider-before-after-range' );
		/** Whether the before image is expected on the right. */
		this.isMirrored = false;
	}

	/**
	 * Scrolls to it. Its images load only then.
	 */
	async show() {
		await this.frame.evaluate( ( frame ) =>
			frame.scrollIntoView( { block: 'center', behavior: 'instant' } )
		);
	}

	/**
	 * Scrolls to it and waits for its images.
	 */
	async ready() {
		await this.show();
		await expect
			.poll( () =>
				this.images.evaluateAll( ( images ) =>
					images.map(
						( image ) => image.complete && image.naturalWidth > 0
					)
				)
			)
			.toEqual( [ true, true ] );
		return this;
	}

	/**
	 * What a visitor sees: how much of the before image shows from its side of
	 * the frame, in percent, and whether the handle stands where it ends.
	 *
	 * @return {Promise<Object>} That, and what the range input says.
	 */
	look() {
		return this.root.evaluate(
			( root, [ edge, isVertical, isMirrored ] ) => {
				const find = ( name ) =>
					root.querySelector( `.gslider-before-after-${ name }` );
				const outer = find( 'frame' );
				const { left, top } = outer.getBoundingClientRect();
				// Without the border.
				const box = {
					left: left + outer.clientLeft,
					top: top + outer.clientTop,
					width: outer.clientWidth,
					height: outer.clientHeight,
				};
				const length = isVertical ? box.height : box.width;
				// Counts from the side of the before image.
				const turn = ( place ) =>
					isMirrored ? length - place : place;
				// An image is not hit where it is cut off, by a round corner too.
				const imageAt = ( place ) => {
					const image = document
						.elementsFromPoint(
							box.left + ( isVertical ? 20 : turn( place ) ),
							box.top + ( isVertical ? turn( place ) : 20 )
						)
						.find( ( element ) =>
							element.matches( '.gslider-before-after-image' )
						);
					if ( ! image ) {
						return 'none';
					}
					return image.classList.contains( 'is-before' )
						? 'before'
						: 'after';
				};
				let shown = 0;
				while (
					shown < length &&
					imageAt( shown + 0.5 ) === 'before'
				) {
					shown++;
				}
				const handle = find( 'handle' ).getBoundingClientRect();
				const center = turn(
					isVertical
						? handle.top + handle.height / 2 - box.top
						: handle.left + handle.width / 2 - box.left
				);
				const line = Math.min( Math.max( shown, edge ), length - edge );
				const input = find( 'range' );
				return {
					before: Math.round( ( shown / length ) * 100 ),
					isAfterThere:
						shown >= length || imageAt( length - 0.5 ) === 'after',
					isHandleThere: Math.abs( center - line ) <= 1.5,
					value: input.value,
					text: input.getAttribute( 'aria-valuetext' ),
				};
			},
			[ EDGE, this.isVertical, this.isMirrored ]
		);
	}

	/**
	 * Expects the divider at a place, once it stands still.
	 *
	 * @param {number} value Share of the before image, in percent.
	 */
	async expectAt( value ) {
		await expect
			.poll( () => this.look() )
			.toEqual( {
				before: value,
				isAfterThere: true,
				isHandleThere: true,
				value: String( value ),
				text: `${ value }% before`,
			} );
	}

	/**
	 * A point on the picture.
	 *
	 * @param {number} across Percent from the left.
	 * @param {number} down   Percent from the top.
	 * @return {Promise<number[]>} Place in the window.
	 */
	async point( across, down = 25 ) {
		const box = await this.frame.evaluate( ( frame ) => {
			const { left, top } = frame.getBoundingClientRect();
			return {
				x: left + frame.clientLeft,
				y: top + frame.clientTop,
				width: frame.clientWidth,
				height: frame.clientHeight,
			};
		} );
		return [
			box.x + ( box.width * across ) / 100,
			box.y + ( box.height * down ) / 100,
		];
	}

	/**
	 * A picture of the handle and what is around it.
	 *
	 * @return {Promise<string>} PNG file in base64.
	 */
	async picture() {
		await this.show();
		const box = await this.handle.boundingBox();
		const image = await this.page.screenshot( {
			clip: {
				x: box.x + box.width / 2 - 40,
				y: box.y + box.height / 2 - 40,
				width: 80,
				height: 80,
			},
		} );
		return image.toString( 'base64' );
	}

	/**
	 * Drags the handle with the mouse. It follows at once, not only after the
	 * release.
	 *
	 * @param {number[]} stops Percent from the left or the top, one after the other.
	 */
	async drag( ...stops ) {
		const { mouse } = this.page;
		const box = await this.handle.boundingBox();
		await mouse.move( box.x + box.width / 2, box.y + box.height / 2 );
		await mouse.down();
		for ( const stop of stops ) {
			const spot = this.isVertical ? [ 50, stop ] : [ stop, 50 ];
			await mouse.move( ...( await this.point( ...spot ) ), {
				steps: 6,
			} );
			const place = Math.min( Math.max( stop, 0 ), 100 );
			await this.expectAt( this.isMirrored ? 100 - place : place );
		}
		await mouse.up();
	}

	/**
	 * Moves a finger over the picture. Works in Chromium only.
	 *
	 * @param {number[]} from Start in the window.
	 * @param {number[]} to   End.
	 */
	async swipe( from, to ) {
		await new Slider( this.page ).dragFinger(
			Array.from( { length: 13 }, ( _, step ) =>
				from.map(
					( start, axis ) =>
						start + ( ( to[ axis ] - start ) * step ) / 12
				)
			)
		);
	}

	/**
	 * Scrolls the page with a finger that starts on the picture.
	 *
	 * @param {number} down Where on the picture, percent from the top.
	 * @param {number} way  Way of the finger in px.
	 */
	async scrollWithFinger( down, way ) {
		const scrolled = () => this.page.evaluate( () => window.scrollY );
		const top = await scrolled();
		const [ x, y ] = await this.point( 80, down );
		await this.swipe( [ x, y ], [ x, y - way ] );
		await expect.poll( scrolled ).toBeGreaterThan( top + way / 2 );
	}

	/**
	 * Notes from now on each place of the divider, each value of the range input
	 * and how long the wrapper has a class.
	 *
	 * @param {string} moving Class while the divider moves by itself.
	 */
	async record( moving ) {
		await this.root.evaluate( ( root, name ) => {
			const find = ( part ) =>
				root.querySelector( `.gslider-before-after-${ part }` );
			const [ frame, handle, input ] = [ 'frame', 'handle', 'range' ].map(
				find
			);
			root.e2eRecord = { places: [], says: [], time: 0 };
			let start = null;
			const note = () => {
				const { places, says } = root.e2eRecord;
				const box = frame.getBoundingClientRect();
				const { left, width } = handle.getBoundingClientRect();
				const place = Math.round(
					( ( left + width / 2 - box.left ) / box.width ) * 100
				);
				const say = `${ input.value }|${ input.getAttribute(
					'aria-valuetext'
				) }`;
				if ( places.at( -1 ) !== place ) {
					places.push( place );
				}
				if ( says.at( -1 ) !== say ) {
					says.push( say );
				}
				if ( root.classList.contains( name ) ) {
					start ??= window.performance.now();
				} else if ( start && ! root.e2eRecord.time ) {
					root.e2eRecord.time = window.performance.now() - start;
				}
				window.requestAnimationFrame( note );
			};
			note();
		}, moving );
	}

	/**
	 * @return {Promise<Object>} What record() has noted.
	 */
	recorded() {
		return this.root.evaluate( ( root ) => root.e2eRecord );
	}
}

module.exports = { Comparison };
