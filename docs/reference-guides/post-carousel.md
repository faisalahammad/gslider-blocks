# Post Carousel Block — Complete Reference

> Block name: `gslider-blocks/post-carousel` · Block version `1.1.6` · first shipped in plugin `1.2.3` (WP ≥ 6.3, PHP ≥ 7.4)
> Type: **dynamic** (server-rendered via `render.php`, `save()` returns `null`)
> Attributes: **964** (as extracted into the MCP schema)

The Post Carousel shows posts (or any public post type) in a Swiper slider. The editor fetches posts through the WordPress core data store and the frontend renders them with `WP_Query` in PHP. The block ships 8 layout presets, 7 layout modes, 3 carousel modes, SEO schema, block transforms, a headless REST serializer and MCP server support.

---

## 1. File map

### 1.1 Block source — `src/blocks/post-carousel/`

| File / folder | Purpose |
| :--- | :--- |
| `block.json` | Metadata, `apiVersion: 3`, `supports.align: [wide, full]`, `render: file:./render.php`, Swiper script/style dependencies |
| `index.js` | `registerBlockType` with `attributes`, `edit`, `save`, `icon`, `transforms`, `deprecated` |
| `attributes.js` | Merges `layoutAttributes`, `carouselAttributes`, `elementAttributes`, `globalAttributes`, the shared `queryAttributes` and `animationAttributes` |
| `attributes/layoutAttributes.js` | Layout mode, preset, hero/newsroom/horizontal/overlay/timeline/spotlight settings |
| `attributes/carouselAttributes.js` | Swiper settings, carousel mode, marquee, autoplay progress, navigation and pagination styling |
| `attributes/elementAttributes.js` | Card, image, title, excerpt, taxonomy, author, date, read-more styling (the largest of the four) |
| `attributes/globalAttributes.js` | Mandatory defaults (`blockId`, `deviceType`, `blockStyle`, `globalID`, `globalClass`, `globalCustomCSS`, z-index, wrapper spacing/background/border) |
| `edit.js` | Editor component: post fetching, Swiper lifecycle, toolbar, skeleton/empty states, card preview markup |
| `save.js` | Returns `null` (dynamic block) |
| `render.php` | Thin bootstrap → `PostCarouselRenderer::render()` |
| `view.js` | Frontend Swiper init, newsroom thumbs sync, autoplay progress line, animations, reduced motion |
| `fitColumns.js` | `createFittedSwiper()`: caps the column count by the container width and turns loop off where there are too few slides. Used by `view.js` and `edit.js` (see §4.1) |
| `styling.js` + `styling/*` | Builds the `blockStyle` CSS string (Desktop + Tablet ≤1024px + Mobile ≤767px) |
| `inspector.js` + `inspector/*` | Sidebar: General / Styles / Advanced tabs |
| `preset.js` + `presets/*` | 8 presets (attribute override objects + selector metadata) |
| `content-order.js` | Default card element order + `normalizeContentOrder()` |
| `transforms.js` | Transforms to/from `core/latest-posts` and from `core/query` |
| `components/` | `SkeletonLoader`, `EmptyPostsState`, `NewsroomQueue` (editor only) |
| `style.scss` + `styles/*` | Frontend styles per layout (`_card-base`, `_card-defaults`, `_card-classic`, `_card-overlay`, `_card-horizontal`, `_card-hero`, `_card-minimal`, `_spotlight`, `_card-newsroom`, `_card-timeline`) |
| `editor.scss` | Editor-only styles |
| `icon.js` | Block icon |
| `deprecated.js` | Empty list. The block is rendered in PHP, so only a renamed, removed or reshaped attribute of a released version needs an entry |

### 1.2 Inspector panels — `inspector/`

