<?php
/**
 * Minimal WooCommerce stand-ins for the standalone PHP test harness.
 *
 * The harness runs without WordPress and without WooCommerce. This file gives
 * product code a small WC_Product family (simple, variable, grouped,
 * external), a WC()->query stand-in and the WooCommerce template functions
 * the Product Carousel block calls. The markup each function returns follows
 * WooCommerce 11.3 closely enough for card tests, and every function passes
 * its output through the same filter WooCommerce uses, so a test can check
 * that the block keeps other plugins' filters working.
 *
 * The bootstrap does not load this file. A test that needs WooCommerce
 * requires it before the bootstrap; a test for a site without WooCommerce
 * simply does not, so `class_exists( 'WooCommerce' )` stays false there.
 *
 * Products are registered with gslider_wc_stub_add_product(). Each one is
 * also added to the bootstrap's mock posts as a `product` post, so get_post(),
 * wc_get_product() and setup_postdata() all see the same product.
 *
 * The WordPress functions the product code needs and the bootstrap lacks
 * (setup_postdata(), wp_reset_postdata(), get_post_thumbnail_id(),
 * wp_get_attachment_image(), did_action()) are defined here rather than in
 * the bootstrap: several existing tests define their own versions after the
 * bootstrap is loaded, and a bootstrap definition would replace theirs.
 *
 * @package GSlider\Tests\Stubs
 */

if ( ! defined( 'WC_VERSION' ) ) {
	define( 'WC_VERSION', '11.3.2' );
}

if ( ! defined( 'DAY_IN_SECONDS' ) ) {
	define( 'DAY_IN_SECONDS', 86400 );
}

/**
 * Products registered by gslider_wc_stub_add_product(), keyed by ID.
 *
 * @var WC_Product[]
 */
$GLOBALS['gslider_wc_stub_products'] = [];

/**
 * Next ID handed to a product registered without one.
 *
 * @var int
 */
$GLOBALS['gslider_wc_stub_next_id'] = 1001;

/**
 * Number of times each action ran, read by did_action().
 *
 * @var int[]
 */
$GLOBALS['gslider_wc_stub_did_actions'] = [ 'woocommerce_loaded' => 1 ];

if ( ! class_exists( 'WC_Query' ) ) {
	/**
	 * Stand-in for WC_Query, limited to the catalog visibility rules.
	 */
	class WC_Query {

		/**
		 * Catalog order WooCommerce applies to the queries that follow,
		 * set by get_catalog_ordering_args() and cleared by remove_ordering_args().
		 *
		 * @var string
		 */
		public $active_ordering = '';

		/**
		 * Starts a catalog order, as WooCommerce adds its `posts_clauses` filter.
		 *
		 * @param string $orderby Order key, e.g. `popularity` or `rating`.
		 * @param string $order   ASC or DESC.
		 * @return array Ordering arguments.
		 */
		public function get_catalog_ordering_args( $orderby = '', $order = '' ) {
			$this->active_ordering = (string) $orderby;
			return [
				'orderby'  => (string) $orderby,
				'order'    => 'DESC' === $order ? 'DESC' : 'ASC',
				'meta_key' => '', // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_meta_key
			];
		}

		/**
		 * Stops the catalog order.
		 *
		 * @return void
		 */
		public function remove_ordering_args() {
			$this->active_ordering = '';
		}

		/**
		 * Appends the catalog visibility rules WooCommerce adds to product queries.
		 *
		 * Catalog-hidden products are always excluded; out-of-stock products are
		 * excluded when the store hides them.
		 *
		 * @param array $tax_query  Existing tax query.
		 * @param bool  $main_query Whether this is the main query (unused).
		 * @return array
		 */
		public function get_tax_query( $tax_query = [], $main_query = false ) {
			unset( $main_query );

			if ( ! is_array( $tax_query ) ) {
				$tax_query = [ 'relation' => 'AND' ];
			}

			$not_in = [ 'exclude-from-catalog' ];
			if ( 'yes' === get_option( 'woocommerce_hide_out_of_stock_items' ) ) {
				$not_in[] = 'outofstock';
			}

			$tax_query[] = [
				'taxonomy' => 'product_visibility',
				'field'    => 'slug',
				'terms'    => $not_in,
				'operator' => 'NOT IN',
			];

			return array_filter( $tax_query );
		}

		/**
		 * Returns the meta query unchanged, as WooCommerce does outside the shop page.
		 *
		 * @param array $meta_query Existing meta query.
		 * @param bool  $main_query Whether this is the main query (unused).
		 * @return array
		 */
		public function get_meta_query( $meta_query = [], $main_query = false ) {
			unset( $main_query );
			return is_array( $meta_query ) ? array_filter( $meta_query ) : [];
		}
	}
}

if ( ! class_exists( 'WooCommerce' ) ) {
	/**
	 * Stand-in for the WooCommerce main class.
	 */
	class WooCommerce {

		/**
		 * Plugin version.
		 *
		 * @var string
		 */
		public $version = WC_VERSION;

		/**
		 * Query helper.
		 *
		 * @var WC_Query
		 */
		public $query;

		/**
		 * Cart of the visitor, or null where WooCommerce has none (REST, admin).
		 *
		 * @var WC_Cart|null
		 */
		public $cart = null;

		/**
		 * Single instance.
		 *
		 * @var WooCommerce|null
		 */
		protected static $instance = null;

		/**
		 * Returns the single instance.
		 *
		 * @return WooCommerce
		 */
		public static function instance() {
			if ( null === self::$instance ) {
				self::$instance        = new self();
				self::$instance->query = new WC_Query();
			}
			return self::$instance;
		}
	}
}

if ( ! function_exists( 'WC' ) ) {
	/**
	 * Returns the WooCommerce instance.
	 *
	 * @return WooCommerce
	 */
	function WC() { // phpcs:ignore WordPress.NamingConventions.ValidFunctionName.FunctionNameInvalid -- WooCommerce's own name.
		return WooCommerce::instance();
	}
}

if ( ! class_exists( 'WC_Cart' ) ) {
	/**
	 * Stand-in for WC_Cart: only the cross-sells of its products.
	 */
	class WC_Cart {

		/**
		 * Cross-sell IDs of the products in the cart.
		 *
		 * @var int[]
		 */
		private $cross_sells;

		/**
		 * Creates a cart.
		 *
		 * @param int[] $cross_sells Cross-sell IDs of its products.
		 */
		public function __construct( array $cross_sells = [] ) {
			$this->cross_sells = $cross_sells;
		}

		/**
		 * Cross-sell IDs of the products in the cart.
		 *
		 * @return int[]
		 */
		public function get_cross_sells() {
			return $this->cross_sells;
		}
	}
}

if ( ! function_exists( 'is_cart' ) ) {
	/**
	 * Whether the page is the cart page: `$GLOBALS['gslider_wc_stub_is_cart']`.
	 *
	 * @return bool
	 */
	function is_cart() {
		return ! empty( $GLOBALS['gslider_wc_stub_is_cart'] );
	}
}

if ( ! class_exists( 'WC_Cache_Helper' ) ) {
	/**
	 * Stand-in for WC_Cache_Helper: counts the requests to skip page caches.
	 */
	class WC_Cache_Helper {

		/**
		 * Counts a request to keep the page out of page caches.
		 *
		 * @param mixed $return Value to return.
		 * @return mixed
		 */
		public static function set_nocache_constants( $return = true ) {
			$GLOBALS['gslider_wc_stub_nocache'] = ( $GLOBALS['gslider_wc_stub_nocache'] ?? 0 ) + 1;
			return $return;
		}
	}
}

