# Post Carousel Block — Complete Reference

> Block name: `gslider-blocks/post-carousel` · Block version `1.1.6` · first shipped in plugin `1.2.3` (WP ≥ 6.6, PHP ≥ 7.4)
> Type: **dynamic** (server-rendered via `render.php`, `save()` returns `null`)
> Attributes: **964** (as extracted into the MCP schema)

The Post Carousel shows posts (or any public post type) in a Swiper slider. The editor fetches posts through the WordPress core data store and the frontend renders them with `WP_Query` in PHP. The block ships 13 layout presets, 8 layout modes, 3 carousel modes, SEO schema, block transforms, a headless REST serializer and MCP server support.

---

## 1. File map

### 1.1 Block source — `src/blocks/post-carousel/`

| File / folder | Purpose |
| :--- | :--- |
| `block.json` | Metadata, `apiVersion: 3`, `supports.align: [wide, full]`, `render: file:./render.php`, Swiper script/style dependencies |
| `index.ts` | `registerBlockType` with `attributes`, `edit`, `save`, `icon`, `transforms`, `deprecated` |
| `attributes.ts` | Merges `layoutAttributes`, `carouselAttributes`, `elementAttributes`, `globalAttributes`, the shared `queryAttributes` and `animationAttributes` |
| `attributes/layoutAttributes.ts` | Layout mode, preset, hero/newsroom/horizontal/overlay/timeline/spotlight settings |
| `src/carousel/attributes/carouselAttributes.ts` (shared) | Swiper settings, carousel mode, marquee, autoplay progress, navigation and pagination styling |
| `attributes/elementAttributes.ts` | Card, image, title, excerpt, taxonomy, author, date, read-more styling (the largest of the four) |
| `src/carousel/attributes/globalAttributes.ts` (shared) | Mandatory defaults (`blockId`, `deviceType`, `blockStyle`, `globalID`, `globalClass`, `globalCustomCSS`, z-index, wrapper spacing/background/border) |
| `edit.tsx` | Editor component: block ID, block style, post fetching, toolbar, wrapper classes, skeleton/empty states, arrows and pagination markup. Puts the card and the slider hook below together |
| `components/PostCard.tsx` | The markup of one post card in the editor preview, as `CardMarkupBuilder::render_card()` prints it on the page |
| `components/useEditorSlider.ts` | The Swiper of the editor preview: its refs, the effect that builds and destroys it, the hold while the block is selected, the refit of a vertical carousel and the arrow offset |
| `save.ts` | Returns `null` (dynamic block) |
| `render.php` | Thin bootstrap → `PostCarouselRenderer::render()` |
| `view.ts` | Frontend entry: calls `initCarousels()` from `src/carousel/view.ts` (Swiper init, newsroom thumbs sync, autoplay progress line, animations, reduced motion, keyboard focus, see §4.4) |
| `src/carousel/fitColumns.ts` | `createFittedSwiper()`: caps the column count by the container width and turns loop off where there are too few slides. Used by `view.ts` and `components/useEditorSlider.ts` (see §4.1) |
| `gridPages.tsx` | `GridSwiperWrapper` and `groupGridPages()`: group the editor's cards into Overlay Grid pages of five, like `PostCarouselRenderer::render_grid_pages()` |
| `src/carousel/carouselEffect.ts` | `resolveCarouselEffect()`: the transition effect the editor's Swiper runs with; fade, cube, flip and cards only where one post shows at a time (see §4.2) |
| `slideLayout.ts` | `slideLayout()`: what the card layout fixes about a slide (`paged` for the Overlay Grid, `stage` for the Newsroom Stage). The block passes it to the shared rules in `carouselEffect.ts`, the shared panels and the shared style builders, which never read `postLayoutMode` themselves. Mirrors `PostCarouselRenderer::slide_layout()` |
| `src/carousel/ThumbnailStrip.tsx`, `src/carousel/styles/_thumb-strip.scss` | The editor's thumbnail strip from items `{ key, image, label, meta }` (`components/NewsroomQueue.tsx` maps posts to items), and the strip styles as the `thumb-strip` mixin, included under `.gslider-post-carousel-wrapper.has-thumb-strip` |
| `styling.ts` + `styling/*` | Builds the `blockStyle` CSS string (Desktop + Tablet ≤1024px + Mobile ≤767px) |
| `inspector.tsx` + `inspector/*` | Sidebar: General / Styles / Advanced tabs |
| `preset.ts` + `presets/*` | 13 presets, listed in §3.2 (attribute override objects + selector metadata) |
| `content-order.ts` | Default card element order + `normalizeContentOrder()` |
| `transforms.ts` | Transforms to/from `core/latest-posts` and from `core/query` |
| `components/` | `PostCard`, `useEditorSlider`, `SkeletonLoader`, `EmptyPostsState`, `NewsroomQueue` (editor only) |
| `style.scss` + `styles/*` | Frontend styles per layout (`_card-base`, `_card-defaults`, `_card-classic`, `_card-overlay`, `_card-horizontal`, `_card-hero`, `_card-minimal`, `_spotlight`, `_card-newsroom`, `_card-timeline`, `_card-grid`, `_vertical-cards`). The shared partials in `src/carousel/styles/` (`_navigation-pagination`, `_play-pause`, `_thumb-strip`, `_vertical`) are mixins included with this block's wrapper |
| `classNames.ts` | `WRAPPER_CLASS` and `PAGINATION_CLASS`, passed to the shared style builders and used in the editor markup |
| `editor.scss` | Editor-only styles |
| `icon.tsx` | Block icon |
| `deprecated.ts` | Empty list. The block is rendered in PHP, so only a renamed, removed or reshaped attribute of a released version needs an entry |

