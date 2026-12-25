/* eslint-env browser */
/**
 * Measurement helpers for a visual block audit. Runs in the page.
 *
 * preview.js copies this file next to the preview pages and loads it in each
 * of them, so `window.gsliderAudit` is ready in the console:
 *
 *   gsliderAudit.measure( 'post-carousel' )
 *   await gsliderAudit.scan( { pages: [ 'fix-classic', 'fix-classic-narrow' ] } )
 *
 * On any other page of the site, load it first and pass full URLs to scan():
 *
 *   await import( '/wp-content/uploads/gslider-audit/audit.js' )
 *
 * Everything here reads the page. Nothing is clicked, typed or saved.
 */
( () => {
	/**
	 * Selectors of the parts a block is made of. Add one profile per block.
	 * Parts a block does not have can be left out.
	 */
	const profiles = {
		'post-carousel': {
			wrapper: '.gslider-post-carousel-wrapper',
			track: '.swiper:not(.gslider-newsroom-queue)',
			slide: ':scope > .swiper-wrapper > .swiper-slide',
			card: '.gslider-post-carousel-card',
			image: '.gslider-post-carousel-image',
			title: '.gslider-post-carousel-title',
			titleText: '.gslider-post-title-text',
			excerpt: '.gslider-post-carousel-excerpt',
			meta: '.gslider-post-carousel-meta',
			metaText: '.gslider-post-date, .gslider-post-reading-time',
			separator: '.gslider-meta-sep',
			button: '.gslider-post-carousel-readmore-btn',
			buttonText: '.gslider-readmore-text',
			badge: '.gslider-taxonomy-badge-overlay, .gslider-post-carousel-categories',
			prev: '.swiper-button-prev',
			next: '.swiper-button-next',
			bullet: '.swiper-pagination-bullet',
			// Text inside these sits on a photo, so its contrast cannot be computed.
			photoSurface:
				'.is-layout-overlay, .is-layout-hero, .is-layout-grid',
			body: '.gslider-post-carousel-body',
		},
		'product-carousel': {
			wrapper: '.gslider-product-carousel-wrapper',
			track: '.swiper',
			slide: ':scope > .swiper-wrapper > .swiper-slide',
			card: '.gslider-product-carousel-card',
			image: '.gslider-product-carousel-image',
			title: '.gslider-product-carousel-name',
			titleText: '.gslider-product-carousel-name-link',
			excerpt: '.gslider-product-carousel-description',
			meta: '.gslider-product-carousel-price',
			metaText: '.gslider-product-carousel-price',
			button: '.gslider-product-carousel-actions .button',
			badge: '.gslider-product-carousel-badges',
			prev: '.swiper-button-prev',
			next: '.swiper-button-next',
			bullet: '.swiper-pagination-bullet',
			body: '.gslider-product-carousel-body',
		},
	};

	// Captured while the script loads; scan() resolves preview names against it.
	const scriptUrl = document.currentScript?.src;

	// Elements may belong to an iframe, so ask their own window.
	const styleOf = ( element ) =>
		element.ownerDocument.defaultView.getComputedStyle( element );

	const rect = ( element ) => {
		if ( ! element ) {
			return null;
		}
		const box = element.getBoundingClientRect();
		return {
			x: Math.round( box.left ),
			y: Math.round( box.top ),
			w: Math.round( box.width ),
			h: Math.round( box.height ),
			r: Math.round( box.right ),
			b: Math.round( box.bottom ),
		};
	};

	const isVisible = ( element ) => {
		if ( ! element ) {
			return false;
		}
		const style = styleOf( element );
		return (
			style.display !== 'none' &&
			style.visibility !== 'hidden' &&
			element.getBoundingClientRect().width > 0
		);
	};

	const overlap = ( a, b ) =>
		a && b
			? Math.max( 0, Math.min( a.r, b.r ) - Math.max( a.x, b.x ) ) *
			  Math.max( 0, Math.min( a.b, b.b ) - Math.max( a.y, b.y ) )
			: 0;

	/**
	 * Whether a slide is turned in 3D, as the side slides of a coverflow,
	 * cube or flip carousel are. A bounding box is the box of the projected
	 * element, so boxes inside a turned slide overlap where the flat card
	 * has room; the overlap checks skip such slides.
	 *
	 * @param {HTMLElement} slide Slide element.
	 * @return {boolean} True when the slide is rotated out of the page plane.
	 */
	const isTurned = ( slide ) => {
		const { transform } = styleOf( slide );
		if ( ! transform || transform === 'none' ) {
			return false;
		}
		const matrix = new slide.ownerDocument.defaultView.DOMMatrix(
			transform
		);
		return (
			Math.abs( matrix.m13 ) +
				Math.abs( matrix.m23 ) +
				Math.abs( matrix.m31 ) +
				Math.abs( matrix.m32 ) >
			0.001
		);
	};

	const clip = ( a, b ) =>
		a && b
			? {
					x: Math.max( a.x, b.x ),
					y: Math.max( a.y, b.y ),
					r: Math.min( a.r, b.r ),
					b: Math.min( a.b, b.b ),
			  }
			: a;

	const toRgb = ( color ) => {
		const parts = color.match( /[\d.]+/g );
		return parts ? parts.map( Number ) : null;
	};

	const luminance = ( [ red, green, blue ] ) => {
		const channel = ( value ) => {
			const v = value / 255;
			return v <= 0.03928
				? v / 12.92
				: Math.pow( ( v + 0.055 ) / 1.055, 2.4 );
		};
		return (
			0.2126 * channel( red ) +
			0.7152 * channel( green ) +
			0.0722 * channel( blue )
		);
	};

	/**
	 * WCAG contrast of an element's text against the first opaque background
	 * behind it, or a note when that background is a photo or a gradient.
	 *
	 * @param {Element} element Element holding the text.
	 * @param {Object}  profile Block profile.
	 * @return {number|string|null} Contrast ratio, a note, or null when hidden.
	 */
	const contrast = ( element, profile ) => {
		if ( ! isVisible( element ) ) {
			return null;
		}
		let background = [ 255, 255, 255 ];
		for (
			let node = element;
			node && node !== element.ownerDocument.documentElement;
			node = node.parentElement
		) {
			const style = styleOf( node );
			if ( style.backgroundImage !== 'none' ) {
				return 'n/a (gradient or image)';
			}
			const color = toRgb( style.backgroundColor );
			if ( color && ( color.length < 4 || color[ 3 ] > 0.5 ) ) {
				background = color;
				break;
			}
			if (
				profile.body &&
				profile.photoSurface &&
				node.matches( profile.body ) &&
				node.closest( profile.photoSurface )
			) {
				return 'n/a (photo)';
			}
		}
		const a = luminance( toRgb( styleOf( element ).color ) );
		const b = luminance( background );
		return (
			Math.round(
				( ( Math.max( a, b ) + 0.05 ) / ( Math.min( a, b ) + 0.05 ) ) *
					100
			) / 100
		);
	};

	const lineCount = ( element ) => {
		if ( ! isVisible( element ) ) {
			return 0;
		}
		const style = styleOf( element );
		const lineHeight =
			parseFloat( style.lineHeight ) ||
			parseFloat( style.fontSize ) * 1.3;
		return Math.round(
			element.getBoundingClientRect().height / lineHeight
		);
	};

	/**
	 * Count visible separators that have no sibling item on one side in
	 * their row: one left alone at the start or the end of a wrapped line.
	 *
	 * @param {Element} row     The row holding items and separators.
	 * @param {Object}  profile Block profile.
	 * @return {number} Number of such separators.
	 */
	const edgeSeparators = ( row, profile ) => {
		if ( ! profile.separator || ! isVisible( row ) ) {
			return 0;
		}
		const rowBox = row.getBoundingClientRect();
		const isClipped = styleOf( row ).clipPath !== 'none';
		const items = [ ...row.children ]
			.filter( ( child ) => ! child.matches( profile.separator ) )
			.map( ( child ) => child.getBoundingClientRect() )
			.filter( ( box ) => box.width > 0 );
		return [ ...row.querySelectorAll( profile.separator ) ].filter(
			( separator ) => {
				const box = separator.getBoundingClientRect();
				const cx = box.left + box.width / 2;
				const cy = box.top + box.height / 2;
				if (
					box.width === 0 ||
					( isClipped &&
						( cx < rowBox.left - 2 || cx > rowBox.right + 2 ) )
				) {
					return false;
				}
				const inRow = items.filter(
					( item ) => cy > item.top - 1 && cy < item.bottom + 1
				);
				return ! (
					inRow.some( ( item ) => item.right <= cx + 1 ) &&
					inRow.some( ( item ) => item.left >= cx - 1 )
				);
			}
		).length;
	};

	/**
	 * Measure the first block of a profile on the current page.
	 *
	 * @param {string|Object} profileOrName Profile name or a profile object.
	 * @param {Document}      doc           Document to measure (default: this page).
	 * @return {Object} Sizes, overlaps, contrast ratios and card styles.
	 */
	const measure = ( profileOrName, doc = document ) => {
		const profile =
			typeof profileOrName === 'string'
				? profiles[ profileOrName ]
				: profileOrName;
		if ( ! profile ) {
			throw new Error( `No audit profile "${ profileOrName }".` );
		}
		const view = doc.defaultView;
		const wrapper = doc.querySelector( profile.wrapper );
		if ( ! wrapper ) {
			throw new Error( `No ${ profile.wrapper } on this page.` );
		}

		// A page in a hidden tab never advances its transitions, and a
		// computed style read then returns the value the transition started from.
		doc.getAnimations().forEach( ( animation ) => {
			try {
				animation.finish();
			} catch ( error ) {
				// Endless animations cannot be finished.
			}
		} );

		const track = wrapper.querySelector( profile.track ) || wrapper;
		const trackBox = rect( track );
		// A track clips its slides with overflow, or with an inset clip-path
		// that leaves room for card shadows (Product Carousel).
		const isTrackClipped =
			styleOf( track ).overflowX !== 'visible' ||
			styleOf( track ).clipPath.startsWith( 'inset(' );
		const slides = [ ...track.querySelectorAll( profile.slide ) ].filter(
			( slide ) => {
				const box = slide.getBoundingClientRect();
				return (
					box.width > 0 &&
					( ! isTrackClipped ||
						( box.right > trackBox.x + 2 &&
							box.left < trackBox.r - 2 ) )
				);
			}
		);
		const prev = wrapper.querySelector( profile.prev );
		const next = wrapper.querySelector( profile.next );

		const cards = slides.slice( 0, 6 ).map( ( slide ) => {
			const find = ( selector ) =>
				selector ? slide.querySelector( selector ) : null;
			const cardElement = find( profile.card ) || slide;
			const card = rect( cardElement );
			const shown = isTrackClipped ? clip( card, trackBox ) : card;
			const title = find( profile.title );
			const excerpt = find( profile.excerpt );
			const meta = find( profile.meta );
			const button = find( profile.button );
			const badge = find( profile.badge );
			const image = find( profile.image );
			const outside = [ title, excerpt, meta, button ]
				.filter( isVisible )
				.filter( ( element ) => {
					const box = element.getBoundingClientRect();
					return (
						box.bottom > card.b + 1 ||
						box.right > card.r + 1 ||
						box.left < card.x - 1
					);
				} )
				.map( ( element ) => element.className.split( ' ' )[ 0 ] );

			return {
				title: title?.textContent.trim().slice( 0, 28 ),
				turned: isTurned( slide ),
				card,
				image: isVisible( image ) ? rect( image ) : null,
				titleFont: title ? styleOf( title ).fontSize : null,
				titleLines: lineCount( title ),
				titleContrast: contrast(
					find( profile.titleText ) || title,
					profile
				),
				excerptLines: lineCount( excerpt ),
				excerptContrast: contrast( excerpt, profile ),
				metaContrast: contrast( find( profile.metaText ), profile ),
				edgeSeparators: meta ? edgeSeparators( meta, profile ) : 0,
				button: isVisible( button )
					? {
							...rect( button ),
							background: styleOf( button ).backgroundColor,
							color: styleOf( button ).color,
							contrast: contrast(
								find( profile.buttonText ) || button,
								profile
							),
							radius: styleOf( button ).borderRadius,
					  }
					: null,
				badgeOverTitle: overlap( rect( badge ), rect( title ) ) > 0,
				titleOverExcerpt: overlap( rect( title ), rect( excerpt ) ) > 0,
				metaOverButton: overlap( rect( meta ), rect( button ) ) > 0,
				arrowOverCard:
					( isVisible( prev ) &&
						overlap( rect( prev ), shown ) > 0 ) ||
					( isVisible( next ) && overlap( rect( next ), shown ) > 0 ),
				outsideCard: outside,
			};
		} );

		const firstCard =
			slides[ 0 ]?.querySelector( profile.card ) || slides[ 0 ];
		const cardStyle = firstCard ? styleOf( firstCard ) : null;
		const bullet = wrapper.querySelector( profile.bullet );

		return {
			viewport: view.innerWidth,
			pageOverflowX: doc.documentElement.scrollWidth > view.innerWidth,
			wrapper: {
				...rect( wrapper ),
				padding: styleOf( wrapper ).padding,
			},
			track: trackBox,
			columns: track.swiper?.params.slidesPerView ?? null,
			visibleSlides: slides.length,
			gap: slides[ 0 ] ? styleOf( slides[ 0 ] ).marginRight : null,
			arrows: {
				prev: isVisible( prev ) ? rect( prev ) : 'hidden',
				next: isVisible( next ) ? rect( next ) : 'hidden',
			},
			bullet: isVisible( bullet ) ? rect( bullet ) : 'hidden',
			cardStyle: cardStyle
				? {
						background: cardStyle.backgroundColor,
						border: cardStyle.border,
						radius: cardStyle.borderRadius,
						padding: cardStyle.padding,
						shadow: cardStyle.boxShadow,
				  }
				: null,
			cards,
		};
	};

	/**
	 * Turn one measurement into a list of defect flags.
	 *
	 * @param {Object} result Return value of measure().
	 * @return {string[]} Flags, empty when nothing was found.
	 */
	const flags = ( result ) => {
		const found = [];
		if ( result.pageOverflowX ) {
			found.push( 'page-overflow-x' );
		}
		result.cards.forEach( ( card, index ) => {
			// Inside a turned slide the boxes overlap where the flat card has room.
			const insideChecks = card.turned
				? []
				: [ 'badgeOverTitle', 'titleOverExcerpt', 'metaOverButton' ];
			[ ...insideChecks, 'arrowOverCard' ].forEach( ( key ) => {
				if ( card[ key ] ) {
					found.push( `card${ index }:${ key }` );
				}
			} );
			if ( card.outsideCard.length && ! card.turned ) {
				found.push(
					`card${ index }:outside(${ card.outsideCard.join( ',' ) })`
				);
			}
			if ( card.edgeSeparators ) {
				found.push(
					`card${ index }:edgeSeparators=${ card.edgeSeparators }`
				);
			}
			[ 'titleContrast', 'excerptContrast', 'metaContrast' ].forEach(
				( key ) => {
					if (
						typeof card[ key ] === 'number' &&
						card[ key ] < 4.5
					) {
						found.push(
							`card${ index }:${ key }=${ card[ key ] }`
						);
					}
				}
			);
			if (
				typeof card.button?.contrast === 'number' &&
				card.button.contrast < 4.5
			) {
				found.push(
					`card${ index }:buttonContrast=${ card.button.contrast }`
				);
			}
		} );
		return found;
	};

	/**
	 * Measure several pages at several widths in hidden iframes.
	 *
	 * @param {Object}   options         Scan options.
	 * @param {string[]} options.pages   Preview names (without .html) or full URLs.
	 * @param {number[]} options.widths  Viewport widths in pixels.
	 * @param {string}   options.profile Profile name.
	 * @param {number}   options.settle  Milliseconds to wait after load.
	 * @return {Promise<Object>} `{ "<page>@<width>": { columns, card, flags } }`.
	 */
	const scan = async ( {
		pages,
		widths = [ 1440, 820, 390 ],
		profile = 'post-carousel',
		settle = 900,
	} ) => {
		const base = new URL( '.', scriptUrl || location.href );
		const results = {};
		for ( const page of pages ) {
			for ( const width of widths ) {
				const frame = document.createElement( 'iframe' );
				frame.style.cssText = `position:fixed;left:0;top:0;width:${ width }px;height:900px;border:0;opacity:0;pointer-events:none`;
				const url = new URL(
					/^https?:/.test( page ) ? page : `${ page }.html`,
					base
				);
				url.searchParams.set( 'audit', Date.now() );
				frame.src = url.href;
				document.body.appendChild( frame );
				await new Promise( ( resolve ) => {
					frame.onload = resolve;
				} );
				await new Promise( ( resolve ) =>
					setTimeout( resolve, settle )
				);
				let entry;
				try {
					const result = measure( profile, frame.contentDocument );
					entry = {
						columns: result.columns,
						card: result.cards[ 0 ]?.card.w ?? null,
						arrows:
							result.arrows.prev === 'hidden'
								? 'hidden'
								: 'shown',
						flags: flags( result ),
					};
				} catch ( error ) {
					entry = { error: error.message };
				}
				results[ `${ page }@${ width }` ] = entry;
				frame.remove();
			}
		}
		return results;
	};

	window.gsliderAudit = { profiles, measure, flags, scan };
} )();