if ( ! class_exists( 'WC_Product' ) ) {
	/**
	 * Stand-in for WC_Product, holding its data in one array.
	 */
	class WC_Product {

		/**
		 * Product data. Keys follow the WooCommerce getter names.
		 *
		 * @var array
		 */
		protected $data = [
			'id'                 => 0,
			'name'               => '',
			'slug'               => '',
			'status'             => 'publish',
			'catalog_visibility' => 'visible',
			'featured'           => false,
			'date_created'       => null,
			'sku'                => '',
			'regular_price'      => '',
			'sale_price'         => '',
			'date_on_sale_from'  => null,
			'date_on_sale_to'    => null,
			'total_sales'        => 0,
			'manage_stock'       => false,
			'stock_quantity'     => null,
			'stock_status'       => 'instock',
			'sold_individually'  => false,
			'virtual'            => false,
			'downloadable'       => false,
			'weight'             => '',
			'length'             => '',
			'width'              => '',
			'height'             => '',
			'short_description'  => '',
			'description'        => '',
			'image_id'           => 0,
			'gallery_image_ids'  => [],
			'category_ids'       => [],
			'tag_ids'            => [],
			'upsell_ids'         => [],
			'cross_sell_ids'     => [],
			'children'           => [],
			'average_rating'     => 0,
			'rating_count'       => 0,
			'review_count'       => 0,
			'meta'               => [],
			'permalink'          => '',
		];

		/**
		 * Builds a product from the given data.
		 *
		 * @param array $props Product data; unknown keys are ignored.
		 */
		public function __construct( array $props = [] ) {
			foreach ( $props as $key => $value ) {
				if ( array_key_exists( $key, $this->data ) ) {
					$this->data[ $key ] = $value;
				}
			}
		}

		/**
		 * Product type.
		 *
		 * @return string
		 */
		public function get_type() {
			return 'simple';
		}

		/**
		 * Whether the product is of the given type or types.
		 *
		 * @param string|string[] $type Type or types.
		 * @return bool
		 */
		public function is_type( $type ) {
			return in_array( $this->get_type(), (array) $type, true );
		}

		/**
		 * Product ID.
		 *
		 * @return int
		 */
		public function get_id() {
			return (int) $this->data['id'];
		}

		/**
		 * Product name.
		 *
		 * @return string
		 */
		public function get_name() {
			return (string) $this->data['name'];
		}

		/**
		 * Product slug.
		 *
		 * @return string
		 */
		public function get_slug() {
			return (string) $this->data['slug'];
		}

		/**
		 * Post status.
		 *
		 * @return string
		 */
		public function get_status() {
			return (string) $this->data['status'];
		}

		/**
		 * Catalog visibility: visible, catalog, search or hidden.
		 *
		 * @return string
		 */
		public function get_catalog_visibility() {
			return (string) $this->data['catalog_visibility'];
		}

		/**
		 * Whether the product shows in the catalog, as WC_Product::is_visible() decides.
		 *
		 * @return bool
		 */
		public function is_visible() {
			$visible = 'publish' === $this->get_status()
				&& in_array( $this->get_catalog_visibility(), [ 'visible', 'catalog' ], true );

			if ( $visible && ! $this->is_in_stock() && 'yes' === get_option( 'woocommerce_hide_out_of_stock_items' ) ) {
				$visible = false;
			}

			return (bool) apply_filters( 'woocommerce_product_is_visible', $visible, $this->get_id() );
		}

		/**
		 * Whether the product is featured.
		 *
		 * @return bool
		 */
		public function is_featured() {
			return (bool) $this->data['featured'];
		}

		/**
		 * SKU.
		 *
		 * @return string
		 */
		public function get_sku() {
			return (string) $this->data['sku'];
		}

		/**
		 * Regular price.
		 *
		 * @return string
		 */
		public function get_regular_price() {
			return (string) $this->data['regular_price'];
		}

		/**
		 * Sale price.
		 *
		 * @return string
		 */
		public function get_sale_price() {
			return (string) $this->data['sale_price'];
		}

		/**
		 * Active price: the sale price while on sale, else the regular price.
		 *
		 * @return string
		 */
		public function get_price() {
			return $this->is_on_sale() ? $this->get_sale_price() : $this->get_regular_price();
		}

		/**
		 * Whether the product is on sale now, honouring the sale dates.
		 *
		 * @return bool
		 */
		public function is_on_sale() {
			$on_sale = '' !== $this->get_sale_price() && (float) $this->get_regular_price() > (float) $this->get_sale_price();
			$now     = time();

			if ( $on_sale && null !== $this->data['date_on_sale_from'] && (int) $this->data['date_on_sale_from'] > $now ) {
				$on_sale = false;
			}
			if ( $on_sale && null !== $this->data['date_on_sale_to'] && (int) $this->data['date_on_sale_to'] < $now ) {
				$on_sale = false;
			}

			return (bool) apply_filters( 'woocommerce_product_is_on_sale', $on_sale, $this );
		}

		/**
		 * Sale end as a Unix timestamp, or null.
		 *
		 * WooCommerce returns a WC_DateTime; tests only need the time.
		 *
		 * @return int|null
		 */
		public function get_date_on_sale_to() {
			return null === $this->data['date_on_sale_to'] ? null : (int) $this->data['date_on_sale_to'];
		}

		/**
		 * Price HTML, built like WC_Product::get_price_html().
		 *
		 * @return string
		 */
		public function get_price_html() {
			if ( '' === $this->get_price() ) {
				$price = apply_filters( 'woocommerce_empty_price_html', '', $this );
			} elseif ( $this->is_on_sale() ) {
				$price = wc_format_sale_price( $this->get_regular_price(), $this->get_price() );
			} else {
				$price = wc_price( $this->get_price() );
			}

			return apply_filters( 'woocommerce_get_price_html', $price, $this );
		}

		/**
		 * Number of sales.
		 *
		 * @return int
		 */
		public function get_total_sales() {
			return (int) $this->data['total_sales'];
		}

		/**
		 * Whether stock is managed.
		 *
		 * @return bool
		 */
		public function managing_stock() {
			return (bool) $this->data['manage_stock'];
		}

		/**
		 * Stock quantity, or null when stock is not managed.
		 *
		 * @return int|null
		 */
		public function get_stock_quantity() {
			return $this->managing_stock() && null !== $this->data['stock_quantity'] ? (int) $this->data['stock_quantity'] : null;
		}

		/**
		 * Stock status: instock, outofstock or onbackorder.
		 *
		 * @return string
		 */
		public function get_stock_status() {
			return (string) $this->data['stock_status'];
		}

		/**
		 * Whether the product can be bought now.
		 *
		 * @return bool
		 */
		public function is_in_stock() {
			return 'outofstock' !== $this->get_stock_status();
		}

		/**
		 * Whether the product is on backorder.
		 *
		 * @return bool
		 */
		public function is_on_backorder() {
			return 'onbackorder' === $this->get_stock_status();
		}

		/**
		 * Availability text and class, as WC_Product::get_availability() returns them.
		 *
		 * @return array
		 */
		public function get_availability() {
			if ( ! $this->is_in_stock() ) {
				$text  = __( 'Out of stock', 'woocommerce' );
				$class = 'out-of-stock';
			} elseif ( $this->is_on_backorder() ) {
				$text  = __( 'Available on backorder', 'woocommerce' );
				$class = 'available-on-backorder';
			} elseif ( null !== $this->get_stock_quantity() ) {
				/* translators: %s: stock amount */
				$text  = sprintf( __( '%s in stock', 'woocommerce' ), $this->get_stock_quantity() );
				$class = 'in-stock';
			} else {
				$text  = '';
				$class = 'in-stock';
			}

			return apply_filters(
				'woocommerce_get_availability',
				[
					'availability' => $text,
					'class'        => $class,
				],
				$this
			);
		}

		/**
		 * Whether the product can be added to the cart.
		 *
		 * @return bool
		 */
		public function is_purchasable() {
			$purchasable = 'publish' === $this->get_status() && '' !== $this->get_price();
			return (bool) apply_filters( 'woocommerce_is_purchasable', $purchasable, $this );
		}

		/**
		 * Smallest quantity that can be bought.
		 *
		 * @return int
		 */
		public function get_min_purchase_quantity() {
			return 1;
		}

		/**
		 * Largest quantity that can be bought, or -1 for no limit.
		 *
		 * @return int
		 */
		public function get_max_purchase_quantity() {
			if ( $this->is_sold_individually() ) {
				return 1;
			}
			return $this->managing_stock() && null !== $this->get_stock_quantity() ? (int) $this->get_stock_quantity() : -1;
		}

		/**
		 * Whether only one can be bought per order.
		 *
		 * @return bool
		 */
		public function is_sold_individually() {
			return (bool) $this->data['sold_individually'];
		}

		/**
		 * Whether the product is virtual.
		 *
		 * @return bool
		 */
		public function is_virtual() {
			return (bool) $this->data['virtual'];
		}

		/**
		 * Whether the product is downloadable.
		 *
		 * @return bool
		 */
		public function is_downloadable() {
			return (bool) $this->data['downloadable'];
		}

		/**
		 * Whether the product supports a feature such as ajax_add_to_cart.
		 *
		 * @param string $feature Feature.
		 * @return bool
		 */
		public function supports( $feature ) {
			unset( $feature );
			return false;
		}

		/**
		 * Weight.
		 *
		 * @return string
		 */
		public function get_weight() {
			return (string) $this->data['weight'];
		}

		/**
		 * Whether a weight is set.
		 *
		 * @return bool
		 */
		public function has_weight() {
			return '' !== $this->get_weight() && ! $this->is_virtual();
		}

		/**
		 * Dimensions: an array, or "L × W × H cm" with $formatted.
		 *
		 * @param bool $formatted Whether to return the display string.
		 * @return array|string
		 */
		public function get_dimensions( $formatted = true ) {
			$dimensions = [
				'length' => (string) $this->data['length'],
				'width'  => (string) $this->data['width'],
				'height' => (string) $this->data['height'],
			];

			if ( ! $formatted ) {
				return $dimensions;
			}

			$set = array_filter( $dimensions, 'strlen' );
			return $set ? implode( ' &times; ', $set ) . ' cm' : __( 'N/A', 'woocommerce' );
		}

		/**
		 * Whether any dimension is set.
		 *
		 * @return bool
		 */
		public function has_dimensions() {
			return ! $this->is_virtual() && (bool) array_filter( $this->get_dimensions( false ), 'strlen' );
		}

		/**
		 * Short description.
		 *
		 * @return string
		 */
		public function get_short_description() {
			return (string) $this->data['short_description'];
		}

		/**
		 * Description.
		 *
		 * @return string
		 */
		public function get_description() {
			return (string) $this->data['description'];
		}

		/**
		 * Main image attachment ID.
		 *
		 * @return int
		 */
		public function get_image_id() {
			return (int) $this->data['image_id'];
		}

		/**
		 * Gallery attachment IDs.
		 *
		 * @return int[]
		 */
		public function get_gallery_image_ids() {
			return array_map( 'intval', (array) $this->data['gallery_image_ids'] );
		}

		/**
		 * Main image HTML, or the placeholder when there is none.
		 *
		 * @param string $size Image size.
		 * @param array  $attr Extra attributes.
		 * @return string
		 */
		public function get_image( $size = 'woocommerce_thumbnail', $attr = [] ) {
			if ( $this->get_image_id() ) {
				$attr  = array_merge( array( 'alt' => $this->get_name() ), (array) $attr );
				$image = wp_get_attachment_image( $this->get_image_id(), $size, false, $attr );
			} else {
				$image = '<img src="' . esc_url( wc_placeholder_img_src( $size ) ) . '" alt="' . esc_attr__( 'Placeholder', 'woocommerce' ) . '" class="woocommerce-placeholder wp-post-image" />';
			}

			return apply_filters( 'woocommerce_product_get_image', $image, $this, $size, $attr, true, $image );
		}

		/**
		 * Creation date: a timestamp in the data, a WC_DateTime-like object out.
		 *
		 * @return DateTime|null
		 */
		public function get_date_created() {
			return null === $this->data['date_created'] ? null : new DateTime( '@' . (int) $this->data['date_created'] );
		}

		/**
		 * Category term IDs.
		 *
		 * @return int[]
		 */
		public function get_category_ids() {
			return array_map( 'intval', (array) $this->data['category_ids'] );
		}

		/**
		 * Tag term IDs.
		 *
		 * @return int[]
		 */
		public function get_tag_ids() {
			return array_map( 'intval', (array) $this->data['tag_ids'] );
		}

		/**
		 * Upsell product IDs.
		 *
		 * @return int[]
		 */
		public function get_upsell_ids() {
			return array_map( 'intval', (array) $this->data['upsell_ids'] );
		}

		/**
		 * Cross-sell product IDs.
		 *
		 * @return int[]
		 */
		public function get_cross_sell_ids() {
			return array_map( 'intval', (array) $this->data['cross_sell_ids'] );
		}

		/**
		 * Child product IDs (variations or grouped products).
		 *
		 * @return int[]
		 */
		public function get_children() {
			return array_map( 'intval', (array) $this->data['children'] );
		}

		/**
		 * Average rating, as a string with two decimals like WooCommerce stores it.
		 *
		 * @return string
		 */
		public function get_average_rating() {
			return number_format( (float) $this->data['average_rating'], 2, '.', '' );
		}

		/**
		 * Number of ratings.
		 *
		 * @param int|null $value Count for one star value (unused).
		 * @return int
		 */
		public function get_rating_count( $value = null ) {
			unset( $value );
			return (int) $this->data['rating_count'];
		}

		/**
		 * Number of reviews.
		 *
		 * @return int
		 */
		public function get_review_count() {
			return (int) $this->data['review_count'];
		}

		/**
		 * Data store stand-in: lists the internal meta keys.
		 *
		 * @return object
		 */
		public function get_data_store() {
			return new class() {
				/**
				 * Internal meta keys.
				 *
				 * @return string[]
				 */
				public function get_internal_meta_keys() {
					return [ '_sku', '_price', '_regular_price', '_sale_price', 'total_sales', '_stock', '_stock_status' ];
				}
			};
		}

		/**
		 * A meta value.
		 *
		 * @param string $key    Meta key.
		 * @param bool   $single Unused.
		 * @return mixed
		 */
		public function get_meta( $key = '', $single = true ) {
			unset( $single );
			return $this->data['meta'][ $key ] ?? '';
		}

		/**
		 * Product page URL.
		 *
		 * @return string
		 */
		public function get_permalink() {
			if ( '' !== $this->data['permalink'] ) {
				return (string) $this->data['permalink'];
			}
			return 'https://example.org/product/' . ( '' !== $this->get_slug() ? $this->get_slug() : 'product-' . $this->get_id() ) . '/';
		}

		/**
		 * Add-to-cart URL.
		 *
		 * @return string
		 */
		public function add_to_cart_url() {
			return apply_filters( 'woocommerce_product_add_to_cart_url', $this->get_permalink(), $this );
		}

		/**
		 * Add-to-cart button text.
		 *
		 * @return string
		 */
		public function add_to_cart_text() {
			return apply_filters( 'woocommerce_product_add_to_cart_text', __( 'Read more', 'woocommerce' ), $this );
		}

		/**
		 * Accessible name of the add-to-cart button.
		 *
		 * @return string
		 */
		public function add_to_cart_description() {
			/* translators: %s: Product title */
			$text = __( 'Read more about &ldquo;%s&rdquo;', 'woocommerce' );
			return apply_filters( 'woocommerce_product_add_to_cart_description', sprintf( $text, $this->get_name() ), $this );
		}

		/**
		 * Text that describes the button further; empty for most types.
		 *
		 * @return string
		 */
		public function add_to_cart_aria_describedby() {
			return apply_filters( 'woocommerce_product_add_to_cart_aria_describedby', '', $this );
		}
	}
}