### 1.2 Inspector panels — `inspector/`

Panels and helpers that any carousel block can use live in `src/carousel/inspector/` (alias `@Carousel/inspector/…`): `CarouselSettingsPanel`, `NavigationSettingsPanel`, `PaginationSettingsPanel`, `NavStylePanel`, `PaginationStylePanel`, `AdvancedTab`, `useDerivedAttributes`, `buildPresetUpdates` and `deviceIndependent`. The tabs below import them from there; the order of the panels is unchanged.

- **General tab** (`inspector/general/GeneralTab.tsx`), panels in display order: **Presets & Layout** (`LayoutModePanel`: preset picker, Card Layout select, layout-specific options), **Query Settings** (shared `@Components/query-settings-panel`), **Show / Hide Elements** (`ShowHidePanel`), **Content Order** (`ContentOrderPanel`), **Post Meta** (`MetaSettingsPanel`), **Card Settings** (`LayoutContentPanel`: height, vertical alignment, title tag, equal height, clickable card), **Read More Button** (`ReadMoreSettingsPanel`), **Carousel Settings** (`CarouselSettingsPanel`: mode, effect, columns, gap, loop, autoplay), **Navigation** (`NavigationSettingsPanel`), **Pagination** (`PaginationSettingsPanel`), **Performance & SEO** (`PerformanceSeoPanel`).
- **Styles tab** (`inspector/styles/StylesTab.tsx`): `CardStylePanel`, `ImageStylePanel`, `TitleStylePanel`, `ExcerptStylePanel`, `TaxonomyStylePanel` (categories + tags), `AuthorImageStylePanel`, `AuthorNameStylePanel`, `PostDateStylePanel`, `ReadMoreStylePanel`, `NavStylePanel`, `PaginationStylePanel`.
- **Advanced tab** (shared `AdvancedTab.tsx`): three panels, **Layout** (margin, padding, z-index, CSS ID, CSS classes), **Background**, **Border and Shadow**. There is no custom CSS control.
- The style panels use the controls in `src/components/` directly (`ResponsiveTypographyControl`, `ResponsiveSpacingControl`, `ColorControl`, `BackgroundControl`, `BoxShadowSettingsControl`, `Select2Control`, `SwitcherControl`), with each attribute name written out, the same way as the older blocks.
- `useInspectorEffects.ts`: loads Google Fonts, generates SVG icons, and keeps the `*CssStyle` spacing strings in sync with their box values for 20 spacing specs.
- `useDerivedAttributes.ts`: setter for attributes computed from others (`blockStyle`, `*CssStyle`, icon markup, `deviceType`). It skips unchanged values and marks the write as non-persistent, so it adds no undo level and does not mark the post as edited.
- `buildPresetUpdates.ts`: the attribute updates that apply a preset, shared by the editor and the Card Layout select. It takes the block's presets as its third argument.
- `deviceIndependent.ts`: `toAllDevices()` / `syncAllDevices()` for values the server reads once per request (see §5).
- Default open panels: General → `layout-presets`, Styles → `post-card`, Advanced → `layout`.

### 1.3 PHP backend — `includes/Blocks/PostCarousel/` (namespace `GSlider\Blocks\PostCarousel`)

