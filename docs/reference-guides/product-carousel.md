# Product Carousel Block — Reference

> Block name: `gslider-blocks/product-carousel` · since plugin `1.2.4` · needs WooCommerce 9.8 or newer

Product Carousel shows WooCommerce products as a carousel of product cards: the latest, featured, on sale, best sellers, top rated, related products, upsells, cross-sells, products of a category, tag, brand or other taxonomy, hand-picked products, products by SKU, recently viewed products and the products in the cart. It is a dynamic block: the server renders the cards, so prices, stock and sale badges come from the store when the page is built.

## Features

Every feature is free. They are listed by area.

- **Products (16 sources):**
  - Latest, Featured, On sale, Best selling, Top rated;
  - Related products, Upsells, Cross-sells;
  - a category, a tag, a brand or another product taxonomy;
  - hand-picked products (drag to reorder) or a list of SKUs;
  - Recently viewed products and the products In the cart.
- **Filters on any source** (hand-picked and SKU lists stay as chosen):
  - categories, tags, attributes and brands, combined with all or any;
  - exclusions: categories, tags and products;
  - product type, featured only or not featured;
  - on sale only, or not on sale;
  - price range, free products only or no free products;
  - stock status and low stock only;
  - keyword, publish date range, custom field and author;
  - only products with an image, and hiding sold-out products.