if ( ! class_exists( 'WC_Product_Simple' ) ) {
	/**
	 * Stand-in for WC_Product_Simple.
	 */
	class WC_Product_Simple extends WC_Product {

		/**
		 * Product type.
		 *
		 * @return string
		 */
		public function get_type() {
			return 'simple';
		}

		/**
		 * Simple products support AJAX add to cart.
		 *
		 * @param string $feature Feature.
		 * @return bool
		 */
		public function supports( $feature ) {
			return 'ajax_add_to_cart' === $feature;
		}

		/**
		 * Add-to-cart URL: the add-to-cart query when buyable, else the product page.
		 *
		 * @return string
		 */
		public function add_to_cart_url() {
			$url = $this->is_purchasable() && $this->is_in_stock()
				? '?add-to-cart=' . $this->get_id()
				: $this->get_permalink();

			return apply_filters( 'woocommerce_product_add_to_cart_url', $url, $this );
		}

		/**
		 * Add-to-cart text.
		 *
		 * @return string
		 */
		public function add_to_cart_text() {
			$text = $this->is_purchasable() && $this->is_in_stock() ? __( 'Add to cart', 'woocommerce' ) : __( 'Read more', 'woocommerce' );
			return apply_filters( 'woocommerce_product_add_to_cart_text', $text, $this );
		}

		/**
		 * Accessible name of the add-to-cart button.
		 *
		 * @return string
		 */
		public function add_to_cart_description() {
			/* translators: %s: Product title */
			$text = $this->is_purchasable() && $this->is_in_stock() ? __( 'Add to cart: &ldquo;%s&rdquo;', 'woocommerce' ) : __( 'Read more about &ldquo;%s&rdquo;', 'woocommerce' );
			return apply_filters( 'woocommerce_product_add_to_cart_description', sprintf( $text, $this->get_name() ), $this );
		}

		/**
		 * Message announced after the product was added.
		 *
		 * @return string
		 */
		public function add_to_cart_success_message() {
			/* translators: %s: Product title */
			return sprintf( __( '&ldquo;%s&rdquo; has been added to your cart', 'woocommerce' ), $this->get_name() );
		}
	}
}