| Class | Responsibility |
| :--- | :--- |
| `PostCarouselRenderer` | Entry point. `render()`, `build_render_context()`, the layout allowlists, and the effect and direction rules for its layouts (it tells the shared `CarouselEffect` that the Overlay Grid is paged and the Newsroom Stage is a stage). The query comes from `GSlider\Query\PostQueryBuilder`; the Swiper settings, the wrapper and the attribute sanitizers come from the shared classes below |
| `CardMarkupBuilder` | `render_card()` builds each slide: thumbnail, taxonomy badges, title, excerpt, meta, read-more, timeline node, clickable card overlay link. `build_excerpt()` is public and reused by REST |
| `NewsroomBuilder` | Turns posts into strip items (`build_queue_item()`: image, title, meta) for the newsroom headline queue and the thumbnail strip, which `ThumbStripBuilder` prints; reading time |
| `SchemaBuilder` | JSON-LD `ItemList` of `BlogPosting` items |

The carousel pieces any server-rendered carousel block can use live in `includes/Carousel/` (namespace `GSlider\Carousel`): `NavigationBuilder` (prev/next arrow buttons with an icon, a custom SVG or an image, and the pagination element, inside or outside; the pagination class is an argument), `CarouselEffect` (which effect and direction a carousel runs with, and whether it shows the thumbnail strip), `SwiperSettingsBuilder::build()` (standard, marquee and phones-only settings; the pagination class is an argument), `WrapperBuilder::build()` and `attributes()` (wrapper classes and data attributes; the wrapper class is an argument) `AttributeSanitizer` (responsive values, toggles, custom classes, colours, wrapper tags) and `ThumbStripBuilder` (a thumbnail strip from items with an image, a label and an optional meta line; the strip class and label are arguments). The Post Carousel class names are the defaults. News Ticker uses `WrapperBuilder::attributes()` and `AttributeSanitizer`.

The post query is shared with other post blocks: `includes/Query/PostQueryBuilder.php` (namespace `GSlider\Query`) has `parse_query_options()` and `build_query_args()` (standard, hand-picked or related). `PostCarouselRenderer::render()` and `BlockParser::normalize_post_carousel()` both call it.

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
| Tests | `tests/phpunit/Blocks/PostCarouselRendererTest.php`, `tests/phpunit/Blocks/PostCarousel/{CardMarkupBuilder,NewsroomBuilder,SchemaBuilder}Test.php`, `tests/phpunit/Carousel/{NavigationBuilder,CarouselEffect}Test.php`, plus coverage in `BlockParserTest`, `StyleGeneratorTest`, `DashboardControllerTest` |
| Audit tooling | `scripts/audit/`, `.agents/skills/gslider-block-audit/SKILL.md` | Read-only preview pages of any preset and browser measurements; Post Carousel is the first block with a selector profile |

---

## 2. Rendering pipeline

### 2.1 Editor (`edit.tsx`, `components/PostCard.tsx`, `components/useEditorSlider.ts`)

1. `useBlockIdGenerator` with `blockPrefix: 'gslider-post-carousel'` and `excludeKeys: [ 'deviceType' ]`, so switching the preview device does not issue a new ID.
2. A block without a `blockId` was just inserted: the values of its preset are written once to every attribute that still holds its schema default. A new block therefore looks like its preset before any control is touched, and one Undo removes it.
3. A `useEffect` on `attributes` runs `generatePostCarouselStyle()` and stores the CSS in `blockStyle` through `useDerivedAttributes` (no undo level).
4. `useSelect` reads the current post ID, post type, taxonomies, categories and tags from `core/editor`.
5. `getPostQueryArgs()` (`@Utils/getPostQueryArgs`) builds REST query args; `usePostQuery()` (`@Utils/hooks/usePostQuery`) calls `getEntityRecords('postType', type, { _embed: true, ... })`. In related-posts mode the current post type is used.
6. States:
   - loading → `SkeletonLoader` (layout-aware shimmer)
   - zero posts → `EmptyPostsState` with a **Reset filters** action when filters are active
   - posts → Swiper markup (`.gslider-newsroom-main swiper` for newsroom, otherwise `.swiper`), one `PostCard` per post
7. `useEditorSlider()` holds the refs of the slider and returns them to `edit.tsx`, which puts them on the markup. Swiper is created in a `useEffect` on the container ref, through `createFittedSwiper()` for every layout but newsroom, and destroyed with `destroy(true, true)` (also the thumbs instance for newsroom) before every re-init and on unmount.
8. Block toolbar (`BlockControls group="other"`): **Card Preset** dropdown and a **− / count / +** posts-per-page stepper (1–30).

