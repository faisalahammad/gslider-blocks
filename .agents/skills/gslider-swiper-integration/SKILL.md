---
name: gslider-swiper-integration
description: >-
  Use this skill when configuring Swiper.js behavior, carousel/slider settings, transitions,
  touch navigation, breakpoints, pagination, custom navigation arrows, or debugging Swiper in editor and frontend.
---

# GSlider Swiper.js Integration Skill

This skill documents how **Swiper.js** is integrated into **GSlider Blocks** across both the WordPress Gutenberg Block Editor and the frontend runtime.

---

## 🏗️ Architecture: Editor vs Frontend

### 1. Gutenberg Editor Environment (`edit.js`)
- Swiper is loaded globally in the editor via `FrontendAssets.php` (`swiper-bundle.min.js`).
- Swiper is managed via React `useRef` and `useEffect`.
- On every attribute update (autoplay, effects, speed, slidesPerView), the old Swiper instance is explicitly destroyed (`destroy(true, true)`) and re-created to provide live, reactive editor previews.
- **Pagination Clear Rule**: Always clear pagination container HTML (`ref.current.innerHTML = ''`) before re-initializing to avoid duplicate or ghost pagination bullets.

### 2. Frontend Runtime (`save.js` + `view.js`)
- `save.js` serializes all Swiper options into a data attribute: `data-swiper-settings='{"effect":"slide",...}'`.
- `view.js` runs on `DOMContentLoaded` and hooks into `wp.hooks.addAction('blocks.blockRendered', ...)` to initialize Swiper with parsed settings on matching wrapper elements.

---

## ⚙️ Swiper Settings Matrix

### Standard Swiper Config Object
```javascript
const swiperSettings = {
    // 1. Effects
    effect: sliderType === 'carousel' ? carouselEffect : slideEffect,
    // Supported effects: 'slide' | 'fade' | 'coverflow' | 'flip' | 'cards' | 'creative'

    // 2. Responsive Breakpoints (Desktop, Tablet, Mobile)
    breakpoints: {
        0: {
            slidesPerView: carouselPerColumn?.Mobile || 1,
            spaceBetween: carouselPerColumnGap?.Mobile || 0,
            speed: speed?.Mobile || 800,
            autoplay: autoplay ? { delay: autoplayDelay?.Mobile || 3000 } : false,
            navigation: { enabled: !!showNavigation?.Mobile },
            pagination: { enabled: !!showPagination?.Mobile },
        },
        768: {
            slidesPerView: carouselPerColumn?.Tablet || 2,
            spaceBetween: carouselPerColumnGap?.Tablet || 20,
            speed: speed?.Tablet || 800,
            autoplay: autoplay ? { delay: autoplayDelay?.Tablet || 3000 } : false,
            navigation: { enabled: !!showNavigation?.Tablet },
            pagination: { enabled: !!showPagination?.Tablet },
        },
        1025: {
            slidesPerView: carouselPerColumn?.Desktop || 3,
            spaceBetween: carouselPerColumnGap?.Desktop || 30,
            speed: speed?.Desktop || 800,
            autoplay: autoplay ? { delay: autoplayDelay?.Desktop || 3000 } : false,
            navigation: { enabled: !!showNavigation?.Desktop },
            pagination: { enabled: !!showPagination?.Desktop },
        },
    },

    // 3. Playback & Loops
    loop: infiniteLoop,
    autoplay: autoplay
        ? {
            delay: autoplayDelay?.[deviceType] || 3000,
            pauseOnMouseEnter: pauseOnHover,
            disableOnInteraction: false,
            stopOnLastSlide: stopOnLastSlide,
            reverseDirection: reverseDirection,
        }
        : false,

    // 4. Dimensions & Layout
    ...(layoutHeightSwitcher === 'adapt' && { autoHeight: true }),
    allowTouchMove: allowTouchMove,
    mousewheel: mousewheelControl,
    keyboard: keyboardNavigation ? { enabled: true, onlyInViewport: true } : false,

    // 5. Navigation Arrows
    navigation: showNavigation?.[deviceType]
        ? {
            prevEl: prevRef.current,
            nextEl: nextRef.current,
        }
        : false,

    // 6. Pagination
    pagination: showPagination?.[deviceType]
        ? {
            el: paginationPositionType === 'outside'
                ? paginationOutsideRef.current
                : paginationInsideRef.current,
            type: paginationType, // 'bullets' | 'fraction' | 'progressbar'
            dynamicBullets: paginationType === 'bullets' ? dynamicBullets : false,
            clickable: true,
        }
        : false,
};
```