- **General tab** (`inspector/general/GeneralTab.js`), panels in display order: **Presets & Layout** (`LayoutModePanel`: preset picker, Card Layout select, layout-specific options), **Query Settings** (shared `@Components/query-settings-panel`), **Show / Hide Elements** (`ShowHidePanel`), **Content Order** (`ContentOrderPanel`), **Post Meta** (`MetaSettingsPanel`), **Card Settings** (`LayoutContentPanel`: height, vertical alignment, title tag, equal height, clickable card), **Read More Button** (`ReadMoreSettingsPanel`), **Carousel Settings** (`CarouselSettingsPanel`: mode, effect, columns, gap, loop, autoplay), **Navigation** (`NavigationSettingsPanel`), **Pagination** (`PaginationSettingsPanel`), **Performance & SEO** (`PerformanceSeoPanel`).
- **Styles tab** (`inspector/styles/StylesTab.js`): `CardStylePanel`, `ImageStylePanel`, `TitleStylePanel`, `ExcerptStylePanel`, `TaxonomyStylePanel` (categories + tags), `AuthorImageStylePanel`, `AuthorNameStylePanel`, `PostDateStylePanel`, `ReadMoreStylePanel`, `NavStylePanel`, `PaginationStylePanel`.
- **Advanced tab** (`inspector/advanced/AdvancedTab.js`): three panels, **Layout** (margin, padding, z-index, CSS ID, CSS classes), **Background**, **Border and Shadow**. There is no custom CSS control.
- `sharedControls.js`: reusable control groups used across panels.
- `useInspectorEffects.js`: loads Google Fonts, generates SVG icons, and keeps the `*CssStyle` spacing strings in sync with their box values for 20 spacing specs.
- `useDerivedAttributes.js`: setter for attributes computed from others (`blockStyle`, `*CssStyle`, icon markup, `deviceType`). It skips unchanged values and marks the write as non-persistent, so it adds no undo level and does not mark the post as edited.
- `buildPresetUpdates.js`: the attribute updates that apply a preset, shared by the editor and the Card Layout select.
- `deviceIndependent.js`: `toAllDevices()` / `syncAllDevices()` for values the server reads once per request (see §5).
- Default open panels: General → `layout-presets`, Styles → `post-card`, Advanced → `layout`.

### 1.3 PHP backend — `includes/Blocks/PostCarousel/` (namespace `GSlider\Blocks\PostCarousel`)

| Class | Responsibility |
| :--- | :--- |
| `PostCarouselRenderer` | Entry point. `render()`, `parse_query_options()`, `build_query_args()` (standard / related), `build_swiper_settings()`, `build_wrapper_attributes()`, `build_render_context()`, sanitizers and allowlists |
| `CardMarkupBuilder` | `render_card()` builds each slide: thumbnail, taxonomy badges, title, excerpt, meta, read-more, timeline node, clickable card overlay link. `build_excerpt()` is public and reused by REST |
| `NavigationBuilder` | Prev/next arrow buttons (icon / custom SVG / image) and pagination containers, inside or outside |
| `NewsroomBuilder` | Headline queue (thumbs list) for the newsroom layout, reading time |
| `SchemaBuilder` | JSON-LD `ItemList` of `BlogPosting` items |

Shared helpers used: `GSlider\Utils\Helper::build_tax_query()`, `build_author_query()`, `build_date_query()`, `build_meta_query()`, `build_excluded_posts()`, `calculate_reading_time()` (200 wpm).

### 1.4 Other integration points

| Area | File | What it does |
| :--- | :--- | :--- |
| Headless REST | `includes/RestApi/BlockParser.php` (`normalize_post_carousel()`) | Runs the same query through `PostCarouselRenderer` and returns normalized post slides (title, excerpt, link, date, featured image) plus the Swiper config. Spotlight adds `centeredSlides` |
| REST defaults | `includes/RestApi/defaults/post-carousel.php` | Generated by `npm run defaults:generate` (`scripts/generate-block-defaults.js`) |
| LCP | `includes/Classes/StyleGenerator.php` | `optimize_lcp_image()` sets `fetchpriority="high"` / eager loading on the first slider image of the page |
| Admin dashboard | `includes/Admin/DashboardController.php`, `admin/src/tabs/BlocksTab.js`, `admin/src/icons/PostCarouselIcon.js` | Enable/disable toggle (`gslider_disabled_blocks` option) and usage scanning |
| MCP server | `packages/mcp-server/src/core/schemas/post-carousel.json`, `src/core/registry.ts`, `src/tools/generate-block.ts`, `src/tools/validate-block.ts` | Schema introspection; marked `isDynamic: true` so no slides are generated; block ID prefix `gslider-post-carousel` |
| MCP templates | `packages/mcp-server/src/templates/post-carousel/` | `latest-posts-carousel.json`, `editorial-spotlight-carousel.json` |
| Tests | `tests/phpunit/Blocks/PostCarouselRendererTest.php`, `tests/phpunit/Blocks/PostCarousel/{CardMarkupBuilder,NavigationBuilder,NewsroomBuilder,SchemaBuilder}Test.php`, plus coverage in `BlockParserTest`, `StyleGeneratorTest`, `DashboardControllerTest` |
| Audit tooling | `scripts/audit/`, `.agents/skills/gslider-block-audit/SKILL.md` | Read-only preview pages of any preset and browser measurements; Post Carousel is the first block with a selector profile |