### 2.2 Frontend (`render.php` → `PostCarouselRenderer::render()`)

1. `build_render_context()` → normalized/sanitized context.
2. `PostQueryBuilder::parse_query_options()` → sanitized options. `PostQueryBuilder::build_query_args()` → standard, hand-picked or related `WP_Query` args.
3. Results are sliced to `posts_per_page` again, because sticky posts can push the count over the limit.
4. No posts → returns an empty string.
5. Each post → `CardMarkupBuilder::render_card()` inside `.swiper-slide > .gslider-post-carousel-content-wrapper > article.gslider-post-carousel-card`.
6. Navigation and pagination are rendered inside or outside the `.swiper` (skipped in marquee mode). Newsroom adds `NewsroomBuilder::render_queue()`.
7. JSON-LD schema is appended only on real frontend requests (not admin, REST or feeds).
8. The wrapper gets `data-swiper-settings` (JSON) and, when enabled, `data-animation-settings`, `data-stagger-*` and `data-tilt-*`.

**Wrapper classes:** `gslider-post-carousel-wrapper`, `{blockId}`, `is-layout-{mode}`, `is-preset-{preset}`, `is-mode-{carouselMode}`, nav position classes, `has-autoplay-progress`, `hero-align-*`, `queue-position-*`, `is-spotlight`, `gslider-card-hover-*`, `has-pagination`, `has-equal-height`, plus the user's `globalClass`.

### 2.3 Frontend script (`view.ts`)

- Runs on `DOMContentLoaded`, once per wrapper (`data-swiper-initialized` guard; the guard is removed again if init throws).
- `applyReducedMotionSwiperSettings()` turns off autoplay and speed when `prefers-reduced-motion` is set and follows live changes.
- **Newsroom:** creates a thumbs Swiper on `.gslider-newsroom-queue` (horizontal, vertical with 4 visible from 768px) and a main Swiper forced to `slidesPerView: 1` with `thumbs`. Queue items respond to Enter/Space.
- **Others:** the Swiper is created through `createFittedSwiper()`; the same constructor is handed to `registerReducedMotionSwiper()`, so an instance re-created on a reduced-motion change is fitted too.
- Autoplay progress line: `autoplayTimeLeft` updates `.gslider-autoplay-progress-fill` with `scaleX(1 - progress)`.
- Then `applyStaggerDelays()`, `initEntranceAnimations()` and `initCardTilt()` from `@Utils/animation-utils`.

### 2.4 Styles (`styling.ts`)

`generatePostCarouselStyle()` combines builders from `styling/` and the shared `src/carousel/styling/`:

- `buildGlobalStyles.ts`: wrapper, content wrapper, desktop grid
- `buildCardMediaStyles.ts`: card, image wrapper, image tag, badge overlay, card hover animation
- `buildNavPaginationStyles.ts` (shared): arrows, bullets, fraction, progress bar; takes the wrapper class (`WRAPPER_CLASS`)
- `buildTypographyStyles.ts`: title, excerpt
- `buildMetaReadmoreStyles.ts`: taxonomy, author image and name, date, read-more, per-device visibility
- `styleHelpers.ts` (shared): helpers also used by News Ticker

Output is Desktop rules + `@media (max-width:1024px)` Tablet + `@media (max-width:767px)` Mobile, minified into `blockStyle` and printed by `StyleGenerator.php`.

---

## 3. Layout modes and presets

### 3.1 `postLayoutMode` (8)

`classic` · `overlay` · `horizontal` · `hero` · `minimal` · `newsroom` · `timeline` · `grid`

Mode-specific attributes:

