# Before/After Block Reference

`gslider-blocks/before-after` shows two pictures of the same thing on top of each other, before and after, with a divider the visitor moves. It has a label on each side and a handle on the divider.

The block is dynamic: `save` returns `null` and `render.php` calls `BeforeAfterRenderer::render()`. It loads the slider library only for several cases in a carousel: `block.json` does not name the Swiper handle in `viewScript`.

The block is in the inserter, unless it is switched off in the dashboard. Its preview shows two sample pictures from `assets/images/patterns/`.

## 1. Files

| File | Responsibility |
| :--- | :--- |
| `src/blocks/before-after/block.json` | Name, supports, view script and `render.php` |
| `src/blocks/before-after/index.ts` | Registers the block |
| `src/blocks/before-after/icon.tsx` | Icon of the block |
| `src/blocks/before-after/types.ts` | Types of the attributes, of a comparison and of the props |
| `src/blocks/before-after/attributes.ts` | `blockId`, `deviceType`, `blockStyle`, `preview`, the attributes in `attributes/` and the shared global attributes |
| `src/blocks/before-after/attributes/itemsAttributes.ts` | The attribute `items` and the keys of a comparison |
| `src/blocks/before-after/items.ts` | `completeItem()` gives a comparison every key; `setImage()` sets or removes one image; `addItem()`, `duplicateItem()`, `removeItem()`, `moveItem()` and `reorderItems()` change the list |
| `src/blocks/before-after/edit.tsx` | Canvas: the cases, which one is selected, and what adds, moves and removes them |
| `components/EditorCase.tsx` | One case in the canvas: placeholders until its images are there, then the comparison |
| `components/CaseList.tsx`, `components/CaseToolbar.tsx`, `inspector/general/CasesPanel.tsx` | The list of several cases, the toolbar that adds, selects, moves, copies and removes one, and the panel "Cases" with the layout and the order |
| `carouselSettings.ts`, `components/CaseCarousel.tsx`, `components/useEditorSlider.ts` | The carousel in the canvas: the settings of the page for the previewed device, its markup, and Swiper |
| `inspector/general/CarouselPanel.tsx`, `styling/carouselStyles.ts` | The panel "Carousel", and the CSS of its arrows and its pagination, which the shared code in `src/carousel/` builds |
| `carousel.ts`, `arrowOffset.ts`, `styles/_carousel.scss` | The carousel on the page: its start, the height of centered arrows, and the look before Swiper starts |
| `caseCount.ts` | The count of a carousel, such as "01 / 04", on the page and in the canvas |
| `includes/Blocks/BeforeAfter/CategoryFilter.php`, `categoryFilter.ts`, `styles/_category-filter.scss` | The buttons over a grid: their markup, what a press does on the page, and the look |
| `gridRow.ts`, `dragArea.ts`, `components/RowDots.tsx`, `styles/_grid-row.scss` | A grid as one row on a phone: its dots and what they do, what a finger drags there, and the look |
| `categories.ts`, `components/CategoryFilter.tsx`, `inspector/styles/CategoryFilterStylePanel.tsx`, `styling/buildCategoryFilterStyles.ts` | The same buttons in the canvas, the reading of the field "Categories", the panel "Category Filter" and its CSS |
| `src/blocks/before-after/cases.ts` | `comparisonsOf()`: the elements that the scripts start on; `settingsOf()`: the wrapper with the settings |
| `src/blocks/before-after/caseName.ts` | The name of a case, and of a control in it; mirrors `case_name()` and `control_name()` of the renderer |
| `src/blocks/before-after/components/Comparison.tsx` | The same figure as PHP; the part of each type is in `components/stages/` |
| `src/blocks/before-after/components/ImagePlaceholders.tsx` | The place to choose a missing image |
| `src/blocks/before-after/components/ImageToolbar.tsx` | Toolbar menu that replaces an image, and the button that swaps them |
| `src/blocks/before-after/components/TextToolbar.tsx` | Toolbar button that shows the fields for a title and a text while they are empty. A layout with a place for them shows them at once |
| `src/blocks/before-after/wrapperProps.ts` | Classes, ID and start position of the wrapper; mirrors `BeforeAfterRenderer::wrapper_attributes()` |
| `src/blocks/before-after/imageOf.ts` | Which image and alt text a side shows; mirrors `BeforeAfterRenderer::image_of()` |
| `src/blocks/before-after/useLibraryImages.ts` | Asks the media library for the images of all cases |
| `src/blocks/before-after/useChangeImage.ts` | The one way a control changes an image; refuses a file that is no image |
| `src/blocks/before-after/useTryDivider.ts` | Lets the author move the divider in a selected block |
| `src/blocks/before-after/useTabInside.ts` | Lets the Tab key reach every field of a selected block; the editor would leave at the first text field |
| `src/blocks/before-after/focus.ts` | `isFocusLost()`: whether the editor may move the focus after a change |
| `src/blocks/before-after/inspector.tsx` | Settings sidebar: the General and Advanced tabs, and which panel is open. The Advanced tab is the shared `src/carousel/inspector/AdvancedTab.tsx` |
| `src/blocks/before-after/inspector/general/ImagesPanel.tsx` | Panel "Images" with the two image controls and, for the types that can show videos, `VideoPickers.tsx` |
| `src/blocks/before-after/inspector/general/MotionPanel.tsx` | Panel "Motion"; its attribute is in `attributes/motionAttributes.ts` |
| `src/blocks/before-after/inspector/general/WatermarkPanel.tsx` | Panel "Watermark"; its attributes are in `attributes/watermarkAttributes.ts`, its CSS in `styling/buildWatermarkStyles.ts` and `styles/_watermark.scss` |
| `src/blocks/before-after/components/Watermark.tsx` | The mark in the preview, as `BeforeAfterRenderer::render_watermark()` prints it |
| `src/blocks/before-after/comparison.ts` | `initComparison()` binds one comparison to the pointer and to the range input; used by `view.ts` and `useTryDivider.ts` |
| `src/blocks/before-after/hint.ts` | `initHint()` plays the hint of the setting "Hint Movement" once |
| `src/blocks/before-after/autoSweep.ts` | `initAutoSweep()` moves the divider by itself for the setting "Automatic Sweep", and runs the pause button |
| `src/blocks/before-after/sweepPath.ts` | Between which positions it travels; mirrors `BeforeAfterRenderer::sweep_path()` |
| `src/blocks/before-after/components/PauseButton.tsx`, `styles/_pause-button.scss` | The pause button in the canvas, and its place |
| `src/blocks/before-after/scrollMove.ts`, `styles/_scroll-move.scss` | The setting "Move With Scroll": the stylesheet moves the divider where the browser can, the script elsewhere |
| `src/blocks/before-after/followScroll.ts` | Draws the labels of a wipe and the control of a fade again during that scroll |
| `src/blocks/before-after/expand.ts`, `components/Expand.tsx`, `styles/_expand.scss` | The setting "Show Expand Button": `startExpand()` moves the comparison into a dialog and back |
| `components/Case.tsx`, `components/CaseContent.tsx`, `styles/_case.scss` | The comparison with its content, as `BeforeAfterRenderer::render_case()` prints it |
| `src/blocks/before-after/preset.ts`, `presets/` | The presets with their layouts, and in `presets/baseStyles.ts` the values each one starts from |
| `src/blocks/before-after/variations.ts` | What the inserter adds: the block with the values of Slider with Classic, made from the preset itself |
| `src/blocks/before-after/styles/_preset-collection-carousel.scss` | Collection with Carousel: the edge of the next case, and the row with the count, the dots and the arrows. `keepNextCase()` in `carousel.ts` has a case ready after the one in view; two cases and the canvas, which does not loop, show the edge of the one before. An empty layer over the edge takes each press, so only a swipe does something there |
| `src/blocks/before-after/styles/_preset-collection-gallery.scss` | Collection with Gallery: the pills of the categories, one row to scroll on a phone, the small labels, two columns or one where a wide window has a narrow place for the block (`fewer-columns` in `styles/_cases-grid.scss`), and the button of the large view, which shows on hover and focus where there is only a mouse |
| `src/blocks/before-after/styles/_preset-collection-cards.scss` | Collection with Cards: the look of a card, its facts and its link at the bottom, and two columns where a wide window has a narrow place for the block |
| `src/blocks/before-after/styles/_preset-slider-classic.scss` | What no setting says of Slider with Classic: the handle while it is held, and the limit of `styles/_fit-screen.scss` |
| `src/blocks/before-after/styles/_preset-slider-editorial.scss`, `styling/buildOpenFrameStyles.ts` | Slider with Editorial: the rule with its marker and the labels under the picture, for Wipe, Diagonal and Three Images; the other types keep their labels where they are. The style of the block adds the room for the author's label size and for a border below the picture |
| `src/blocks/before-after/styles/_preset-fade-track.scss` | Fade with Track: the words, the rail with its marks and the thumb under the picture |
| `src/blocks/before-after/styles/_preset-fade-switch.scss` | Fade with Switch: the two buttons, or the one that is held down, as a switch of dark glass on the picture |
| `src/blocks/before-after/styles/_preset-spotlight.scss` | Spotlight: the ring of the lens, how it opens over the whole picture, and its button on the picture |
| `src/blocks/before-after/styles/_preset-side-by-side.scss` | Side by Side: the arrow between the pictures, and labels of one line |
| `src/blocks/before-after/styles/_preset-case-split.scss` | Case with Split: the texts, the row of figures and the button beside the comparison |
| `src/blocks/before-after/styles/_preset-case-hero.scss` | Case with Hero: the dark layer over the full height, the handle under the labels, the smallest height of the picture and the place of the pause button |
| `src/blocks/before-after/styles/_case-parts.scss` | Mixins for the presets Case and Collection: the short line and the button with its arrow |
| `src/blocks/before-after/styles/_on-picture.scss` | Mixins for the presets with buttons on the picture: Fade with Switch and Spotlight |
| `src/blocks/before-after/styles/_fit-screen.scss` | A wide or full-width frame with a ratio is never higher than the screen allows; at normal width the ratio always holds |
| `src/blocks/before-after/presetName.ts`, `attributes/presetAttributes.ts` | The names of the preset and the layout; mirrors `BeforeAfterRenderer::preset_classes()` |
| `inspector/general/PresetPanel.tsx`, `inspector/general/LayoutControls.tsx`, `components/PresetToolbar.tsx`, `useApplyPreset.ts` | Panel "Presets", the choice of a layout, the same presets in the toolbar, and one undo step per choice |
| `components/caseFields.tsx` | The fields for the title and the text in the canvas of a selected block |
| `caseLayout.ts`, `attributes/caseAttributes.ts`, `inspector/general/CasePanel.tsx` | The card, the tag of the title, and the panel "Case"; the CSS of a split case and of a hero is in `styling/buildCaseStyles.ts` |
| `withoutHidden.ts`, `attributes/textSwitchAttributes.ts`, `inspector/general/TextsPanel.tsx` | The switches of the texts: what is switched off is emptied before it is printed, as `BeforeAfterRenderer::without_hidden()` does |
| `attributes/case{Card,Text,Button}Attributes.ts`, `styling/buildCase{Card,Text,Button}Styles.ts`, `styling/buildCaseTypography.ts`, `inspector/styles/Case{Card,Text,Button}StylePanel.tsx` | The look of the case: the three panels of the Styles tab |
| `styles/_hero.scss` | The content over the picture: the box, and what makes room for it |
| `src/blocks/before-after/video.ts`, `videoSync.ts`, `videosOf.ts`, `components/SideVideo.tsx`, `styles/_video.scss`, `includes/Blocks/BeforeAfter/VideoPair.php` | Two video files as the sides: `videosOf()` and `VideoPair::files()` decide whether they show, `startVideos()` has the button and decides when they play, `pairVideos()` keeps them in step |
| `includes/Blocks/BeforeAfter/ComparisonStyles.php` | Which stylesheet a right-to-left site gets, and that a page without the block gets none |
| `src/blocks/before-after/isShown.ts` | Whether a slide or a tab hides the comparison with a style |
| `src/blocks/before-after/compareTypes/features.ts` | The types of comparison and which settings each one uses; PHP has the same list in `CompareType.php` |
| `src/blocks/before-after/compareTypes/index.ts` | Starts the script of the type that the wrapper has |
| `src/blocks/before-after/compareTypes/fade.ts` | The type Fade: track, words and the text on the picture |
| `src/blocks/before-after/compareTypes/switch.ts` | The type Switch: two buttons, or press and hold |
| `src/blocks/before-after/slant.ts`, `styling/buildSlantStyles.ts` | The type Diagonal: how far its seam leans per device |
| `src/blocks/before-after/seam.ts` | How far the seam of a Diagonal or a Curve is from the divider at a place along it, for the labels |
| `includes/Blocks/BeforeAfter/SideBySide.php`, `styling/buildSideBySideStyles.ts` | The type Side by Side: its markup, and the style each image has |
| `compareTypes/spotlight.ts`, `styling/buildSpotlightStyles.ts` | The type Spotlight: where the lens goes, and its size |
| `includes/Blocks/BeforeAfter/FilterType.php`, `src/blocks/before-after/filterType.ts`, `styling/buildFilterStyles.ts` | The type Filter: the after image as both sides, and the CSS filter of the before side |
| `src/blocks/before-after/shownComparisons.ts` | Which items, images and type the page shows; mirrors `BeforeAfterRenderer::render()` |
| `src/blocks/before-after/position.ts` | The math of the divider, without the page |
| `src/blocks/before-after/view.ts` | Starts every comparison on the page once |
| `src/blocks/before-after/styling.ts` | Puts together the block CSS (`blockStyle`) for the three devices; empty while nothing is set |
| `src/blocks/before-after/styling/buildGlobalStyles.ts` | CSS of the Advanced tab: spacing, stacking order, background, border and shadow of the wrapper |
| `src/blocks/before-after/styling/buildMotionStyles.ts` | The time of the sweep per device |
| `src/blocks/before-after/style.scss` | Structure and look of the comparison, on the page and in the canvas |
| `src/blocks/before-after/editor.scss` | Styles of the placeholders |
| `src/blocks/before-after/save.ts` | Returns `null` |
| `src/blocks/before-after/transforms.ts` | From two Image blocks or a Gallery of two, and back to two Image blocks |
| `src/blocks/before-after/deprecated.ts` | An empty list: the post holds no markup that could change |
| `src/blocks/before-after/render.php` | Hands over to the renderer |
| `includes/Blocks/BeforeAfter/BeforeAfterRenderer.php` | Front-end markup |
| `includes/Blocks/BeforeAfter/CompareType.php` | The type of a block, its class and which settings it uses |
| `includes/Blocks/BeforeAfter/ItemDefaults.php` | Every key of a comparison with its default and type |
| `CarouselAssets.php` in the same folder | Loads what only the carousel of cases needs |
| `components/stages/` | What is in the frame for each type: `WipeStage.tsx` (also Diagonal, Curve and Filter), `FadeStage.tsx`, `SwitchStage.tsx`, `ThreeStage.tsx`, `SideBySideStage.tsx` and `SpotlightStage.tsx` |
| `components/Divider.tsx`, `components/RangeInput.tsx`, `components/Caption.tsx` | The line with its handle, the control, and the caption with the credits |
| `components/AddressField.tsx`, `components/SelectedCase.tsx` | The field for an address, and the line that names the selected case in a panel |
| `hover.ts`, `slider.ts`, `labels.ts`, `gliding.ts` | On the page: the divider follows the mouse, a slider around the comparison gets the swipes the divider does not need, a label steps aside for the divider, and whether the divider still glides |
| `startPosition.ts`, `verticalClasses.ts`, `handleShape.ts`, `casesGrid.ts` | What the page shows for a stored start position, direction, handle shape and grid; PHP decides the same |
| `captionHtml.ts`, `typedText.ts`, `stayInEditor.ts` | What a formatted text can hold, how a typed text is stored, and links that do not leave the editor |
| `useCaseKeys.ts`, `useFollowComparison.ts`, `useImageSize.ts` | In the canvas: what each case is known by, labels that step aside, and the image size the page loads |
| `inspector/general/` | One file for each other panel of the General tab: `ComparisonPanel.tsx` with `SideBySideControls.tsx`, `SpotlightControls.tsx` and `FilterControls.tsx`, `HandlePanel.tsx`, `LabelsPanel.tsx` and `ImageSettingsPanel.tsx` |
| `inspector/styles/`, `styling/` | The panels of the Styles tab and their CSS: Handle, Labels, Frame and Caption, such as `HandleStylePanel.tsx` with `buildHandleStyles.ts`. The CSS of the panel "Image Settings" is in `buildImageStyles.ts` |
| `styles/_type-*.scss` | The look of each type that is no plain wipe |
| `styles/_frame.scss`, `styles/_image.scss`, `styles/_handle.scss`, `styles/_labels.scss`, `styles/_caption.scss`, `styles/_cases-grid.scss`, `styles/_in-slider.scss` | The look of these parts, and of a comparison in the slide of a slider |