if ( ! class_exists( 'WC_Product_Variable' ) ) {
	/**
	 * Stand-in for WC_Product_Variable.
	 *
	 * The regular and sale prices hold the lowest variation prices; set
	 * `price_max` through the meta key `_gslider_stub_price_max` to show a range.
	 */
	class WC_Product_Variable extends WC_Product {

		/**
		 * Product type.
		 *
		 * @return string
		 */
		public function get_type() {
			return 'variable';
		}

		/**
		 * Price HTML: a range when the variations differ in price.
		 *
		 * @return string
		 */
		public function get_price_html() {
			$max = $this->get_meta( '_gslider_stub_price_max' );

			if ( '' === $this->get_price() ) {
				$price = apply_filters( 'woocommerce_variable_empty_price_html', '', $this );
			} elseif ( '' !== $max && (float) $max > (float) $this->get_price() ) {
				$price = wc_format_price_range( $this->get_price(), $max );
			} elseif ( $this->is_on_sale() ) {
				$price = wc_format_sale_price( $this->get_regular_price(), $this->get_price() );
			} else {
				$price = wc_price( $this->get_price() );
			}

			return apply_filters( 'woocommerce_get_price_html', $price, $this );
		}

		/**
		 * Variation attributes: name => values, from the stub meta.
		 *
		 * @return array
		 */
		public function get_variation_attributes() {
			return (array) $this->get_meta( '_gslider_stub_variation_attributes' );
		}

		/**
		 * Available variations, as WooCommerce lists them, from the stub meta.
		 *
		 * @return array
		 */
		public function get_available_variations() {
			return (array) $this->get_meta( '_gslider_stub_available_variations' );
		}

		/**
		 * Prices of the visible variations, keyed by variation ID, from the
		 * meta key `_gslider_stub_variation_prices` (`regular_price` and
		 * `sale_price` maps), as WC_Product_Variable::get_variation_prices() returns them.
		 *
		 * @param bool $for_display Unused.
		 * @return array
		 */
		public function get_variation_prices( $for_display = false ) {
			unset( $for_display );
			$prices = (array) $this->get_meta( '_gslider_stub_variation_prices' );
			return array(
				'price'         => (array) ( $prices['sale_price'] ?? array() ),
				'regular_price' => (array) ( $prices['regular_price'] ?? array() ),
				'sale_price'    => (array) ( $prices['sale_price'] ?? array() ),
			);
		}

		/**
		 * Add-to-cart text.
		 *
		 * @return string
		 */
		public function add_to_cart_text() {
			$text = $this->is_purchasable() ? __( 'Select options', 'woocommerce' ) : __( 'Read more', 'woocommerce' );
			return apply_filters( 'woocommerce_product_add_to_cart_text', $text, $this );
		}

		/**
		 * Accessible name of the add-to-cart button.
		 *
		 * @return string
		 */
		public function add_to_cart_description() {
			/* translators: %s: Product title */
			$text = $this->is_purchasable() ? __( 'Select options for &ldquo;%s&rdquo;', 'woocommerce' ) : __( 'Read more about &ldquo;%s&rdquo;', 'woocommerce' );
			return apply_filters( 'woocommerce_product_add_to_cart_description', sprintf( $text, $this->get_name() ), $this );
		}

		/**
		 * Note that the options are chosen on the product page.
		 *
		 * @return string
		 */
		public function add_to_cart_aria_describedby() {
			$text = $this->is_purchasable() ? __( 'This product has multiple variants. The options may be chosen on the product page', 'woocommerce' ) : '';
			return apply_filters( 'woocommerce_product_add_to_cart_aria_describedby', $text, $this );
		}
	}
}

if ( ! class_exists( 'WC_Product_Grouped' ) ) {
	/**
	 * Stand-in for WC_Product_Grouped.
	 */
	class WC_Product_Grouped extends WC_Product {

		/**
		 * Product type.
		 *
		 * @return string
		 */
		public function get_type() {
			return 'grouped';
		}

		/**
		 * Grouped products are bought through their children.
		 *
		 * @return bool
		 */
		public function is_purchasable() {
			return (bool) apply_filters( 'woocommerce_is_purchasable', false, $this );
		}

		/**
		 * Add-to-cart text.
		 *
		 * @return string
		 */
		public function add_to_cart_text() {
			return apply_filters( 'woocommerce_product_add_to_cart_text', __( 'View products', 'woocommerce' ), $this );
		}

		/**
		 * Accessible name of the add-to-cart button.
		 *
		 * @return string
		 */
		public function add_to_cart_description() {
			/* translators: %s: Product title */
			$text = __( 'View products in the &ldquo;%s&rdquo; group', 'woocommerce' );
			return apply_filters( 'woocommerce_product_add_to_cart_description', sprintf( $text, $this->get_name() ), $this );
		}
	}
}

if ( ! class_exists( 'WC_Product_External' ) ) {
	/**
	 * Stand-in for WC_Product_External.
	 *
	 * The button text and URL come from the meta keys `button_text` and
	 * `product_url`, which hold WooCommerce's own props of the same names.
	 */
	class WC_Product_External extends WC_Product {

		/**
		 * Product type.
		 *
		 * @return string
		 */
		public function get_type() {
			return 'external';
		}

		/**
		 * External products are bought on another site.
		 *
		 * @return bool
		 */
		public function is_purchasable() {
			return (bool) apply_filters( 'woocommerce_is_purchasable', false, $this );
		}

		/**
		 * External products are always in stock.
		 *
		 * @return bool
		 */
		public function is_in_stock() {
			return true;
		}

		/**
		 * Product URL on the other site.
		 *
		 * @return string
		 */
		public function get_product_url() {
			return (string) $this->get_meta( 'product_url' );
		}

		/**
		 * Button text set on the product.
		 *
		 * @return string
		 */
		public function get_button_text() {
			$text = (string) $this->get_meta( 'button_text' );
			return '' !== $text ? $text : __( 'Buy product', 'woocommerce' );
		}

		/**
		 * Add-to-cart URL: the other site.
		 *
		 * @return string
		 */
		public function add_to_cart_url() {
			return apply_filters( 'woocommerce_product_add_to_cart_url', $this->get_product_url(), $this );
		}

		/**
		 * Add-to-cart text: the product's own button text.
		 *
		 * @return string
		 */
		public function add_to_cart_text() {
			return apply_filters( 'woocommerce_product_add_to_cart_text', $this->get_button_text(), $this );
		}

		/**
		 * Accessible name of the add-to-cart button.
		 *
		 * @return string
		 */
		public function add_to_cart_description() {
			return apply_filters( 'woocommerce_product_add_to_cart_description', $this->get_button_text(), $this );
		}
	}
}

if ( ! class_exists( 'WC_Product_Variation' ) ) {
	/**
	 * Stub variation: a product of type `variation` with a parent product
	 * (data key `parent_id`).
	 */
	class WC_Product_Variation extends WC_Product {

		/**
		 * Product type.
		 *
		 * @return string
		 */
		public function get_type() {
			return 'variation';
		}

		/**
		 * Builds a variation; `parent_id` names its product.
		 *
		 * @param array $props Product data.
		 */
		public function __construct( array $props = [] ) {
			$this->data['parent_id'] = 0;
			parent::__construct( $props );
		}

		/**
		 * Whether WooCommerce shows the variation: published, with a price.
		 *
		 * @return bool
		 */
		public function variation_is_visible() {
			return 'publish' === $this->get_status() && '' !== (string) $this->get_price();
		}

		/**
		 * The variation's attributes, `attribute_*` => value, from the
		 * `_gslider_stub_attributes` meta.
		 *
		 * @return array
		 */
		public function get_variation_attributes() {
			return (array) $this->get_meta( '_gslider_stub_attributes' );
		}

		/**
		 * Parent product ID.
		 *
		 * @return int
		 */
		public function get_parent_id() {
			return (int) $this->data['parent_id'];
		}
	}
}