---

## 2. Rendering pipeline

### 2.1 Editor (`edit.js`)

1. `useBlockIdGenerator` with `blockPrefix: 'gslider-post-carousel'` and `excludeKeys: [ 'deviceType' ]`, so switching the preview device does not issue a new ID.
2. A block without a `blockId` was just inserted: the values of its preset are written once to every attribute that still holds its schema default. A new block therefore looks like its preset before any control is touched, and one Undo removes it.
3. A `useEffect` on `attributes` runs `generatePostCarouselStyle()` and stores the CSS in `blockStyle` through `useDerivedAttributes` (no undo level).
4. `useSelect` reads the current post ID, post type, taxonomies, categories and tags from `core/editor`.
5. `getPostQueryArgs()` (`@Utils/getPostQueryArgs`) builds REST query args; `usePostQuery()` (`@Utils/hooks/usePostQuery`) calls `getEntityRecords('postType', type, { _embed: true, ... })`. In related-posts mode the current post type is used.
6. States:
   - loading → `SkeletonLoader` (layout-aware shimmer)
   - zero posts → `EmptyPostsState` with a **Reset filters** action when filters are active
   - posts → Swiper markup (`.gslider-newsroom-main swiper` for newsroom, otherwise `.swiper`)
7. Swiper is created in a `useEffect` on a container ref, through `createFittedSwiper()` for every layout but newsroom, and destroyed with `destroy(true, true)` (also the thumbs instance for newsroom) before every re-init and on unmount.
8. Block toolbar (`BlockControls group="other"`): **Card Preset** dropdown and a **− / count / +** posts-per-page stepper (1–30).

### 2.2 Frontend (`render.php` → `PostCarouselRenderer::render()`)

1. `build_render_context()` → normalized/sanitized context.
2. `parse_query_options()` → sanitized options. `build_query_args()` → standard or related `WP_Query` args.
3. Results are sliced to `posts_per_page` again, because sticky posts can push the count over the limit.
4. No posts → returns an empty string.
5. Each post → `CardMarkupBuilder::render_card()` inside `.swiper-slide > .gslider-post-carousel-content-wrapper > article.gslider-post-carousel-card`.
6. Navigation and pagination are rendered inside or outside the `.swiper` (skipped in marquee mode). Newsroom adds `NewsroomBuilder::render_queue()`.
7. JSON-LD schema is appended only on real frontend requests (not admin, REST or feeds).
8. The wrapper gets `data-swiper-settings` (JSON) and, when enabled, `data-animation-settings`, `data-stagger-*` and `data-tilt-*`.

**Wrapper classes:** `gslider-post-carousel-wrapper`, `{blockId}`, `is-layout-{mode}`, `is-preset-{preset}`, `is-mode-{carouselMode}`, nav position classes, `has-autoplay-progress`, `hero-align-*`, `queue-position-*`, `is-spotlight`, `gslider-card-hover-*`, `has-pagination`, `has-equal-height`, plus the user's `globalClass`.

### 2.3 Frontend script (`view.js`)

- Runs on `DOMContentLoaded`, once per wrapper (`data-swiper-initialized` guard; the guard is removed again if init throws).
- `applyReducedMotionSwiperSettings()` turns off autoplay and speed when `prefers-reduced-motion` is set and follows live changes.
- **Newsroom:** creates a thumbs Swiper on `.gslider-newsroom-queue` (horizontal, vertical with 4 visible from 768px) and a main Swiper forced to `slidesPerView: 1` with `thumbs`. Queue items respond to Enter/Space.
- **Others:** the Swiper is created through `createFittedSwiper()`; the same constructor is handed to `registerReducedMotionSwiper()`, so an instance re-created on a reduced-motion change is fitted too.
- Autoplay progress line: `autoplayTimeLeft` updates `.gslider-autoplay-progress-fill` with `scaleX(1 - progress)`.
- Then `applyStaggerDelays()`, `initEntranceAnimations()` and `initCardTilt()` from `@Utils/animation-utils`.