There is one file per panel. Its attributes go into a file in `attributes/`, the panel into a file in `inspector/`, and its CSS into a file in `styling/`, so two changes to different panels do not meet.

## 2. Markup

```html
<div class="gslider-before-after-wrapper {blockId} is-preset-slider has-layout-classic is-type-wipe {globalClass} wp-block-gslider-blocks-before-after" id="{globalID}"
  style="--gslider-ba-start-desktop:50%;--gslider-ba-start-tablet:50%;--gslider-ba-start-mobile:50%">
  <figure class="gslider-before-after">
    <div class="gslider-before-after-frame">
      <img class="gslider-before-after-image is-before" …>
      <img class="gslider-before-after-image is-after" …>
      <span class="gslider-before-after-label is-before">Before</span>
      <span class="gslider-before-after-label is-after">After</span>
      <input type="range" class="gslider-before-after-range" min="0" max="100" step="1" autocomplete="off" value="50"
        aria-label="Compare before and after" aria-valuetext="50% before" data-value-text="{value}% before">
      <div class="gslider-before-after-divider" aria-hidden="true">
        <span class="gslider-before-after-handle"></span>
      </div>
    </div>
  </figure>
</div>
```

- **Which comparisons:** the block prints every entry of `items` that has both images. Without one it prints nothing. With three images an entry without the middle one is left out too, unless none has one: then all are a wipe.
- **Several cases:** with more than one, the wrapper has the class `is-cases-stack` and holds `<div class="gslider-before-after-cases" role="list">`, with one `<div class="gslider-before-after-case" role="listitem">` per case, with or without content. One case prints no list. In a carousel the class is `is-cases-carousel`, and the cases are the slides of a `.swiper` region with arrows and pagination. The name of each range input ends in the title of its case, or in "case 2 of 5", where only the printed cases count. The button of the large view, the buttons "Show whole picture" and "Hold to see after" and the group "Image shown" have names of the same kind.
- **Preset and layout:** the two classes come from `presetStyle` and `presetLayout`, also when the preset left the list. A name that is empty, or has other signs than lower-case letters, digits and hyphens, counts as `slider` or `classic`. No other class of the wrapper starts with `has-layout-`.
- **Which image:** `BeforeAfterRenderer::image_of()` decides. The attachment comes first; the stored address is used when the ID is 0 or the attachment is gone. An address that `esc_url()` refuses counts as no image.
- **Library image:** printed by `wp_get_attachment_image()`, with `srcset`, `sizes`, `width` and `height`. An image without a stored size, such as an SVG, gets no `sizes`, so that the browser keeps its ratio.
- **Image by address:** has none of these four attributes.
- **Alt text:** the text of the comparison first, then the one of the media library.
- **Order:** the before image comes first in the markup and lies on top. The divider follows the input directly.
- **Handle:** decoration, hidden from assistive technology. The control is the range input.
- **`autocomplete="off"`:** without it, a browser puts the old value back into the input after its Back button, but not the divider.