if ( ! function_exists( 'gslider_wc_stub_add_product' ) ) {
	/**
	 * Registers a stub product and its `product` post.
	 *
	 * @param array  $props Product data (see WC_Product::$data); `id` is assigned when missing.
	 * @param string $type  simple, variable, grouped or external.
	 * @return WC_Product
	 */
	function gslider_wc_stub_add_product( array $props = [], $type = 'simple' ) {
		global $wp_mock_posts;

		if ( empty( $props['id'] ) ) {
			$props['id'] = $GLOBALS['gslider_wc_stub_next_id']++;
		}

		$classes = [
			'simple'   => 'WC_Product_Simple',
			'variable' => 'WC_Product_Variable',
			'grouped'  => 'WC_Product_Grouped',
			'external'  => 'WC_Product_External',
			'variation' => 'WC_Product_Variation',
		];
		$class   = $classes[ $type ] ?? 'WC_Product_Simple';
		$product = new $class( $props );

		$post              = new WP_Post();
		$post->ID          = $product->get_id();
		$post->post_type   = 'product';
		$post->post_status = $product->get_status();
		$post->post_title  = $product->get_name();

		$wp_mock_posts[ $product->get_id() ]                          = $post;
		$GLOBALS['gslider_wc_stub_products'][ $product->get_id() ] = $product;

		return $product;
	}
}

if ( ! function_exists( 'gslider_wc_stub_reset' ) ) {
	/**
	 * Removes every stub product and the product globals.
	 *
	 * @return void
	 */
	function gslider_wc_stub_reset() {
		global $wp_mock_posts;

		foreach ( array_keys( $GLOBALS['gslider_wc_stub_products'] ) as $id ) {
			unset( $wp_mock_posts[ $id ] );
		}
		$GLOBALS['gslider_wc_stub_products'] = [];
		unset( $GLOBALS['product'], $GLOBALS['post'] );
	}
}

if ( ! function_exists( 'gslider_wc_stub_add_term' ) ) {
	/**
	 * Registers a stub product term for get_the_terms().
	 *
	 * @param int    $id       Term ID.
	 * @param string $name     Name, as WordPress stores it.
	 * @param string $taxonomy `product_cat` or `product_tag`.
	 * @return void
	 */
	function gslider_wc_stub_add_term( $id, $name, $taxonomy = 'product_cat' ) {
		$GLOBALS['gslider_wc_stub_terms'][ (int) $id ] = (object) [
			'term_id'  => (int) $id,
			'name'     => (string) $name,
			'slug'     => 'term-' . (int) $id,
			'taxonomy' => (string) $taxonomy,
		];
	}
}

if ( ! function_exists( 'wp_json_encode' ) ) {
	/**
	 * Stub for WordPress wp_json_encode().
	 *
	 * @param mixed $data    Data.
	 * @param int   $options JSON options.
	 * @return string|false
	 */
	function wp_json_encode( $data, $options = 0 ) {
		return json_encode( $data, $options );
	}
}

if ( ! function_exists( 'sanitize_title' ) ) {
	/**
	 * Stub for WordPress sanitize_title(): lower case, dashes for spaces.
	 *
	 * @param string $title Title.
	 * @return string
	 */
	function sanitize_title( $title ) {
		return trim( preg_replace( '/[^a-z0-9_-]+/', '-', strtolower( (string) $title ) ), '-' );
	}
}

if ( ! function_exists( 'wc_attribute_label' ) ) {
	/**
	 * Stub for wc_attribute_label(): "pa_color" reads "Color".
	 *
	 * @param string $name    Attribute name.
	 * @param mixed  $product Unused.
	 * @return string
	 */
	function wc_attribute_label( $name, $product = '' ) {
		unset( $product );
		return ucfirst( preg_replace( '/^pa_/', '', (string) $name ) );
	}
}

if ( ! function_exists( 'wc_get_attribute_taxonomy_names' ) ) {
	/**
	 * Global product attribute taxonomies of the stub store.
	 *
	 * @return string[]
	 */
	function wc_get_attribute_taxonomy_names() {
		return [ 'pa_color', 'pa_size' ];
	}
}

if ( ! function_exists( 'taxonomy_exists' ) ) {
	/**
	 * Stub for taxonomy_exists(): only the product taxonomies a test registers
	 * in `$GLOBALS['gslider_wc_stub_product_taxonomies']`; no attribute taxonomies.
	 *
	 * @param string $taxonomy Taxonomy.
	 * @return bool
	 */
	function taxonomy_exists( $taxonomy ) {
		return isset( $GLOBALS['gslider_wc_stub_product_taxonomies'][ $taxonomy ] );
	}
}

if ( ! function_exists( 'get_object_taxonomies' ) ) {
	/**
	 * Stub for get_object_taxonomies(): the product taxonomies a test registers
	 * in `$GLOBALS['gslider_wc_stub_product_taxonomies']`, name => whether public.
	 *
	 * @param string $object_type Object type.
	 * @param string $output      names or objects.
	 * @return array
	 */
	function get_object_taxonomies( $object_type, $output = 'names' ) {
		$taxonomies = 'product' === $object_type ? ( $GLOBALS['gslider_wc_stub_product_taxonomies'] ?? [] ) : [];
		if ( 'objects' !== $output ) {
			return array_keys( $taxonomies );
		}
		$objects = [];
		foreach ( $taxonomies as $name => $public ) {
			$objects[ $name ] = (object) [
				'name'   => $name,
				'public' => (bool) $public,
			];
		}
		return $objects;
	}
}

if ( ! function_exists( 'wp_get_attachment_image_srcset' ) ) {
	/**
	 * Stub for wp_get_attachment_image_srcset().
	 *
	 * @param int    $attachment_id Attachment ID.
	 * @param string $size          Size.
	 * @return string
	 */
	function wp_get_attachment_image_srcset( $attachment_id, $size = 'medium' ) {
		return 'https://example.org/image-' . (int) $attachment_id . '-' . $size . '.jpg 300w';
	}
}

if ( ! function_exists( 'wc_get_template_part' ) ) {
	/**
	 * Stub for wc_get_template_part( 'content', 'product' ): an <li> with the
	 * global product's name, as the shop loop template prints it.
	 *
	 * @param string $slug Template slug.
	 * @param string $name Template name.
	 * @return void
	 */
	function wc_get_template_part( $slug, $name = '' ) {
		global $product;
		if ( 'content' === $slug && 'product' === $name && $product instanceof WC_Product && $product->is_visible() ) {
			echo '<li class="product type-product post-' . (int) $product->get_id() . '"><h2 class="woocommerce-loop-product__title">' . esc_html( $product->get_name() ) . '</h2></li>';
		}
	}
}

if ( ! function_exists( 'wc_get_checkout_url' ) ) {
	/**
	 * Stub for wc_get_checkout_url().
	 *
	 * @return string
	 */
	function wc_get_checkout_url() {
		return 'https://example.org/checkout/';
	}
}

if ( ! function_exists( 'wc_get_cart_url' ) ) {
	/**
	 * Stub for wc_get_cart_url().
	 *
	 * @return string
	 */
	function wc_get_cart_url() {
		return 'https://example.org/cart/';
	}
}

if ( ! function_exists( 'wp_get_attachment_image_url' ) ) {
	/**
	 * Stub for WordPress wp_get_attachment_image_url().
	 *
	 * @param int    $attachment_id Attachment ID.
	 * @param string $size          Image size.
	 * @return string|false
	 */
	function wp_get_attachment_image_url( $attachment_id, $size = 'thumbnail' ) {
		return (int) $attachment_id > 0 ? 'https://example.org/wp-content/uploads/image-' . (int) $attachment_id . '-' . $size . '.jpg' : false;
	}
}

if ( ! function_exists( 'get_post_meta' ) ) {
	/**
	 * Stub for WordPress get_post_meta(). Reads `$GLOBALS['gslider_test_post_meta']`.
	 *
	 * @param int    $post_id Post ID.
	 * @param string $key     Meta key.
	 * @param bool   $single  Not used: always one value.
	 * @return mixed The value, or an empty string.
	 */
	function get_post_meta( $post_id, $key = '', $single = false ) {
		return $GLOBALS['gslider_test_post_meta'][ $post_id ][ $key ] ?? '';
	}
}

if ( ! function_exists( 'is_protected_meta' ) ) {
	/**
	 * Stub for WordPress is_protected_meta(): keys that start with "_", or
	 * that the `is_protected_meta` filter protects.
	 *
	 * @param string $meta_key  Meta key.
	 * @param string $meta_type Object type.
	 * @return bool
	 */
	function is_protected_meta( $meta_key, $meta_type = '' ) {
		$protected = '' !== (string) $meta_key && '_' === ( (string) $meta_key )[0];
		return (bool) apply_filters( 'is_protected_meta', $protected, $meta_key, $meta_type );
	}
}