| Mode | Attributes (default) |
| :--- | :--- |
| hero | `heroHeightDesktop/Tablet/Mobile` (520/420/400), `heroContentAlignment` (`bottom-left` \| `center` \| `bottom-center`) |
| overlay | `overlayGradientScrim` (black, 0.88 at the bottom to 0.2 at the top), `overlayScrimHeight` (75). The scrim is the background of the content area, so the text always sits on it |
| horizontal | `horizontalMediaWidth` (45), `horizontalMediaPosition` (`left` \| `right`) |
| newsroom | `newsroomMainWidth` (65), `newsroomQueuePosition` (`right` \| `left`) |
| timeline | `timelineStemColor`, `timelineStemThickness` (2), `timelineDotSize` (16), `timelineDotColor`, `timelineDatePosition` (`above` \| `below`). The rail shows the post date, so the meta row leaves the date out unless `dateFormat` is `relative` |
| grid | `gridTileGap` (16 / 12 / 10 px), `gridPageShape` (`1-4` default, `1-3`, `1-2`, `2`; every preset sets `1-4`). Each slide is a page of posts in that shape: one large tile with four small ones (two rows), with three small ones stacked beside it (three rows, 2:1 page), with two small ones, or two large tiles of equal width; the wrapper carries `is-grid-shape-{shape}`. In the default shape, a page holds up to five posts: one large tile (two rows high) and four small ones. Pages carry `has-{n}-posts`, so a last page with one to four posts has no empty cells. Below a 680px wide slide (container query, so also in the content column) the large tile sits on top and the small tiles go two by two. Small tiles show the categories, title (three lines at most) and date only. Columns, marquee, the desktop grid mode and spotlight do not apply: the server and the editor show one page per view, and fade is always allowed. Tiles use the overlay surface and its scrim settings. Switching to the grid (preset picker, toolbar or Card Layout select) rounds a post count that would leave one tile on the last page (6, 11, 16, 21, 26) up to a full page (`gridPostCountUpdates()` in `gridPages.tsx`); hand-picked posts are left alone |
| any (spotlight) | `enableSpotlight` (false), `spotlightScaleSide` (0.92), `spotlightOpacitySide` (0.65). Spotlight sets `centeredSlides` and allows fractional `slidesPerView` |

**Switching the layout by hand.** Presets are designed for one of two surfaces: the card itself (`classic`, `horizontal`, `minimal`, `newsroom`, `timeline`) or the photo under a dark scrim (`overlay`, `hero`, `grid`). The Card Layout select writes only `postLayoutMode` when the surface stays the same, so custom colours survive. When the change crosses surfaces it also applies the preset designed for the chosen layout, in the same edit, because the previous colours would be unreadable.

Card body DOM: `classic` and `minimal` keep the thumbnail where it sits in `contentOrder`. All other modes put the thumbnail first and every other element inside `.gslider-post-carousel-body`.

### 3.2 Presets — `presetStyle` (13)

| Value | Label | Layout mode | Description |
| :--- | :--- | :--- | :--- |
| `classic-card` *(default)* | Classic Card | classic | 16:9 media on top, floating category badge, CTA aligned to the bottom |
| `modern-overlay` | Modern Overlay | overlay | Full-bleed media, dark gradient scrim, frosted pills, white text |
| `editorial-split` | Editorial Split | horizontal | Text beside an image on the right, warm paper card with a rose accent, two cards per row on desktop, stacks on mobile |
| `cinematic-hero` | Cinematic Hero | hero | Full-width hero with responsive height, frosted scrim, pill CTA, fade transition. The one preset that plays on its own: autoplay every 6 s with the progress line, pause on hover and the play/pause button |
| `minimal-typo` | Minimal Typographic | minimal | Uppercase eyebrow labels, serif headline, underline-link CTA |
| `spotlight-center` | Centered Spotlight | classic + spotlight | Light card with an indigo accent; active slide at full size, side slides scaled down (`spotlightScaleSide`) and dimmed |
| `newsroom-stage` | Newsroom Stage | newsroom | Featured slider synced with a headline playlist (Swiper Thumbs), fade transition |
| `changelog-timeline` | Changelog Timeline | timeline | Horizontal milestone rail with stems and date nodes |
| `overlay-grid` | Overlay Grid | grid | Pages of one large and four small photo tiles over a dark scrim; small tiles show the title and date |
| `marquee-row` | Marquee Row | classic, marquee mode | Compact cards (4 / 3 / 1 per view) on a light card with a teal accent that scroll without stopping at 7000 ms per card; pauses on hover and with the play/pause button |
| `split-hero` | Split Hero | horizontal | One post per view on every device: image on the left half, a 32 / 26 / 22 px headline and the excerpt on the right, blue accent, fade transition; the text stays together in the middle beside the image, and the image stacks above it on phones |
| `coverflow` | Coverflow | classic + spotlight, coverflow effect | Three cards (3 / 2 / 1) with the middle one in front and the side cards turned away in 3D; spotlight softened to 0.96 scale and 0.8 opacity, without Swiper's grey shading; amber accent |
| `responsive-grid` | Responsive Grid | classic, desktop grid mode (`mobile-only`) | The queried posts (6 by default) in a card grid on desktop (`desktopGridColumns`, 3 by default) that becomes a swipeable carousel below 1025px (2 / 1.2 per view, so the next card peeks out on phones); white card with dark titles and a violet accent on the badges and button |