## 3. How the reveal works

1. PHP writes the start position for each device on the wrapper: `--gslider-ba-start-desktop`, `--gslider-ba-start-tablet` and `--gslider-ba-start-mobile`. Without a setting all three are 50%. An empty tablet or mobile value of `startPosition` takes the one of the next larger device.
2. `style.scss` sets `--gslider-ba-position` on the wrapper from the one that fits the screen: tablet up to 1024px, mobile up to 767px.
3. The before image is cut with `clip-path` at `--gslider-ba-position`. The line and the handle stand at the same place.
4. When the visitor moves the divider, `comparison.ts` writes `--gslider-ba-position` on the frame. That value is nearer to the images, so it wins over the one of the wrapper.

The value is the share of the before image, from 0% to 100%, always with the percent sign. The page shows the comparison at its start position without any script.

**Sizes come from CSS.** The after image gives the frame its height, and the before image fills the frame with `object-fit: cover`. The script reads no image size and waits for no image. A library image with a stored size holds its place before it arrives. The size of an image by address is not known: it holds a place of 3:2, and the frame takes the real height when the image arrives.

`style.scss` uses `!important` for the width and height of the images, because some themes write a size into the `style` attribute of library images.

## 4. Behavior

- **Mouse:** a press on the handle drags it. A press on the picture brings the divider to the pointer when the pointer moves, or on release. Only the main button does this.
- **Finger or pen:** a press on the handle drags it at once. On the picture, a drag starts after 8px of travel to the side, and a tap (under 8px and under 300 ms) brings the divider to that point.
- **Page scroll:** a swipe up or down that starts on the picture scrolls the page and does not move the divider. The frame has `touch-action: pan-y pinch-zoom`, and the script never prevents the default of a touch. A second finger ends a press that is not a drag yet, so two fingers can zoom.
- **A press the browser cancels** puts the divider back where it was.
- **Both ends:** a drag reaches 0 and 100 wherever the handle was taken: the last 8px before an edge count as the end, and over the last 48px the divider can move faster or slower than the pointer to get there. The center of the handle stays 28px away from the edges, so the whole handle shows at both ends.
- **Links and buttons:** only a press on an image, on the bare frame, or on the handle and the area around it starts anything. That area is 24 by 24px, also when the handle is drawn smaller.
- **Range input:** each move of the divider writes the rounded number into `value`, and into `aria-valuetext` through the pattern in `data-value-text`.
- **State classes:** the classes of a state in this list, such as `is-dragging` while dragging, are on the wrapper. With several cases they are on the element of the case, and so is `has-hint` once the script has started. The settings are always on the wrapper.
- **Several blocks on a page, and several cases in a block,** move independently. A script starts once for each element that `comparisonsOf()` gives.
- **Space between the cases:** `casesGap` per device; without it 32px, and 24px up to 1024px. The space in a carousel is `carouselPerColumnGap`.
- **Layout of the cases:** `collectionLayout` is `stack`, `grid` or `carousel`, chosen in the panel "Cases" with more than one case. An unknown value is a stack. The panel "Carousel" has the cases per view, the gap, the arrows and the pagination per device. Where a device has neither arrows nor pagination while another one has, PHP keeps the pagination there. `showCaseCount` prints a count such as "01 / 04" under the slides, in one row with an outside pagination and outside arrows at the bottom; it is hidden from assistive technology. With more than five cases it takes the place of the pagination on each device that has arrows. `showThumbsNav` puts the after images as buttons under the slides, with `ThumbStripBuilder` and the wrapper class `has-thumb-strip`; each button has the title of its case as its name, or "Case 2". `carousel.ts` tells the shared script to leave these names alone (`THUMBS_A11Y`), and moves the strip when a thumbnail that its edge cuts gets the keyboard focus (`showFocusedThumb()`). The dots of the pagination have names such as "Go to case 2". A carousel of cases has no autoplay, no free scroll and one row, whatever is stored.
- **Grid of cases:** `gridColumns` per device, from 1 to 6; without it 3, 2 up to 1024px and 1 up to 767px. A device without a number never has more columns than the next larger one, so 4 on the desktop alone gives 4, 2 and 1. The cells of a row have one height, with the button at the bottom; with the content over the picture, the picture fills the cell. `sizes` of a library image counts the columns. A grid that gets fewer columns is higher, so a slider with a fixed height around it can cut it. In a cell with a comparison of 180px or less, the button of the large view and the pause button are 24px.
- **Row on phones:** `gridPhoneRow` gives a grid the class `is-grid-row`. Where the block is narrower than 520px, the cases stand in one row that the browser scrolls sideways, with 36px of the next one in view. The stylesheet sets `--gslider-ba-drag: handle` there: a finger drags the divider by its handle only, a tap still moves it, and a mouse drags as before. The handle has `touch-action: pinch-zoom` there, because Safari on iOS scrolls the row sideways in spite of `pan-y`; so a page scroll does not begin on the handle. Up to eight cases have dots, which have the attribute `hidden` until the script starts. In the editor the dots do nothing.
- **Filter by category:** `showCategoryFilter` prints a button for each category over a grid, once the printed cases have two different ones. `sanitize_title()` decides what is one category; the first spelling shows. `categoryAllLabel` names the first button, which shows every case. The row has the attribute `hidden` until the script starts, so without scripts there is no button. A press gives the other cases `hidden`, and the element with `role="status"` tells how many show. In the editor every case stays.
- **Right-to-left pages:** the comparison looks the same as on a left-to-right page. The frame has `direction: ltr` (`--gslider-ba-flow`), so the before image stays on the left. The script reads the direction of the frame at each press.
- **Keyboard and screen readers:** the range input takes the focus and the keys. The script handles only the Left and Right arrow keys: the divider goes to the side of the key, one step at a time, in every browser and in both directions of the frame. With Ctrl, Alt or Meta they stay with the browser. All other keys, and the gestures of a screen reader, change the input by themselves; the script moves the divider on the `input` event.
- **Focus:** the handle shows the shared focus ring while the input has `:focus-visible`. A click, a tap or a drag gives the input the focus too, so the arrow keys go on from there. The class `is-pointer-focus` hides the ring until a key is used.
- **Glide:** a tap, a click or a key moves the divider in 450 ms. While a key is held down (`is-key-held`) it takes 90 ms. A drag does not glide, and nothing does under `prefers-reduced-motion: reduce`. `--gslider-ba-position` is registered as a percentage for this; a browser without `@property` jumps.
- **Hint:** with `hintOnView` the wrapper has the class `has-hint`, and the divider makes one short movement the first time half of the comparison is in view. The class `is-hinting` is there while it moves, and `has-hint` goes once the hint is used. Only the picture moves; the range input is told nothing. A tap, a drag, a key or the focus stops it. It does not play with reduced motion or in the editor.
- **Automatic sweep:** with `autoSweep` the wrapper has the class `has-auto-sweep` and the two ends in `data-sweep-from` and `data-sweep-to`, and gets no hint. `is-sweeping` is there while the divider moves. It waits for a mouse over the picture or the control, for the keyboard focus, for four seconds after a visitor moved the divider, and while nobody can see it. The value text of the range input changes only when it stops. The pause button adds `is-paused`; without the button all is over after five seconds. With reduced motion there is no movement and no button, and on paper and without scripts there is no button.
- **Move with scroll:** with `moveWithScroll` the wrapper has the class `has-scroll-move`, and gets neither the sweep nor the hint. The divider goes from "before", when the whole figure has come into view, to "after", when it starts to leave at the top. The position is on the figure, so what a visitor sets on the frame wins, until the comparison has left the screen. The range input is told when the page rests. With reduced motion the divider stays at its start. The canvas shows the start position.
- **Watermark:** a text or an image at one of nine places, in every type of comparison. It is above both images and under the labels, the line and the handle, and keeps clear of a label at its edge, so it stands after the labels in the markup. It takes no press, and `aria-hidden` keeps it from screen readers. Swapped sides do not move it.
- **Large view:** with `showExpandButton` a button in the top end corner opens the comparison in a `<dialog>` that PHP prints before the caption. The script shows the button. It moves the frame itself, with what stands above and under it for its type, and an empty element keeps the place on the page. So the divider keeps its position, its range input and its listeners. The images get `sizes="100vw"` until it closes, or more where the frame cuts them at the sides. While it is open the wheel, the keys and a finger do not scroll the page, the sliders around it wait and the sweep stands still. Escape, the Close button, a press beside the comparison or printing closes it, and the focus goes back to the button. In a view that two fingers zoomed (`is-zoomed` on the dialog) the wheel and one finger move the view, and the page is put back when it closes. Nothing is written on `html` or `body`: the scroll bar stays, and a slider would take such a change for an update. The lens of a Spotlight is at least 30% of the shorter side of the window there. Side by Side is as wide as the window allows there, up to 1600px, and one above the other below 600px. When the pictures are higher than the window (`is-tall` on the dialog), its frame scrolls with the wheel, a finger and the keys, and the page still does not. In the canvas the button opens nothing.
- **Previous and next case in the large view:** with several cases in a stack or a grid, each dialog has a head with the title of its case and the buttons for the previous case, the next case and Close. The next dialog opens before this one closes, in one task, so the page behind does not show. The order goes round, and leaves out what the category filter hides; with one case left the two buttons are hidden. On Close the focus goes to the button of the case shown last. In a carousel the head has the title and Close only, and a block with one case has no head.
- **Videos:** a comparison with a video file on both sides shows them in place of its images, in the types with `video` in `features.ts` (Wipe, Fade, Diagonal, Curve). One file, an address of a video site or another type shows the images. The `<video>` elements have the classes of the images, so the divider needs no code for them, and the images are their posters. They are muted, load only `metadata` and play after a press on the one button in the lower start corner; both play from the time of the first and stop with it. `videoAutoplay` (`data-video-autoplay` on the frame) starts them when half of the picture, or half of the window, is in view, but not under `prefers-reduced-motion: reduce`. `videoLoop` (`data-video-loop`) starts them again together at the end of the first. The button is always there, and a pair that the visitor paused never starts by itself. Out of view, in a hidden slide and in a hidden browser tab they pause. The first press holds the shape of the picture, because a file can have another one than its poster. It also puts the poster behind the video until the first picture is there, because Safari drops the poster at once. A move into the large view and back does not pause a video. Filter keeps its images: its before side is a copy of the after image.
- **Missing picture:** when an image cannot be loaded, the script gives it the class `is-missing` and the stylesheet shows the other one alone, without the divider, the labels and the buttons, until the missing one arrives. Only that case changes. Without scripts the comparison stays as it is. An image that has loaded once never counts as missing, and an open large view stays; its buttons for the previous and the next case leave such a case out. So where a script for lazy loading shows a small placeholder first, a file that is gone goes unnoticed: the placeholder has loaded.
- **Videos in step:** `videoSync.ts` looks four times a second. The first video leads. `correctionFor()` leaves up to 0.04 s alone, plays the second 5% faster or slower up to 0.15 s, and lets it jump above that. When one of them jumps or has no data, both wait until both can go on. One without a picture yet is not paused for that: Safari on iOS loads nothing more for a paused one, and neither would ever start. The first one is paused by the script when it is over and the browser does not tell, as Safari on iOS does with a WebM file, so the loop goes on. `buffered` tells that too, because WebKit counts `currentTime` on while the picture stands at the end of what has loaded. Paused by the visitor, or out of view, both show one moment: each video stops at a time of its own, so after the `pause` event both jump once to the time of the first, less a millisecond, because Chrome ignores a jump to the same time. A shorter second one shows its end.
- **Content of the case:** a comparison can have an eyebrow, a title, a text, details (a list of label and value) and a button. They stand in `gslider-before-after-content` after the figure, and never in the frame, so they look the same with every type and stay on the page while the large view is open. A part prints only when it is filled in: a detail needs both texts, and the button a text and an address (`http`, `https`, `mailto`, `tel` or a place on the page). Without content and card the block prints the figure alone; otherwise both are in `gslider-before-after-case`. `contentLayout` is `plain`, `card` (`is-content-card`), `split` (`is-content-split`) or `hero` (`is-content-hero`), and `caseTitleTag` is the tag of the title.
- **Split case:** the comparison and its content stand beside each other where the case is at least 760px wide, and under each other elsewhere. The width of the case decides, by a container query, and not the one of the window. `splitMediaWidth` is the share of the comparison and `splitGap` the space between the two, per device. The preset Case with Split leaves at most 24px where the two stand under each other in a narrow place of a wide window, because the value of the desktop is meant for two columns. `splitVerticalAlign` is `top`, `center` or `bottom`. With `splitReverse` the content comes first in the markup, so the order is the same on the screen, for a screen reader and for the Tab key. Without content the comparison has the whole width.
- **Switches of the texts:** the panel "Texts" has a switch for the caption, the credits, the eyebrow, the title, the text, the details and the button, for every case of the block. Only a stored `false` hides a part. It is then not in the markup, and the case prints as if the text was never typed, while `items` keeps it. The large view does not show a title or an eyebrow that is off. The title still names the case for screen readers and in the menu of the editor.
- **Hero:** the eyebrow, the title, the text and the button lie over the picture, in the corner `heroContentPosition`. Only Wipe, Diagonal, Curve and Filter have the feature `hero`: the other types have buttons or a track around the picture, two pictures, two handles, or a lens that goes everywhere. With them a stored `hero` prints the plain layout. With several cases, one without content has its own plain picture beside the others. `gslider-before-after-stage` in the figure holds the frame and then the content, so a press on the content leaves the divider. The stage has the width, the border and the corners of the frame, and is at least 480px high. The box and the handle never meet, and no text is cut: the box and the frame lie in one grid, whose rows share the height, so a longer text makes the picture higher. The box has the half under the handle, or at most 40% of the width with a divider that goes up and down, and is at least 240px wide where there is room. On a stage narrower than 600px the box is as wide as the picture and the handle stands in the free part, on the seam also where that leans or bends; with a divider that goes up and down the content goes below the picture. The labels, the pause button and the buttons of the large view and of two videos stand at the edge that the box leaves free. The watermark stays in the corner the author chose, so in the corner of the box it is covered. The large view has only the frame: the content stays on the page.
- **Look of the case:** the settings of the three panels are rules in `blockStyle`, and win over the `:where()` defaults of `styles/_case.scss`. In a hero their selectors name the stage too (`caseScope()`), so they also win over the sizes and the white of `styles/_hero.scss`. "Case Card" shows for a card only, and so do its rules; "Case Text" shows with content in any case or another layout than `plain`, unless the switches leave nothing to show, and "Case Button" when any case has a button that the page shows. A weight of `inherit`, which the control stores for "Default", counts as not set (`buildCaseTypography()`), so a title and a value stay bold. The setting of the details is on `dt` and `dd`, which have a size and a weight of their own in the stylesheet. The hover colors of the button are also there on keyboard focus, and no setting changes its focus ring.
- **Forced colors:** the line and the handle get borders in a system color, and the focus ring is drawn inside the handle, where no photo can hide it.
- **Stylesheet:** it loads only on a page that uses the block. A block theme does this by itself, and so does a classic theme since WordPress 6.9. Before, and where a site has switched the loading on demand off, WordPress adds the styles of all blocks to every page; `ComparisonStyles::drop_unused()` takes the one of this block out again, unless a post of the page, one of its synced patterns or a block widget in a sidebar has the block. A pattern or a template part of the theme in a post counts as a possible block. A block that WordPress renders anywhere else gets the style at the end of the page. A block printed after the footer styles, or as stored HTML, has no style there.

