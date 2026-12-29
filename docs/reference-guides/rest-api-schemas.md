# REST API Schemas & Endpoints Reference

This document provides exhaustive technical specifications, JSON schema definitions, and authentication requirements for GSlider Blocks' decoupled REST API endpoints.

---

## 🧭 Endpoints Overview

| Endpoint | Method | Capabilities / Auth | Purpose |
| :--- | :---: | :--- | :--- |
| `/wp-json/gslider/v1/blocks/{id}` | `GET` | Public for published posts; `read_post` for drafts/private | Fetches all parsed sliders for a single post/page. |
| `/wp-json/wp/v2/pages/{id}` | `GET` | Core WordPress permissions | Core page endpoint with embedded `gslider_blocks` field. |
| `/wp-json/wp/v2/posts/{id}` | `GET` | Core WordPress permissions | Core post endpoint with embedded `gslider_blocks` field. |

---

## 📌 Endpoint: `GET /wp-json/gslider/v1/blocks/{id}`

### URL Parameters

| Parameter | Type | Required | Description | Validation |
| :--- | :---: | :---: | :--- | :--- |
| `id` | `integer` | **Yes** | WordPress post, page, or custom post type ID. | Must be numeric and `> 0`. Sanitized via `absint`. |

---

### Permissions & Authentication Matrix

| Post Status | Post Type | Authentication Required? | Capability Required | Error Response |
| :--- | :--- | :---: | :--- | :--- |
| `publish` | Public (`post`, `page`) | **No** | None (Public access) | N/A |
| `publish` (password-protected) | Any | **Yes** (Cookie) | Valid password cookie | `403 rest_cannot_read_post` |
| `draft`, `pending`, `auto-draft` | Any | **Yes** (JWT/App Password) | `read_post` | `401 rest_cannot_read_post` |
| `private` | Any | **Yes** (JWT/App Password) | `read_post` | `401 rest_cannot_read_post` |
| Non-existent ID | Any | N/A | None | `404 rest_post_invalid_id` |

---

### Response JSON Schema

```json
{
  "$schema": "http://json-schema.org/draft-04/schema#",
  "title": "gslider_blocks",
  "type": "object",
  "properties": {
    "post_id": {
      "type": "integer",
      "description": "The ID of the queried post.",
      "readonly": true
    },
    "post_title": {
      "type": "string",
      "description": "The title of the queried post.",
      "readonly": true
    },
    "total_sliders": {
      "type": "integer",
      "description": "The total number of GSlider blocks on this post.",
      "readonly": true
    },
    "blocks": {
      "type": "array",
      "description": "List of parsed GSlider blocks.",
      "readonly": true,
      "items": {
        "type": "object",
        "properties": {
          "blockId": {
            "type": "string",
            "description": "Unique scoped CSS identifier (e.g., 'gslider-a1b2c3d4')."
          },
          "blockName": {
            "type": "string",
            "description": "Canonical Gutenberg block name (e.g., 'gslider-blocks/image-slider')."
          },
          "sliderType": {
            "type": "string",
            "description": "Block name without its namespace (e.g., 'image-slider', 'before-after'). The layout mode of a block that has one is in 'attrs.sliderType'."
          },
          "totalSlides": {
            "type": "integer",
            "description": "Total count of slides in this block instance."
          },
          "swiperConfig": {
            "type": "object",
            "description": "Pre-parsed Swiper.js options ready for frontend initialization. An empty object for Before/After, which is not a slider."
          },
          "css": {
            "type": "string",
            "description": "Sanitized scoped CSS string compiled from styling.js."
          },
          "slides": {
            "type": "array",
            "description": "Normalized slide items array (images, titles, descriptions, etc.). For Flexi Content, items include 'id', 'blockName', 'innerHtml', 'css' (the slide's own CSS plus its nested blocks' CSS), and 'innerBlocks'."
          },
          "attrs": {
            "type": "object",
            "description": "Complete block attributes dictionary with default values backfilled. Strings are sanitized by key: URLs with esc_url_raw(), rich text slide fields with wp_kses_post(), every other string with sanitize_text_field()."
          }
        }
      }
    }
  }
}
```

---

### `swiperConfig` Specification Table

Every block instance except Before/After, whose `swiperConfig` is an empty object, returns server-compiled Swiper.js options in `blocks[i].swiperConfig`:

| Property | Type | Default | Description |
| :--- | :---: | :---: | :--- |
| `loop` | `boolean` | `true` | Enables continuous loop mode (`infiniteLoop`). |
| `speed` | `integer` | `800` | Transition duration in milliseconds (`speed.Desktop`). |
| `slidesPerView` | `number \| string` | `1` (or `'auto'`) | Number of visible slides per view (only present in `'carousel'` mode). |
| `spaceBetween` | `integer` | `20` | Gap between slides in pixels (`carouselGap.Desktop`). |
| `effect` | `string` | `'slide'` | Swiper transition effect (`slide`, `fade`, `coverflow`, `flip`, `cube`, `cards`, `creative`, `ring`). |
| `autoplay` | `object \| false` | `false` | Autoplay configuration object (`{ delay, disableOnInteraction: false }`) or `false`. |
| `navigation` | `boolean` | `true` | Whether previous/next arrow navigation is enabled. |
| `pagination` | `object \| false` | `{ clickable: true, type: 'bullets' }` | Pagination bullet/fraction config, or `false` if disabled. |
| `allowTouchMove` | `boolean` | `true` | Allows dragging and touch swipe interactions. |
| `keyboard` | `object \| false` | `{ enabled: true, onlyInViewport: true, pageUpDown: false }` | Keyboard arrow navigation config. |
| `autoHeight` | `boolean` | `false` | Whether slider automatically adapts its container height. |
| `direction` | `string` | not set | `'vertical'` when the slides move up and down. |
| `breakpoints` | `object` | | Options by screen width in pixels (`0`, `768`, `1025`). An Image Slider that is vertical on some devices only has a `direction` in each of them. |

#### Image Slider with the effect `ring`

`ring` is not an effect of Swiper. The Image Slider sets the slides in a circle with its own script, which is not part of the REST response. Without such a script, give Swiper `effect: 'slide'`, and the slides move as a row:

```js
const options =
	swiperConfig.effect === 'ring'
		? { ...swiperConfig, effect: 'slide', centeredSlides: true }
		: swiperConfig;
```

#### Image Slider with a direction for each device

Swiper reads `direction` once when it starts, before it looks at a breakpoint. Where the breakpoints have a `direction`, give Swiper the one of the current screen, or a right-to-left page moves the wrong way:

```js
const { breakpoints = {} } = swiperConfig;
const width = Object.keys( breakpoints )
	.map( Number )
	.filter( ( min ) => min <= window.innerWidth )
	.sort( ( a, b ) => b - a )[ 0 ];
const direction = breakpoints[ width ]?.direction;

const options = direction
	? {
			...swiperConfig,
			direction,
			pagination: {
				...swiperConfig.pagination,
				progressbarOpposite: direction === 'vertical',
			},
	  }
	: swiperConfig;
```

Swiper changes the direction itself when the screen gets another breakpoint. The class of a progress bar stays as it was: start the slider again with the new options, or toggle `swiper-pagination-progressbar-opposite` in the `changeDirection` event.

---

### `slides` Specification Table (Flexi Content REST Output)

For block-based sliders such as `gslider-blocks/flexi-content`, each element in `blocks[i].slides` represents an individual slide container with the following properties:

| Property | Type | Description |
| :--- | :---: | :--- |
| `id` | `string` | Slide identifier: the slide's sanitized block ID, or a `slide-<N>` fallback (e.g. `'slide-1'`) when no block ID is set. Not guaranteed to be unique. |
| `blockName` | `string` | Canonical block name of the slide item (e.g. `'gslider-blocks/flexi-content-item'`). |
| `innerHtml` | `string` | Fully rendered HTML markup of the slide. For backward compatibility, the slide's scoped `<style>` tags are also retained inside `innerHtml`. |
| `css` | `string` | The slide's own scoped CSS plus its nested blocks' CSS. Headless consumers can apply this CSS directly without having to parse `innerHtml`. |
| `innerBlocks` | `array` | Nested Gutenberg block nodes contained within this slide. The `attrs` of every node are sanitized like the block's own `attrs`; `innerHTML` and `innerContent` are the saved markup. |

---

### `slides` Specification Table (Before/After REST Output)

For `gslider-blocks/before-after`, each element in `blocks[i].slides` is one comparison with both images. A comparison with a missing image is left out here and stays in `attrs.items`. The page shows the first one.

| Property | Type | Description |
| :--- | :---: | :--- |
| `id` | `string` | Identifier of the comparison, a short random string. |
| `beforeId`, `afterId` | `integer` | Attachment ID as stored, `0` for an image by address. |
| `beforeUrl`, `afterUrl` | `string` | Address of the image, as the page shows it. |
| `beforeAlt`, `afterAlt` | `string` | Alt text, as the page shows it: the text of the comparison, or the one of the media library. |

---

## 📌 Core Field: `gslider_blocks`

When fetching standard WordPress post or page endpoints:

```http
GET /wp-json/wp/v2/posts/123
GET /wp-json/wp/v2/pages/123
```

The response includes the `gslider_blocks` field containing the exact same `blocks` array as documented above:

```json
{
  "id": 123,
  "slug": "sample-page",
  "status": "publish",
  "title": { "rendered": "Sample Page" },
  "gslider_blocks": [
    {
      "blockId": "gslider-1a2b3c4d",
      "blockName": "gslider-blocks/base",
      "sliderType": "base",
      "totalSlides": 3,
      "swiperConfig": { ... },
      "css": "...",
      "slides": [ ... ],
      "attrs": { ... }
    }
  ]
}
```

> [!NOTE]
> If a post contains zero GSlider blocks or is password-protected without a valid cookie, `gslider_blocks` returns an empty array (`[]`).