The preset picker and the toolbar "Card Preset" menu list them in the order of `POST_CAROUSEL_PRESETS`: Classic Card, Cinematic Hero, Modern Overlay, Editorial Split, Split Hero, Coverflow, Newsroom Stage, Overlay Grid, Centered Spotlight, Marquee Row, Minimal Typographic, Changelog Timeline, Responsive Grid. The default comes first, the two most common shapes (card carousel and one-post hero) fill the first row, and look-alike presets never sit next to or above each other. Responsive Grid comes last, alone in the seventh row, so the first twelve keep their places.

Each preset file exports `{ value, label, description, ... }` and a `*Styles` attribute-override object. All preset objects carry the same set of keys, so applying one preset after another leaves nothing of the first behind; `npm run mcp:test` fails when a preset lacks a key the others set or sets a key that is not an attribute. Besides layout and styling, presets set the carousel mode (`carouselMode`, `marqueeSpeed`), playback (`autoplay`, `autoplayDelay`, `pauseOnHover`, `showAutoplayProgress`) and `paginationType`, so a preset can turn these on and the next preset turns them back off. `presetStyles` (slug → overrides) is also consumed by the MCP schema extractor and by `scripts/audit/preview.js`.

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
| `autoplay` / `autoplayDelay` | false / 5000 | Delay in ms, per device |
| `pauseOnHover` | true | Autoplay also pauses on hover when card tilt or a card hover animation is on |
| `stopOnLastSlide`, `reverseDirection` | false | |
| `infiniteLoop` / `allowTouchMove` | true / true | Loop is applied per breakpoint, see §4.1 |
| `carouselEffect` | `slide` | `slide` \| `coverflow` \| `fade` \| `cube` \| `flip` \| `cards`. Fade, cube, flip and cards need one post per view, see §4.2 |
| `carouselDirection` / `carouselVerticalHeight` | `horizontal` / empty | `horizontal` \| `vertical`; height in px per device, empty fits the tallest card. See §4.3 |
| `mousewheelControl` / `keyboardNavigation` | false / false | Keyboard: `onlyInViewport: true` |
| `showNavigation` / `showPagination` | D true, T true, M false / true on all | Toggled per breakpoint. Outside arrows are hidden where navigation is off |
| `paginationType` | `bullets` | `bullets` \| `fraction` \| `progressbar`; `dynamicBullets` only for bullets |
| `paginationPositionType` / `navigationArrowPositionType` | `outside` | `inside` \| `outside`. Outside arrows reserve `navigationArrowPositionOutsidePadding` (56 / 56 / 40px) on each side of the wrapper |
| `navigationArrowPosition` | `center` | 7 positions; `navigationArrowDirection` row/column variants |
| `showAutoplayProgress` | false | `autoplayProgressPosition` top/bottom, color, height (4) |
| `enableLazyLoad` | false | Performance & SEO panel |

### 4.1 Columns and loop follow the container

Swiper's breakpoints are keyed on the viewport so they match the Desktop / Tablet / Mobile styles, but the block is often much narrower than the viewport (a content column, a Columns block, a sidebar). `fitColumns.ts` adjusts the settings before the Swiper is created and again whenever its container resizes:

- **Columns:** from the 768px breakpoint up, the column count is capped so a card keeps at least 200px (380px in the `horizontal` layout). On phones the Mobile setting is used as it is. The author's setting is not changed; it applies again as soon as the container is wide enough.
- **Loop:** Swiper can loop only with one slide more than it shows. On a breakpoint without enough slides, loop is turned off and `rewind` is used instead, which keeps the post order and avoids Swiper's loop warning.
- **Locked arrows:** when every slide is in view, Swiper locks the arrows and the block hides them.

The `mobile-only` desktop grid applies the same 200px / 380px minimum in CSS.

### 4.2 Fade, cube, flip and cards

Swiper's fade, cube, flip and cards effects stack the slides and show one at a time, and `effect` cannot change per breakpoint. They are therefore used only when the carousel shows one post per view:

- `carouselMode` is `carousel` (not `marquee` or `mobile-only`) and spotlight is off, and
- `carouselPerColumn` is 1 on Desktop, Tablet and Mobile, or the layout is `newsroom`, whose featured slider always shows one post, or `grid`, whose slide is one page.