**In the editor:** the first click only selects the block. In a selected block the author can move the divider; that position is a preview and is not stored. Each choice of an image is an undo step of its own. The block toolbar replaces and swaps the images, shows the fields for a title and a text unless both are switched off, and adds a case. With several cases it also moves the selected one, and its menu duplicates and removes it or selects another one. A new block has the actions for cases once it has an image. The toolbar and the sidebar work on the case that was clicked, has the focus or was chosen in the menu. A case that the page leaves out says so. A file that is no image is refused with a notice.

### Comparison types

`compareType` picks how the two images are compared. The wrapper has the class of the type, such as `is-type-wipe`. A value that is not known is a wipe. All of the above describes the wipe.

- **Fade** (`is-type-fade`): the before image blends into the after image. The range input is a track under the picture, between two buttons with the label texts, and a text on the picture says what is drawn. "Before" is at the side where people start to read. A drag that ends within 4 points of an end goes there. In the automatic sweep and with the page scroll the thumb goes along with the picture; in the hint it stays.
- **Switch** (`is-type-switch`): the whole image changes. `switchMode` is `buttons` (two buttons above the picture; a press on the picture changes it too) or `hold` (the after image shows while the picture or the button below it is held down). The figure has the class `is-showing-after` while the after image shows. There is no divider and no range input, so the start position, the way to move, the hint, the sweep and the scroll movement do not apply. Without scripts each image has its half.
- **Diagonal** (`is-type-diagonal`): a wipe with a seam that leans, with the markup, the control and all settings of a wipe. `diagonalAngle` is the angle per device, from -45 to 45. `slant.ts` turns it into a part of the frame, and `styles/_type-diagonal.scss` draws the seam and its line. The seam straightens near both ends, where one image fills the frame. A label steps aside for the seam at its own height.
- **Curve** (`is-type-curve`): a wipe with a seam that swings to both sides (`is-curve-wave`) or bows to one (`is-curve-arc`), chosen by `curveShape`. It has the markup, the control and all settings of a wipe. `styles/_type-curve.scss` cuts the images with `shape()` and draws the line with the border of round boxes, which has the set thickness at every size. A browser without `shape()` shows a straight wipe. The curve flattens near both ends. The bend of 6% is written in the stylesheet and in `seam.ts`: change both.
- **Three Images** (`is-type-three`): a middle image between the before and the after image, with a divider on each side of it. The item has the keys `middleId`, `middleUrl`, `middleAlt`, `middleFocus` and `middleCredit`, and `middleLabel` names it ("During" without a text). The dividers start at 33% and 67% (`--gslider-ba-position` and `--gslider-ba-position-2`) and stay 5 points apart. Each has its own range input with a name. The start position, moving on hover, the hint, the sweep and the scroll movement do not apply. Without a middle image the page shows a wipe.
- **Side by Side** (`is-type-side-by-side`): both images stand next to each other, each below its label, in the shape of the after image or in the chosen ratio. `sideGap` is the space between them per device. On a phone they stand one above the other, unless `sideStack` is off (`is-side-row`). `swapSides` exchanges them for the eye only. The border, the corners, the shadow and the watermark belong to each image. The button of the large view stands on the last one. Nothing moves, so there is no control, and only the large view has a script.
- **Spotlight** (`is-type-spotlight`): the before image fills the frame, and a round lens shows the after image. The lens goes with the mouse, back to the middle when the mouse leaves, to a tap, and with a finger that drags it. Two range inputs in the lens move it by key, and a button under the picture shows the whole after image. `spotlightSize` is the diameter per device. The lens takes at most 80% of the width and of the height of the frame, and is oval where that limit counts. It has no labels, so their panels are hidden (`hasLabels()`, `CompareType::has_labels()`).
- **Filter** (`is-type-filter`): a wipe of one image. The before side is the after image with a CSS filter, so the author chooses the after image only and the browser loads one file. `filterEffect` is `grayscale`, `sepia`, `blur`, `saturate` or `brightness`, and `filterAmount` is how much of it per device, from 0 to 100. The filtered copy has an empty alt text. A stored before image stays in the block for a change back to another type.
- A setting that a type does not use has no control in the editor and no class on the page. Its stored value stays.
- `test/fixtures/compareTypes.json` lists what each type uses. The tests of both sides read it, so a new type is added there, in `features.ts`, in `CompareType.php`, in the script, in the renderer and in `components/stages/`.