### 2.4 Styles (`styling.js`)

`generatePostCarouselStyle()` combines builders from `styling/`:

- `buildGlobalStyles.js`: wrapper, content wrapper, desktop grid
- `buildCardMediaStyles.js`: card, image wrapper, image tag, badge overlay, card hover animation
- `buildNavPaginationStyles.js`: arrows, bullets, fraction, progress bar
- `buildTypographyStyles.js`: title, excerpt
- `buildMetaReadmoreStyles.js`: taxonomy, author image and name, date, read-more, per-device visibility
- `styleHelpers.js`: shared helpers

Output is Desktop rules + `@media (max-width:1024px)` Tablet + `@media (max-width:767px)` Mobile, minified into `blockStyle` and printed by `StyleGenerator.php`.

---

## 3. Layout modes and presets

### 3.1 `postLayoutMode` (7)

`classic` · `overlay` · `horizontal` · `hero` · `minimal` · `newsroom` · `timeline`

Mode-specific attributes:

| Mode | Attributes (default) |
| :--- | :--- |
| hero | `heroHeightDesktop/Tablet/Mobile` (520/420/400), `heroContentAlignment` (`bottom-left` \| `center` \| `bottom-center`) |
| overlay | `overlayGradientScrim` (black, 0.88 at the bottom to 0.2 at the top), `overlayScrimHeight` (75). The scrim is the background of the content area, so the text always sits on it |
| horizontal | `horizontalMediaWidth` (45), `horizontalMediaPosition` (`left` \| `right`) |
| newsroom | `newsroomMainWidth` (65), `newsroomQueuePosition` (`right` \| `left`) |
| timeline | `timelineStemColor`, `timelineStemThickness` (2), `timelineDotSize` (16), `timelineDotColor`, `timelineDatePosition` (`above` \| `below`). The rail shows the post date, so the meta row leaves the date out unless `dateFormat` is `relative` |
| any (spotlight) | `enableSpotlight` (false), `spotlightScaleSide` (0.92), `spotlightOpacitySide` (0.65). Spotlight sets `centeredSlides` and allows fractional `slidesPerView` |

**Switching the layout by hand.** Presets are designed for one of two surfaces: the card itself (`classic`, `horizontal`, `minimal`, `newsroom`, `timeline`) or the photo under a dark scrim (`overlay`, `hero`). The Card Layout select writes only `postLayoutMode` when the surface stays the same, so custom colours survive. When the change crosses surfaces it also applies the preset designed for the chosen layout, in the same edit, because the previous colours would be unreadable.

Card body DOM: `classic` and `minimal` keep the thumbnail where it sits in `contentOrder`. All other modes put the thumbnail first and every other element inside `.gslider-post-carousel-body`.

### 3.2 Presets — `presetStyle` (8)

| Value | Label | Layout mode | Description |
| :--- | :--- | :--- | :--- |
| `classic-card` *(default)* | Classic Card | classic | 16:9 media on top, floating category badge, CTA aligned to the bottom |
| `modern-overlay` | Modern Overlay | overlay | Full-bleed media, dark gradient scrim, frosted pills, white text |
| `editorial-split` | Editorial Split | horizontal | Image beside text with a hairline border, two cards per row on desktop, stacks on mobile |
| `cinematic-hero` | Cinematic Hero | hero | Full-width hero with responsive height, frosted scrim, pill CTA |
| `minimal-typo` | Minimal Typographic | minimal | Uppercase eyebrow labels, serif headline, underline-link CTA |
| `spotlight-center` | Centered Spotlight | overlay + spotlight | Active slide scaled up, neighbours dimmed |
| `newsroom-stage` | Newsroom Stage | newsroom | Featured slider synced with a headline playlist (Swiper Thumbs) |
| `changelog-timeline` | Changelog Timeline | timeline | Horizontal milestone rail with stems and date nodes |

