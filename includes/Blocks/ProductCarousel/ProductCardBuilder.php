<?php
/**
 * Product Carousel card builder.
 *
 * Builds one carousel slide for a WooCommerce product: image, sale badge,
 * name and price, linked to the product page.
 *
 * @package GSlider\Blocks\ProductCarousel
 * @since   1.2.4
 */

namespace GSlider\Blocks\ProductCarousel;

use GSlider\Carousel\EmbedVideoBuilder;

if ( ! defined( 'ABSPATH' ) ) {
    exit;
}

if ( ! class_exists( ProductCardBuilder::class, false ) ) {

    /**
     * Renders Product Carousel slide cards.
     *
     * Every commerce element comes from WooCommerce: the image from
     * WC_Product::get_image(), the price from WC_Product::get_price_html()
     * and the badge from the `woocommerce_sale_flash` filter (the block's
     * own badge when a theme empties it), the link
     * through the `woocommerce_loop_product_link` filter. The block never
     * computes a price, so currency, tax display and plugins that filter
     * prices keep working. That HTML is printed as WooCommerce returns it,
     * after its own filters, as WooCommerce's templates print it; text the
     * block prints itself is escaped.
     *
     * @since 1.2.4
     */
    class ProductCardBuilder {

        /**
         * Tags the product name may use.
         *
         * @since 1.2.4
         *
         * @var string[]
         */
        private const NAME_TAGS = array( 'h2', 'h3', 'h4', 'h5', 'h6', 'p', 'div', 'span' );

        /** Eye icon of the quick view button; ProductCard.tsx draws the same one. */
        private const QUICK_VIEW_ICON = '<svg aria-hidden="true" focusable="false" width="20" height="20" viewBox="0 0 24 24"><path fill="currentColor" d="M12 5c-5 0-8.6 3.6-10 7 1.4 3.4 5 7 10 7s8.6-3.6 10-7c-1.4-3.4-5-7-10-7zm0 11.5a4.5 4.5 0 1 1 0-9 4.5 4.5 0 0 1 0 9zm0-2.5a2 2 0 1 0 0-4 2 2 0 0 0 0 4z"/></svg>';

        /** Transitions of the hover image. */
        public const HOVER_EFFECTS = array( 'fade', 'slide', 'zoom', 'flip' );

        /**
         * Parts of the card body in their default order. The `cardElementOrder`
         * attribute changes it; content-order.ts holds the same list.
         *
         * @since 1.2.4
         *
         * @var string[]
         */
        public const ELEMENT_ORDER = array( 'terms', 'name', 'description', 'rating', 'price', 'meta', 'stock', 'button' );

        /**
         * A complete order of the card parts: unknown and repeated keys are
         * dropped and missing ones are added at the end, in their default
         * order. Mirrors normalizeElementOrder() in content-order.ts.
         *
         * @since 1.2.4
         *
         * @param mixed $raw_order Stored `cardElementOrder`.
         * @return string[] Every card part, once.
         */
        public static function element_order( $raw_order ): array {
            $order = is_array( $raw_order ) ? array_values( array_unique( array_intersect( $raw_order, self::ELEMENT_ORDER ) ) ) : array();

            return array_merge( $order, array_values( array_diff( self::ELEMENT_ORDER, $order ) ) );
        }

        /**
         * Cards printed with a button so far in this request, so the IDs
         * WooCommerce gives a button's description stay unique when one
         * product shows in two carousels.
         *
         * @since 1.2.4
         *
         * @var int
         */
        private static $button_count = 0;

        /**
         * Renders a `.swiper-slide` card for a product.
         *
         * Sets the global post and product for the card, as WooCommerce's
         * loop does, so WooCommerce functions and other plugins' filters see
         * the right product, and restores both afterwards.
         *
         * Context keys, each optional:
         * - `name_tag`: tag of the product name, default `h3`.
         * - `name_limit_type`: `none` (default), `lines` (clamped by the styles),
         *   `words` or `characters`, with `name_limit` as the most of them.
         * - `show_image`, `show_name`, `show_price`, `show_badge`, `show_button`:
         *   whether the image, the name, the price, the sale badge and the
         *   add to cart button print, default true.
         * - `button_text`: text for the button; empty keeps WooCommerce's text.
         * - `show_rating`: whether the star rating prints, default true.
         * - `show_review_count`: whether the review count follows the stars, default false.
         * - `show_empty_rating`: whether a product without reviews shows empty stars, default false.
         * - `swap_price_rating`: whether the rating takes the place of the price on
         *   hover and keyboard focus, for products that show both, default false.
         * - `rating_style`: `stars` (default), or `compact`: one star and the number.
         * - `rating_beside_labels`: whether the rating shares the line of the
         *   category and tag labels, default false.
         * - `price_beside_name`: whether the price stands at the end of the name's
         *   line, default false.
         * - `price_beside_button`: whether the price stands before the buttons, on
         *   their line, default false.
         * - `meta_style`: `inline`, or `table` for rows with the value at the end.
         * - `show_quick_view`: the quick view button (`quick_view_text`), default
         *   off; `quick_view_style` `text` (default) or `icon`, a round button in
         *   the top corner of the image. With `image_on_every_device` false
         *   (default true) the text button prints too, for the devices that hide
         *   the image; styling.ts shows one of the two.
         * - `show_stock`, `show_stock_bar`: whether WooCommerce's stock text and a
         *   sold / available bar print, default false.
         * - `badge_content`: `text` (default), `percentage` or `both` on the sale badge.
         * - `badge_text`: text for the sale badge; empty keeps "Sale!".
         * - `show_out_of_stock_badge`: an "Out of stock" badge on sold-out products,
         *   in place of the sale badge (default off).
         * - `out_of_stock_text`: text for that badge; empty keeps "Out of stock".
         * - `sale_position`, `out_of_stock_position`: the corners of those badges,
         *   so other badges in the same corner stack under them.
         * - `show_description`: the description under the name (default off), from
         *   `description_source` (`short` or `full`), cut to `description_limit`
         *   `words` or `characters`, or clamped to that many `lines` by the styles
         *   (`description_limit_type`); `show_read_more` adds a link with
         *   `read_more_text` (empty keeps "Read more").
         * - `show_sku`, `show_brand`, `show_weight`, `show_dimensions`: product
         *   details under the price (default off), each with a label from
         *   `sku_label`, `brand_label`, `weight_label` or `dimensions_label`
         *   (empty keeps the default).
         * - `show_custom_field`: the value of the public custom field
         *   `custom_field_key` as the last detail, with `custom_field_label`.
         * - `show_categories`, `show_tags`: category and tag labels above the name
         *   (default off), at most `category_max` / `tag_max` terms each (1 to 10,
         *   default 2), linked to their archives unless `term_links` is false.
         * - `badges`: New, Featured, Best seller, Top rated and custom badge
         *   settings from ProductBadges::parse() and ProductBadges::load().
         * - `image_size`: image size, default `woocommerce_thumbnail`.
         * - `show_variations`: a variation chooser before a variable product's
         *   button (at most two attributes and 30 variations).
         * - `show_countdown`: a countdown to the end of the sale under the price,
         *   `countdown_style` `inline` (default) or `boxed`.
         * - `show_buy_now`: a "Buy now" button (`buy_now_text`) after a button the
         *   cart module handles, going to the checkout.
         * - `show_quantity`: a quantity field before a button the cart module
         *   handles, for products that are not sold one at a time.
         * - `show_share`: a share button (and `share_networks` links) after the
         *   add to cart button, with `share_text` (empty keeps "Share").
         * - `card_classes`: extra card classes, such as the entrance animation.
         * - `card_colors`: the cards take four background colours in turn, by
         *   their place in the carousel (`card_index`, from 0), default false.
         * - `placeholder_id`: attachment shown for products without an image;
         *   0 (default) keeps the store's placeholder.
         * - `hover_image`: `none` (default), `fade`, `slide`, `zoom` or `flip`: the
         *   first gallery image shows on hover and keyboard focus.
         * - `lazy_load`: whether the image loads lazily, default true; `'auto'`
         *   leaves the choice to WordPress, which loads the first images of a
         *   page at once and the later ones lazily.
         * - `fetch_priority`: `high` to ask the browser for the image first;
         *   anything else leaves WordPress's choice.
         *
         * @since 1.2.4
         *
         * @param \WC_Product|int $product     Product or product ID.
         * @param array           $context     Rendering context.
         * @param string          $slide_class Class of the outer element.
         * @return string Slide HTML; empty when the product cannot be loaded.
         */
        public static function render_card( $product, array $context = array(), string $slide_class = 'swiper-slide' ): string {
            $product = $product instanceof \WC_Product ? $product : ( function_exists( 'wc_get_product' ) ? wc_get_product( $product ) : false );
            if ( ! $product instanceof \WC_Product ) {
                return '';
            }

            return self::with_product(
                $product,
                static function ( \WP_Post $post ) use ( $product, $context, $slide_class ) {
                    return self::build_card( $product, $post, $context, $slide_class );
                }
            );
        }

        /**
         * The theme's own shop card for a product: WooCommerce's loop template
         * (`content-product.php`, with what the theme and other plugins add to
         * it) inside a carousel slide.
         *
         * @since 1.2.4
         *
         * @param \WC_Product $product     Product.
         * @param string      $slide_class Class of the slide element.
         * @return string Card HTML, or an empty string.
         */
        public static function render_theme_card( \WC_Product $product, string $slide_class = 'swiper-slide' ): string {
            if ( ! function_exists( 'wc_get_template_part' ) ) {
                return '';
            }
            return self::with_product(
                $product,
                static function () use ( $slide_class ) {
                    ob_start();
                    wc_get_template_part( 'content', 'product' );
                    $item = trim( (string) ob_get_clean() );
                    // The template prints an <li>; it stays in a list as on the shop page.
                    return '' !== $item ? '<div class="' . esc_attr( $slide_class ) . '"><ul class="products gslider-product-carousel-theme-card">' . $item . '</ul></div>' . "\n" : ''; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- WooCommerce's template output.
                }
            );
        }

        /**
         * Runs a callback with the product as the global post and product, as
         * WooCommerce's loop does, and restores the caller's afterwards.
         *
         * @param \WC_Product $product  Product.
         * @param callable    $callback Receives the product's post; returns HTML.
         * @return string HTML, or an empty string without a post.
         */
        public static function with_product( \WC_Product $product, callable $callback ): string {
            $post = get_post( $product->get_id() );
            if ( ! $post instanceof \WP_Post ) {
                return '';
            }

            $previous_post    = $GLOBALS['post'] ?? null;
            $previous_product = $GLOBALS['product'] ?? null;

            $GLOBALS['post'] = $post; // phpcs:ignore WordPress.WP.GlobalVariablesOverride.Prohibited -- Set like WooCommerce's loop, restored below.
            setup_postdata( $post );
            wc_setup_product_data( $post );

            $html = (string) $callback( $post );

            $GLOBALS['post'] = $previous_post; // phpcs:ignore WordPress.WP.GlobalVariablesOverride.Prohibited -- Restores the caller's post.
            if ( $previous_post instanceof \WP_Post ) {
                setup_postdata( $previous_post );
            }
            if ( null === $previous_product ) {
                unset( $GLOBALS['product'] );
            } else {
                $GLOBALS['product'] = $previous_product; // phpcs:ignore WordPress.WP.GlobalVariablesOverride.Prohibited -- Restores the caller's product.
            }

            return $html;
        }

        /**
         * Builds the card markup once the product is set up.
         *
         * @since 1.2.4
         *
         * @param \WC_Product $product     Product.
         * @param \WP_Post    $post        Product post.
         * @param array       $context     Rendering context.
         * @param string      $slide_class Class of the outer element.
         * @return string
         */
        private static function build_card( \WC_Product $product, \WP_Post $post, array $context, string $slide_class ): string {
            $link      = (string) apply_filters( 'woocommerce_loop_product_link', $product->get_permalink(), $product );
            $name      = $product->is_type( 'variation' ) ? ProductVariationCards::name( $product ) : trim( wp_strip_all_tags( get_the_title( $post ) ) );
            $show_name = self::shows( $context, 'show_name' );

            $name_tag = isset( $context['name_tag'] ) ? strtolower( (string) $context['name_tag'] ) : 'h3';
            if ( ! in_array( $name_tag, self::NAME_TAGS, true ) ) {
                $name_tag = 'h3';
            }

            $image_size = isset( $context['image_size'] ) && '' !== (string) $context['image_size'] ? (string) $context['image_size'] : 'woocommerce_thumbnail';
            $lazy_load  = $context['lazy_load'] ?? true;
            // Automatic: no `loading` attribute, so WordPress decides as for the other images early in the page.
            $image_attr = 'auto' === $lazy_load ? array() : array( 'loading' => $lazy_load ? 'lazy' : 'eager' );
            if ( isset( $context['fetch_priority'] ) && 'high' === $context['fetch_priority'] ) {
                $image_attr['fetchpriority'] = 'high';
            }
            $image = '';
            if ( self::shows( $context, 'show_image' ) ) {
                $placeholder = (int) ( $context['placeholder_id'] ?? 0 );
                // A chosen placeholder replaces the store's for products without an image.
                $image = $placeholder > 0 && ! $product->get_image_id()
                    ? (string) wp_get_attachment_image( $placeholder, $image_size, false, array_merge( $image_attr, array( 'class' => 'woocommerce-placeholder wp-post-image', 'alt' => __( 'Placeholder', 'gslider-blocks' ) ) ) )
                    : '';
                if ( '' === $image ) {
                    $image = $product->get_image( $image_size, $image_attr );
                }
            }

            $badge        = '';
            $badge_corner = (string) ( $context['sale_position'] ?? 'top-left' );
            if ( ! empty( $context['show_out_of_stock_badge'] ) && ! $product->is_in_stock() ) {
                $badge_corner = (string) ( $context['out_of_stock_position'] ?? 'top-left' );
                // Shown instead of the sale badge: a sold-out product cannot be bought at any price.
                $text  = trim( wp_strip_all_tags( (string) ( $context['out_of_stock_text'] ?? '' ) ) );
                $badge = '<span class="gslider-product-carousel-out-of-stock">' . esc_html( '' !== $text ? $text : __( 'Out of stock', 'gslider-blocks' ) ) . '</span>';
            } elseif ( self::shows( $context, 'show_badge' ) && $product->is_on_sale() ) {
                $badge_text = self::sale_badge_text( $product, (string) ( $context['badge_content'] ?? 'text' ), (string) ( $context['badge_text'] ?? '' ) );
                $own_badge  = '<span class="onsale">' . esc_html( $badge_text ) . '</span>';
                $badge      = (string) apply_filters( 'woocommerce_sale_flash', $own_badge, $post, $product );
                // Some themes empty the filter because their own shop loop prints the badge
                // (Astra's modern shop style); the carousel runs no such loop, so it keeps its own.
                // The Show Sale Badge toggle is what turns the badge off.
                if ( '' === trim( $badge ) ) {
                    $badge = $own_badge;
                }
            }

            // One link per card: with the name linked, the image link is a pointer-only duplicate.
            $image_link_attributes = $show_name
                ? ' tabindex="-1" aria-hidden="true"'
                : ' aria-label="' . esc_attr( $name ) . '"';
            $image_href            = $link;
            $lightbox              = ! empty( $context['image_lightbox'] ) && '' !== $image ? self::lightbox_images( $product, $name ) : array();
            if ( $lightbox ) {
                // The image opens the photos instead of the product: a link of its own, reachable by keyboard.
                $image_href            = $lightbox[0]['src'];
                $image_link_attributes = ' aria-haspopup="dialog" aria-label="' . esc_attr(
                    /* translators: %s: product name. */
                    sprintf( __( 'View larger images of %s', 'gslider-blocks' ), $name )
                ) . '" data-gslider-lightbox="' . esc_attr( (string) wp_json_encode( array_column( $lightbox, 'src' ) ) )
                    . '" data-gslider-lightbox-alt="' . esc_attr( (string) wp_json_encode( array_column( $lightbox, 'alt' ) ) ) . '"';
            }

            // `first` and `last` mark the columns of WooCommerce's shop grid, which a carousel does not have.
            // Astra marks the post of a single page with `ast-article-single`, so a card in it would get
            // the page's white background: light text in a dark section could not be read.
            $classes = array_diff( (array) wc_get_product_class( '', $product ), array( 'first', 'last', 'ast-article-single' ) );
            $classes = array_merge( array( 'gslider-product-carousel-card' ), $classes, array_map( 'strval', (array) ( $context['card_classes'] ?? array() ) ) );
            if ( ! empty( $context['card_colors'] ) ) {
                // A class instead of `:nth-child()`: a looping carousel moves its slides around.
                $classes[] = 'is-color-' . ( (int) ( $context['card_index'] ?? 0 ) % 4 + 1 );
            }
            $classes = array_filter( array_map( 'sanitize_html_class', $classes ) );

            // The icon sits on the image; without an image the button keeps its text.
            $quick_on_image = '' !== $image && 'icon' === ( $context['quick_view_style'] ?? 'text' );
            $quick_text     = (string) ( $context['quick_view_text'] ?? '' );
            $quick          = ! empty( $context['show_quick_view'] ) ? self::render_quick_view_button( $product, $quick_text, $name, $quick_on_image ) : '';
            $quick_on_image = $quick_on_image && '' !== $quick;

            $html  = '<div class="' . esc_attr( $slide_class ) . '">' . "\n";
            $html .= '    <article class="' . esc_attr( implode( ' ', array_unique( $classes ) ) ) . '">' . "\n";
            if ( '' !== $image ) {
                $effect      = (string) ( $context['hover_image'] ?? 'none' );
                $hover_image = self::hover_image( $product, $effect, $image_size );
                $video       = self::video_facade( $product, (string) ( $context['video_key'] ?? '' ), $name );
                $image_class = 'gslider-product-carousel-image' . ( '' !== $hover_image ? ' has-hover-image is-hover-' . $effect : '' ) . ( '' !== $video ? ' has-video' : '' );
                $html       .= '        <div class="' . esc_attr( $image_class ) . '">' . "\n";
                $html       .= '            <a class="gslider-product-carousel-image-link" href="' . esc_url( $image_href ) . '"' . $image_link_attributes . '>' . $image . $hover_image . '</a>' . "\n"; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Filtered WooCommerce and core image HTML.
                if ( '' !== $video ) {
                    $html .= '            ' . $video . "\n"; // Escaped by EmbedVideoBuilder::render().
                }
                $stacks = self::badge_stacks( $product, $context );
                if ( '' !== $badge && ! isset( $stacks[ $badge_corner ] ) ) {
                    $html .= '            ' . $badge . "\n"; // Filtered WooCommerce sale badge HTML, or the escaped out-of-stock badge.
                }
                foreach ( $stacks as $corner => $items ) {
                    // A badge in the sale badge's corner stacks under it instead of covering it.
                    $first = $corner === $badge_corner ? $badge : '';
                    $html .= '            <div class="gslider-product-carousel-badges is-' . esc_attr( $corner ) . '">' . $first . implode( '', $items ) . '</div>' . "\n"; // $first is the badge HTML above; $items are escaped.
                }
                if ( $quick_on_image ) {
                    $html .= '            ' . $quick . "\n"; // Escaped by render_quick_view_button().
                    // A device that hides the image shows the text button; styling.ts picks one.
                    $quick = self::shows( $context, 'image_on_every_device' ) ? '' : self::render_quick_view_button( $product, $quick_text, $name );
                }
                $html .= '        </div>' . "\n";
            }
            $html .= '        <div class="gslider-product-carousel-body">' . "\n";
            $parts = array();
            $terms = self::render_terms( $product, $context );
            if ( '' !== $terms ) {
                $parts['terms'] = '            ' . $terms . "\n"; // Escaped term names and links.
            }
            if ( $show_name ) {
                $name_limit    = (string) ( $context['name_limit_type'] ?? 'none' );
                $name_class    = 'gslider-product-carousel-name' . ( 'lines' === $name_limit ? ' is-clamped' : '' );
                $parts['name'] = '            <' . $name_tag . ' class="' . $name_class . '"><a class="gslider-product-carousel-name-link" href="' . esc_url( $link ) . '">' . self::name_html( $name, $name_limit, (int) ( $context['name_limit'] ?? 2 ) ) . '</a></' . $name_tag . '>' . "\n";
            }
            $description = self::render_description( $product, $context, $link, $name );
            if ( '' !== $description ) {
                $parts['description'] = '            ' . $description . "\n"; // Escaped text and link.
            }
            $rating = self::shows( $context, 'show_rating' ) ? self::render_rating( $product, $context ) : '';
            $price  = self::shows( $context, 'show_price' ) ? (string) $product->get_price_html() : '';
            $beside = ! empty( $context['rating_beside_labels'] );
            // The rating takes the price's place on hover only when the product shows both.
            $swap = ! empty( $context['swap_price_rating'] ) && ! $beside && empty( $context['price_beside_name'] ) && empty( $context['price_beside_button'] ) && '' !== $rating && '' !== $price;
            if ( '' !== $rating ) {
                $rating_class = 'gslider-product-carousel-rating' . ( 'compact' === ( $context['rating_style'] ?? 'stars' ) ? ' is-compact' : '' ) . ( $swap ? ' is-shown-on-hover' : '' );
                $rating       = '<div class="' . $rating_class . '">' . $rating . '</div>'; // WooCommerce's filtered rating HTML, or the escaped compact rating.
                if ( ! $beside ) {
                    $parts['rating'] = '            ' . $rating . "\n";
                }
            }
            if ( $beside && ( '' !== $terms || '' !== $rating ) ) {
                // Beside the labels, the rating takes their place in the order. The line is the same on a card with only one of the two.
                $parts['terms'] = '            <div class="gslider-product-carousel-top-line">' . $terms . $rating . '</div>' . "\n";
            }
            if ( '' !== $price && isset( $parts['name'] ) && ! empty( $context['price_beside_name'] ) ) {
                $parts['name'] = '            <div class="gslider-product-carousel-name-line">' . trim( $parts['name'] ) . '<div class="gslider-product-carousel-price"><span class="price">' . $price . '</span></div></div>' . "\n"; // The escaped name above and filtered WooCommerce price HTML.
                $price         = '';
            } elseif ( '' !== $price ) {
                $parts['price'] = '            <div class="gslider-product-carousel-price' . ( $swap ? ' is-hidden-on-hover' : '' ) . '"><span class="price">' . $price . '</span></div>' . "\n"; // Filtered WooCommerce price HTML.
            }
            $button = self::shows( $context, 'show_button' ) ? self::purchase_html( $product, $name, $context, $image_size ) : '';
            $share  = ! empty( $context['show_share'] ) ? self::render_share( $product, $context, $link, $name ) : '';
            if ( '' !== $button || '' !== $quick || '' !== $share ) {
                $parts['button'] = '            <div class="gslider-product-carousel-actions">' . $button . $quick . $share . '</div>' . "\n"; // WooCommerce's filtered loop button, the escaped quick view button and the escaped share area.
                if ( '' !== $price && ! empty( $context['price_beside_button'] ) ) {
                    $parts['button'] = '            <div class="gslider-product-carousel-buy-line">' . trim( $parts['price'] ) . trim( $parts['button'] ) . '</div>' . "\n"; // Both built above.
                    unset( $parts['price'] );
                }
            }
            $countdown = ! empty( $context['show_countdown'] ) ? self::render_countdown( $product, (string) ( $context['countdown_style'] ?? 'inline' ) ) : '';
            if ( '' !== $countdown ) {
                $parts['price'] = ( $parts['price'] ?? '' ) . '            ' . $countdown . "\n"; // Escaped date and labels.
            }
            $meta = self::render_meta( $product, $context );
            if ( '' !== $meta ) {
                $parts['meta'] = '            ' . $meta . "\n"; // Escaped labels and values.
            }
            $stock = self::render_stock( $product, $context );
            if ( '' !== $stock ) {
                $parts['stock'] = '            <div class="gslider-product-carousel-stock">' . $stock . '</div>' . "\n"; // WooCommerce's filtered stock HTML and an escaped bar.
            }
            foreach ( self::element_order( $context['element_order'] ?? null ) as $part ) {
                $html .= $parts[ $part ] ?? ''; // Built and escaped above.
            }
            $html .= '        </div>' . "\n";
            $html .= '    </article>' . "\n";
            $html .= '</div>' . "\n";

            return $html;
        }

        /**
         * What buys the product: the variation chooser, the quantity field,
         * WooCommerce's loop button handed to the cart module, and "Buy now",
         * as the context turns them on. The card and the quick view share it.
         *
         * @since 1.2.4
         *
         * @param \WC_Product $product    Product, set up as the global product.
         * @param string      $name       Plain product name.
         * @param array       $context    `show_variations`, `show_quantity`, `show_buy_now`, `button_text`, `buy_now_text`.
         * @param string      $image_size Image size of the variation images.
         * @return string HTML.
         */
        public static function purchase_html( \WC_Product $product, string $name, array $context, string $image_size = 'woocommerce_thumbnail' ): string {
            $chooser = ! empty( $context['show_variations'] ) ? ProductVariations::render( $product, $image_size ) : '';
            $button  = self::render_button( $product, (string) ( $context['button_text'] ?? '' ), '' !== $chooser );
            if ( ! empty( $context['show_buy_now'] ) ) {
                $button .= self::render_buy_now( $product, $button, (string) ( $context['buy_now_text'] ?? '' ), $name );
            }
            // A variable product's button adds once a variation is chosen, with the quantity.
            $quantity = ! empty( $context['show_quantity'] ) && ( false !== strpos( $button, 'data-gslider-add-to-cart' ) || '' !== $chooser ) && ! $product->is_sold_individually() ? self::render_quantity( $product, $name ) : '';
            return $chooser . $quantity . $button;
        }

        /**
         * The quick view button. It opens a dialog the block's script fills
         * from the quick view route, so it is hidden until the script shows
         * it: without JavaScript the card's links still open the product.
         *
         * @param \WC_Product $product Product.
         * @param string      $text    Custom button text, or empty.
         * @param string      $name    Plain product name.
         * @param bool        $icon    Whether an icon shows in place of the text, which stays the accessible name.
         * @return string Escaped HTML, or an empty string without a REST address.
         */
        private static function render_quick_view_button( \WC_Product $product, string $text, string $name, bool $icon = false ): string {
            if ( ! function_exists( 'rest_url' ) ) {
                return '';
            }
            // A variation's card opens its product, where the variation can be chosen.
            $id    = $product->is_type( 'variation' ) ? (int) $product->get_parent_id() : (int) $product->get_id();
            $label = trim( wp_strip_all_tags( $text ) );
            $label = '' !== $label ? $label : __( 'Quick view', 'gslider-blocks' );
            return '<button type="button" class="gslider-product-carousel-quick-view-button' . ( $icon ? ' is-icon' : '' ) . '" hidden'
                . ' data-gslider-quick-view="' . esc_attr( (string) $id ) . '"'
                . ' data-quick-view-url="' . esc_url( rest_url( ProductQuickView::ROUTE_NAMESPACE . '/' . ProductQuickView::ROUTE_BASE . '/' . $id ) ) . '"'
                . ' data-product-name="' . esc_attr( $name ) . '"'
                . ' data-product-url="' . esc_url( $product->get_permalink() ) . '"'
                . ' data-close-text="' . esc_attr__( 'Close', 'gslider-blocks' ) . '"'
                . ' data-loading-text="' . esc_attr__( 'Loading…', 'gslider-blocks' ) . '"'
                . ' data-error-text="' . esc_attr__( 'The product could not be loaded.', 'gslider-blocks' ) . '"'
                . ' data-open-text="' . esc_attr__( 'Open the product page', 'gslider-blocks' ) . '"'
                . ' aria-haspopup="dialog"'
                /* translators: 1: button text, such as "Quick view", 2: product name. */
                . ' aria-label="' . esc_attr( sprintf( __( '%1$s: %2$s', 'gslider-blocks' ), $label, $name ) ) . '">'
                . ( $icon ? self::QUICK_VIEW_ICON : esc_html( $label ) ) . '</button>';
        }

        /**
         * The sale countdown: the end of the sale as an absolute time, so a
         * cached page still counts right, and as text ("Sale ends …") for
         * screen readers and visitors without JavaScript. The block's script
         * shows the ticking timer (hidden from screen readers, so nothing is
         * read every second) and hides everything when the sale is over.
         *
         * @param \WC_Product $product Product.
         * @param string      $style   `inline` or `boxed`.
         * @return string Escaped HTML, or an empty string without a future sale end.
         */
        private static function render_countdown( \WC_Product $product, string $style ): string {
            if ( ! $product->is_on_sale() ) {
                return '';
            }
            $to  = $product->get_date_on_sale_to();
            $end = $to instanceof \DateTimeInterface ? $to->getTimestamp() : ( is_numeric( $to ) ? (int) $to : 0 );
            if ( $end <= time() ) {
                return '';
            }
            $format = trim( get_option( 'date_format', 'F j, Y' ) . ' ' . get_option( 'time_format', 'g:i a' ) );
            $date   = function_exists( 'wp_date' ) ? (string) wp_date( $format, $end ) : gmdate( $format, $end );
            $style  = 'boxed' === $style ? 'boxed' : 'inline';

            return '<div class="gslider-product-carousel-countdown is-' . $style . '"'
                . ' data-sale-end="' . esc_attr( gmdate( 'c', $end ) ) . '"'
                . ' data-units="' . esc_attr(
                    (string) wp_json_encode(
                        array(
                            'd' => __( 'days', 'gslider-blocks' ),
                            'h' => __( 'hours', 'gslider-blocks' ),
                            'm' => __( 'minutes', 'gslider-blocks' ),
                            's' => __( 'seconds', 'gslider-blocks' ),
                        )
                    )
                ) . '"'
                /* translators: %s: date and time the sale ends. */
                . '><span class="gslider-product-carousel-countdown-text">' . esc_html( sprintf( __( 'Sale ends %s', 'gslider-blocks' ), $date ) ) . '</span>'
                . '<span class="gslider-product-carousel-countdown-timer" aria-hidden="true" hidden></span></div>';
        }

        /**
         * The "Buy now" button: a link to the checkout that adds the product
         * on the way (WooCommerce's `?add-to-cart=`), so it works without
         * JavaScript. With JavaScript the cart module adds the product (with
         * the chosen quantity) and then opens the checkout. A variable
         * product's button stays hidden until a variation is chosen.
         *
         * @param \WC_Product $product Product.
         * @param string      $button  The card's add to cart button HTML.
         * @param string      $text    Custom text, or empty.
         * @param string      $name    Plain product name.
         * @return string Escaped HTML, or an empty string.
         */
        private static function render_buy_now( \WC_Product $product, string $button, string $text, string $name ): string {
            $simple   = false !== strpos( $button, 'data-gslider-add-to-cart' );
            $variable = false !== strpos( $button, 'data-gslider-variable' );
            if ( ( ! $simple && ! $variable ) || ! function_exists( 'wc_get_checkout_url' ) ) {
                return '';
            }
            $checkout = (string) wc_get_checkout_url();
            $label    = trim( wp_strip_all_tags( $text ) );
            $label    = '' !== $label ? $label : __( 'Buy now', 'gslider-blocks' );
            return '<a class="button gslider-product-carousel-buy-now" data-gslider-buy-now="true"'
                . ( $variable ? ' hidden' : '' )
                . ' href="' . esc_url( add_query_arg( array( 'add-to-cart' => $product->get_id() ), $checkout ) ) . '"'
                . ' data-checkout-url="' . esc_url( $checkout ) . '"'
                /* translators: 1: button text, such as "Buy now", 2: product name. */
                . ' aria-label="' . esc_attr( sprintf( __( '%1$s: %2$s', 'gslider-blocks' ), $label, $name ) ) . '"'
                . ' rel="nofollow">' . esc_html( $label ) . '</a>';
        }

        /**
         * The quantity field: minus, the number and plus, within the product's
         * minimum, maximum and step. The cart module reveals it; without
         * JavaScript the button's link adds one, so the field stays hidden.
         *
         * @param \WC_Product $product Product.
         * @param string      $name    Plain product name.
         * @return string Escaped HTML.
         */
        private static function render_quantity( \WC_Product $product, string $name ): string {
            $min  = max( 1, (int) apply_filters( 'woocommerce_quantity_input_min', $product->get_min_purchase_quantity(), $product ) );
            $max  = (int) apply_filters( 'woocommerce_quantity_input_max', $product->get_max_purchase_quantity(), $product );
            $step = max( 1, (int) apply_filters( 'woocommerce_quantity_input_step', 1, $product ) );
            $max  = $max > 0 ? max( $min, $max ) : 0;

            return '<div class="gslider-product-carousel-quantity" hidden>'
                /* translators: %s: product name. */
                . '<button type="button" class="gslider-product-carousel-quantity-minus" aria-label="' . esc_attr( sprintf( __( 'Fewer of %s', 'gslider-blocks' ), $name ) ) . '"><span aria-hidden="true">&minus;</span></button>'
                /* translators: %s: product name. */
                . '<input type="number" class="gslider-product-carousel-quantity-input" inputmode="numeric" value="' . esc_attr( (string) $min ) . '" min="' . esc_attr( (string) $min ) . '"' . ( $max > 0 ? ' max="' . esc_attr( (string) $max ) . '"' : '' ) . ' step="' . esc_attr( (string) $step ) . '" aria-label="' . esc_attr( sprintf( __( 'Quantity of %s', 'gslider-blocks' ), $name ) ) . '" />'
                /* translators: %s: product name. */
                . '<button type="button" class="gslider-product-carousel-quantity-plus" aria-label="' . esc_attr( sprintf( __( 'More of %s', 'gslider-blocks' ), $name ) ) . '"><span aria-hidden="true">+</span></button>'
                . '</div>';
        }

        /**
         * Hands WooCommerce's AJAX add to cart button to the block's cart module
         * (`cart.ts`), which adds through the Store API with a nonce it fetches
         * at click time, so it works on a cached page. The page carries no nonce
         * and nothing about the visitor: only the Store API address, the cart
         * address, the store's redirect setting and the button's messages.
         *
         * Buttons WooCommerce would not add by AJAX (variable products, the
         * AJAX setting off, products that cannot be bought) stay as they are,
         * and without JavaScript the button's link adds the product as before.
         *
         * @param array $args Loop button arguments.
         * @return array
         */
        private static function cart_module_args( array $args ): array {
            $classes = preg_split( '/\s+/', (string) ( $args['class'] ?? '' ), -1, PREG_SPLIT_NO_EMPTY );
            if ( ! is_array( $classes ) || ! in_array( 'ajax_add_to_cart', $classes, true ) || 'yes' !== get_option( 'woocommerce_enable_ajax_add_to_cart', 'yes' ) ) {
                return $args;
            }
            $args['class']      = implode( ' ', array_diff( $classes, array( 'ajax_add_to_cart' ) ) );
            $args['attributes'] = array_merge( (array) ( $args['attributes'] ?? array() ), array( 'data-gslider-add-to-cart' => 'true' ), self::module_attributes() );
            return $args;
        }

        /**
         * A variation's own card adds it through the cart module, with its
         * attributes, like a simple product. A variation with an attribute
         * left open ("any") keeps WooCommerce's link to choose it.
         *
         * @param array       $args      Loop button arguments.
         * @param \WC_Product $variation Variation.
         * @return array
         */
        private static function variation_module_args( array $args, \WC_Product $variation ): array {
            if ( ! $variation->is_purchasable() || ! $variation->is_in_stock() || 'yes' !== get_option( 'woocommerce_enable_ajax_add_to_cart', 'yes' ) ) {
                return $args;
            }
            $chosen = array();
            foreach ( (array) $variation->get_variation_attributes() as $name => $value ) {
                if ( '' === (string) $value ) {
                    return $args;
                }
                $chosen[] = array(
                    'attribute' => (string) preg_replace( '/^attribute_/', '', (string) $name ),
                    'value'     => (string) $value,
                );
            }
            $args['attributes'] = array_merge(
                (array) ( $args['attributes'] ?? array() ),
                array(
                    'data-gslider-add-to-cart' => 'true',
                    'data-variation'           => (string) wp_json_encode( $chosen ),
                ),
                self::module_attributes()
            );
            return $args;
        }

        /**
         * Gets a variable product's "Select options" link ready for the cart
         * module: the variation chooser's script turns it into an add to cart
         * button once a variation is chosen. Until then, and without
         * JavaScript, it still opens the product page.
         *
         * @param array $args Loop button arguments.
         * @return array
         */
        private static function variable_module_args( array $args ): array {
            $args['attributes'] = array_merge(
                (array) ( $args['attributes'] ?? array() ),
                array(
                    'data-gslider-variable' => 'true',
                    'data-add-text'         => __( 'Add to cart', 'gslider-blocks' ),
                ),
                self::module_attributes()
            );
            return $args;
        }

        /**
         * What the cart module reads from a button: the Store API and cart
         * addresses, the store's redirect setting and the messages. Nothing
         * about the visitor.
         *
         * @return array<string, string>
         */
        private static function module_attributes(): array {
            $cart_url   = function_exists( 'wc_get_cart_url' ) ? (string) wc_get_cart_url() : '';
            $attributes = array(
                'data-store-api'      => esc_url_raw( rest_url( 'wc/store/v1/' ) ),
                'data-cart-url'       => esc_url_raw( $cart_url ),
                'data-adding-text'    => __( 'Adding to cart…', 'gslider-blocks' ),
                'data-added-text'     => __( 'Added to cart', 'gslider-blocks' ),
                'data-view-cart-text' => __( 'View cart', 'gslider-blocks' ),
                'data-error-text'     => __( 'The product could not be added to the cart.', 'gslider-blocks' ),
            );
            if ( 'yes' === get_option( 'woocommerce_cart_redirect_after_add' ) && '' !== $cart_url ) {
                $attributes['data-cart-redirect'] = 'true';
            }
            return $attributes;
        }

        /**
         * The share area: a button for the browser's share sheet (or a copy of
         * the link) that the block's script reveals, and plain links to the
         * chosen networks. Nothing loads from another site until a link is
         * followed.
         *
         * @param \WC_Product $product Product.
         * @param array       $context Card context.
         * @param string      $link    Product URL.
         * @param string      $name    Plain product name.
         * @return string Escaped HTML.
         */
        private static function render_share( \WC_Product $product, array $context, string $link, string $name ): string {
            $label = trim( wp_strip_all_tags( (string) ( $context['share_text'] ?? '' ) ) );
            $label = '' !== $label ? $label : __( 'Share', 'gslider-blocks' );

            $html  = '<div class="gslider-product-carousel-share">';
            // Hidden until the script finds the share sheet or the clipboard; without them it would do nothing.
            $html .= '<button type="button" class="gslider-product-carousel-share-button" hidden'
                . ' data-share-url="' . esc_url( $link ) . '"'
                . ' data-share-title="' . esc_attr( $name ) . '"'
                . ' data-copied-text="' . esc_attr__( 'Link copied', 'gslider-blocks' ) . '"'
                /* translators: 1: button text, such as "Share", 2: product name. */
                . ' aria-label="' . esc_attr( sprintf( __( '%1$s %2$s', 'gslider-blocks' ), $label, $name ) ) . '">'
                . '<svg aria-hidden="true" focusable="false" width="16" height="16" viewBox="0 0 24 24"><path fill="currentColor" d="M18 16.1c-.8 0-1.4.3-2 .8l-7.1-4.2c.1-.2.1-.5.1-.7s0-.5-.1-.7L16 7.2c.5.5 1.2.8 2 .8 1.7 0 3-1.3 3-3s-1.3-3-3-3-3 1.3-3 3c0 .2 0 .5.1.7L8 9.8C7.5 9.3 6.8 9 6 9c-1.7 0-3 1.3-3 3s1.3 3 3 3c.8 0 1.5-.3 2-.8l7.1 4.2c-.1.2-.1.4-.1.6 0 1.6 1.3 2.9 2.9 2.9s2.9-1.3 2.9-2.9-1.2-2.9-2.8-2.9z"/></svg>'
                . '<span>' . esc_html( $label ) . '</span></button>';
            $html .= '<span class="gslider-product-carousel-share-status screen-reader-text" role="status"></span>';

            foreach ( self::share_links( $product, (array) ( $context['share_networks'] ?? array() ), $link, $name ) as $network => list( $text, $url ) ) {
                $html .= '<a class="gslider-product-carousel-share-link is-' . esc_attr( $network ) . '" href="' . esc_url( $url, array( 'https', 'mailto' ) ) . '"'
                    . ( 'email' === $network ? '' : ' target="_blank" rel="noopener noreferrer"' ) . '>'
                    . esc_html( $text )
                    /* translators: %s: product name. */
                    . '<span class="screen-reader-text">' . esc_html( sprintf( 'email' === $network ? __( ': share %s', 'gslider-blocks' ) : __( ': share %s (opens in a new tab)', 'gslider-blocks' ), $name ) ) . '</span></a>';
            }
            return $html . '</div>';
        }

        /**
         * Share links of the chosen networks, in a fixed order.
         *
         * @param \WC_Product $product  Product.
         * @param string[]    $networks Chosen networks.
         * @param string      $link     Product URL.
         * @param string      $name     Plain product name.
         * @return array<string, array{0: string, 1: string}> Text and URL by network.
         */
        private static function share_links( \WC_Product $product, array $networks, string $link, string $name ): array {
            $url   = rawurlencode( $link );
            $title = rawurlencode( $name );
            $image = (int) $product->get_image_id() > 0 ? (string) wp_get_attachment_image_url( (int) $product->get_image_id(), 'large' ) : '';
            $all   = array(
                'facebook'  => array( 'Facebook', 'https://www.facebook.com/sharer/sharer.php?u=' . $url ),
                'x'         => array( 'X', 'https://x.com/intent/post?url=' . $url . '&text=' . $title ),
                'pinterest' => array( 'Pinterest', 'https://www.pinterest.com/pin/create/button/?url=' . $url . '&description=' . $title . ( '' !== $image ? '&media=' . rawurlencode( $image ) : '' ) ),
                'linkedin'  => array( 'LinkedIn', 'https://www.linkedin.com/sharing/share-offsite/?url=' . $url ),
                'whatsapp'  => array( 'WhatsApp', 'https://wa.me/?text=' . rawurlencode( $name . ' ' . $link ) ),
                'email'     => array( __( 'Email', 'gslider-blocks' ), 'mailto:?subject=' . $title . '&body=' . $url ),
            );
            $networks = array_map( 'strval', $networks );
            return array_filter(
                $all,
                static function ( $key ) use ( $networks ) {
                    return in_array( $key, $networks, true );
                },
                ARRAY_FILTER_USE_KEY
            );
        }

        /**
         * The click-to-load video of a product: the value of the public custom
         * field `$key` read as a YouTube or Vimeo link, or a media library
         * video given by its attachment ID or URL. It sits over the card image,
         * which is its poster; the play button names the product.
         *
         * @since 1.2.4
         *
         * @param \WC_Product $product Product.
         * @param string      $key     Custom field that holds the video.
         * @param string      $name    Product name, plain text.
         * @return string Escaped facade HTML, or an empty string.
         */
        public static function video_facade( \WC_Product $product, string $key, string $name ): string {
            if ( '' === trim( $key ) ) {
                return '';
            }
            $value = self::custom_field_value( $product, $key );
            if ( ctype_digit( $value ) ) {
                $id    = (int) $value;
                $value = 0 === strpos( (string) get_post_mime_type( $id ), 'video/' ) ? (string) wp_get_attachment_url( $id ) : '';
            }
            $video = '' !== $value ? EmbedVideoBuilder::parse( $value ) : null;
            if ( ! $video ) {
                return '';
            }
            return EmbedVideoBuilder::render(
                $video,
                /* translators: %s: product name. */
                sprintf( __( 'Play video: %s', 'gslider-blocks' ), $name ),
                'gslider-product-carousel-video'
            );
        }

        /**
         * The product image and its gallery in full size, for the image
         * lightbox; each image once. A product without an image has none, so
         * its image keeps linking to the product.
         *
         * @since 1.2.5
         *
         * @param \WC_Product $product Product.
         * @param string      $name    Product name, for an image without its own text.
         * @return array<int, array{src: string, alt: string}> Address and alternative text of each image.
         */
        public static function lightbox_images( \WC_Product $product, string $name ): array {
            $ids    = array_merge( array( (int) $product->get_image_id() ), array_map( 'intval', (array) $product->get_gallery_image_ids() ) );
            $images = array();
            foreach ( array_unique( array_filter( $ids ) ) as $id ) {
                $url = wp_get_attachment_image_url( $id, 'full' );
                $src = is_string( $url ) ? esc_url_raw( $url ) : '';
                if ( '' === $src || isset( $images[ $src ] ) ) {
                    continue;
                }
                $alt            = trim( wp_strip_all_tags( (string) get_post_meta( $id, '_wp_attachment_image_alt', true ) ) );
                $images[ $src ] = array(
                    'src' => $src,
                    'alt' => '' !== $alt ? $alt : $name,
                );
            }
            return array_values( $images );
        }

        /**
         * The first gallery image, shown over the main image on hover and
         * keyboard focus. It loads lazily, has an empty `alt` and is hidden from
         * screen readers: it repeats the product, which the link already names.
         *
         * @param \WC_Product $product Product.
         * @param string      $effect  Transition; `none` or an unknown value prints nothing.
         * @param string      $size    Image size of the main image.
         * @return string Image HTML, or an empty string for products without a gallery.
         */
        private static function hover_image( \WC_Product $product, string $effect, string $size ): string {
            if ( ! in_array( $effect, self::HOVER_EFFECTS, true ) ) {
                return '';
            }
            $gallery = array_values( array_filter( array_map( 'intval', (array) $product->get_gallery_image_ids() ) ) );
            if ( empty( $gallery ) ) {
                return '';
            }
            return (string) wp_get_attachment_image(
                $gallery[0],
                $size,
                false,
                array(
                    'class'       => 'gslider-product-carousel-hover-image',
                    'alt'         => '',
                    'aria-hidden' => 'true',
                    'loading'     => 'lazy',
                    'decoding'    => 'async',
                )
            );
        }

        /**
         * The name inside its link: cut to words or characters when asked, with
         * the full name kept for screen readers.
         *
         * @param string $name  Plain product name, as get_the_title() gives it.
         * @param string $type  Limit type.
         * @param int    $limit Most words or characters.
         * @return string Escaped HTML.
         */
        private static function name_html( string $name, string $type, int $limit ): string {
            if ( 'words' !== $type && 'characters' !== $type ) {
                return esc_html( $name );
            }
            $plain = html_entity_decode( $name, ENT_QUOTES | ENT_HTML5, 'UTF-8' );
            $cut   = ProductDescription::cut( $plain, $type, $limit );
            if ( $cut === $plain ) {
                return esc_html( $name );
            }
            return '<span aria-hidden="true">' . esc_html( $cut ) . '</span><span class="screen-reader-text">' . esc_html( $name ) . '</span>';
        }

        /**
         * The description under the name and an optional "Read more" link.
         *
         * Words and characters are cut here; lines are clamped by the block
         * styles, so the paragraph keeps the whole text.
         *
         * @param \WC_Product $product Product.
         * @param array       $context Card context.
         * @param string      $link    Product URL.
         * @param string      $name    Plain product name.
         * @return string Escaped HTML, or an empty string.
         */
        private static function render_description( \WC_Product $product, array $context, string $link, string $name ): string {
            if ( empty( $context['show_description'] ) ) {
                return '';
            }
            $text = ProductDescription::text( $product, (string) ( $context['description_source'] ?? 'short' ) );
            if ( '' === $text ) {
                return '';
            }

            $type  = (string) ( $context['description_limit_type'] ?? 'words' );
            $text  = ProductDescription::cut( $text, $type, (int) ( $context['description_limit'] ?? 20 ) );
            $html  = '<div class="gslider-product-carousel-description">';
            $html .= '<p class="gslider-product-carousel-description-text' . ( 'lines' === $type ? ' is-clamped' : '' ) . '">' . esc_html( $text ) . '</p>';
            if ( ! empty( $context['show_read_more'] ) ) {
                $label = trim( wp_strip_all_tags( (string) ( $context['read_more_text'] ?? '' ) ) );
                $label = '' !== $label ? $label : __( 'Read more', 'gslider-blocks' );
                // The product name tells screen readers which product the link is for.
                $html .= '<a class="gslider-product-carousel-read-more" href="' . esc_url( $link ) . '">' . esc_html( $label ) . '<span class="screen-reader-text">: ' . esc_html( $name ) . '</span></a>';
            }
            return $html . '</div>';
        }

        /**
         * SKU, brand, weight and dimensions, in the store's units. A detail
         * without a value prints nothing.
         *
         * @param \WC_Product $product Product.
         * @param array       $context Card context.
         * @return string Escaped HTML, or an empty string.
         */
        private static function render_meta( \WC_Product $product, array $context ): string {
            $items = array();
            $table = 'table' === ( $context['meta_style'] ?? 'inline' );
            foreach ( array(
                'sku'        => __( 'SKU:', 'gslider-blocks' ),
                'brand'      => __( 'Brand:', 'gslider-blocks' ),
                'weight'     => __( 'Weight:', 'gslider-blocks' ),
                'dimensions' => __( 'Dimensions:', 'gslider-blocks' ),
            ) as $key => $default_label ) {
                if ( empty( $context[ 'show_' . $key ] ) ) {
                    continue;
                }
                $value = self::meta_value( $product, $key );
                if ( '' === $value ) {
                    continue;
                }
                $label   = trim( wp_strip_all_tags( (string) ( $context[ $key . '_label' ] ?? '' ) ) );
                // In a table the columns part label and value, not a colon.
                $default = $table ? (string) preg_replace( '/\s*[:：]\s*$/u', '', $default_label ) : $default_label;
                $label   = '' !== $label ? $label : $default;
                $items[] = '<div class="gslider-product-carousel-meta-item is-' . $key . '"><dt>' . esc_html( $label ) . '</dt> <dd>' . esc_html( $value ) . '</dd></div>';
            }

            // One chosen public custom field; its label is optional.
            $field = ! empty( $context['show_custom_field'] ) ? self::custom_field_value( $product, (string) ( $context['custom_field_key'] ?? '' ) ) : '';
            if ( '' !== $field ) {
                $label   = trim( wp_strip_all_tags( (string) ( $context['custom_field_label'] ?? '' ) ) );
                $items[] = '<div class="gslider-product-carousel-meta-item is-custom-field">' . ( '' !== $label ? '<dt>' . esc_html( $label ) . '</dt> ' : '' ) . '<dd>' . esc_html( $field ) . '</dd></div>';
            }
            return $items ? '<dl class="gslider-product-carousel-meta' . ( $table ? ' is-table' : '' ) . '">' . implode( '', $items ) . '</dl>' : '';
        }

        /**
         * The value of a public custom field as plain text.
         *
         * Protected fields (a key that starts with an underscore, or one the
         * `is_protected_meta` filter protects), WooCommerce's own product data
         * and `wp_` keys, and values that are not plain text never print.
         *
         * @param \WC_Product $product Product.
         * @param string      $key     Meta key.
         * @return string
         */
        public static function custom_field_value( \WC_Product $product, string $key ): string {
            $key = trim( $key );
            if ( '' === $key || strlen( $key ) > 255 || is_protected_meta( $key, 'post' ) || 0 === stripos( $key, 'wp_' ) || self::is_internal_key( $product, $key ) ) {
                return '';
            }
            $value = $product->get_meta( $key, true );
            if ( ! is_scalar( $value ) || is_bool( $value ) ) {
                return '';
            }
            return trim( wp_strip_all_tags( (string) $value ) );
        }

        /**
         * Whether a key holds WooCommerce's own product data (such as
         * `total_sales`), which is not a custom field: WC_Data::get_meta()
         * would return it through its getter.
         *
         * @param \WC_Product $product Product.
         * @param string      $key     Meta key.
         * @return bool
         */
        private static function is_internal_key( \WC_Product $product, string $key ): bool {
            $store = is_callable( array( $product, 'get_data_store' ) ) ? $product->get_data_store() : null;
            return is_object( $store ) && is_callable( array( $store, 'get_internal_meta_keys' ) )
                && in_array( $key, (array) $store->get_internal_meta_keys(), true );
        }

        /**
         * One product detail as plain text.
         *
         * @param \WC_Product $product Product.
         * @param string      $key     `sku`, `brand`, `weight` or `dimensions`.
         * @return string
         */
        private static function meta_value( \WC_Product $product, string $key ): string {
            switch ( $key ) {
                case 'sku':
                    return trim( (string) $product->get_sku() );
                case 'brand':
                    $brands = get_the_terms( $product->get_id(), 'product_brand' );
                    return is_array( $brands ) ? implode(
                        ', ',
                        array_map(
                            static function ( $brand ) {
                                return html_entity_decode( (string) $brand->name, ENT_QUOTES | ENT_HTML5, 'UTF-8' );
                            },
                            $brands
                        )
                    ) : '';
                case 'weight':
                    return $product->has_weight() ? html_entity_decode( (string) wc_format_weight( $product->get_weight() ), ENT_QUOTES | ENT_HTML5, 'UTF-8' ) : '';
                case 'dimensions':
                    return $product->has_dimensions() ? html_entity_decode( (string) wc_format_dimensions( $product->get_dimensions( false ) ), ENT_QUOTES | ENT_HTML5, 'UTF-8' ) : '';
            }
            return '';
        }

        /**
         * Category and tag labels: the first terms, linked or plain, and the
         * number of terms left out.
         *
         * @param \WC_Product $product Product.
         * @param array       $context Card context.
         * @return string Escaped HTML, or an empty string.
         */
        private static function render_terms( \WC_Product $product, array $context ): string {
            $html = '';
            foreach ( array(
                'product_cat' => array( 'show_categories', 'category_max', 'categories' ),
                'product_tag' => array( 'show_tags', 'tag_max', 'tags' ),
            ) as $taxonomy => list( $show_key, $max_key, $class ) ) {
                if ( empty( $context[ $show_key ] ) ) {
                    continue;
                }
                $terms = get_the_terms( $product->get_id(), $taxonomy );
                if ( ! is_array( $terms ) || empty( $terms ) ) {
                    continue;
                }

                $max   = min( 10, max( 1, (int) ( $context[ $max_key ] ?? 2 ) ) );
                $shown = array_slice( array_values( $terms ), 0, $max );
                $items = array();
                foreach ( $shown as $term ) {
                    $name    = esc_html( $term->name );
                    $link    = false !== ( $context['term_links'] ?? true ) ? get_term_link( $term ) : '';
                    $items[] = is_string( $link ) && '' !== $link
                        ? '<a href="' . esc_url( $link ) . '" rel="tag">' . $name . '</a>'
                        : $name;
                }

                $more = count( $terms ) - count( $shown );
                $html .= '<span class="gslider-product-carousel-' . $class . '">' . implode( ', ', $items );
                if ( $more > 0 ) {
                    $label = 'product_cat' === $taxonomy
                        /* translators: %d: number of categories not shown. */
                        ? sprintf( _n( '%d more category', '%d more categories', $more, 'gslider-blocks' ), $more )
                        /* translators: %d: number of tags not shown. */
                        : sprintf( _n( '%d more tag', '%d more tags', $more, 'gslider-blocks' ), $more );
                    $html .= ' <span class="gslider-product-carousel-terms-more"><span aria-hidden="true">+' . (int) $more . '</span><span class="screen-reader-text">' . esc_html( $label ) . '</span></span>';
                }
                $html .= '</span>';
            }

            return '' !== $html ? '<div class="gslider-product-carousel-terms">' . $html . '</div>' : '';
        }

        /**
         * The badges a product earns, as escaped HTML grouped by corner.
         *
         * @param \WC_Product $product Product.
         * @param array       $context Card context.
         * @return array<string, string[]> Badge HTML by corner.
         */
        private static function badge_stacks( \WC_Product $product, array $context ): array {
            $stacks = array();
            foreach ( ProductBadges::for_product( $product, (array) ( $context['badges'] ?? array() ) ) as $item ) {
                $stacks[ $item['position'] ][] = '<span class="gslider-product-carousel-badge is-' . esc_attr( $item['class'] ) . '">' . esc_html( $item['text'] ) . '</span>';
            }
            return $stacks;
        }

        /**
         * The text of the sale badge: "Sale!", the discount ("-25%") or both.
         *
         * For a variable or grouped product the largest discount of its
         * variations or children is used and the badge says "Up to -25%".
         * Without a discount to show (no regular price), the text is "Sale!".
         *
         * @since 1.2.4
         *
         * @param \WC_Product $product Product on sale.
         * @param string      $content `text`, `percentage` or `both`.
         * @param string      $text    Custom text for "Sale!", or empty.
         * @return string Badge text.
         */
        private static function sale_badge_text( \WC_Product $product, string $content, string $text = '' ): string {
            $text = trim( wp_strip_all_tags( $text ) );
            $sale = '' !== $text ? $text : __( 'Sale!', 'gslider-blocks' );
            if ( ! in_array( $content, array( 'percentage', 'both' ), true ) ) {
                return $sale;
            }

            $discount = self::discount( $product );
            if ( $discount['percent'] <= 0 ) {
                return $sale;
            }

            $percent = $discount['up_to']
                /* translators: %d: discount in percent. */
                ? sprintf( __( 'Up to -%d%%', 'gslider-blocks' ), $discount['percent'] )
                /* translators: %d: discount in percent. */
                : sprintf( __( '-%d%%', 'gslider-blocks' ), $discount['percent'] );

            return 'both' === $content ? $sale . ' ' . $percent : $percent;
        }

        /**
         * The discount of a product in whole percent, from its regular and sale price.
         *
         * Variable products compare each variation's prices
         * (WC_Product_Variable::get_variation_prices()), grouped products each
         * child's; the largest discount wins and `up_to` is true.
         *
         * @since 1.2.4
         *
         * @param \WC_Product $product Product.
         * @return array{percent: int, up_to: bool}
         */
        private static function discount( \WC_Product $product ): array {
            $pairs = array();
            $up_to = false;

            if ( $product->is_type( 'variable' ) && method_exists( $product, 'get_variation_prices' ) ) {
                $prices = $product->get_variation_prices( true );
                foreach ( (array) ( $prices['regular_price'] ?? array() ) as $id => $regular ) {
                    $pairs[] = array( $regular, $prices['sale_price'][ $id ] ?? $regular );
                }
                $up_to = true;
            } elseif ( $product->is_type( 'grouped' ) ) {
                foreach ( $product->get_children() as $child_id ) {
                    $child = wc_get_product( $child_id );
                    if ( $child && $child->is_on_sale() ) {
                        $pairs[] = array( $child->get_regular_price(), $child->get_sale_price() );
                    }
                }
                $up_to = true;
            } else {
                $pairs[] = array( $product->get_regular_price(), $product->get_sale_price() );
            }

            $best = 0;
            foreach ( $pairs as $pair ) {
                $regular = (float) $pair[0];
                $sale    = (float) $pair[1];
                if ( $regular > 0 && $sale >= 0 && $sale < $regular ) {
                    $best = max( $best, (int) round( ( $regular - $sale ) / $regular * 100 ) );
                }
            }

            return array(
                'percent' => $best,
                'up_to'   => $up_to,
            );
        }

        /**
         * The product's star rating, as WooCommerce prints it in the shop loop.
         *
         * Nothing prints when the store has reviews or ratings switched off.
         * A product without reviews prints nothing, or empty stars when the
         * block asks for them. The stars carry WooCommerce's text alternative
         * ("Rated 4.50 out of 5"); the optional count adds the number of
         * reviews for screen readers too. The compact style prints one star and
         * the average to one decimal in place of WooCommerce's stars, with the
         * same text alternative.
         *
         * @since 1.2.4
         *
         * @param \WC_Product $product Product.
         * @param array       $context Rendering context.
         * @return string Rating HTML, or an empty string.
         */
        private static function render_rating( \WC_Product $product, array $context ): string {
            if ( ! function_exists( 'wc_review_ratings_enabled' ) || ! wc_review_ratings_enabled() || ! function_exists( 'wc_get_rating_html' ) ) {
                return '';
            }

            // The stored average ("4.50") is passed as WooCommerce's loop passes it.
            $average = $product->get_average_rating();
            $count   = (int) $product->get_review_count();
            $compact = 'compact' === ( $context['rating_style'] ?? 'stars' );

            if ( $compact && (float) $average > 0 ) {
                $stars = '<span class="gslider-product-carousel-rating-star" aria-hidden="true">★</span><span aria-hidden="true">' . esc_html( number_format_i18n( (float) $average, 1 ) ) . '</span>'
                    /* translators: %s: rating. */
                    . '<span class="screen-reader-text">' . esc_html( sprintf( __( 'Rated %s out of 5', 'gslider-blocks' ), $average ) ) . '</span>';
            } elseif ( $compact && ! empty( $context['show_empty_rating'] ) ) {
                $stars = esc_html__( 'Not yet rated', 'gslider-blocks' );
            } elseif ( (float) $average > 0 ) {
                $stars = (string) wc_get_rating_html( $average, $count );
            } elseif ( ! empty( $context['show_empty_rating'] ) ) {
                $stars = '<div class="star-rating" role="img" aria-label="' . esc_attr__( 'Not yet rated', 'gslider-blocks' ) . '"><span style="width:0%"></span></div>';
                $stars = (string) apply_filters( 'woocommerce_product_get_rating_html', $stars, 0, 0 );
            } else {
                return '';
            }

            if ( '' === $stars ) {
                return '';
            }

            if ( ! empty( $context['show_review_count'] ) && $count > 0 ) {
                $stars .= '<span class="gslider-product-carousel-review-count"><span aria-hidden="true">(' . esc_html( number_format_i18n( $count ) ) . ')</span>'
                    /* translators: %s: number of customer reviews. */
                    . '<span class="screen-reader-text">' . esc_html( sprintf( _n( '%s customer review', '%s customer reviews', $count, 'gslider-blocks' ), number_format_i18n( $count ) ) ) . '</span></span>';
            }

            return $stars;
        }

        /**
         * WooCommerce's stock text, and a bar of sold versus available stock.
         *
         * The text is `wc_get_stock_html()`, so it reads as on the product
         * page ("3 in stock", "Out of stock", "Available on backorder") and
         * follows the store's stock display format and WooCommerce's filters.
         * WooCommerce prints no text for an in-stock product that does not
         * track stock. The bar only prints for products that track stock and
         * have a quantity; its text alternative says how many were sold and
         * how many are left.
         *
         * Without the stock text, a product on backorder still gets
         * WooCommerce's note when WooCommerce has one ("Allow, but notify
         * customer", or "On backorder" set by hand), in an element of its own
         * so the per-device stock text rule does not hide it. Backorders
         * allowed without a notice print nothing, as in the shop.
         *
         * @since 1.2.4
         *
         * @param \WC_Product $product Product.
         * @param array       $context Rendering context.
         * @return string Stock HTML, or an empty string.
         */
        private static function render_stock( \WC_Product $product, array $context ): string {
            $html = '';

            if ( ! empty( $context['show_stock'] ) && function_exists( 'wc_get_stock_html' ) ) {
                $html .= (string) wc_get_stock_html( $product );
            } elseif ( $product->is_on_backorder( 1 ) ) {
                $availability = $product->get_availability();
                $note         = trim( wp_strip_all_tags( (string) ( $availability['availability'] ?? '' ) ) );
                if ( '' !== $note ) {
                    $html .= '<p class="gslider-product-carousel-backorder">' . esc_html( $note ) . '</p>';
                }
            }

            $quantity = $product->managing_stock() ? (int) $product->get_stock_quantity() : 0;
            if ( ! empty( $context['show_stock_bar'] ) && $quantity > 0 ) {
                $sold  = max( 0, (int) $product->get_total_sales() );
                $share = round( $sold / ( $sold + $quantity ) * 100, 1 );
                /* translators: 1: number of items sold, 2: number of items left. */
                $label = sprintf( __( '%1$s sold, %2$s left', 'gslider-blocks' ), number_format_i18n( $sold ), number_format_i18n( $quantity ) );
                $html .= '<div class="gslider-product-carousel-stock-bar" role="img" aria-label="' . esc_attr( $label ) . '"><span class="gslider-product-carousel-stock-bar-fill" style="width:' . esc_attr( (string) $share ) . '%"></span></div>';
            }

            return $html;
        }

        /**
         * WooCommerce's own loop button for the global product.
         *
         * `woocommerce_template_loop_add_to_cart()` prints the text, URL,
         * classes and accessible name for each product type and passes them
         * through WooCommerce's filters; with AJAX add to cart on, its script
         * handles the click. Nothing per visitor is printed, so the button
         * works on cached pages.
         *
         * A custom text replaces the visible text and starts the accessible
         * name, so what is read matches what is shown. The ID of the button's
         * description gets a suffix, so it stays unique on the page.
         *
         * @since 1.2.4
         *
         * @param \WC_Product $product     Product, already the global product.
         * @param string      $button_text Custom text, or empty.
         * @return string Button HTML.
         */
        private static function render_button( \WC_Product $product, string $button_text, bool $variable = false ): string {
            if ( ! function_exists( 'woocommerce_template_loop_add_to_cart' ) ) {
                return '';
            }

            $button_text = trim( wp_strip_all_tags( $button_text ) );
            $text_filter = null;
            $name_filter = null;
            if ( '' !== $button_text ) {
                $text_filter = static function () use ( $button_text ) {
                    return $button_text;
                };
                $name_filter = static function ( $description, $filtered ) use ( $button_text ) {
                    return $filtered instanceof \WC_Product
                        /* translators: 1: button text, 2: product name. */
                        ? sprintf( __( '%1$s: &ldquo;%2$s&rdquo;', 'gslider-blocks' ), $button_text, $filtered->get_name() )
                        : $description;
                };
                add_filter( 'woocommerce_product_add_to_cart_text', $text_filter, PHP_INT_MAX );
                add_filter( 'woocommerce_product_add_to_cart_description', $name_filter, PHP_INT_MAX, 2 );
            }

            $cart_filter = static function ( $args, $filtered ) use ( $product, $variable ) {
                if ( ! $filtered instanceof \WC_Product || $filtered->get_id() !== $product->get_id() ) {
                    return $args;
                }
                if ( $variable ) {
                    return self::variable_module_args( (array) $args );
                }
                return $product->is_type( 'variation' ) ? self::variation_module_args( (array) $args, $product ) : self::cart_module_args( (array) $args );
            };
            add_filter( 'woocommerce_loop_add_to_cart_args', $cart_filter, PHP_INT_MAX, 2 );

            ob_start();
            woocommerce_template_loop_add_to_cart();
            $html = trim( (string) ob_get_clean() );

            remove_filter( 'woocommerce_loop_add_to_cart_args', $cart_filter, PHP_INT_MAX );
            if ( null !== $text_filter ) {
                remove_filter( 'woocommerce_product_add_to_cart_text', $text_filter, PHP_INT_MAX );
                remove_filter( 'woocommerce_product_add_to_cart_description', $name_filter, PHP_INT_MAX );
            }

            if ( '' === $html ) {
                return '';
            }
            if ( false !== strpos( $html, 'data-gslider-add-to-cart' ) || false !== strpos( $html, 'data-gslider-variable' ) ) {
                // Where the block's cart module adds the product, it says how it went here.
                $html .= '<span class="gslider-product-carousel-cart-message" role="status"></span>';
            }

            ++self::$button_count;
            $id = 'woocommerce_loop_add_to_cart_link_describedby_' . $product->get_id();

            return str_replace( '"' . $id . '"', '"' . $id . '-gslider-' . self::$button_count . '"', $html );
        }

        /**
         * Whether a card part prints; a missing context key means it does.
         *
         * @since 1.2.4
         *
         * @param array  $context Rendering context.
         * @param string $key     Context key, such as `show_price`.
         * @return bool
         */
        private static function shows( array $context, string $key ): bool {
            return ! isset( $context[ $key ] ) || ! empty( $context[ $key ] );
        }
    }
}