## 5. The attribute `items`

`items` is a list. One entry is one comparison:

| Key | Type | Meaning |
| :--- | :--- | :--- |
| `id` | string | A short random string, made with the first image. It never changes |
| `beforeId`, `afterId` | number | Attachment ID, 0 for an image by address |
| `beforeUrl`, `afterUrl` | string | Address of the image, empty without one |
| `beforeAlt`, `afterAlt` | string | Alt text. Empty shows the text of the media library |
| `beforeFocus`, `afterFocus` | object | `x` and `y` from 0 to 100: the part of the image that stays in view when the frame cuts it. 50 and 50 without a choice |
| `beforeCredit`, `afterCredit` | string | Who made the image, shown under the picture |
| `middleId`, `middleUrl`, `middleAlt`, `middleFocus`, `middleCredit` | as above | The middle one of Three Images |
| `captionHtml` | string | The caption under the picture, with links, bold and italic text |
| `eyebrow`, `title`, `buttonText` | string | Plain texts of the case |
| `textHtml` | string | Its text, with links, bold and italic text |
| `details` | array | Rows of `label` and `value` |
| `buttonUrl` | string | Address of the button |
| `buttonNewTab`, `buttonNofollow`, `buttonSponsored` | boolean | What the link of the button does |
| `beforeVideoUrl`, `afterVideoUrl` | string | Address of a video file, empty without one. They show only when both sides have one |
| `categories` | array | Names of categories, for the buttons over a grid. Plain text |

- The controls of the block edit the entry of the selected case, which is a state of the editor and not stored.
- `items` has `role: 'content'`. In a pattern that is locked to its content, the author can still swap and replace the images with the toolbar.
- `ItemDefaults::complete()` in PHP and `completeItem()` in `items.ts` give an entry every key with its default and type. A new key is added to both, to `itemsAttributes.ts` and to the page generator of the MCP server.
- A key is never renamed, because saved posts and PHP read it by name.
- A key that holds formatted text ends in `Html`. Every other text key is plain text.

## 6. What reaches a page without saving it again

| Part | Reaches old posts |
| :--- | :--- |
| Markup from `BeforeAfterRenderer` | Yes |
| `view.ts`, `comparison.ts`, `position.ts` | Yes |
| `style.scss` | Yes |
| `blockStyle` from `styling.ts` | No, the post stores it. The editor writes it again when the post is opened and saved |

So structure and behavior belong in `style.scss` and in the script. `blockStyle` is only for what the author set.

For the arrows and the pagination, the selectors in `blockStyle` start with two classes of the wrapper, as in `.ID.gslider-before-after-wrapper .swiper-pagination-bullet`. Some have more, such as `.ID.gslider-before-after-wrapper .swiper-pagination.is-numbers .swiper-pagination-bullet-active`. CSS of a site has to be more specific than the rule it changes, or use `!important`.

## 7. Dashboard, REST and MCP

- **Dashboard:** `DashboardController` lists the block, and its switch works like those of the other blocks. A block that is switched off still shows on its pages. The count of sliders takes one per block, however many comparisons it holds.
- **REST:** `BlockParser::normalize_before_after()` returns one entry in `slides` for each comparison with both images, also for one that lacks only its middle image. An entry has every key of section 5, with the addresses and alt texts the page would show. `sliderType` is `before-after`, and `swiperConfig` is an empty object. `attrs.items` holds every stored comparison, also one with a missing image. The texts that are switched off are in both, so an app reads the switches, such as `attrs.showTitle`, before it prints them. See the [REST reference](rest-api-schemas.md).
  - `BlockParser::clean_before_after_item()` cleans a text by the ending of its key: `Url` is an address, `Html` is formatted text, and all others are plain text.
  - In the filter `gslider_normalized_block_data`, `swiperConfig` is an object for this block and an array for all others. A filter that writes into it checks `blockName` first.
  - The defaults are in `includes/RestApi/defaults/before-after.php`, a generated file (`npm run mcp:build`, then `npm run defaults:generate`).
- **MCP server:** the schema is `packages/mcp-server/src/core/schemas/before-after.json`. `gslider_generate_block` takes one object per comparison in `slides`; `beforeUrl` and `afterUrl` are required. It takes no `layout`. See the [MCP server README](../../packages/mcp-server/README.md).

## 8. Tests

| Where | What |
| :--- | :--- |
| `src/blocks/before-after/test/` | Unit tests of the script, the math, the editor and the saved content (`npm run test:js`) |
| `src/blocks/before-after/test/fixtures/markup/` | The markup files: `cases.json` holds the attributes, one `.html` file per case the markup. A case with the markup of another one names it in `sameAs` and has no file. The files leave out the two classes of the default preset; both tests check them apart |
| `src/blocks/before-after/test/blockStyle.js`, `test/fixtures/cases.js`, `test/fixtures/style/` | The block CSS for sets of attributes, one frozen `.txt` file per case. `sameAs` in `cases.js` lists the cases that share a file |
| `src/blocks/before-after/test/fixtures/attributes.contract.json` | The released attributes; empty until the block is released |
| `tests/phpunit/Blocks/BeforeAfter/` | PHP tests of the renderer and of `ItemDefaults` (`composer test`) |
| `packages/mcp-server/scripts/test-generate.js` | The page generator (`npm --prefix packages/mcp-server run test:generate`) |
| `tests/phpunit/RestApi/BlockParserTest.php` | The REST output and the generated defaults (`composer test`) |
| `tests/e2e/specs/before-after.spec.js` | The block in a real browser, on the pages `before-after*` of `tests/e2e/site/`: mouse, finger, keys, Back button, two blocks, hidden containers, late images, a sticky bar, right-to-left, forced colors, reduced motion, no scripts (`npm run test:e2e -- -g before-after`) |
| `tests/e2e/specs/before-after-video.spec.js` | Two videos: the button, the divider while they play, the step, the loop, the start in view, the large view and the place of the button. WebKit for Linux plays no files, so it skips them |
| `tests/e2e/specs/editor.spec.js` | The inserter offers the block, and not while it is switched off in the dashboard; the first click only selects the block; a drag does not mark the post as changed; the images can be changed in a locked pattern; the presets in the panel and in the toolbar; a block from the inserter has the look of the default preset, and an older one keeps its own |