Each preset file exports `{ value, label, description, ... }` and a `*Styles` attribute-override object. All eight objects carry the same set of keys, so applying one preset after another leaves nothing of the first behind. `presetStyles` (slug → overrides) is also consumed by the MCP schema extractor and by `scripts/audit/preview.js`.

---

## 4. Carousel behaviour

| Attribute | Default | Notes |
| :--- | :--- | :--- |
| `carouselMode` | `carousel` | `carousel` \| `marquee` (continuous ticker) \| `mobile-only` (desktop grid, carousel below 1025px) |
| `marqueeSpeed` / `marqueePauseOnHover` | 6000 / true | Marquee: `freeMode`, `loop`, `delay: 0`, no touch, no nav/pagination |
| `desktopGridColumns` / `desktopGridGap` | 3 / 24 | Used by `mobile-only` (Swiper disabled at ≥1025px). The count is a maximum: the grid drops columns a 200px card no longer fits |
| `carouselPerColumn` | D3 / T2 / M1 | `slidesPerView` per breakpoint (0 / 768 / 1025). A maximum from the tablet breakpoint up, see §4.1 |
| `carouselPerColumnGap` | 10 / 10 / 10 | `spaceBetween`. The presets set 24 / 20 / 16 |
| `speed` | 800 (responsive) | |
| `autoplay` / `autoplayDelay` | false / 1000 | |
| `pauseOnHover`, `stopOnLastSlide`, `reverseDirection` | false | Autoplay also pauses on hover when card tilt or a card hover animation is on |
| `infiniteLoop` / `allowTouchMove` | true / true | Loop is applied per breakpoint, see §4.1 |
| `carouselEffect` | `slide` | `slide` \| `coverflow` |
| `mousewheelControl` / `keyboardNavigation` | false / false | Keyboard: `onlyInViewport: true` |
| `showNavigation` / `showPagination` | D true, T true, M false / true on all | Toggled per breakpoint. Outside arrows are hidden where navigation is off |
| `paginationType` | `bullets` | `bullets` \| `fraction` \| `progressbar`; `dynamicBullets` only for bullets |
| `paginationPositionType` / `navigationArrowPositionType` | `outside` | `inside` \| `outside`. Outside arrows reserve `navigationArrowPositionOutsidePadding` (56 / 56 / 40px) on each side of the wrapper |
| `navigationArrowPosition` | `center` | 7 positions; `navigationArrowDirection` row/column variants |
| `showAutoplayProgress` | false | `autoplayProgressPosition` top/bottom, color, height (4) |
| `enableLazyLoad` | false | Performance & SEO panel |

### 4.1 Columns and loop follow the container

Swiper's breakpoints are keyed on the viewport so they match the Desktop / Tablet / Mobile styles, but the block is often much narrower than the viewport (a content column, a Columns block, a sidebar). `fitColumns.js` adjusts the settings before the Swiper is created and again whenever its container resizes:

- **Columns:** from the 768px breakpoint up, the column count is capped so a card keeps at least 200px (380px in the `horizontal` layout). On phones the Mobile setting is used as it is. The author's setting is not changed; it applies again as soon as the container is wide enough.
- **Loop:** Swiper can loop only with one slide more than it shows. On a breakpoint without enough slides, loop is turned off and `rewind` is used instead, which keeps the post order and avoids Swiper's loop warning.
- **Locked arrows:** when every slide is in view, Swiper locks the arrows and the block hides them.

The `mobile-only` desktop grid applies the same 200px / 380px minimum in CSS.

---

## 5. Query

Shared attributes from `@Components/query-settings-panel/query-attributes`:

`postType` (post), `postsPerPage` (6 on every device), `categories` + `categoryFilterType`, `tags` + `tagFilterType`, `authors` + `authorFilterType`, `excludePosts` (comma-separated IDs), `offset`, `orderBy` (date), `order` (desc), `searchQuery`, `stickyPosts` (`include` \| `exclude` \| `only`), `taxonomyQuery` + `taxonomyFilterTypes` (custom taxonomies), `metaKey` / `metaValue` / `metaCompare`, `dateRange` (any), `excludeCurrentPost`.

Block-specific: `useRelatedPostsQuery` (false), `relatedPostsTaxonomy` (`category` \| `post_tag` \| `both`).

**Server-side rules (`parse_query_options`):**