if ( ! function_exists( 'wc_format_weight' ) ) {
	/**
	 * Stub for wc_format_weight(): the weight with the store unit (kg).
	 *
	 * @param string $weight Weight.
	 * @return string
	 */
	function wc_format_weight( $weight ) {
		return '' !== (string) $weight ? $weight . ' kg' : __( 'N/A', 'woocommerce' );
	}
}

if ( ! function_exists( 'wc_format_dimensions' ) ) {
	/**
	 * Stub for wc_format_dimensions(): "L &times; W &times; H cm".
	 *
	 * @param array $dimensions Dimensions.
	 * @return string
	 */
	function wc_format_dimensions( $dimensions ) {
		$set = array_filter( (array) $dimensions, 'strlen' );
		return $set ? implode( ' &times; ', $set ) . ' cm' : __( 'N/A', 'woocommerce' );
	}
}

if ( ! function_exists( 'get_the_terms' ) ) {
	/**
	 * Stub for WordPress get_the_terms(): a product's stub terms, by the
	 * category or tag IDs of the product, or false when it has none.
	 *
	 * @param int    $post_id  Product ID.
	 * @param string $taxonomy Taxonomy.
	 * @return array|false
	 */
	function get_the_terms( $post_id, $taxonomy ) {
		$product = $GLOBALS['gslider_wc_stub_products'][ (int) $post_id ] ?? null;
		if ( ! $product ) {
			return false;
		}
		if ( 'product_brand' === $taxonomy ) {
			$ids = array_map( 'intval', (array) $product->get_meta( '_gslider_stub_brand_ids' ) );
		} else {
			$ids = 'product_tag' === $taxonomy ? $product->get_tag_ids() : $product->get_category_ids();
		}
		$terms = [];
		foreach ( $ids as $id ) {
			if ( isset( $GLOBALS['gslider_wc_stub_terms'][ $id ] ) ) {
				$terms[] = $GLOBALS['gslider_wc_stub_terms'][ $id ];
			}
		}
		return $terms ? $terms : false;
	}
}

if ( ! function_exists( 'get_term_link' ) ) {
	/**
	 * Stub for WordPress get_term_link().
	 *
	 * @param object $term Term.
	 * @return string
	 */
	function get_term_link( $term ) {
		return 'https://example.org/' . $term->taxonomy . '/' . $term->slug . '/';
	}
}

if ( ! function_exists( 'wc_get_product_id_by_sku' ) ) {
	/**
	 * ID of the stub product or variation with this SKU, 0 when none.
	 *
	 * @param string $sku SKU.
	 * @return int
	 */
	function wc_get_product_id_by_sku( $sku ) {
		foreach ( $GLOBALS['gslider_wc_stub_products'] as $id => $product ) {
			if ( '' !== $product->get_sku() && strtolower( $product->get_sku() ) === strtolower( (string) $sku ) ) {
				return (int) $id;
			}
		}
		return 0;
	}
}

if ( ! function_exists( 'wc_get_product' ) ) {
	/**
	 * Returns a stub product by ID, post or product, or false.
	 *
	 * @param int|WP_Post|WC_Product|false $the_product Product reference; false means the global post.
	 * @return WC_Product|false
	 */
	function wc_get_product( $the_product = false ) {
		if ( $the_product instanceof WC_Product ) {
			return $the_product;
		}

		if ( false === $the_product ) {
			$the_product = $GLOBALS['post'] ?? 0;
		}

		$id = $the_product instanceof WP_Post ? (int) $the_product->ID : (int) $the_product;

		return $GLOBALS['gslider_wc_stub_products'][ $id ] ?? false;
	}
}

if ( ! function_exists( 'wc_get_products' ) ) {
	/**
	 * Returns stub products, honouring the `include`, `status`, `visibility`, `limit` and `return` arguments.
	 *
	 * @param array $args Query arguments.
	 * @return WC_Product[]|int[]
	 */
	function wc_get_products( $args = [] ) {
		$products = array_values( $GLOBALS['gslider_wc_stub_products'] );

		if ( ! empty( $args['include'] ) ) {
			$include  = array_map( 'intval', (array) $args['include'] );
			$products = array_values(
				array_filter(
					$products,
					function ( $product ) use ( $include ) {
						return in_array( $product->get_id(), $include, true );
					}
				)
			);
		}

		if ( ! empty( $args['status'] ) ) {
			$status   = (array) $args['status'];
			$products = array_values(
				array_filter(
					$products,
					function ( $product ) use ( $status ) {
						return in_array( $product->get_status(), $status, true );
					}
				)
			);
		}

		if ( ! empty( $args['visibility'] ) && 'catalog' === $args['visibility'] ) {
			$products = array_values(
				array_filter(
					$products,
					function ( $product ) {
						return in_array( $product->get_catalog_visibility(), [ 'visible', 'catalog' ], true );
					}
				)
			);
		}

		if ( isset( $args['limit'] ) && (int) $args['limit'] > 0 ) {
			$products = array_slice( $products, 0, (int) $args['limit'] );
		}

		if ( isset( $args['return'] ) && 'ids' === $args['return'] ) {
			return array_map(
				function ( $product ) {
					return $product->get_id();
				},
				$products
			);
		}

		return $products;
	}
}

if ( ! function_exists( 'wc_setup_product_data' ) ) {
	/**
	 * Sets the global $product from a post, as WooCommerce does on `the_post`.
	 *
	 * @param int|WP_Post $post Post or post ID.
	 * @return WC_Product|void
	 */
	function wc_setup_product_data( $post ) {
		unset( $GLOBALS['product'] );

		if ( is_int( $post ) ) {
			$post = get_post( $post );
		}

		if ( empty( $post->post_type ) || ! in_array( $post->post_type, [ 'product', 'product_variation' ], true ) ) {
			return;
		}

		$GLOBALS['product'] = wc_get_product( $post );

		return $GLOBALS['product'];
	}
}

if ( ! function_exists( 'wc_get_product_class' ) ) {
	/**
	 * Product classes, like the ones WooCommerce adds to shop loop items.
	 *
	 * @param string|string[] $class   Extra classes.
	 * @param WC_Product|int  $product Product or ID; the global product when null.
	 * @return string[]
	 */
	function wc_get_product_class( $class = '', $product = null ) {
		$product = null === $product ? ( $GLOBALS['product'] ?? null ) : wc_get_product( $product );
		$classes = is_array( $class ) ? $class : array_filter( explode( ' ', (string) $class ) );

		if ( $product instanceof WC_Product ) {
			$classes = array_merge(
				$classes,
				array(
					'product',
					'type-product',
					'post-' . $product->get_id(),
					'status-' . $product->get_status(),
					$product->get_stock_status(),
					'product-type-' . $product->get_type(),
				)
			);
			if ( $product->is_on_sale() ) {
				$classes[] = 'sale';
			}
			if ( $product->is_featured() ) {
				$classes[] = 'featured';
			}
			if ( $product->get_image_id() ) {
				$classes[] = 'has-post-thumbnail';
			}
		}

		return array_values( array_unique( apply_filters( 'woocommerce_post_class', $classes, $product ) ) );
	}
}

if ( ! class_exists( 'WC_Data_Store' ) ) {
	/**
	 * Data store stub: the product store's search, over the stub products.
	 */
	class WC_Data_Store {
		/**
		 * The store of an object type.
		 *
		 * @param string $type Object type.
		 * @return WC_Data_Store
		 */
		public static function load( $type ) {
			return new self();
		}

		/**
		 * Products whose name, short or long description or SKU has the
		 * term, with the parent of a matching variation, as WooCommerce
		 * searches them.
		 *
		 * @param string $term               Search term.
		 * @param string $type               Product type, unused.
		 * @param bool   $include_variations Whether variations match.
		 * @return int[]
		 */
		public function search_products( $term, $type = '', $include_variations = false ) {
			$ids = array();
			foreach ( $GLOBALS['gslider_wc_stub_products'] as $id => $product ) {
				$text = $product->get_name() . ' ' . $product->get_short_description() . ' ' . $product->get_description() . ' ' . $product->get_sku();
				if ( '' !== $term && false !== stripos( $text, $term ) ) {
					$ids[] = (int) $id;
					if ( $include_variations && method_exists( $product, 'get_parent_id' ) && $product->get_parent_id() ) {
						$ids[] = (int) $product->get_parent_id();
					}
				}
			}
			return array_values( array_unique( $ids ) );
		}
	}
}