---

## 📋 Common Patterns & Troubleshooting

1. **Destroy Before Recreate**:
   ```javascript
   if (swiperInstanceRef.current) {
       swiperInstanceRef.current.destroy(true, true);
       swiperInstanceRef.current = null;
   }
   ```
2. **Outside vs Inside Navigation / Pagination**:
   - `paginationPositionType === 'outside'`: Place the pagination `div` outside the `.swiper` container but inside the `.gslider-wrapper`.
   - `paginationPositionType === 'inside'`: Place the pagination `div` inside the `.swiper` container.
3. **Lightbox**:
   - Open it in `view.js` through `bindSliderLightbox()` of `src/carousel/lightbox.ts` (alias `@Carousel/lightbox`). The block passes its selectors, functions and options, and `getMotionControl()` of `src/carousel/motionControl.ts`, so that the slider waits while the lightbox is open. `src/blocks/image-slider/lightbox.ts` and, without settings for the lightbox, `src/blocks/flexi-content/lightbox.js` are examples.
   - The slider behind stands still. It can be seen around the lightbox, so never move it in `onChange`. Move it once, without an animation, in `onBeforeClose`, before the link gets the focus: a loop moves the slides in the page, and a link that is moved loses the focus. Leave it where it is when the last item is the first one. `keepSlide()` of `src/carousel/lightboxSlide.ts` does this and the next point. `onClose` does the same for a dialog that a script took away.
   - Swiper moves to the slide of a link that gets the focus (`a11y.scrollOnFocus`), also when the slide is in view next to others. Switch that off in `onOpen` and back on in `onClose`.
   - A block with video slides calls `pauseAllEmbedVideos()` of `src/carousel/embedVideo.ts` in `onOpen`: nobody can see or stop a video behind the lightbox. It also starts autoplay that the video had stopped. The caller holds it from there until the close, so it neither runs behind the lightbox nor stays off after it.
   - Options of the Image Slider: `idle` and `thumbnails` are on and `slideshow` is off. The row of thumbnails is open from 768px wide on (`thumbnailsOpen`, asked at each click); the library keeps it closed in a window lower than 480px and leaves it out for one item. #1501 makes these settings.
   - Keep `scrollLock: 'contain'`. With `'root'` a classic scrollbar goes away, `100vw` gets another width, and a theme that uses it changes its layout at open and close. `tests/e2e/specs/lightbox-scrollbar.spec.js` checks this.
   - A thumbnail is the image the slide already shows, also behind the placeholder of a script that loads images late. `linkToItem()` reads it; never pass the large file as `thumb`.
   - Never read `window.ZenLightbox` in a block: `getLightboxLibrary()` does that. Without the library on the page, a click on a link stays as it is.
   - Links that old content saved carry `data-fslightbox`. In an Image Slider its value is the block's ID, and some old sliders have none, so it is not a safe group name. `collectItems()` reads the links of one wrapper instead. Never write this attribute in new markup.
   - Loading the files is PHP's part, see `gslider-php-backend`.
4. **Columns Follow the Container**:
   - Breakpoints stay keyed on the viewport (`0`, `768`, `1025`) so they match the device styles, but the column count is capped by what the Swiper container can hold. Post Carousel creates its Swiper through `createFittedSwiper()` in `src/carousel/fitColumns.ts` (alias `@Carousel/fitColumns`): a card keeps at least 200px (380px where image and text sit side by side), from the tablet breakpoint up, in `src/carousel/view.ts` and in `components/useEditorSlider.ts` alike (#886).
   - To change `slidesPerView` on a live instance, do not destroy and recreate it. On Swiper's `beforeResize` event write the new value into `swiper.params.breakpoints[ key ]` and set `swiper.currentBreakpoint = undefined`; Swiper applies its breakpoints right after that event and rebuilds the loop itself when the count changed.
5. **Outside Arrows and Disabled Navigation**:
   - Swiper puts `swiper-navigation-disabled` on the `.swiper` element only. Arrows rendered outside `.swiper` are not its descendants, so they stay visible on a device where navigation is off unless a rule on the wrapper hides them, for example `.wrapper:has( .swiper.swiper-navigation-disabled ) .swiper-button-next` (#858).
6. **Measuring in a Background Tab**:
   - A page in a hidden tab does not advance CSS transitions. A computed style read after a change then returns the value the transition started from. Finish running animations (`document.getAnimations().forEach( ( a ) => a.finish() )`) before reading, or the check reports the previous state.