- `postsPerPage` is clamped to **1–30**; `offset` is clamped to **0–100**.
- The server renders the query once per request and reads the **Desktop** value of `postsPerPage` and `offset`. The inspector and the toolbar stepper therefore write the same value to all three device keys (`deviceIndependent.js`), so the canvas and the frontend agree. The title and excerpt length limits work the same way.
- `orderBy` is allowlisted (`date, title, name, id→ID, author, modified, relevance, rand, comment_count, menu_order, meta_value, meta_value_num`). Meta ordering falls back to `date` when there is no meta key or in related mode.
- `metaCompare` is allowlisted (`= != > >= < <= LIKE, NOT LIKE, EXISTS, NOT EXISTS`).
- `post_status: publish`, `no_found_rows: true`. The post type must exist and be viewable (`resolve_post_type`).
- **Related mode:** matches the current post's categories and/or tags (`OR` when both are used) and always excludes the current post. When the post has no matching terms it uses `post__in: [0]`, which returns nothing instead of all posts.
- **Sticky posts:** `ignore_sticky_posts` is always set, so sticky posts are never moved to the front. `include` leaves them in their normal place in the order, `exclude` adds them to `post__not_in`, and `only` uses `post__in` = sticky IDs, or `[0]` when there are none.

---

## 6. Card content

- `contentOrder` default: `thumbnail, categories, title, excerpt, meta, readmore`. It is normalized in both JS and PHP: unknown or duplicate keys are dropped and missing ones are added back.
- Per-device show/hide (responsive objects): `showFeaturedImage`, `showPostTitle`, `showExcerpt`, `showTaxonomy`, `showMeta`, `showMetaAuthor`, `showMetaAvatar`, `showMetaDate`, `showReadMoreButton`.
- Meta: `showReadingTime` (true), `showCommentCount` (false), `dateFormat` (`default` \| `relative`), `metaSeparator` (`bullet` \| `pipe` \| `slash` \| `dash` \| `none`). Each separator is rendered inside the part that follows it and sits in the row's column gap; a separator whose part starts a line is clipped away, so a wrapped row never starts or ends with one.
- Taxonomy: `postTaxonomyDisplay` (`category` \| `tag` \| `both` \| `none`), `taxonomyMaxCount` (2), `enableTaxonomyBadgeOverlay` (true; shown on the image when one exists, otherwise inline), position (4 corners), visibility (`always` \| `hover`), top/left offsets.
- Title: `postTitleHtmlTag` (h3), word/character limit + suffix, link with target/nofollow/sponsored, hover underline animation, optional divider (solid/dashed/dotted/double/gradient, hover expand).
- Excerpt: `postExcerptSource` (`auto` \| `excerpt` \| `content`), word/character limit, `postExcerptLineClamp`, HTML tag.
- Read more: text (empty by default, which renders the translated "Read More"), link type (`post` \| `custom`), target/nofollow/sponsored, icon (icon or image, left/right, hover animations), width (`inline` \| `full`), hover animation (`grow`, `shrink`, `float`, `shift-right`, `shimmer`, `pulse`).
- Image: height (200px desktop), object-fit/position, 15 hover effects (`zoom-in` default, `shine-sweep`, `overlay-fade`, `pan-left`, `blur-to-clear`, `zoom-rotate`, and others), fallback thumbnail (`enableFallbackThumbnail`, `fallbackThumbnailUrl/Id`).
- Card: `equalHeight` (true; read-more button sits at the bottom), `enableCardClickableLink` (adds an overlay `<a>`, skipped when the title link is already active on every device), `verticalAlign`, `layoutHeight`.
- Links: when the title links to the post on every device, the thumbnail link is taken out of the tab order and the accessibility tree (`tabindex="-1" aria-hidden="true"`), so each card has one link to its post.

---

## 7. Animation (shared `animationAttributes`)

- Entrance: `cardEntranceAnimation` (none), duration 600, delay 0, offset 15, easing `ease-out`.
- Stagger: `enableStaggerAnimation`, `cardStaggerDelay` (100).
- Hover: `cardHoverAnimation` (`none` \| `lift` \| `zoom` \| `lift-zoom` \| `pop` \| `shadow-depth` \| `border-glow`), `cardHoverAnimationDuration` (300).
- 3D tilt: `enableCardTilt`, max angle 12, perspective 800, hover scale 1.02, speed 400.
- All of these respect `prefers-reduced-motion`.

