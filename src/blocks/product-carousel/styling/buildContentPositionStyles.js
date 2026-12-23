/**
 * Product Carousel content position: where the name, the price and the
 * button sit relative to the image on each device (`contentPosition`).
 * Kept apart from the other card styles, without aliased imports, so the
 * unit tests can load it.
 */

/**
 * A rule, or nothing when it has no declarations.
 *
 * @param {string} selector     Selector list.
 * @param {string} declarations Declarations.
 * @return {string} CSS rule or an empty string.
 */
const rule = ( selector, declarations ) =>
	declarations.trim() ? `${ selector } { ${ declarations.trim() } }` : '';

/** Content positions, with the card's flex direction for each. */
const CONTENT_DIRECTIONS = {
	below: 'column',
	above: 'column-reverse',
	left: 'row-reverse',
	right: 'row',
	over: 'column',
};

/**
 * Whether the carousel prints the play/pause button: it moves on its own (a
 * marquee or autoplay) and the button is not turned off. Mirrors the
 * renderer's `show_play_pause`.
 *
 * @param {Object} attributes Block attributes.
 * @return {boolean} True when the button shows.
 */
export const showsPlayPause = ( attributes ) =>
	( attributes.carouselMode === 'marquee' ||
		Boolean( attributes.autoplay ) ) &&
	attributes.showPlayPause !== false;

/** Positions that put the name in the top inline-end corner of the card. */
const UNDER_PLAY_PAUSE = [ 'right', 'above' ];

/**
 * Colour of the panel the content sits on over the image: the card's own
 * background colour, so the text colours chosen for the card stay readable.
 * Without one it is the theme's base colour, or white.
 *
 * @param {Object} attributes Block attributes.
 * @return {string} CSS colour.
 */
export const contentPanelColor = ( attributes ) =>
	( attributes.productCardNormalBackgroundType || 'classic' ) === 'classic' &&
	attributes.productCardNormalClassicColor
		? attributes.productCardNormalClassicColor
		: 'var(--wp--preset--color--base, #ffffff)';

/**
 * Where the card content sits on one device. Nothing is added while every
 * device keeps it below the image (the stylesheet's layout). Otherwise each
 * device gets the full set of declarations, so a position set for a wider
 * screen never carries over to a narrower one. Left and right use the row
 * directions, which mirror on right-to-left sites. Over the image, the
 * image and the content share one grid cell, so the card grows to the taller
 * of the two and never cuts the content; the content sits at the bottom on a
 * floating caption: a rounded panel in the card's colour with a margin on
 * every side, so the image shows around it. The panel is 88% opaque and
 * blurs what is behind it, which keeps the text at its contrast on any
 * photo, and the first part of the content loses the space it keeps above it
 * under an image. On a device that hides the image it stays in the card's flow. The selectors use child combinators only: the
 * style generator drops sibling ones.
 *
 * @param {Object} attributes Block attributes.
 * @param {string} device     `Desktop`, `Tablet` or `Mobile`.
 * @param {string} wrapper    Wrapper selector.
 * @return {string} CSS rules.
 */