In every other case the block slides, and the inspector says so under the Transition Effect control. An unknown stored value also resolves to `slide`. The rule lives in `carouselEffect.ts` (`resolveCarouselEffect()`, editor canvas) and in `GSlider\Carousel\CarouselEffect::resolve_effect()`, which `PostCarouselRenderer::resolve_carousel_effect()` calls with its layout (front end and REST `swiperConfig`); keep the two in step. With fade, `fadeEffect.crossFade` is on, so the outgoing card does not show through the transparent parts of the incoming one. The cards effect stacks the next cards right behind the active one, so it needs an opaque card background (every card preset sets one); a transparent card lets the cards behind show through.

The option list is `CARD_CAROUSEL_EFFECT_OPTIONS` in `src/constants/index.tsx`. The shared `CAROUSEL_EFFECT_OPTIONS` of the other blocks does not offer fade.

### 4.3 Vertical direction

`carouselDirection: 'vertical'` makes the carousel move up and down. It applies only to the `carousel` mode without spotlight, in a card layout (not `newsroom` or `grid`), with the `slide` or `fade` effect; anything else stays horizontal and the inspector says why. The rule lives in `resolveCarouselDirection()` (`carouselEffect.ts`) and `GSlider\Carousel\CarouselEffect::resolve_direction()`, which `PostCarouselRenderer::resolve_carousel_direction()` calls with its layout (front end and REST `swiperConfig`); keep the two in step. A vertical carousel gets the `is-direction-vertical` wrapper class and `direction: 'vertical'` in its Swiper settings.

- **Posts in view:** `carouselPerColumn` counts rows, and the width-based column cap of §4.1 is skipped.
- **Height:** with `carouselVerticalHeight` empty, `fitColumns.ts` measures every slide at its natural height and sizes the container for `slidesPerView` of the tallest, so no card is cut. A height set per device reaches the stylesheet as `--gslider-vertical-height`; a stacked image then shrinks to fit (down to 64px), and the height is raised only when the text of the cards would not fit. The height is fitted again on resize and after web fonts load.
- **Controls:** the arrows turn to point up and down. With the `center` arrow position, the previous arrow sits above the slides and the next arrow below them, both centred across the carousel, so a tall carousel never pushes them out of view; `outside` keeps room above and below the slides (`navigationArrowPositionOutsidePadding`) instead of at the sides, and the image-centre offset of `arrowPosition.ts` does not apply. Bullets stay in a row under the slides, dynamic bullets are off, and the progress bar stays horizontal (`progressbarOpposite`), so the pagination settings mean the same as in a horizontal carousel. With keyboard navigation on, the up and down keys move the carousel.


### 4.4 Keyboard and screen readers

These rules live in the shared front-end code in `src/carousel/`, so every block that starts its carousels with `initCarousels()` gets them. News Ticker has its own runtime (`ticker.ts`), which already holds on focus and lets only the headline in view take focus.

- **Pause on focus:** autoplay, and the marquee, stop while keyboard focus is inside the block (`focusHold.ts`). They start again when focus leaves, unless the visitor pressed the pause button. Pressing play starts them at once, even while focus stays on the button. Only focus the browser shows as keyboard focus (`:focus-visible`) holds them, so a mouse click on an arrow does not. The marquee stops where it is instead of finishing its current slide. The play/pause button and the focus hold share one control per carousel (`motionControl.ts`), so neither restarts motion the other still holds. Under reduced motion nothing moves, so nothing is held.
- **Tab order:** the play/pause button comes before the slides. Links and buttons in slides that are less than half in view get `tabindex="-1"`. Their own value is kept in `data-gslider-tabindex` and put back when the slide comes into view: after each transition, on resize, and when keyboard focus stops a marquee. With the `fade`, `cube`, `flip` and `cards` effects, only the active slide counts as in view. Slides are not made `inert`, so a card that peeks in at the edge stays clickable with the mouse and readable by a screen reader, and nothing shifts. An element the markup already keeps out of the tab order, such as the image link next to a linked title, stays out.
- **What Swiper adds at run time** (Swiper 11.2.6, checked in Chrome on the front end):
    - each slide gets `role="group"` and `aria-label="1 / 6"` (position / count);
    - the slide wrapper gets `aria-live="off"` while autoplay runs, and `aria-live="polite"` otherwise, so a screen reader announces slides changed by the arrows or pagination but not those changed by autoplay;
    - no `aria-roledescription` is set.

---

## 5. Query

Shared attributes from `@Components/query-settings-panel/query-attributes`:

`postType` (post), `postsPerPage` (6 on every device), `includePosts` (comma-separated IDs, see below), `categories` + `categoryFilterType`, `tags` + `tagFilterType`, `authors` + `authorFilterType`, `excludePosts` (comma-separated IDs), `offset`, `orderBy` (date), `order` (desc), `searchQuery`, `stickyPosts` (`include` \| `exclude` \| `only`), `taxonomyQuery` + `taxonomyFilterTypes` (custom taxonomies), `metaKey` / `metaValue` / `metaCompare`, `dateRange` (any), `excludeCurrentPost`.

Block-specific: `useRelatedPostsQuery` (false), `relatedPostsTaxonomy` (`category` \| `post_tag` \| `both`).

**Server-side rules (`PostQueryBuilder::parse_query_options()`):**

- `postsPerPage` is clamped to **1–30**; `offset` is clamped to **0–100**.
- The server renders the query once per request and reads the **Desktop** value of `postsPerPage` and `offset`. The inspector and the toolbar stepper therefore write the same value to all three device keys (`deviceIndependent.ts`), so the canvas and the frontend agree. The title and excerpt length limits work the same way.
- `orderBy` is allowlisted (`date, title, name, id→ID, author, modified, relevance, rand, comment_count, menu_order, meta_value, meta_value_num, post__in`). Meta ordering falls back to `date` when there is no meta key or in related mode.
- `metaCompare` is allowlisted (`= != > >= < <= LIKE, NOT LIKE, EXISTS, NOT EXISTS`).
- `post_status: publish`, `no_found_rows: true`. The post type must exist and be viewable (`resolve_post_type`).
- **WooCommerce products:** with the `product` post type and WooCommerce active, every mode (filters, related, picked) keeps to the products the shop lists. WooCommerce's catalog rules (`WC()->query->get_tax_query()`) leave out products whose catalog visibility is Hidden or Search results only, and sold-out products when the store hides them (`PostQueryBuilder::with_product_visibility()`). The block's own tax query stays in a group of its own, so the OR of related posts still holds. The editor asks the products route for the same with `gslider_catalog=1`.
- **Related mode:** matches the current post's categories and/or tags (`OR` when both are used) and always excludes the current post. When the post has no matching terms it uses `post__in: [0]`, which returns nothing instead of all posts. Where there is no post to relate to, the block runs its normal query with its own filters, as if the setting were off: on a page or another type without the chosen taxonomy, on the blog page, an archive or a search outside their loop, and on a 404 page (`can_relate_posts()` in PHP, `canRelatePosts()` in `src/utils/relatedPosts.ts`). In the editor this covers pages and templates, and the Query Settings panel says so. The News Ticker follows the same rule.
- **Hand-picked posts:** when `includePosts` holds at least one valid ID and Related Posts mode is off, the block shows exactly those posts (`post__in`), at most 30, as many as were picked (`postsPerPage` does not apply), published and of `postType`. The taxonomy, author, date, meta, search, offset, exclude and sticky filters do not apply and the Query Settings panel hides them, together with the posts count and the toolbar stepper. `excludeCurrentPost` still removes the current post; if nothing is left the query uses `post__in: [0]`. IDs are read in their first-seen order without duplicates; text, negative, zero and decimal values are dropped (`parse_post_ids()` in PHP, `parsePostIds()` in `src/utils/getPostQueryArgs.ts`). Order By offers **Selected Order** (`post__in`, REST `orderby=include`) while posts are picked, and picking the first post switches a date, relevance or custom field order to it; `relevance` and `meta_value*` fall back to `date`. Without picked posts `post__in` falls back to `date`. Changing the post type clears the picks. Related Posts mode ignores them.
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

## 9. Transforms (`transforms.ts`)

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
- **One default, every place.** A default can live in the attribute schema, an inspector fallback, `edit.tsx`, a `styling/` fallback, the PHP render context, a `var( --x, fallback )` in SCSS and every preset. Change them together.
- **Keep `setAttributes( { key: value } )` inside a control** that has `options={ … }`: the MCP schema extractor reads the attribute's allowed values from it.
- After changing attributes, presets or `styling/`, run `npm run mcp:build && npm run defaults:generate && npm run mcp:test`, in that order, and commit what they change.
- For any visible change follow the `gslider-block-audit` skill: preview pages from `scripts/audit/preview.js`, measured at 1440, 820 and 390px, at wide alignment and in the content column, left-to-right and right-to-left.