if ( ! function_exists( 'wc_get_product_ids_on_sale' ) ) {
	/**
	 * IDs of the products on sale now.
	 *
	 * @return int[]
	 */
	function wc_get_product_ids_on_sale() {
		$ids = [];
		foreach ( $GLOBALS['gslider_wc_stub_products'] as $id => $product ) {
			if ( $product->is_on_sale() ) {
				$ids[] = (int) $id;
			}
		}
		return $ids;
	}
}

if ( ! function_exists( 'wc_get_featured_product_ids' ) ) {
	/**
	 * IDs of the featured products.
	 *
	 * @return int[]
	 */
	function wc_get_featured_product_ids() {
		$ids = [];
		foreach ( $GLOBALS['gslider_wc_stub_products'] as $id => $product ) {
			if ( $product->is_featured() ) {
				$ids[] = (int) $id;
			}
		}
		return $ids;
	}
}

if ( ! function_exists( 'wc_get_related_products' ) ) {
	/**
	 * IDs of products sharing a category or tag with the given product.
	 *
	 * @param int   $product_id  Product ID.
	 * @param int   $limit       Most IDs to return.
	 * @param int[] $exclude_ids IDs to leave out.
	 * @return int[]
	 */
	function wc_get_related_products( $product_id, $limit = 5, $exclude_ids = [] ) {
		$source = wc_get_product( $product_id );
		if ( ! $source ) {
			return [];
		}

		$terms   = array_merge( $source->get_category_ids(), $source->get_tag_ids() );
		$exclude = array_merge( [ (int) $product_id ], array_map( 'intval', (array) $exclude_ids ) );
		$ids     = [];

		foreach ( $GLOBALS['gslider_wc_stub_products'] as $id => $product ) {
			if ( in_array( (int) $id, $exclude, true ) || ! $product->is_visible() ) {
				continue;
			}
			if ( array_intersect( $terms, array_merge( $product->get_category_ids(), $product->get_tag_ids() ) ) ) {
				$ids[] = (int) $id;
			}
		}

		$ids = apply_filters( 'woocommerce_related_products', $ids, $product_id, [ 'limit' => $limit ] );

		return array_slice( $ids, 0, max( 0, (int) $limit ) );
	}
}

if ( ! function_exists( 'wc_review_ratings_enabled' ) ) {
	/**
	 * Whether star ratings are on: reviews and ratings both enabled.
	 *
	 * @return bool
	 */
	function wc_review_ratings_enabled() {
		return 'yes' === get_option( 'woocommerce_enable_reviews', 'yes' )
			&& 'yes' === get_option( 'woocommerce_enable_review_rating', 'yes' );
	}
}

if ( ! function_exists( 'wc_get_star_rating_html' ) ) {
	/**
	 * Inner star rating HTML.
	 *
	 * @param float $rating Rating.
	 * @param int   $count  Number of ratings.
	 * @return string
	 */
	function wc_get_star_rating_html( $rating, $count = 0 ) {
		$html = '<span style="width:' . ( ( $rating / 5 ) * 100 ) . '%">';

		if ( 0 < $count ) {
			$html .= sprintf(
				/* translators: 1: rating 2: rating count */
				1 === (int) $count ? __( 'Rated %1$s out of 5 based on %2$s customer rating', 'woocommerce' ) : __( 'Rated %1$s out of 5 based on %2$s customer ratings', 'woocommerce' ),
				'<strong class="rating">' . esc_html( $rating ) . '</strong>',
				'<span class="rating">' . esc_html( $count ) . '</span>'
			);
		} else {
			/* translators: %s: rating */
			$html .= sprintf( esc_html__( 'Rated %s out of 5', 'woocommerce' ), '<strong class="rating">' . esc_html( $rating ) . '</strong>' );
		}

		$html .= '</span>';

		return apply_filters( 'woocommerce_get_star_rating_html', $html, $rating, $count );
	}
}

if ( ! function_exists( 'wc_get_rating_html' ) ) {
	/**
	 * Star rating HTML; empty for an unrated product.
	 *
	 * @param float $rating Rating.
	 * @param int   $count  Number of ratings.
	 * @return string
	 */
	function wc_get_rating_html( $rating, $count = 0 ) {
		$html = '';

		if ( 0 < $rating ) {
			/* translators: %s: rating */
			$label = sprintf( __( 'Rated %s out of 5', 'woocommerce' ), $rating );
			$html  = '<div class="star-rating" role="img" aria-label="' . esc_attr( $label ) . '">' . wc_get_star_rating_html( $rating, $count ) . '</div>';
		}

		return apply_filters( 'woocommerce_product_get_rating_html', $html, $rating, $count );
	}
}

if ( ! function_exists( 'wc_get_stock_html' ) ) {
	/**
	 * Stock line HTML; empty when there is nothing to say.
	 *
	 * @param WC_Product $product Product.
	 * @return string
	 */
	function wc_get_stock_html( $product ) {
		$html         = '';
		$availability = $product->get_availability();

		if ( ! empty( $availability['availability'] ) ) {
			$html = '<p class="stock ' . esc_attr( $availability['class'] ) . '">' . wp_kses_post( $availability['availability'] ) . '</p>';
		}

		return apply_filters( 'woocommerce_get_stock_html', $html, $product );
	}
}

if ( ! function_exists( 'wc_get_product_category_list' ) ) {
	/**
	 * Linked category names of a product.
	 *
	 * Category names come from `$GLOBALS['gslider_wc_stub_terms'][ $term_id ]`;
	 * a term without a name is printed as "Category <ID>".
	 *
	 * @param int    $product_id Product ID.
	 * @param string $sep        Separator.
	 * @param string $before     Text before the list.
	 * @param string $after      Text after the list.
	 * @return string|false
	 */
	function wc_get_product_category_list( $product_id, $sep = ', ', $before = '', $after = '' ) {
		$product = wc_get_product( $product_id );
		if ( ! $product || ! $product->get_category_ids() ) {
			return false;
		}

		$links = [];
		foreach ( $product->get_category_ids() as $term_id ) {
			$name    = $GLOBALS['gslider_wc_stub_terms'][ $term_id ] ?? 'Category ' . $term_id;
			$links[] = '<a href="' . esc_url( 'https://example.org/product-category/term-' . $term_id . '/' ) . '" rel="tag">' . esc_html( $name ) . '</a>';
		}

		return $before . implode( $sep, $links ) . $after;
	}
}

if ( ! function_exists( 'wc_price' ) ) {
	/**
	 * Formats a price like wc_price() with a dollar sign and two decimals.
	 *
	 * @param float|string $price Price.
	 * @param array        $args  Unused.
	 * @return string
	 */
	function wc_price( $price, $args = [] ) {
		$formatted = '<span class="woocommerce-Price-amount amount"><bdi><span class="woocommerce-Price-currencySymbol">&#36;</span>' . number_format( (float) $price, 2, '.', ',' ) . '</bdi></span>';
		return apply_filters( 'wc_price', $formatted, $price, $args, $price, $price );
	}
}

if ( ! function_exists( 'wc_format_sale_price' ) ) {
	/**
	 * Struck-through regular price and sale price, with screen reader text.
	 *
	 * @param float|string $regular_price Regular price.
	 * @param float|string $sale_price    Sale price.
	 * @return string
	 */
	function wc_format_sale_price( $regular_price, $sale_price ) {
		$regular = is_numeric( $regular_price ) ? wc_price( $regular_price ) : $regular_price;
		$sale    = is_numeric( $sale_price ) ? wc_price( $sale_price ) : $sale_price;

		$price  = '<del aria-hidden="true">' . $regular . '</del> ';
		$price .= '<span class="screen-reader-text">' . esc_html( sprintf( 'Original price was: %s.', wp_strip_all_tags( $regular ) ) ) . '</span>';
		$price .= '<ins aria-hidden="true">' . $sale . '</ins>';
		$price .= '<span class="screen-reader-text">' . esc_html( sprintf( 'Current price is: %s.', wp_strip_all_tags( $sale ) ) ) . '</span>';

		return apply_filters( 'woocommerce_format_sale_price', $price, $regular_price, $sale_price );
	}
}

if ( ! function_exists( 'wc_format_price_range' ) ) {
	/**
	 * A "from – to" price range.
	 *
	 * @param float|string $from Lowest price.
	 * @param float|string $to   Highest price.
	 * @return string
	 */
	function wc_format_price_range( $from, $to ) {
		$price = sprintf(
			/* translators: 1: price from 2: price to */
			_x( '%1$s <span aria-hidden="true">&ndash;</span> %2$s', 'Price range: from-to', 'woocommerce' ),
			is_numeric( $from ) ? wc_price( $from ) : $from,
			is_numeric( $to ) ? wc_price( $to ) : $to
		);
		return apply_filters( 'woocommerce_format_price_range', $price, $from, $to );
	}
}