- **Order:** date, title, random, price, popularity, rating, number of reviews, menu order, last modified, slug, ID or a numeric custom field, with featured products first.
- **The card:**
  - image: size, aspect ratio, fit, a second image on hover, zoom on hover, grayscale, a lightbox with the gallery, and a product video;
  - name: length limit and heading tag;
  - price, star rating and review count;
  - short description with a length limit and a Read more link;
  - category and tag labels; SKU, brand, weight and dimensions; a custom field value;
  - stock status, stock quantity and a low-stock bar;
  - badges: sale (text or discount percentage, colours, shape and position), out of stock, New, Featured, Best seller and Top rated;
  - a sale countdown;
  - buying: Add to cart, Buy now, a quantity field, variation swatches or a select, variations as their own cards, quick view, and a share button;
  - layout: drag to reorder the card parts, content position (below, above, left, right or over the image, where the content sits on a floating caption in the card's colour that lets the image show around it), buttons over the image (fading in or sliding up, as buttons or one full-width bar), full-width buttons per device (on phones by default: each button takes a line across the card), the rating in place of the price on hover, the whole card as a link, hover effects, or the theme's own product card.
- **The carousel:**
  - the shared carousel modes, including marquee;
  - centered slides, free scroll, slides per step, multiple rows and adaptive height;
  - arrows (always, or on hover and focus);
  - bullet, number, line, fraction, progress and scrollbar pagination;
  - autoplay with a play/pause button and a progress line;
  - entrance and hover animations;
  - hiding the block on chosen devices.
- **Look:** 13 presets (Studio, the default, Runway, Lookbook, Big Sale, Spec, Market, Noir, Candy, Launch, Stage, Mosaic, Journal, Ticker).
- **Store and site:**
  - add to cart through the Store API, safe on cached pages, which refreshes the Mini-Cart and Cart blocks;
  - WooCommerce's product list and product view events;
  - optional ItemList structured data;
  - a query cache that is cleared when products change;
  - lazy images and scripts loaded only for the features that are used.
- **Editor:**
  - a live preview from the Store API, in the page's slider;
  - transforms from WooCommerce's product blocks and from Post Carousel;
  - six shop section patterns.

## Requirements and behaviour without WooCommerce

- **Requirements:** WooCommerce 9.8 or newer (`WooCommerceSupport::MIN_VERSION`). WordPress and PHP follow the plugin's own requirements.
- **Without WooCommerce, or with an older version:**
  - the block prints nothing on the page;
  - the editor shows a placeholder that says WooCommerce is missing, or which version is needed and which one runs;
  - the WooCommerce-only REST routes (quick view, product cards) are not registered;
  - the bundled WooCommerce patterns are not registered.
- **With no matching product:** the block prints nothing, or the **No Products Found** message inside an empty wrapper (`.gslider-product-carousel-wrapper.is-empty`).

## Attributes

The block has about 690 attributes. Most are styles that follow the shared conventions: spacing, typography, colours and borders per device. The full list with types and defaults comes from the MCP tool `gslider_get_block_schema` (`product-carousel`), or from `includes/RestApi/defaults/product-carousel.php`.

The attributes that decide which products show and how the carousel behaves:

| Attribute | Type | Default | What it does |
| --- | --- | --- | --- |
| `productSource` | string | `latest` | The source; see the next section. |
| `productsPerPage` | object | `6` on every device | How many products (cards). The desktop value is used; at most 30. |
| `offset` | object | `0` | Products to skip; not for picked products or a product's own lists. At most 100. |
| `orderBy`, `order` | string | `date`, `desc` | `date`, `title`, `rand`, `price`, `popularity`, `rating`, `comment_count` (number of reviews), `modified`, `slug`, `menu_order`, `id` or `meta_value_num` (a numeric custom field, `orderMetaKey`). Price, popularity, rating and the other WooCommerce orders sort as the shop does: price going up counts a variable product's lowest price, going down its highest; popularity and rating are always most first. Ranked sources and set lists keep their own order. |
| `orderMetaKey` | string | `''` | Numeric custom field of the `meta_value_num` order; a product without it does not show. A protected key (starting with `_`) is not read, and the order falls back to `date`. |
| `featuredFirst` | boolean | `false` | Featured products first, then the chosen order. Not with the Featured source, a featured filter, or sources with their own order. |
| `productCategories`, `productTags`, `productBrands` | array | `[]` | Term IDs: the category, tag and brand sources; they also narrow best sellers and top rated. |
| `productTaxonomy`, `productTaxonomyTerms` | string, array | `''`, `[]` | Another product taxonomy and its terms. |
| `productAttribute`, `productAttributeTerms`, `productAttributeMatch` | string, array, string | `''`, `[]`, `any` | A global attribute (such as `pa_color`) that narrows every source, matching any or all terms. |
| `includeProducts` | string | `''` | Comma-separated IDs of the picked source, shown in this order. |
| `productSkus` | string | `''` | Comma-separated SKUs of the `sku` source, shown in this order; a variation's SKU shows its product, unknown SKUs are skipped. At most 30. Like picked products, the filters leave them as chosen. |
| `hideOutOfStock` | boolean | `false` | Leaves sold-out products out; the store's own setting applies as well. |
| `featuredFilter` | string | `all` | `only` (featured only) or `exclude` (not featured), combined with the source and every other filter; not for the featured source or picked products. |
| `filterRelation` | string | `all` | `any`: a product matches any of the chosen categories, tags, brands, attribute or taxonomy terms instead of all of them. Visibility, stock, featured and exclusion rules always apply. The editor preview matches all of them. |
| `priceMin`, `priceMax` | string | `''` | A price range in the store currency, from WooCommerce's price lookup: a variable product matches when its price range meets it. With prices shown including tax but stored without, the range loses the tax first, as WooCommerce's price filter does. |
| `freeProducts` | string | `include` | `only` (free products only) or `exclude` (no free products). |
| `stockStatuses` | array | `[]` | `instock`, `outofstock`, `onbackorder`: only these statuses; empty shows every status. With sold-out products hidden (by the block or the store), out of stock never shows. Picks stay as picked. |
| `lowStockOnly` | boolean | `false` | Only products whose managed stock is above zero and at or under the store's low stock threshold. |
| `onlyWithImage` | boolean | `false` | Only products with a featured image, so no placeholder card shows; the query fills up from the others. Picked products stay as picked. |
| `saleFilter` | string | `all` | `all`, `on_sale` (on sale only) or `not_on_sale`, which also leaves out a variable product with a variation on sale. Narrows every source but On Sale. |
| `productKeyword` | string | `''` | Products whose name, short or long description or SKU has this text, as WooCommerce's product search finds them. The editor preview matches names and SKUs. Picked products stay as picked. |
| `publishedRange` | string | `any` | `any`, `dates` (from `publishedAfter` to `publishedBefore`) or `last_days` (`publishedLastDays`). Picked products stay as picked. |
| `publishedAfter` | string | `''` | First day, `Y-m-d`, in the site's timezone; empty for an open start. |
| `publishedBefore` | string | `''` | Last day, `Y-m-d`, in the site's timezone; empty for an open end. |
| `publishedLastDays` | number | `30` | Days back from now, 1 to 3650, with the `last_days` range. |
| `excludeCategories` | number[] | `[]` | Category IDs left out of every source, picked products included; an exclusion wins over any inclusion. |
| `excludeTags` | number[] | `[]` | Tag IDs left out of every source, as `excludeCategories`. |
| `excludeProducts` | string | `''` | Comma-separated product IDs that never show, in any source, Recently Viewed and In the Cart included. |
| `hiddenProductTypes` | string[] | `[]` | Product type slugs left out (`simple`, `variable`, `grouped`, `external`, or another plugin's type). Every type shows by default. Picked products stay as picked. |
| `downloadableFilter` | string | `all` | `all`, `only` or `exclude` downloadable products, by each product's own setting; a variable product sets it per variation, so it counts as not downloadable. |
| `virtualFilter` | string | `all` | `all`, `only` or `exclude` virtual products, read like `downloadableFilter`. |
| `productAuthors` | number[] | `[]` | User IDs: products these users created. Picked products stay as picked. |
| `productAuthorFilter` | string | `include` | `include` (only these authors) or `exclude` (all but these authors). |
| `productMetaKey` | string | `''` | Custom field key. A protected key (starting with `_`, such as WooCommerce's own product data) is not read. Shown and previewed only for users who can edit posts. |
| `productMetaValue` | string | `''` | Value the custom field is compared with; not used with `EXISTS` / `NOT EXISTS`. |
| `productMetaCompare` | string | `=` | `=`, `!=`, `>`, `>=`, `<`, `<=`, `LIKE`, `NOT LIKE`, `EXISTS` or `NOT EXISTS`. With a range comparison, a number compares as a number. |
| `relatedProduct`, `relatedFallback` | number, string | `0`, `none` | The product of related, upsells and cross-sells (0 is the page's product), and what shows without one. For recently viewed and in the cart, what shows with no history or an empty cart. |
| `variationCards` | string | `off` | `variations` or `both`: variable products show one card per variation (category, tag, brand, taxonomy, picked and on-sale sources). |
| `cardSource` | string | `gslider` | `theme` prints the theme's own shop card (`content-product.php`). |
| `presetStyle` | string | `studio` | One of 13 presets: `studio`, `runway`, `lookbook`, `big-sale`, `spec`, `market`, `noir`, `candy`, `launch`, `stage`, `mosaic`, `journal` or `ticker`. |
| `carouselMode` | string | `carousel` | `carousel`, `marquee`, or `mobile-only` (a grid on desktops). |
| `carouselLabel` | string | `''` | The region's name for screen readers; empty: named by the source. |
| `hideOnDevice` | object | all `false` | Hides the whole block on chosen devices with CSS. |
| `showAddToCart`, `showQuantity`, `showVariations`, `showBuyNow`, `showQuickView`, `showShareButton`, `showSaleCountdown` | object | add to cart on, the rest off | Card parts per device. |
| `noProductsMessage` | string | `''` | Text when no product matches; empty prints nothing. |
| `enableSchemaMarkup` | boolean | `false` | Prints an ItemList of the products as JSON-LD. |

## Product sources

| Source | Products |
| --- | --- |
| `latest` | The newest products. |
| `featured` | Products marked as featured. |
| `on_sale` | Products with a sale price now (`wc_get_product_ids_on_sale()`). |
| `best_selling` | The most sold first (`total_sales`), as the shop's popularity order. |
| `top_rated` | The best average rating first, then the most reviews. |
| `related` | `wc_get_related_products()` of the chosen product or the page's product. |
| `upsells`, `cross_sells` | The product's own lists, in their order. On the cart page, cross-sells come from the cart, and that page is kept out of page caches. |
| `category`, `tag`, `brand`, `taxonomy` | Products with any of the chosen terms. |
| `picked` | The chosen products, in the chosen order. |
| `sku` | The products with the entered SKUs, in that order; a variation's SKU shows its product. |
| `recently_viewed` | What the visitor viewed in this browser; filled in by the browser (see below). |
| `in_cart` | The products in the visitor's cart; filled in by the browser (see below). |

**Catalog rules:** every source leaves out products hidden from the catalog, drafts, private products and password-protected products. Sold-out products follow the store's **Hide out of stock items** setting, and the block's own toggle.

## Bundled patterns

Six shop sections in the **GSlider Blocks** pattern category. They register only while WooCommerce is active (`Requires Plugins: woocommerce` in the pattern header). Each is one Product Carousel block:

| Pattern | Source | Preset |
| --- | --- | --- |
| New Arrivals | `latest` | Studio |
| On Sale Now | `on_sale` | Big Sale: a countdown for sales with an end date |
| Best Sellers | `best_selling` | Studio |
| Featured Product Hero | `featured` | Launch: one product per slide |
| Related Products | `related`; with no product, best sellers | Studio. Offered for the single product template (`Template Types: single-product`). |
| Shop by Price | `latest`, at most 25 in the store currency, cheapest first | Studio |

The patterns name their preset (`presetStyle`) and have no `blockId`. On insert, the editor gives the block a new ID and its preset's look, as for a new block. The few attributes the pattern sets are kept.

## Markup

```html
<div class="gslider-product-carousel-wrapper gslider-product-carousel-{id} woocommerce is-preset-studio is-mode-carousel inside center …"
     data-swiper-settings="{…}">
  <div class="swiper" role="region" aria-label="On sale products">
    <button class="gslider-play-pause">…</button>            <!-- with autoplay or the marquee -->
    <div class="swiper-wrapper">
      <div class="swiper-slide">
        <article class="gslider-product-carousel-card product type-product post-123 …">
          <div class="gslider-product-carousel-image">…image link, badges…</div>
          <div class="gslider-product-carousel-body">
            …terms, name, description, rating, price, meta, stock, actions…
          </div>
        </article>
      </div>
    </div>
    <div class="gslider-navigation-default-icon-wrapper inside center">…arrows…</div>
  </div>
  <div class="swiper-pagination swiper-pagination-product-carousel"></div>
</div>
```

- **Card classes:** each card carries WooCommerce's product classes (`wc_get_product_class()`), so `.woocommerce` styles for stars, prices and sale badges apply.
- **Part order:** the card parts follow `cardElementOrder`.
- **Compact rating:** with `ratingStyle` `compact`, one star and the average to one decimal print in place of WooCommerce's five stars. The full text ("Rated 4.50 out of 5") stays for screen readers. With `ratingBesideLabels`, the rating shares a `gslider-product-carousel-top-line` with the category and tag labels, and `swapPriceWithRating` has no effect.
- **Price beside the name:** with `priceBesideName`, the name and the price share a `gslider-product-carousel-name-line`, and `swapPriceWithRating` has no effect. A card without a name keeps the price in its own place.
- **Price beside the button:** with `priceBesideButton`, the price and the buttons share a `gslider-product-carousel-buy-line` in the place of the buttons. It has no effect with `priceBesideName`, or where the buttons lie over the image on any device.
- **Details as a table:** with `productMetaStyle` `table`, the list gets `is-table`: one row per detail, the value at its end, and no colon after the block's own labels.
- **Content over the image:** `contentPosition` `over` puts the text on a rounded caption. With `contentOverStyle` `fade`, the card color fades into the photo instead; the photo's link stays clickable between the texts.
- **A color for each card:** with `cardColors`, the cards take `cardColorOne` to `cardColorFour` in turn, through an `is-color-1` to `is-color-4` class on the card, so a looping carousel keeps them.
- **Icon button:** with `addToCartStyle` `icon`, the wrapper has `has-icon-button` and the add to cart button shows a plus, or an arrow when it opens the product. The button's text stays in the markup for screen readers.
- **Large first product:** `largeFirstProduct` adds `has-large-first` to the wrapper in the "Desktop Grid / Mobile Carousel" mode with two or more columns, and `is-grid-4` with four. The first product takes two columns and two rows; with four columns, and in a narrow space with two, the last cards widen so the grid has no empty space. The setting shows for the Mosaic preset, whose card has a large form.
- **Sale price first:** `salePriceFirst` adds `has-sale-price-first` to the wrapper. Only the drawn order changes; screen readers still hear the original price first.
- **Buttons on the photo:** with `actionsOverImageStyle` `floating`, the buttons over the image have no panel behind them, and the View cart link and the message get a background of their own. With `quickViewStyle` `icon`, quick view is a round button in the top corner of the image; a card without an image, or a device that hides it, shows the text button.
- **Rating in place of the price:** with `swapPriceWithRating`, a card that shows both marks the rating `is-shown-on-hover` and the price `is-hidden-on-hover`. Devices with hover show the rating instead of the price while the card is hovered or holds the keyboard focus; the one out of sight stays readable by screen readers. Touch screens show both.
- **Wrapper state classes:** `has-equal-height`, `has-card-link`, `is-theme-card`, `has-arrows-on-hover`, badge and image effect classes, and `is-hidden-desktop|tablet|mobile`.

## WooCommerce functions used

**Products:**
- `wc_get_product()`, `wc_get_products()`, `wc_get_product_ids_on_sale()`, `wc_get_related_products()`;
- the product's upsell and cross-sell IDs, and `WC()->cart->get_cross_sells()` on the cart page.

**Cards:**
- `wc_setup_product_data()` and `wc_get_product_class()`;
- `woocommerce_template_loop_add_to_cart()`, with WooCommerce's loop button filters;
- `get_price_html()`, `wc_get_rating_html()` / `wc_review_ratings_enabled()`, `wc_get_stock_html()`;
- `wc_format_weight()`, `wc_format_dimensions()`, `wc_get_product_terms()`, `wc_attribute_label()`;
- `wc_get_formatted_variation()` for variation names;
- the `woocommerce_loop_product_link`, `woocommerce_sale_flash` and `woocommerce_short_description` filters are applied as in the shop loop.

**Theme card:** `wc_get_template_part( 'content', 'product' )`.

**Store API:**
- the editor preview reads `GET /wc/store/v1/products`;
- the cart module adds through `POST /wc/store/v1/cart/add-item` (see below);
- the In the Cart source reads `GET /wc/store/v1/cart`.

## Query cache

Ordering by sales or rating reads meta for the whole catalog, so each block keeps the product IDs of its query in a transient (`gslider_pq_*`) for 15 minutes.

**How it is cleared:** the transient name holds a catalog version (option `gslider_product_query_version`). The version moves on when any of these changes:
- a product or variation is created, saved, trashed or deleted;
- stock or stock status changes, or visibility changes;
- a scheduled sale starts or ends;
- an order records sales;
- reviews change;
- a product's terms change, or a product term is edited or deleted.

The name also holds the language of the request (`wpml_current_language`, which WPML and Polylang answer, and the locale): a multilingual plugin narrows product queries to the current language after the arguments are built, so each language keeps its own results. The name also holds the running GSlider and WooCommerce versions. Results cached before an update of either are never read after it, because an update can change what the same arguments return; WooCommerce orders by price, popularity and rating through its own clauses.

The next render then queries again, and old entries expire on their own.

**Loading:** kept IDs load their posts and meta in one go (`_prime_post_caches()`), so a cached render runs fewer queries than an uncached one.

**Never cached:** random order, the cross-sells of the visitor's cart, and the products the browser fills in.

**Measured** (2026-12-14, test.local: WooCommerce 11.3.2, PHP 8.5, local MySQL, no object cache; 3,038 published products, 639 on sale). One block of 12 cards rendered with `do_blocks()`, median of 5 runs, object cache flushed before each:

| Source | Cache off | Cache miss | Cache hit |
| --- | --- | --- | --- |
| Latest | 14.3 ms, 35 queries | 11.2 ms, 38 | 7.6 ms, 35 |
| Best selling | 10.7 ms, 37 | 9.9 ms, 40 | 6.6 ms, 37 |
| Top rated | 11.5 ms, 39 | 10.5 ms, 42 | 7.1 ms, 39 |
| On sale | 10.8 ms, 40 | 10.3 ms, 43 | 7.3 ms, 40 |
| Category, by price | 10.7 ms, 38 | 11.2 ms, 41 | 7.1 ms, 36 |

- WooCommerce orders by sales, rating and price through its indexed lookup table, so even uncached no source needed more than about 15 ms at this size. The cache saves 3 to 7 ms on a hit; a miss costs up to 3 extra queries to read and write the transient.
- With 40 products the same blocks took 9 to 13 ms uncached and 8 to 12 ms cached; the catalog size barely changes the cost.
- After a product save, the next render used a new transient and showed the change at once (a product given the most sales came first in Best selling).
- 20 product saves, each followed by 7 different blocks rendering, left 6 `gslider_pq_` transients (358 bytes, not autoloaded): old entries do not pile up.
- A slower database or shared hosting will be slower in absolute terms; the ratios are what the measurement shows.

**Filters:**
- `gslider_product_carousel_query_cache` (`bool`, with the query options) turns the cache off;
- `gslider_product_carousel_query_cache_ttl` changes the lifetime in seconds.

## Page caches

The cards are part of the page, so a page cache keeps them as they were when the page was cached:

- **Prices and sale badges:** a cached page shows the prices and sale badges of the moment it was cached, until the cache is cleared. Most cache plugins clear a page when a product it shows is saved; scheduled sales start and end without a save.
- **The sale countdown:** it counts from the sale's end time, so it is right on a cached page, but the price next to it is the cached one.
- **Random order:** it is picked when the page is rendered, so every visitor of a cached copy sees the same order.
- **Personal data:** none of it is in the page. Cross-sells on the cart page keep that page out of caches (as WooCommerce does for the cart). Recently viewed products and the products in the cart are filled in by the browser. The cart module and the quick view read nothing about the visitor from the page.

---

## Front-end events

The carousel sends the same DOM events as WooCommerce's Product Collection block, so analytics extensions that listen for them report the carousel's products too. The events are dispatched on `document.body`, bubble and can be cancelled, and carry the [data WooCommerce documents](https://github.com/woocommerce/woocommerce/blob/trunk/docs/block-development/extensible-blocks/product-collection-block/dom-events.md). The block sends no request of its own and tracks nothing; the events only tell scripts already on the page what the visitor sees.

| Event | When | `detail` |
| --- | --- | --- |
| `wc-blocks_product_list_rendered` | Once per carousel, when the page has loaded and the carousel shows at least one product | `{ collection: 'gslider-blocks/product-carousel' }` |
| `wc-blocks_viewed_product` | When the visitor follows a card's link to the product page (the image or the name) | `{ collection: 'gslider-blocks/product-carousel', productId: <number> }` |

- `collection` is the name WooCommerce gives a custom collection; it is the same for every carousel, whatever its product source.
- `productId` is the ID of the product of the card that was clicked.
- A carousel with no product sends nothing. Without WooCommerce, or with a version older than 9.8, the block prints no carousel, so no event is sent either.
- The editor sends no events.

```javascript
document.addEventListener( 'wc-blocks_viewed_product', ( event ) => {
	const { collection, productId } = event.detail;
	if ( collection === 'gslider-blocks/product-carousel' ) {
		// A product was opened from a GSlider Product Carousel.
	}
} );
```

## Adding to the cart

The card's add to cart button for products WooCommerce would add by AJAX (a buyable simple product, with **Enable AJAX add to cart buttons on archives** on) is handled by the block's cart module, `src/blocks/product-carousel/cart.ts`, instead of WooCommerce's `add-to-cart.js`.

- **Cached pages:** the module adds through the Store API (`POST /wc/store/v1/cart/add-item`). It fetches a nonce from `GET /wc/store/v1/cart` at the first click, reuses the nonce each response returns, and fetches a fresh one once when the Store API rejects it. The page HTML carries no nonce and nothing about the visitor, so a page from a full-page cache works.
- **After an add:** it dispatches WooCommerce's documented `wc-blocks_added_to_cart` event on `document.body`, so Mini-Cart and Cart blocks refresh. When jQuery is on the page, it also triggers `wc_fragment_refresh`, so classic cart widgets refresh.
- **Button states:** `loading` while adding, `added` afterwards with a **View cart** link, and the Store API's error message on failure. Each state is written in the `role="status"` element after the button, and focus stays on the button. Only an error is visible there, as a note across the card under the button: "Added to cart" is for screen readers, and shoppers see a tick on the button and the View cart link.
- **Store settings:** with **Redirect to the cart page after successful addition** on, the module opens the cart after an add. With AJAX add to cart off, the button keeps WooCommerce's normal link.
- **Without JavaScript:** the button is still WooCommerce's `?add-to-cart=` link.

Other buttons (variable, grouped and external products, and products that cannot be bought) keep WooCommerce's own behaviour.

## Quick view

With **Show Quick View Button** on, each card gets a **Quick view** button. It opens the product in a native modal `<dialog>`: the gallery, name, rating, price, short description, the variation chooser, the quantity field, the add to cart button and a link to the product page.

**Loading:** the content loads only when a visitor opens the dialog, from a read-only route:

```
GET /wp-json/gslider/v1/product-quick-view/<id>
```

**Response:** `{ "html": "…" }`, built by `ProductQuickView::render()`.

**Who can read it:** the route returns only what the shop page shows anyone: published products that are visible in the catalog, are not variations and have no password. Any other product gives a `404` (`gslider_quick_view_not_found`). The route reads nothing about the visitor, so its answers can be cached, with one exception: a plugin that changes prices per visitor, such as a currency switcher, also changes the prices in the answer. Its cookie then decides the answer, so a cache in front of the REST API has to vary on that cookie, as it must for the pages.

**Shared code:** the dialog uses the card's code for buying, `ProductCardBuilder::purchase_html()`, so the variation chooser, quantity field and cart module behave the same as on the card.

**Keyboard and screen readers:**
- the dialog is named with the product;
- focus moves in and stays inside, Escape closes it, and focus returns to the button on close;
- clicking the backdrop also closes it.

**The page behind:** the carousel's autoplay holds while the dialog is open. Nothing locks the page's scrolling or changes its size, so nothing behind it moves.

**When there is no dialog:** without JavaScript, or in a browser without native dialogs, the button stays hidden and the cards keep their links.

## Accessibility

Product cards carry links and buttons in every slide, so the block meets these requirements on top of the shared carousel behaviour (pause on focus, off-screen slides out of the tab order).

**Names:**
- **The region:** the slider is a `region`, named by the block's **Name for Screen Readers** (Products panel). Left empty, it is named by the source: "Latest products", "On sale products", "Related products", "You may also like" and so on. The name never says "carousel": the region role already does.
- **The arrows:** they are named by what they do, "Previous products" and "Next products". The same names are passed to Swiper's accessibility module (`a11y.prevSlideMessage`, `a11y.nextSlideMessage`), so Swiper does not rename them when it starts.

**Moving without dragging (WCAG 2.5.7):** on a device where the arrows and the pagination are both off while another device has one of them, the page keeps the pagination there. Phones then always have tappable bullets, also at 400% zoom (a 320px viewport). Turned off on every device, they stay off. The inspector says so under Show / Hide Elements.

**Focus rings (WCAG 2.4.11):** the slider clips its slides 6px further above and below, and sideways by half the card gap (at least 4px while a control has keyboard focus). The ring of a link or button in the first or last card in view is therefore not cut off. The wrapper clips sideways, so slides out of view never widen the page.

**Target size (WCAG 2.5.8):**
- each pagination bullet has an invisible 24 by 24 CSS pixel tap area, with 24px between the dots' centres, so their look and colours stay;
- the arrows are at least 24 by 24 CSS pixels;
- the pause button is 36 by 36.

**Order and markup:** the pause button comes before the slides. Product images and image links carry no `title` attribute.

## Editor preview

The editor shows the products from the Store API (`getProductQueryArgs.ts`), in the slider the page builds:

- **The slider:** `POST gslider/v1/product-carousel-slider` (`ProductSliderPreview`, for users who can edit posts). The editor sends the block's attributes and the number of cards, and gets back:
  - the Swiper settings;
  - the wrapper classes;
  - the arrows, the pagination and the play/pause button.
  
  All of it comes from `ProductCarouselRenderer::slider_parts()` and `WrapperBuilder::classes()`, the same code that prints the page.
- **Start:** `useEditorSlider.ts` starts Swiper on the cards with the page's helpers (`createFittedSwiper`, the pagination styles, adaptive height, reduced motion).
- **Devices:** Swiper reads its breakpoints from the editor's window, not the canvas, so every breakpoint gets the values of the device the editor previews.
- **Rebuilds:** a change to the products, the settings or the previewed device rebuilds the slider on a new element.
- **Autoplay:** it holds while the block is selected and runs when it is not, as in the Post Carousel editor.
- **Not in the editor:** the thumbnail strip. Until the slider loads, the cards sit in a row.

### Where the preview differs from the page

The page prints each card with WooCommerce's PHP functions; the editor draws it from the Store API. The result is the same card, with these known differences:

- **Random order** is previewed newest first (`getProductQueryArgs.ts`). The page picks at random each time it is rendered, and random order is never cached.
- **PHP filters** that change the card, such as `woocommerce_sale_flash` for the sale badge or `woocommerce_product_get_image`, change only the page. The editor shows WooCommerce's default output.
- **Price markup:** the Store API's `price_html` has no `<bdi>` wrapper and no `translate="no"` on the currency symbol; `get_price_html()` on the page has both. The price, the currency and the screen-reader text are the same.
- **Card classes:** `wc_get_product_class()` on the page adds `featured`, `shipping-taxable`, `downloadable` and `virtual` where they apply. The Store API does not return these, so the editor's card lacks them (`ProductCard.tsx`). Theme styles that target them show only on the page.
- **Images:** the page's `<img>` has `width` and `height`, and WooCommerce's placeholder has a `srcset`. The Store API returns neither, so the editor's images have no size attributes and the placeholder has a single file.

## Assets and weight

Measured on the build of 1.2.5. 1 KB is 1,000 bytes. Sizes are minified, then compressed with gzip level 9.

| File | When it loads | Size | gzip |
| --- | --- | --- | --- |
| `build/blocks/product-carousel/view.js` | Pages with the block | 44.9 KB | 14.7 KB |
| `build/blocks/product-carousel/style-index.css` | Pages with the block | 144.5 KB | 14.5 KB |
| `assets/js/swiper-bundle.min.js`, `assets/css/swiper-bundle.min.css`, `assets/css/swiper-arrows.css` | Pages with any GSlider slider, once per page | 155.5 KB, 14.6 KB, 6.2 KB | 44.8 KB, 2.9 KB, 2.7 KB |
| `assets/js/zenlightbox.min.js`, `assets/css/zenlightbox.min.css` | Only with **Image Lightbox** on | 80.1 KB, 29.3 KB | 30.8 KB, 4.8 KB |
| Inline script that remembers the product | Only on product pages, and only once a Recently viewed block has rendered | about 0.3 KB | — |
| `build/blocks/product-carousel/index.js` | The block editor only | 723.1 KB | 172.5 KB |

**Loaded only when used:**
- the quick view's content comes from `GET gslider/v1/quick-view/<id>` when its button is clicked;
- the cards of the Recently viewed and In the cart sources come from `POST gslider/v1/product-cards` after the page loads;
- adding to the cart calls the Store API when a button is clicked.

Nothing is loaded for a feature that is switched off.

## Audit

The block and its 13 presets are in the audit tools: `scripts/audit/preview.js --block product-carousel --preset <slug> --name <name>` builds the previews (set `GSLIDER_AUDIT_FRAME_URL` first), and `audit.js` has a `product-carousel` profile. See the `gslider-block-audit` skill.

**Last audit:** 2026-12-14, with 12 products, on the test store's block theme, before the presets were replaced (#1244), whose content column is 640px wide. In that theme the wide previews render in the content column too.

- **Scan, at 1440, 820 and 390px:** every preset, wide and content column, shows no flag: no page overflow, no overlapping parts, no content outside its card, and no text below 4.5:1 against a flat background. The scan counts columns per carousel row, so for the Responsive Grid preset, which is a grid on desktop, its column number is not meaningful.
- **By eye:**
  - the long title "Rock & Roll Polo — “Special” Edition bold" fits the Overlay card at 390px (the Overlay preset was removed later, in #1285);
  - the turned side cards of Center Spotlight pass under the arrows, as coverflow does in Post Carousel (the preset was replaced later by Stage).
- **Keyboard (the Classic Card preset, removed later, 1440px):** Tab reaches the links and button of the cards in view, then the arrows and the pagination; cards out of view are skipped. Every control shows a focus ring: links dotted 2px, buttons solid 2px, arrows solid 3px, bullets solid 2px #007cba.

**With other plugins** (2026-12-14, WooCommerce 11.3.2):
- **A currency switcher** (CURCY – Multi Currency for WooCommerce 2.2.24, USD at a rate of 0.01 beside the store's BDT):
  - card prices, sale prices and the quick view show the visitor's currency (18.00৳ becomes $0.18);
  - add to cart puts the product in the cart in USD, and the card announces "Added to cart";
  - the query cache holds product IDs only, so a cached result shows the right currency;
  - the price range filter (`priceMin`, `priceMax`) stays in the store currency, as WooCommerce's own price filter does.
- **A multilingual plugin** (Polylang 3.9.3, English and French, products translatable, 41 products in English and one French translation of product 481):
  - on a page in English the block shows only English products, as WooCommerce's `[products]` shortcode does; in French it shows only the French product;
  - a hand-picked product in the other language is left out, as Polylang narrows every product query;
  - the query cache keeps each language apart. Before this, a result cached for one language was shown in the other;
  - the editor preview lists products of every language, because the Store API does not narrow by language. The page shows the page's language.

**Accessibility tree** (Chromium, On sale source, autoplay with play/pause, quick view):
- the slider is a region named by its source ("On sale products"), and the pause button ("Pause carousel") comes first;
- each slide is a group named by its place ("1 / 6");
- each card has the product name as a heading and a named image link;
- the star rating is read as "Rated 4.50 out of 5", and sale prices as the original and current price;
- the buttons name their product ("Add to cart: “Cap”", "Quick view: Cap"), and each card has a status region for the add to cart message.

**Multisite** (2026-12-14: test.local turned into a subdirectory network for the check, with a second site, `/shop2/`, running WooCommerce 11.3.2 and GSlider, 3 products):
- each site shows its own products: the main site its 30, the second site its 3;
- each site keeps its own query cache, in its own options table (`wp_options`, `wp_2_options`);
- the REST URLs on the page follow the site: the In the cart and Recently viewed cards ask `…/shop2/wp-json/gslider/v1/product-cards`, and the cart is the second site's;
- on the second site the slider runs, the quick view opens, and add to cart puts the product in that site's cart;
- the editor's two requests answer on the second site: the Store API with its products, and the slider route with 200 for an editor and 401 for a visitor.

**Not checked yet:**
- a real screen reader (VoiceOver, NVDA), and browsers other than Chromium;
- the block editor on a second site in the browser (it needs a login there); its requests were checked through WP-CLI.

## Transforms

**Into Product Carousel:** from the WooCommerce Product Collection block, its older product grid blocks, and a Post Carousel whose post type is `product`. The query maps onto the carousel's own sources:

| From | Mapping |
| --- | --- |
| Product Collection | The collection picks the source (featured, on sale, best sellers, top rated, hand-picked, related, upsells, cross-sells, by category, by tag, new arrivals, catalog). Without a collection, the query picks it. Count, offset, order (date or title), categories, tags, hand-picked products, "hide out of stock" and the desktop columns carry over. |
| Newest, On Sale, Best Selling, Top Rated, Hand-picked, Category and Tag grid blocks | Columns × rows become the count. Date or title order, categories (where the source uses them), tags, picked products and the hidden card parts carry over. |
| Post Carousel of products | Count, offset, order, product categories or tags, hand-picked posts, and every carousel setting both blocks share. |

**What is dropped without an error:** settings with no equivalent here, such as a price order, a new-arrivals time frame or a price range. Hand-picked products keep the order they were picked in.

**Back to Product Collection:** the transform uses the collection WooCommerce registers for the source, with its product template, then the count, order, terms, picked products, stock rule and columns.

## Recently viewed and In the cart

Two sources are filled in by the visitor's browser after the page loads. Nothing about the visitor is rendered on the server and the block sets no cookie, so cached pages keep working.

- **Recently Viewed:** the products the visitor viewed in this browser, most recent first, never the product of the page.
  - On a product page, a few lines of inline script put the product first in `localStorage` (`gslider_recently_viewed`, up to 30 IDs).
  - This runs only once a carousel with this source has been shown on the site; rendering one sets the option `gslider_recently_viewed_in_use`.
- **In the Cart:** the products in the visitor's cart, in cart order; a chosen variation shows as its product.
  - The browser reads `GET /wp-json/wc/store/v1/cart` with the cart session cookie.
  - The carousel follows the cart. On `wc-blocks_added_to_cart`, `wc-blocks_removed_from_cart` and the classic cart's jQuery events, it is built again from the page's copy, so no old Swiper or listener stays behind.

### The page

The server renders the carousel with the fallback source (**With No History, Show** or **With an Empty Cart, Show**). With no fallback, it renders an empty carousel that stays hidden.

Either way the wrapper carries `data-client-products`, with:
- the source;
- the cards route and the Store API cart address;
- the block's card settings, signed with `wp_hash()`;
- the number of products;
- the product of the page.

Neither source prints a thumbnail strip or ItemList schema.

### Filling it

The block's script sends the product IDs with the signed settings to `POST /wp-json/gslider/v1/product-cards`, without cookies. The route (`ProductCardsRoute`):
- refuses settings it did not sign;
- renders the same cards as the server (or the theme's card), in the order of the IDs, up to the number of products;
- returns only products anyone may see; sold-out products are left out when the block hides them.

The script then puts the cards in, shows the carousel and starts it. Without products, or when a request fails, the fallback stays, or the block stays hidden.

## Variations as cards

**Variable Products** (`variationCards`) shows a variable product as one card per variation (`variations`), or as its own card followed by its variations (`both`). It applies to the category, tag, brand, taxonomy, picked and on-sale sources; ranked sources and a product's own lists keep one card per product.

**Store rules:**
- disabled variations and variations without a price never show (`variation_is_visible()`);
- sold-out variations stay out when the block or the store hides sold-out products;
- the on-sale source shows only variations on sale.

**The number of products counts cards.** Picked products show every pick, up to 30 cards.

**What each variation card has:**
- its own image, price and link (with its attributes);
- a name such as "Hoodie - Red". A variation that WooCommerce names only by the product gets its values after a dash;
- an add to cart button that adds the variation through the cart module. A variation with an attribute left open ("any") keeps WooCommerce's link instead;
- a quick view that opens the product.

**Editor preview:** it loads the variations from the Store API and shows them in the product's order, with the same names.