`test/fixtures/content/author.html` holds a block as the editor saves it. The browser tests store it as an Author, whose content WordPress filters, and the test "works on a page that an Author saves" uses that page. A new setting gets its own test in `before-after.spec.js`, and a page of its own when it needs one. See the [README of the browser tests](../../tests/e2e/README.md).

`test/previewMarkup.js` checks the editor against the markup files, and `BeforeAfterRendererTest.php` checks PHP against the same files. A change to the markup adds a case to `cases.json`. A `.html` file is never edited by hand: delete it, run `test/previewMarkup.js`, which writes it again, then run the PHP test.

## 9. Rules for a pull request

1. PHP renders the block. A released attribute is never renamed, retyped or given a new default. A block without a preset prints the classes of Slider with Classic, so once the block is released, a rule under these two classes reaches every live block that has no other preset.
2. The editor and PHP print the same markup. New markup comes with a new case in the markup files.
3. Every setting uses a control from `src/components/` as it is. Nothing in that folder changes.
4. Code another block could use goes to `src/carousel/` or `includes/Carousel/` and names no block. An edit to a shared file comes with proof that the other blocks are unchanged.
5. Sizes come from CSS. The script reads no image size and waits for no image.
6. Structure and behavior live in `style.scss`, and `blockStyle` holds only what the author set. A page can have the stylesheet after `blockStyle`, so a rule of a setting is stronger than the one it replaces, never equal.
7. The control is the native range input, and the handle is decoration. Every way to move the divider has a way without dragging. Motion honors reduced motion, and motion longer than five seconds has a pause button.
8. Say how the change behaves on a right-to-left page, and test it.
9. Text is escaped when it is printed. The script writes text only as text. Translated text is never stored.
10. Scripts and styles load only on pages that have the block. A single comparison never loads the slider library.
11. A new key of a comparison is added to `ItemDefaults`, to `items.ts` and to the page generator.
12. A preset is another design, and related designs are layouts of one preset. All of them set the same attributes, those of `presets/baseStyles.ts`. A new attribute goes there when it is look or layout, or into the list of `test/presets.js` when it is the author's own; the test names the one that is in neither.
13. Generated files are committed with the change: `npm run mcp:build`, `npm run defaults:generate`, `npm run makepot` when strings move, `npm run admin:build` when the dashboard changes.

## 10. Attributes

Types and defaults are those of `packages/mcp-server/src/core/schemas/before-after.json`, a generated file. In the column "Default":

- **"per device"** is an object with the keys `Desktop`, `Tablet` and `Mobile`. Three values with slashes between them are those of the three devices, in this order.
- **"on each side"** is an object with the keys `top`, `right`, `bottom` and `left`.
- **"none"** is an attribute without a default, and **"empty"** is an empty string.
- An empty value writes no CSS. The stylesheet then decides.

### Names that come in sets

A **typography** set has 13 attributes that start with the same word. `FontFamily`, `FontWeight`, `FontStyle`, `TextTransform` and `TextDecoration` are strings, empty by default. `FontSize`, `LineHeight`, `LetterSpacing` and `WordSpacing` are empty per device, and each has a unit, such as `FontSizeUnits`, with `px` per device. The sets are:

`label…`, `caption…`, `caseTitle…`, `caseText…`, `caseDetails…`, `caseButton…`, `filterButton…`, `paginationFraction…`.

A **box** set has eight attributes: `Units` (`px` per device), `Desktop`, `Tablet` and `Mobile` (empty on each side), `DesktopCssStyle`, `TabletCssStyle` and `MobileCssStyle` (the same as CSS, an empty string) and `Link` (`true`: the four sides change together). The sets are:

`frameBorderRadius…`, `frameBorder…`, `heroContentPadding…`, `caseCardPadding…`, `caseButtonPadding…`, `globalMargin…`, `globalPadding…`, `globalBorder…`, `globalBorderRadius…`.

### The block itself

| Attribute | Type | Default | Meaning |
| :--- | :--- | :--- | :--- |
| `blockId` | string | empty | Class that ties the block to its CSS, made by the editor |
| `deviceType` | string | `Desktop` | Device the settings sidebar shows |
| `blockStyle` | string | empty | The CSS of the block, see section 6 |
| `preview` | boolean | `false` | `true` in the preview of the inserter only |
| `items` | array | `[]` | The comparisons, see section 5 |
| `presetStyle` | string | `slider` | Name of the preset |
| `presetLayout` | string | `classic` | Name of its layout |

### Comparison

From `comparisonAttributes.ts`.

| Attribute | Type | Default | Meaning |
| :--- | :--- | :--- | :--- |
| `compareType` | string | `wipe` | `wipe`, `fade`, `switch`, `diagonal`, `curve`, `three`, `sideBySide`, `spotlight` or `filter` |
| `switchMode` | string | `buttons` | Switch: `buttons` or `hold` |
| `diagonalAngle` | object | `15` per device | Diagonal: from -45 to 45 |
| `curveShape` | string | `wave` | Curve: `wave` or `arc` |
| `swapSides` | boolean | `false` | The after image stands at the start: on the left, or on top |
| `orientation` | object | `horizontal` / empty / empty | `horizontal` for left/right, `vertical` for up/down. Empty takes the value of the next larger device |
| `startPosition` | object | `50` / empty / empty | Share of the before image at first, 0 to 100. Empty takes the value of the next larger device |
| `moveOn` | string | `drag` | `drag`, `hover` or `click` |
| `hoverReturn` | boolean | `false` | With `hover`: the divider goes back when the mouse has left |
| `sideGap` | object | `16` / `12` / `8` | Side by Side: space between the images in px |
| `sideStack` | boolean | `true` | Side by Side: one above the other on a phone |
| `spotlightSize` | object | `220` / `180` / `140` | Spotlight: diameter of the lens in px |
| `filterEffect` | string | `grayscale` | Filter: `grayscale`, `sepia`, `blur`, `saturate` or `brightness` |
| `filterAmount` | object | `100` per device | Filter: how much of the effect, 0 to 100 |
| `showExpandButton` | boolean | `false` | The button that opens the large view |

### Labels

From `labelAttributes.ts`.

| Attribute | Type | Default | Meaning |
| :--- | :--- | :--- | :--- |
| `showLabels` | boolean | `true` | The labels on the picture |
| `beforeLabel` | string | empty | Empty shows the translated "Before" |
| `middleLabel` | string | empty | Three Images: empty shows the translated "During" |
| `afterLabel` | string | empty | Empty shows the translated "After" |
| `labelVisibility` | string | `always` | `always` or `hover` |
| `labelPosition` | string | `end` | `start`, `center` or `end` |
| `labelColor` | string | empty | Text color |
| `labelBackgroundColor` | string | empty | Background color |

### Switches of the texts

From `textSwitchAttributes.ts`. A preset does not change them.

| Attribute | Type | Default | Meaning |
| :--- | :--- | :--- | :--- |
| `showCaption` | boolean | `true` | The caption |
| `showCredits` | boolean | `true` | The credits of the images |
| `showEyebrow` | boolean | `true` | The line above the title |
| `showTitle` | boolean | `true` | The title |
| `showText` | boolean | `true` | The text |
| `showDetails` | boolean | `true` | The details |
| `showButton` | boolean | `true` | The button |

### Handle and divider

From `handleAttributes.ts`.

| Attribute | Type | Default | Meaning |
| :--- | :--- | :--- | :--- |
| `handleShape` | string | `circle` | `circle`, `pill`, `bar`, `arrows` or `none` |
| `handleIcon` | string | empty | Name of an icon in the icon library. Empty shows two arrows |
| `handleIconHtml` | string | empty | The markup of that icon |
| `handleSize` | object | empty per device | In px |
| `handleColor` | string | empty | Color of the icon |
| `handleBackgroundColor` | string | empty | Background color |
| `handleBorderColor` | string | empty | Border color |
| `showDivider` | boolean | `true` | The line of the divider |
| `dividerWidth` | object | empty per device | Its thickness in px |
| `dividerColor` | string | empty | Its color |

### Images and frame

From `imageAttributes.ts`, `frameAttributes.ts`.

| Attribute | Type | Default | Meaning |
| :--- | :--- | :--- | :--- |
| `imageSize` | string | `full` | Registered image size that library images load |
| `aspectRatio` | object | empty per device | Such as `16/9`. Empty takes the ratio of the next larger device, and without any the one of the after image |
| `imageFit` | string | `cover` | `cover` or `contain` |
| `frameMaxWidth` | object | empty per device | Empty has no limit |
| `frameMaxWidthUnits` | object | `px` per device | Its unit |
| `frameBorder` | string | `none` | Border style |
| `frameBorderColor` | string | empty | Border color |
| `frameBoxShadowValues` | array | `[]` | The shadow, as the control stores it |
| `frameBoxShadowCssValue` | string | empty | The same as CSS |

### Caption and credits

From `captionAttributes.ts`.

| Attribute | Type | Default | Meaning |
| :--- | :--- | :--- | :--- |
| `captionColor` | string | empty | Color of the caption |
| `creditColor` | string | empty | Color of the credits |
| `captionAlign` | object | empty per device | `left`, `center` or `right`. Empty follows the page |

### Movement and videos