if ( ! function_exists( '_x' ) ) {
	/**
	 * Returns the text unchanged.
	 *
	 * @param string $text    Text.
	 * @param string $context Context.
	 * @param string $domain  Text domain.
	 * @return string
	 */
	function _x( $text, $context, $domain = 'default' ) {
		unset( $context, $domain );
		return $text;
	}
}

if ( ! function_exists( 'wc_placeholder_img_src' ) ) {
	/**
	 * Placeholder image URL.
	 *
	 * @param string $size Image size.
	 * @return string
	 */
	function wc_placeholder_img_src( $size = 'woocommerce_thumbnail' ) {
		unset( $size );
		return apply_filters( 'woocommerce_placeholder_img_src', 'https://example.org/wp-content/uploads/woocommerce-placeholder.png' );
	}
}

if ( ! function_exists( 'wc_implode_html_attributes' ) ) {
	/**
	 * Turns an attribute array into escaped HTML attributes.
	 *
	 * @param array $raw_attributes Attribute names and values.
	 * @return string
	 */
	function wc_implode_html_attributes( $raw_attributes ) {
		$attributes = [];
		foreach ( $raw_attributes as $name => $value ) {
			$attributes[] = esc_attr( $name ) . '="' . esc_attr( $value ) . '"';
		}
		return implode( ' ', $attributes );
	}
}

if ( ! function_exists( 'woocommerce_template_loop_add_to_cart' ) ) {
	/**
	 * Prints the loop add-to-cart button for the global $product.
	 *
	 * Builds the same arguments WooCommerce does and passes them through
	 * `woocommerce_loop_add_to_cart_args`, then passes the link through
	 * `woocommerce_loop_add_to_cart_link`, so filters from other plugins apply.
	 *
	 * @param array $args Overrides for the button arguments.
	 * @return void
	 */
	function woocommerce_template_loop_add_to_cart( $args = [] ) {
		global $product;

		if ( ! ( $product instanceof WC_Product ) ) {
			return;
		}

		$attributes = [
			'data-product_id'  => $product->get_id(),
			'data-product_sku' => $product->get_sku(),
			'aria-label'       => $product->add_to_cart_description(),
			'rel'              => $product->get_permalink() !== $product->add_to_cart_url() ? 'nofollow' : '',
		];

		$buyable  = $product->is_purchasable() && $product->is_in_stock();
		$defaults = [
			'quantity'              => 1,
			'class'                 => implode(
				' ',
				array_filter(
					[
						'button',
						'product_type_' . $product->get_type(),
						$buyable ? 'add_to_cart_button' : '',
						$buyable && $product->supports( 'ajax_add_to_cart' ) ? 'ajax_add_to_cart' : '',
					]
				)
			),
			'aria-describedby_text' => $product->add_to_cart_aria_describedby(),
			'attributes'            => $attributes,
		];

		if ( $product instanceof WC_Product_Simple ) {
			$defaults['attributes']['data-success_message'] = $product->add_to_cart_success_message();
		}

		$args = apply_filters( 'woocommerce_loop_add_to_cart_args', array_merge( $defaults, (array) $args ), $product );

		if ( isset( $args['attributes']['aria-label'] ) ) {
			$args['attributes']['aria-label'] = wp_strip_all_tags( $args['attributes']['aria-label'] );
		}

		if (
			'yes' !== get_option( 'woocommerce_cart_redirect_after_add' ) &&
			'yes' === get_option( 'woocommerce_enable_ajax_add_to_cart', 'yes' ) &&
			$product->supports( 'ajax_add_to_cart' ) &&
			$buyable
		) {
			$args['attributes']['role'] = 'button';
		}

		$describedby = '' !== (string) $args['aria-describedby_text']
			? sprintf( 'aria-describedby="woocommerce_loop_add_to_cart_link_describedby_%s"', esc_attr( $product->get_id() ) )
			: '';

		echo apply_filters( // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Same public filter as WooCommerce.
			'woocommerce_loop_add_to_cart_link',
			sprintf(
				'<a href="%s" %s data-quantity="%s" class="%s" %s>%s</a>',
				esc_url( $product->add_to_cart_url() ),
				$describedby,
				esc_attr( $args['quantity'] ?? 1 ),
				esc_attr( $args['class'] ?? 'button' ),
				isset( $args['attributes'] ) ? wc_implode_html_attributes( $args['attributes'] ) : '',
				esc_html( $product->add_to_cart_text() )
			),
			$product,
			$args
		);

		if ( '' !== $describedby ) {
			echo '<span id="woocommerce_loop_add_to_cart_link_describedby_' . esc_attr( $product->get_id() ) . '" class="screen-reader-text">' . esc_html( $args['aria-describedby_text'] ) . '</span>';
		}
	}
}

if ( ! function_exists( 'setup_postdata' ) ) {
	/**
	 * Sets the global $post and, for products, the global $product.
	 *
	 * WordPress fires `the_post` here, where WooCommerce hooks
	 * wc_setup_product_data(); the bootstrap's do_action() runs nothing, so
	 * this stub calls it directly.
	 *
	 * @param WP_Post|int $post Post or post ID.
	 * @return bool
	 */
	function setup_postdata( $post ) {
		$post = $post instanceof WP_Post ? $post : get_post( $post );
		if ( ! $post instanceof WP_Post ) {
			return false;
		}

		if ( ! array_key_exists( 'gslider_wc_stub_main_post', $GLOBALS ) ) {
			$GLOBALS['gslider_wc_stub_main_post'] = $GLOBALS['post'] ?? null;
		}

		$GLOBALS['post'] = $post;
		wc_setup_product_data( $post );

		return true;
	}
}

if ( ! function_exists( 'wp_reset_postdata' ) ) {
	/**
	 * Restores the global $post that was set before the first setup_postdata().
	 *
	 * @return void
	 */
	function wp_reset_postdata() {
		if ( ! array_key_exists( 'gslider_wc_stub_main_post', $GLOBALS ) ) {
			return;
		}

		$main = $GLOBALS['gslider_wc_stub_main_post'];
		unset( $GLOBALS['gslider_wc_stub_main_post'], $GLOBALS['product'] );

		if ( null === $main ) {
			unset( $GLOBALS['post'] );
			return;
		}

		$GLOBALS['post'] = $main;
		wc_setup_product_data( $main );
	}
}

if ( ! function_exists( 'get_post_thumbnail_id' ) ) {
	/**
	 * Featured image ID: a stub product's image, else 0.
	 *
	 * @param int|WP_Post|null $post Post, ID or null for the global post.
	 * @return int
	 */
	function get_post_thumbnail_id( $post = null ) {
		$product = wc_get_product( null === $post ? false : $post );
		return $product ? $product->get_image_id() : 0;
	}
}

if ( ! function_exists( 'wp_get_attachment_image' ) ) {
	/**
	 * Image tag for an attachment; empty for ID 0.
	 *
	 * @param int          $attachment_id Attachment ID.
	 * @param string|int[] $size          Image size.
	 * @param bool         $icon          Unused.
	 * @param array|string $attr          Extra attributes; `class` replaces the default class.
	 * @return string
	 */
	function wp_get_attachment_image( $attachment_id, $size = 'thumbnail', $icon = false, $attr = '' ) {
		unset( $icon );

		$attachment_id = (int) $attachment_id;
		if ( $attachment_id <= 0 ) {
			return '';
		}

		$size_name  = is_array( $size ) ? implode( 'x', $size ) : (string) $size;
		$attributes = array_merge(
			[
				'src'   => 'https://example.org/wp-content/uploads/image-' . $attachment_id . '-' . $size_name . '.jpg',
				'class' => 'attachment-' . $size_name . ' size-' . $size_name,
				'alt'   => '',
			],
			is_array( $attr ) ? $attr : []
		);

		$html = '<img';
		foreach ( $attributes as $name => $value ) {
			$html .= ' ' . esc_attr( $name ) . '="' . esc_attr( $value ) . '"';
		}

		return $html . ' />';
	}
}

if ( ! function_exists( 'did_action' ) ) {
	/**
	 * Number of times an action ran; `woocommerce_loaded` counts as once.
	 *
	 * @param string $hook_name Action name.
	 * @return int
	 */
	function did_action( $hook_name ) {
		return (int) ( $GLOBALS['gslider_wc_stub_did_actions'][ $hook_name ] ?? 0 );
	}
}
