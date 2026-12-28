/**
 * Product Carousel variation chooser (`ProductVariations.php`): shows the
 * chooser, disables values no buyable variation has, and once every
 * attribute is chosen updates the card's price and image and turns its
 * "Select options" link into the cart module's add to cart button. Choosing
 * again, or clearing a choice, puts the card back.
 */

import type { ChosenValues, Variation } from './types';

/**
 * Variations of a chooser.
 *
 * @param chooser Chooser element.
 * @return Variations.
 */
const variationsOf = ( chooser: HTMLElement ): Variation[] => {
	try {
		return JSON.parse( chooser.dataset.variations || '[]' );
	} catch ( error ) {
		return [];
	}
};

/**
 * Whether a variation fits the chosen values; an empty variation value
 * means "any".
 *
 * @param variation Variation.
 * @param chosen    Chosen values by attribute key.
 * @return Whether it fits.
 */
const fits = ( variation: Variation, chosen: ChosenValues ) =>
	Object.entries( chosen ).every(
		( [ key, value ] ) =>
			! value ||
			! variation.attributes?.[ key ] ||
			variation.attributes[ key ] === value
	);

/**
 * The buyable variation of a full choice, or null.
 *
 * @param variations Variations.
 * @param chosen     Chosen values by attribute key.
 * @param keys       Attribute keys.
 * @return Variation.
 */
export const matchVariation = (
	variations: Variation[],
	chosen: ChosenValues,
	keys: string[]
) =>
	keys.every( ( key ) => chosen[ key ] )
		? variations.find(
				( variation ) => variation.buyable && fits( variation, chosen )
		  ) || null
		: null;

/**
 * Whether a value can still lead to a buyable variation, with the other
 * attributes as chosen.
 *
 * @param variations Variations.
 * @param chosen     Chosen values by attribute key.
 * @param key        Attribute key.
 * @param value      Value.
 * @return Whether it can.
 */
export const isAvailable = (
	variations: Variation[],
	chosen: ChosenValues,
	key: string,
	value: string
) =>
	variations.some(
		( variation ) =>
			variation.buyable &&
			fits( variation, { ...chosen, [ key ]: value } )
	);

/**
 * Starts the choosers of a carousel.
 *
 * @param wrapper Carousel wrapper.
 */
export const bindVariations = ( wrapper: HTMLElement ) => {
	wrapper
		.querySelectorAll< HTMLElement >(
			'.gslider-product-carousel-variations[hidden]'
		)
		.forEach( ( chooser ) => {
			// A card, or the quick view, which has the same parts.
			const card = chooser.closest(
				'.gslider-product-carousel-card, .gslider-product-carousel-quick-view-product'
			);
			const button = card?.querySelector< HTMLElement >(
				'[data-gslider-variable]'
			);
			if ( ! card || ! button ) {
				return;
			}
			chooser.hidden = false;

			const variations = variationsOf( chooser );
			const groups = [
				...chooser.querySelectorAll< HTMLElement >(
					'[data-attribute]'
				),
			];
			const keys = groups.map( ( group ) => group.dataset.attribute! );
			const chosen: ChosenValues = {};
			const price = card.querySelector(
				'.gslider-product-carousel-price .price'
			);
			const image = card.querySelector(
				'.gslider-product-carousel-image-link > img, .gslider-product-carousel-quick-view-image'
			);
			const original = {
				price: price?.innerHTML,
				src: image?.getAttribute( 'src' ),
				srcset: image?.getAttribute( 'srcset' ),
				text: button.textContent,
				label: button.getAttribute( 'aria-label' ),
				describedby: button.getAttribute( 'aria-describedby' ),
			};

			const update = () => {
				groups.forEach( ( group ) => {
					const key = group.dataset.attribute!;
					group
						.querySelectorAll<
							HTMLButtonElement | HTMLOptionElement
						>( '[data-value], option[value]' )
						.forEach( ( item ) => {
							const value = item.dataset.value ?? item.value;
							if ( ! value ) {
								return;
							}
							const available = isAvailable(
								variations,
								chosen,
								key,
								value
							);
							item.disabled = ! available;
							if ( item.dataset.value !== undefined ) {
								item.setAttribute(
									'aria-pressed',
									chosen[ key ] === value ? 'true' : 'false'
								);
							}
						} );
				} );

				const match = matchVariation( variations, chosen, keys );
				const buyNow = card.querySelector< HTMLElement >(
					'[data-gslider-buy-now]'
				);
				if ( buyNow ) {
					buyNow.hidden = ! match;
				}
				if ( match ) {
					button.dataset.gsliderAddToCart = 'true';
					button.dataset.product_id = String( match.id );
					button.dataset.variation = JSON.stringify(
						keys.map( ( key ) => ( {
							attribute: key.replace( /^attribute_/, '' ),
							value: chosen[ key ],
						} ) )
					);
					button.textContent =
						button.dataset.addText || original.text;
					button.removeAttribute( 'aria-label' );
					button.removeAttribute( 'aria-describedby' );
					if ( price && match.price ) {
						price.innerHTML = match.price;
					}
					if ( image && match.image?.src ) {
						image.setAttribute( 'src', match.image.src );
						if ( match.image.srcset ) {
							image.setAttribute( 'srcset', match.image.srcset );
						} else {
							image.removeAttribute( 'srcset' );
						}
					}
					return;
				}

				delete button.dataset.gsliderAddToCart;
				delete button.dataset.variation;
				button.textContent = original.text;
				[ 'aria-label', 'aria-describedby' ].forEach( ( name ) => {
					const value =
						original[
							name === 'aria-label' ? 'label' : 'describedby'
						];
					if ( value ) {
						button.setAttribute( name, value );
					}
				} );
				if ( price && original.price !== undefined ) {
					price.innerHTML = original.price;
				}
				if ( image && original.src ) {
					image.setAttribute( 'src', original.src );
					if ( original.srcset ) {
						image.setAttribute( 'srcset', original.srcset );
					}
				}
			};

			chooser.addEventListener( 'click', ( event ) => {
				const swatch = (
					event.target as Element
				 ).closest< HTMLButtonElement >(
					'.gslider-product-carousel-swatch'
				);
				if ( ! swatch || swatch.disabled ) {
					return;
				}
				const key =
					swatch.closest< HTMLElement >( '[data-attribute]' )!.dataset
						.attribute!;
				chosen[ key ] =
					chosen[ key ] === swatch.dataset.value
						? ''
						: swatch.dataset.value!;
				update();
			} );
			chooser.addEventListener( 'change', ( event ) => {
				const select = ( event.target as Element ).closest( 'select' );
				if ( select ) {
					chosen[
						select.closest< HTMLElement >(
							'[data-attribute]'
						)!.dataset.attribute!
					] = select.value;
					update();
				}
			} );
			update();
		} );
};