From `motionAttributes.ts`.

| Attribute | Type | Default | Meaning |
| :--- | :--- | :--- | :--- |
| `hintOnView` | boolean | `false` | One short movement when the comparison comes into view |
| `moveWithScroll` | boolean | `false` | The page scroll moves the divider |
| `autoSweep` | boolean | `false` | The divider travels by itself |
| `autoSweepFrom` | number | `0` | One end of its way, in percent |
| `autoSweepTo` | number | `100` | The other end |
| `autoSweepSpeed` | object | `4` per device | Seconds from one end to the other |
| `showPauseButton` | boolean | `true` | The pause button of the sweep |
| `videoAutoplay` | boolean | `false` | Two videos start when they come into view |
| `videoLoop` | boolean | `false` | They start again together |

### Watermark

From `watermarkAttributes.ts`.

| Attribute | Type | Default | Meaning |
| :--- | :--- | :--- | :--- |
| `watermarkType` | string | `none` | `none`, `text` or `image` |
| `watermarkText` | string | empty | The text |
| `watermarkImageId` | number | `0` | Attachment ID, 0 for an image by address |
| `watermarkImageUrl` | string | empty | Address of the image |
| `watermarkPosition` | string | `bottom-end` | `top`, `center` or `bottom`, joined by a hyphen with `start`, `center` or `end` |
| `watermarkOffset` | object | empty per device | Space to the edges in px |
| `watermarkImageWidth` | object | empty per device | Percent of the width of the frame |
| `watermarkTextSize` | object | empty per device | In px |
| `watermarkOpacity` | object | empty per device | In percent |
| `watermarkColor` | string | empty | Text color |

### Case and layout of the cases

From `caseAttributes.ts`.

| Attribute | Type | Default | Meaning |
| :--- | :--- | :--- | :--- |
| `contentLayout` | string | `plain` | `plain`, `card`, `split` or `hero` |
| `caseTitleTag` | string | `h3` | Tag of the title |
| `splitReverse` | boolean | `false` | Split: the content comes first |
| `splitMediaWidth` | object | empty per device | Split: share of the comparison in percent |
| `splitGap` | object | empty per device | Split: space between the two in px |
| `splitVerticalAlign` | string | `center` | Split: `top`, `center` or `bottom` |
| `heroContentPosition` | string | `bottom-start` | Hero: `bottom-start`, `bottom-end`, `top-start` or `top-end` |
| `heroContentWidth` | object | empty per device | Hero: width of the content in percent |
| `heroOverlay` | string | `gradient` | Hero: `gradient`, `panel` or `none` |
| `heroOverlayColor` | string | empty | Hero: its color |
| `collectionLayout` | string | `stack` | Several cases: `stack`, `grid` or `carousel` |
| `gridColumns` | object | empty per device | Grid: from 1 to 6 |
| `gridPhoneRow` | boolean | `false` | Grid: one row that scrolls sideways where the block is narrow |
| `casesGap` | object | empty per device | Space between the cases of a stack or a grid in px |

### Look of the case

From `caseCardAttributes.ts`, `caseTextAttributes.ts`, `caseButtonAttributes.ts`.

| Attribute | Type | Default | Meaning |
| :--- | :--- | :--- | :--- |
| `caseCardBackgroundColor` | string | empty | Background of the card |
| `caseContentAlign` | object | empty per device | `left`, `center` or `right`. Empty follows the page |
| `caseTitleColor` | string | empty | Color of the title |
| `caseTextColor` | string | empty | Color of the text |
| `caseDetailsColor` | string | empty | Color of the details |
| `caseButtonColorSwitcher` | string | `normal` | Colors that the panel shows: `normal` or `hover` |
| `caseButtonColor` | string | empty | Text color |
| `caseButtonColorHover` | string | empty | Text color on hover and keyboard focus |
| `caseButtonBackgroundColor` | string | empty | Background color |
| `caseButtonBackgroundColorHover` | string | empty | Background color on hover and keyboard focus |

### Carousel of cases

From `casesCarouselAttributes.ts`.

| Attribute | Type | Default | Meaning |
| :--- | :--- | :--- | :--- |
| `carouselPerColumn` | object | `1` per device | Cases per view |
| `carouselPerColumnGap` | object | `24` / `24` / `16` | Space between them in px |
| `infiniteLoop` | boolean | `false` | After the last case comes the first |
| `showNavigation` | object | `true` / `true` / `false` | The arrows |
| `showPagination` | object | `true` per device | The pagination |
| `paginationPositionType` | string | `outside` | `outside` or `inside` |
| `showCaseCount` | boolean | `false` | The count, such as "01 / 04" |
| `showThumbsNav` | boolean | `false` | The after images as thumbnails under the carousel. A shared attribute, like the next one |
| `thumbStripSize` | string | `small` | `small`, or `fill` for equal thumbnails across the width |

### Category filter

From `categoryFilterAttributes.ts`.

| Attribute | Type | Default | Meaning |
| :--- | :--- | :--- | :--- |
| `showCategoryFilter` | boolean | `false` | A button for each category over a grid |
| `categoryAllLabel` | string | empty | Text of the first button. Empty shows the translated "All" |
| `filterAlign` | object | empty per device | `left`, `center` or `right` |
| `filterButtonColor` | string | empty | Text color |
| `filterButtonBackgroundColor` | string | empty | Background color |
| `filterButtonActiveColor` | string | empty | Text color of the pressed button |
| `filterButtonActiveBackgroundColor` | string | empty | Its background color |

### Shared attributes of a carousel

From `src/carousel/attributes/carouselAttributes.ts`, which other blocks use too. The look and the place of the arrows and of the pagination have controls in this block. A carousel of cases has no autoplay, no free scroll and one row, whatever is stored.