---

## 8. Attribute groups (where the 964 attributes come from)

Most attributes are styling families that follow the standard naming patterns (spacing 8-key, typography 13-key, color switcher, background normal/hover, border/radius, box shadow):

| Prefix | Count | Prefix | Count |
| :--- | :--- | :--- | :--- |
| `pagination*` | 89 | `postTitle*` | 59 |
| `postCategory*` | 78 | `readMoreButtonIcon*` | 58 |
| `postTag*` | 78 | `postCard*` | 51 |
| `readMoreButton*` (without the icon) | 76 | `postExcerpt*` | 39 |
| `navigationArrow*` | 72 | `authorImage*` | 38 |
| `image*` | 67 | `postDate*` | 32 |
| `global*` | 65 | `authorName*` | 32 |

For the full list with types and defaults, see `packages/mcp-server/src/core/schemas/post-carousel.json` (`attributes`, `allowedValues`, `presets`), or call the MCP tool `gslider_get_block_schema` with `post-carousel`.

---

## 9. Transforms (`transforms.js`)

| Direction | Block | Mapping |
| :--- | :--- | :--- |
| from | `core/latest-posts` | anchor → `globalID`, posts count (max 30), categories, author, order/orderBy, featured image / excerpt / author / date toggles → responsive objects |
| from | `core/query` | anchor → `globalID`; Query Loop `query` → postType, perPage, offset, categories/tags (include/exclude from `taxQuery`), authors, exclude, `excludeCurrentPost`, search, sticky, order/orderBy |
| to | `core/latest-posts` | Only when `postType` is `post`. Include-only categories and a single include author are kept; carousel-only settings are dropped |

---

## 10. SEO and security

- **Schema:** `enableSchemaMarkup` (true). Outputs `ItemList` → `ListItem` → `BlogPosting` (headline, url, `@id`, datePublished, dateModified, author `Person`, image). Encoded with `JSON_HEX_TAG`.
- **Filter:** `gslider_post_carousel_schema_data( $schema_data, $attributes, $query )`. Return a falsy or non-array value to turn the schema off.
- **Allowlists:** HTML tags (`h1–h6, p, div, span`), layout modes, queue positions, hero alignments, media positions, orderby, meta compare.
- Colors are sanitized, `globalClass` is sanitized, taxonomy markup goes through `wp_kses` with `TAXONOMY_ALLOWED_HTML`, inline SVGs are sanitized, URLs are escaped, and `rel` is built from the target/nofollow/sponsored flags.

---

## 11. Right-to-left sites

- The static stylesheet is flipped by the build (`style-index-rtl.css`), which WordPress loads on RTL sites.
- The generated block CSS is not processed by that build, so it writes logical values: `text-align: start | end` for the Left and Right alignment options, `inset-inline-*` for the category badge and for the arrow group in a corner, `margin-inline-*` for the title divider.
- Arrows rendered outside `.swiper` are placed by line direction in the block stylesheet (previous at the start, next at the end) and swap their glyphs under `[dir="rtl"]`.
- A Read More icon whose name has `left` or `right` as a segment (`arrow-right`, `chevron-left`) gets the class `is-directional` and is mirrored on RTL pages.

---

## 12. Working on the block

- **Generated CSS is stored.** `blockStyle` is saved with the post and regenerated only when the block is edited. A fix that has to reach blocks that already exist belongs in the static stylesheet.
- **One default, every place.** A default can live in the attribute schema, an inspector fallback, `edit.js`, a `styling/` fallback, the PHP render context, a `var( --x, fallback )` in SCSS and every preset. Change them together.
- **Keep `setAttributes( { key: value } )` inside a control** that has `options={ … }`: the MCP schema extractor reads the attribute's allowed values from it.
- After changing attributes, presets or `styling/`, run `npm run mcp:build && npm run defaults:generate && npm run mcp:test`, in that order, and commit what they change.
- For any visible change follow the `gslider-block-audit` skill: preview pages from `scripts/audit/preview.js`, measured at 1440, 820 and 390px, at wide alignment and in the content column, left-to-right and right-to-left.