export const buildContentPositionStyles = ( attributes, device, wrapper ) => {
	const positionOf = ( each ) =>
		CONTENT_DIRECTIONS[ attributes.contentPosition?.[ each ] ]
			? attributes.contentPosition[ each ]
			: 'below';
	// Buttons over the image: only below the image, and only with the image shown.
	const actionsOverOn = ( each ) =>
		attributes.actionsOverImage?.[ each ] === true &&
		positionOf( each ) === 'below' &&
		attributes.showProductImage?.[ each ] !== false;
	const fullWidthOn = ( each ) =>
		attributes.actionsFullWidth?.[ each ] === true;
	// Full-width buttons in the card's flow, not over the image.
	const fullBelowOn = ( each ) =>
		fullWidthOn( each ) && ! actionsOverOn( each );
	const devices = [ 'Desktop', 'Tablet', 'Mobile' ];
	const layoutChanged = devices.some(
		( each ) => positionOf( each ) !== 'below' || actionsOverOn( each )
	);
	if ( ! layoutChanged && ! devices.some( fullBelowOn ) ) {
		return '';
	}

	const position = positionOf( device );
	const isSide = position === 'left' || position === 'right';
	const isOver =
		position === 'over' &&
		attributes.showProductImage?.[ device ] !== false;
	const actionsOver = actionsOverOn( device );
	const isGrid = isOver || actionsOver;
	const card = `${ wrapper } .gslider-product-carousel-card`;
	const image = `${ card } > .gslider-product-carousel-image`;
	const body = `${ card } > .gslider-product-carousel-body`;
	const actions = `${ body } > .gslider-product-carousel-actions`;
	const panel = contentPanelColor( attributes );
	const slide = attributes.actionsOverImageMotion === 'slide';
	const keepClear = ( each ) =>
		showsPlayPause( attributes ) &&
		UNDER_PLAY_PAUSE.includes( positionOf( each ) );
	const fade = ( height ) =>
		`background: ${ panel }; background: linear-gradient(to bottom, color-mix(in srgb, ${ panel } 0%, transparent) 0, color-mix(in srgb, ${ panel } 92%, transparent) ${ height });`;

	let gridTemplate = 'none';
	if ( isOver ) {
		gridTemplate = '1fr / minmax(0, 1fr)';
	} else if ( actionsOver ) {
		gridTemplate = 'none / minmax(0, 1fr)';
	}

	return [
		...( layoutChanged ? buildLayoutRules() : [] ),
		buildActionsRules(),
		/* The play/pause button sits in the top inline-end corner: keep the
		   name clear of it where the content starts there. */
		devices.some( keepClear )
			? rule(
					`${ card } .gslider-product-carousel-name`,
					`padding-inline-end: ${
						keepClear( device ) ? '40px' : '0'
					};`
			  )
			: '',
	].join( ' ' );

	/**
	 * The card, the image and the body for the content position.
	 *
	 * @return {string[]} CSS rules.
	 */
	function buildLayoutRules() {
		return [
			rule(
				card,
				[
					`display: ${ isGrid ? 'grid' : 'flex' };`,
					`grid-template: ${ gridTemplate };`,
					`flex-direction: ${ CONTENT_DIRECTIONS[ position ] };`,
					`column-gap: ${ isSide ? '16px' : 'normal' };`,
					`overflow: ${ isOver ? 'hidden' : 'visible' };`,
				].join( ' ' )
			),
			rule(
				image,
				[
					`grid-area: ${ isGrid ? '1 / 1' : 'auto' };`,
					isSide
						? 'flex: 0 0 40%; width: 40%;'
						: 'flex: 0 1 auto; width: auto;',
				].join( ' ' )
			),
			rule(
				body,
				isOver
					? [
							'display: flex;',
							'grid-area: 1 / 1;',
							'align-self: end;',
							'position: relative;',
							'z-index: 1;',
							/* Room above for the badges on the image, where the
							   content is taller than the image. */
							'margin: 44px 10px 10px;',
							'padding: 12px 14px;',
							'border-radius: 12px;',
							`background: ${ panel }; background: color-mix(in srgb, ${ panel } 88%, transparent);`,
							'-webkit-backdrop-filter: blur(12px) saturate(1.4); backdrop-filter: blur(12px) saturate(1.4);',
							'box-shadow: 0 1px 2px rgba(15, 23, 42, 0.08);',
							'--gslider-pc-body-start: 0;',
					  ].join( ' ' )
					: `display: ${
							actionsOver ? 'contents' : 'flex'
					  }; grid-area: auto; align-self: auto; position: static; z-index: auto; margin: 0; padding: 0; border-radius: 0; background: none; -webkit-backdrop-filter: none; backdrop-filter: none; box-shadow: none; --gslider-pc-body-start: initial;`
			),
		];
	}

	/**
	 * The buttons row: over the image, or full width in the card's flow.
	 *
	 * @return {string} CSS rules.
	 */
	function buildActionsRules() {
		const fullWidth = fullWidthOn( device );
		const fullBelow = fullBelowOn( device );
		const stretch = rule(
			`${ actions } > *`,
			( actionsOver && fullWidth ) || fullBelow
				? 'flex: 1 1 100%; text-align: center;'
				: 'flex: 0 1 auto; text-align: inherit;'
		);
		/* In the card's flow the parts stack, so the gap replaces the space
		   the stylesheet puts before Buy now, quick view and View cart. */
		const margins = devices.some( fullBelowOn )
			? [
					rule(
						`${ actions } > .gslider-product-carousel-buy-now, ${ actions } > .gslider-product-carousel-quick-view-button, ${ actions } > .added_to_cart`,
						`margin-inline-start: ${ fullBelow ? '0' : '8px' };`
					),
					rule(
						`${ actions } > .gslider-product-carousel-quick-view-button:first-child`,
						'margin-inline-start: 0;'
					),
			  ].join( ' ' )
			: '';
		if ( ! devices.some( actionsOverOn ) ) {
			/* Full width in the card's flow: each part of the row (the
			   button, Buy now, quick view, the quantity field, the View cart
			   link) takes a line of its own across the card. */
			return margins
				? [
						rule(
							actions,
							fullBelow
								? 'display: flex; flex-wrap: wrap; gap: 8px; padding: 12px 0 0;'
								: 'display: block; flex-wrap: nowrap; gap: normal; padding: 12px 0 0;'
						),
						stretch,
						margins,
				  ].join( ' ' )
				: '';
		}
		/* Buttons over the image: they share the image's grid cell at its
		   bottom edge, on a panel in the card colour so they keep the contrast
		   they have on the card, and show on hover and keyboard focus (always
		   on touch screens, by the stylesheet). The body's other parts follow
		   the image as before. Full width, each button fills the bottom edge
		   as a bar on its own colours; what follows an added product (the
		   View cart link and the message) takes a row of its own on the card
		   colour, so it stays readable over the photo. Sliding, they move up from the
		   bottom of the image and are clipped to their own box on the way, so
		   they never cover the text under the image. A device that keeps the
		   buttons in the card's flow resets every declaration, or makes the
		   row full width. */
		const over = [
			rule(
				actions,
				actionsOver
					? [
							'grid-area: 1 / 1;',
							'align-self: end;',
							'position: relative;',
							'z-index: 2;',
							'display: flex;',
							'flex-wrap: wrap;',
							'justify-content: center;',
							fullWidth ? 'gap: 0;' : 'gap: 8px;',
							fullWidth
								? `padding: 0; background: ${ panel };`
								: [
										'padding: 28px 12px 12px;',
										fade( '24px' ),
								  ].join( ' ' ),
							slide
								? 'opacity: 1; transform: translateY(100%); clip-path: inset(0 0 100% 0); transition: transform 0.25s ease, clip-path 0.25s ease;'
								: 'opacity: 0; transition: opacity 0.2s ease;',
					  ].join( ' ' )
					: [
							fullBelow
								? 'grid-area: auto; align-self: auto; position: static; z-index: auto; display: flex; flex-wrap: wrap; justify-content: normal; gap: 8px; padding: 12px 0 0; background: none; opacity: 1; transition: none;'
								: 'grid-area: auto; align-self: auto; position: static; z-index: auto; display: block; flex-wrap: nowrap; justify-content: normal; gap: normal; padding: 12px 0 0; background: none; opacity: 1; transition: none;',
							slide ? 'transform: none; clip-path: none;' : '',
					  ].join( ' ' )
			),
			rule(
				`${ card }:hover > .gslider-product-carousel-body > .gslider-product-carousel-actions, ${ card }:focus-within > .gslider-product-carousel-body > .gslider-product-carousel-actions`,
				slide
					? 'opacity: 1; transform: none; clip-path: inset(0);'
					: 'opacity: 1;'
			),
			devices.some( fullWidthOn ) ? stretch : '',
		].join( ' ' );
		return margins ? `${ over } ${ margins }` : over;
	}
};