| Attributes | Type | Default |
| :--- | :--- | :--- |
| `carouselRows`, `slidesPerStep` | object | `1` per device |
| `adaptiveHeight`, `autoplay`, `enableLazyLoad`, `stopOnLastSlide`, `reverseDirection`, `centeredSlides`, `freeMode`, `mousewheelControl`, `keyboardNavigation`, `dynamicBullets`, `showAutoplayProgress`, `navigationArrowsIconSwitcher`, `navigationArrowNormalCustomGradientSwitcher`, `navigationArrowHoverCustomGradientSwitcher` | boolean | `false` |
| `speed` | object | `800` per device |
| `autoplayDelay` | object | `5000` per device |
| `allowTouchMove`, `pauseOnHover`, `marqueePauseOnHover`, `showPlayPause`, `navigationArrowBorderLink`, `navigationArrowBorderRadiusLink`, `paginationDotsMarginLink`, `paginationNormalDotsBorderLink`, `paginationNormalDotsBorderRadiusLink`, `paginationActiveDotsBorderLink`, `paginationActiveDotsBorderRadiusLink` | boolean | `true` |
| `carouselEffect` | string | `slide` |
| `carouselDirection` | string | `horizontal` |
| `carouselVerticalHeight`, `navigationArrowPositionTopOffset`, `navigationArrowPositionLeftOffset`, `navigationArrowPositionRightOffset`, `navigationArrowPositionBottomOffset`, `paginationDotsPosition`, `paginationProgressbarPosition`, `paginationNormalDotsWidth`, `paginationNormalDotsHeight`, `paginationNormalDotsBorderRadius`, `paginationActiveDotsWidth`, `paginationActiveDotsHeight`, `paginationProgressbarHeight` | object | empty per device |
| `paginationType` | string | `bullets` |
| `carouselMode` | string | `carousel` |
| `marqueeSpeed` | number | `6000` |
| `autoplayProgressPosition` | string | `top` |
| `autoplayProgressColor` | string | `#007cba` |
| `autoplayProgressHeight` | number | `4` |
| `desktopGridColumns` | number | `3` |
| `desktopGridGap` | number | `24` |
| `navigationArrowsIconLeftAlign`, `navigationArrowsIconRightAlign` | string | `icon` |
| `navigationArrowsIconLeft` | string | `arrow-left` |
| `navigationArrowsIconLeftHtml`, `navigationArrowsIconLeftImageUrl`, `navigationArrowsIconLeftImageID`, `navigationArrowsIconRightHtml`, `navigationArrowsIconRightImageUrl`, `navigationArrowsIconRightImageID`, `navigationArrowColorHover`, `navigationArrowNormalGradientColor`, `navigationArrowNormalCustomGradientInputValue`, `navigationArrowHoverGradientColor`, `navigationArrowHoverCustomGradientInputValue`, `navigationArrowBorderColor`, `navigationArrowBorderHoverColor`, `navigationArrowDesktopBorderCssStyle`, `navigationArrowTabletBorderCssStyle`, `navigationArrowMobileBorderCssStyle`, `navigationArrowBoxShadowCssValue`, `navigationArrowBoxShadowHoverCssValue`, `paginationDotsDesktopMarginCssStyle`, `paginationDotsTabletMarginCssStyle`, `paginationDotsMobileMarginCssStyle`, `paginationActiveDotsBgColor`, `paginationNormalDotsBorderColor`, `paginationNormalDotsDesktopBorderCssStyle`, `paginationNormalDotsTabletBorderCssStyle`, `paginationNormalDotsMobileBorderCssStyle`, `paginationActiveDotsBorderColor`, `paginationActiveDotsDesktopBorderCssStyle`, `paginationActiveDotsTabletBorderCssStyle`, `paginationActiveDotsMobileBorderCssStyle`, `paginationActiveDotsDesktopBorderRadiusCssStyle`, `paginationActiveDotsTabletBorderRadiusCssStyle`, `paginationActiveDotsMobileBorderRadiusCssStyle`, `paginationFractionColor`, `paginationFractionColorHover`, `paginationProgressbarBGColor` | string | empty |
| `navigationArrowsIconLeftImageAlt` | string | `Left Arrow` |
| `navigationArrowsIconRight` | string | `arrow-right` |
| `navigationArrowsIconRightImageAlt` | string | `Right Arrow` |
| `navigationArrowSize` | object | `16` / `16` / `14` |
| `navigationArrowSizeUnits`, `navigationArrowWidthUnits`, `navigationArrowHeightUnits`, `navigationArrowBorderUnits`, `navigationArrowBorderRadiusUnits`, `navigationArrowGapUnits`, `navigationArrowPositionOutsidePaddingUnits`, `paginationDotsMarginUnits`, `paginationOutsideOffsetUnits`, `paginationNormalDotsWidthUnits`, `paginationNormalDotsHeightUnits`, `paginationNormalDotsBorderUnits`, `paginationNormalDotsBorderRadiusUnits`, `paginationActiveDotsWidthUnits`, `paginationActiveDotsHeightUnits`, `paginationActiveDotsBorderUnits`, `paginationActiveDotsBorderRadiusUnits`, `paginationProgressbarHeightUnits` | object | `px` per device |
| `navigationArrowColorSwitcher`, `navigationArrowBorderColorSwitcher`, `navigationArrowBoxShadowValuesSwitcher`, `paginationDotsSwitcher`, `paginationNormalDotsBorderColorSwitcher`, `paginationActiveDotsBorderColorSwitcher`, `paginationFractionColorSwitcher`, `paginationProgressbarBGColorSwitcher` | string | `normal` |
| `navigationArrowColor`, `paginationNormalDotsBgColor` | string | `#333333` |
| `navigationArrowNormalBackgroundType`, `navigationArrowHoverBackgroundType` | string | `classic` |
| `navigationArrowNormalClassicColor` | string | `#d2d2d2c7` |
| `navigationArrowHoverClassicColor` | string | `#787878b8` |
| `navigationArrowWidth`, `navigationArrowHeight` | object | `46` / `46` / `32` |
| `navigationArrowBorder`, `paginationNormalDotsBorder`, `paginationActiveDotsBorder` | string | `none` |
| `navigationArrowDesktopBorder`, `navigationArrowTabletBorder`, `navigationArrowMobileBorder`, `paginationDotsDesktopMargin`, `paginationDotsTabletMargin`, `paginationDotsMobileMargin`, `paginationNormalDotsDesktopBorder`, `paginationNormalDotsTabletBorder`, `paginationNormalDotsMobileBorder`, `paginationActiveDotsDesktopBorder`, `paginationActiveDotsTabletBorder`, `paginationActiveDotsMobileBorder`, `paginationActiveDotsDesktopBorderRadius`, `paginationActiveDotsTabletBorderRadius`, `paginationActiveDotsMobileBorderRadius` | object | empty on each side |
| `navigationArrowDesktopBorderRadius`, `navigationArrowTabletBorderRadius`, `navigationArrowMobileBorderRadius`, `paginationNormalDotsDesktopBorderRadius`, `paginationNormalDotsTabletBorderRadius`, `paginationNormalDotsMobileBorderRadius` | object | `50` on each side |
| `navigationArrowDesktopBorderRadiusCssStyle`, `navigationArrowTabletBorderRadiusCssStyle`, `navigationArrowMobileBorderRadiusCssStyle`, `paginationNormalDotsDesktopBorderRadiusCssStyle`, `paginationNormalDotsTabletBorderRadiusCssStyle`, `paginationNormalDotsMobileBorderRadiusCssStyle` | string | `50px 50px 50px 50px` |
| `navigationArrowBoxShadowValues`, `navigationArrowBoxShadowHoverValues` | array | `[]` |
| `navigationArrowPositionType` | string | `outside` |
| `navigationArrowVisibility` | string | `always` |
| `navigationArrowPosition` | string | `center` |
| `navigationArrowDirection` | string | `row` |
| `navigationArrowPositionTopOffsetUnits`, `navigationArrowPositionLeftOffsetUnits`, `navigationArrowPositionRightOffsetUnits`, `navigationArrowPositionBottomOffsetUnits`, `paginationDotsPositionUnits`, `paginationProgressbarPositionUnits` | object | `%` per device |
| `navigationArrowGap` | object | `10` per device |
| `navigationArrowPositionOutsidePadding` | object | `56` / `56` / `40` |
| `paginationOutsideOffset` | object | `30` per device |
| `paginationNormalDotsBorderHoverColor`, `paginationActiveDotsBorderHoverColor`, `paginationProgressbarBGActiveColor` | string | none |

### Shared attributes of the Advanced tab

From `src/carousel/attributes/globalAttributes.ts`, for the wrapper of the block.

| Attributes | Type | Default |
| :--- | :--- | :--- |
| `globalZIndex`, `globalNormalBackgroundImageUrl`, `globalHoverBackgroundImageUrl` | object | empty per device |
| `globalID`, `globalClass`, `globalNormalClassicColor`, `globalNormalGradientColor`, `globalNormalCustomGradientInputValue`, `globalHoverClassicColor`, `globalHoverGradientColor`, `globalHoverCustomGradientInputValue`, `globalBoxShadowCssValue`, `globalBoxShadowHoverCssValue`, `globalCustomCSS` | string | empty |
| `globalNormalBackgroundType`, `globalHoverBackgroundType` | string | `classic` |
| `globalNormalCustomGradientSwitcher`, `globalHoverCustomGradientSwitcher` | boolean | `false` |
| `globalNormalBackgroundImagePosition`, `globalHoverBackgroundImagePosition` | object | `{"x": 0.5, "y": 0.5}` per device |
| `globalNormalBackgroundImageAttachment`, `globalHoverBackgroundImageAttachment` | object | `scroll` per device |
| `globalNormalBackgroundImageRepeat`, `globalHoverBackgroundImageRepeat` | object | `no-repeat` per device |
| `globalNormalBackgroundImageSize`, `globalHoverBackgroundImageSize` | object | `cover` per device |
| `globalBorder` | string | `none` |
| `globalBorderColorSwitcher`, `globalBoxShadowValuesSwitcher` | string | `normal` |
| `globalBorderColor`, `globalBorderHoverColor` | string | none |
| `globalBoxShadowValues`, `globalBoxShadowHoverValues` | array | `[]` |

## 11. Presets and layouts

`preset.ts` has the list, and each preset has a file in `presets/`. A preset writes the values of the settings in `presets/baseStyles.ts`. Images, texts with their switches, links and the watermark stay.

| Preset | Layout | Classes of the wrapper | What it is |
| :--- | :--- | :--- | :--- |
| Slider | Classic | `is-preset-slider has-layout-classic` | A divider the visitor moves. The look of a new block |
| Slider | Editorial | `is-preset-slider has-layout-editorial` | A thin rule with a marker, and the labels under the picture |
| Fade | Track | `is-preset-fade has-layout-track` | One image turns into the other, with a track under the picture |
| Fade | Switch | `is-preset-fade has-layout-switch` | One image or the other, with a switch on the picture |
| Spotlight | Standard | `is-preset-spotlight has-layout-standard` | A round lens shows the after image at one spot |
| Side by Side | Standard | `is-preset-side-by-side has-layout-standard` | Both images whole, with an arrow from the first to the second |
| Case | Split | `is-preset-case has-layout-split` | The texts and the button beside the comparison |
| Case | Hero | `is-preset-case has-layout-hero` | The texts and the button on the picture |
| Collection | Carousel | `is-preset-collection has-layout-carousel` | Several cases, one after the other, with a count and arrows |
| Collection | Gallery | `is-preset-collection has-layout-gallery` | Many small comparisons in a grid, with category buttons and a large view |
| Collection | Cards | `is-preset-collection has-layout-cards` | Several cases as cards in a grid, and as a row on a phone |

## 12. Patterns

| File | Title | What it has |
| :--- | :--- | :--- |
| `patterns/before-after-comparison.php` | Before/After Comparison | One comparison |
| `patterns/before-after-case-card.php` | Before/After Case Card | One case as a card: a title, a line of text, two facts and a button |
| `patterns/before-after-case-carousel.php` | Before/After Case Carousel | Four cases in a carousel, each with a title |

All three have the look of Slider with Classic. Their pictures are drawings in `assets/images/patterns/`.

## 13. Transforms

| From | To | When |
| :--- | :--- | :--- |
| Two Image blocks | Before/After | Both have an address. The first one becomes the before image |
| Gallery | Before/After | It holds exactly two images, and does not load them from a query |
| Before/After | Two Image blocks | It has one comparison with both images, and no eyebrow, title, text, details, button text, button link or shown middle image, which an Image block could not hold |

An image that still uploads, or that takes its values from a block binding, cannot be changed into a comparison. Only the images and their alt texts go over, and the HTML anchor of a Gallery.
