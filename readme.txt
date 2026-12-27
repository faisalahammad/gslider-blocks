=== GSlider Blocks ===
Contributors: noruzzaman
Tags: slider, carousel, post carousel, logo carousel, gutenberg
Requires at least: 6.6
Tested up to: 7.2
Stable tag: 1.2.4
Requires PHP: 7.4
License: GPLv2 or later
License URI: http://www.gnu.org/licenses/gpl-2.0.html
Donate link: https://github.com/noruzzamans/gslider-blocks

Post Carousel, Product Carousel for WooCommerce, News Ticker, Logo, Image & Testimonial sliders for Gutenberg. Responsive, accessible & customizable.

== Description ==

The **GSlider Blocks** plugin allows you to easily add customizable and responsive sliders to your WordPress website. Perfect for both beginners and developers, this plugin provides powerful slider blocks for the WordPress block editor (Gutenberg). Customize slider content, transitions, navigation, and more, while enjoying full control over slider styling and functionality.

== Available Blocks ==

**1. Base Slider Block**
Create stunning hero sliders with predefined content elements. Perfect for homepage banners, promotional sliders, and featured content showcases.

* Pre-built slide structure with Title, Subtitle, Description, and Button
* Transition effects: Slide, Fade, Coverflow, Flip, and Creative in slider mode; Slide and Coverflow in carousel mode
* Full background image/color support with overlay options
* Responsive navigation arrows and pagination controls
* Content alignment and positioning controls
* Custom spacing and padding options

**2. Flexi Content Block**
Build completely custom slides using any Gutenberg blocks. Ultimate flexibility for creative slider designs.

* Use ANY WordPress blocks inside slides (images, text, buttons, galleries, etc.)
* Full creative control with InnerBlocks support and quick slide add/duplicate toolbar controls
* Slide effects: Slide, Fade, Coverflow, Flip, and Creative in slider mode; Slide and Coverflow in carousel mode
* Horizontal and Vertical slider directions with responsive height options (Fixed, Auto, Minimum height)
* Continuous Marquee mode with per-device toggle, configurable scroll speed, and pause-on-hover behavior
* Autoplay progress countdown bar with per-device visibility, top/bottom placement, height, and color controls
* Top and bottom SVG shape dividers with 10 presets, color, height units, opacity, flip, and invert options
* Interactive cursor follower navigation supporting icon, image, static text, and directional label modes
* Optional per-device image lightbox (fsLightbox) for Image and Gallery blocks inside slides
* Native Gutenberg block transforms from Core Cover, Group, and Gallery blocks directly into slides
* Loop, autoplay, grab cursor, touch/swipe, keyboard, and mousewheel navigation

**3. Logo Carousel Block**
Display client logos, partner brands, or sponsor images in a beautiful, animated carousel.

* Easy logo management with drag & drop reordering
* Hover effects: Grayscale-to-color, opacity, scale, and lift animations
* Clickable logos with custom URLs and link settings
* Block Transforms: Convert Core Gallery blocks directly into a Logo Carousel while preserving links, alt text, and captions
* Tooltips and captions with full styling options
* Responsive slides per view configuration
* Lazy loading for optimized performance

**4. Image Slider Block**
Show photos, products or artwork as a slider, a carousel, a moving row or a row of doors, and start from a preset.

* 17 presets: Standard, Classic, Hero, Theatre, Split, Thumbnails, Gallery Grid, Arches, Framed, Stack, Coverflow, Filmstrip, Marquee, Horizon, Next Up, Contents, and Unfold
* 2 patterns with pictures to replace: Thumbnail Gallery and Unfolding Panels
* Lightbox: Opens images and videos in a full-screen overlay with zoom, captions, thumbnails, a counter, an optional slideshow and full keyboard and screen reader support, switched on per device. Custom links open where it is off
* Video Slides: Play a video file, YouTube or Vimeo in a slide. Nothing of the video loads before a click on its play button. A video file can have captions, or play as a silent background loop, which loads when its slide comes into view
* Thumbnails: A strip of small images below or beside the slider, for each device
* Images: Aspect ratio, fit, position and overlay for each device, another image for tablets or phones on any slide, and the size of the file to load
* Captions: Over the image, on hover, below it or beside it, with a gradient behind the text and a button for each slide
* Effects: Slide, Coverflow, Fade, Flip, Cube, Cards, and Creative with five transition styles, plus a slow zoom
* Layout: Columns with a decimal place, up to three rows, vertical direction, natural image width, Continuous Marquee, and Unfold, where a press on a narrow door opens its image
* Movement: Infinite Loop or Rewind, Fill the Loop for a centered slider with few images, Center Few Slides, Slides per Step, Free Drag, and Random Order
* Pagination: Dots, a number, a progress bar, or the names of the slides
* Autoplay: Comes with a play/pause button and an optional progress line. It waits while the slider is out of view or used with the keyboard, and does not start on its own for visitors who ask for less motion
* Links and tooltips for each image, and links that open the page at one slide
* Block Transforms: Convert Core Gallery, Image, and Cover blocks into an Image Slider while keeping alt text, captions, and links

**5. Testimonial Block**
Showcase customer testimonials, reviews, and feedback in a beautiful, interactive slider or carousel layout with star ratings.

* Author Info: Display author name, designation, and customizable avatar image
* Star Ratings: SVG-based star ratings with fractional support (e.g. 4.5 stars) or custom rating images
* Quote Icon: Choose between SVG icon or custom uploaded image for quote decoration
* Flexible Content Ordering: Drag to reorder content sections (quote, content, rating, author)
* RichText Editing: Edit title, testimonial text, author name, and designation directly in the editor
* Per-slide Background: Individual background color, gradient, and image with overlay and opacity controls
* Responsive Design: Fully customizable columns and spacing for Desktop, Tablet, and Mobile
* Transitions: Slide, Fade, Coverflow, Flip, and Creative in slider mode; Slide and Coverflow in carousel mode

**6. Post Carousel Block**
Show posts, pages or any custom post type in a carousel, grid or ticker, straight from a query.

* 13 presets: Classic Card, Modern Overlay, Editorial Split, Cinematic Hero, Split Hero, Minimal Typographic, Centered Spotlight, Coverflow, Overlay Grid, Newsroom Stage, Marquee Row, Responsive Grid, and Changelog Timeline
* Query by post type, taxonomy terms, authors, custom fields, order, and offset, or hand-pick posts and show related posts
* Card details: featured image with fallback, category badges, author, absolute or relative date, reading time, comment count, excerpt, and Read More button
* Transitions: Slide, Fade, Coverflow, Cube, Cards, and Flip, plus vertical direction, continuous marquee, and a desktop grid that turns into a carousel on phones
* Thumbnail strip, autoplay progress line, and play/pause button
* Structured data for search engines (ItemList and BlogPosting JSON-LD)
* Converts from and to the core Latest Posts block, and from the core Query Loop
* Right-to-left, reduced-motion, keyboard, and screen reader support

**7. News Ticker Block**
Show the latest headlines on one line, like a breaking-news bar.

* Step, Marquee, Vertical, and Typewriter styles, with a Slide or Fade change between headlines
* Label, optional date, previous/next buttons, and a play/pause button
* Uses the same post query options as the Post Carousel

**8. Product Carousel Block** (needs WooCommerce 9.8 or newer)
Show products from your WooCommerce store as a carousel of product cards, with every feature free.

* 16 product sources: latest, featured, on sale, best sellers, top rated, related, upsells, cross-sells, category, tag, brand, any other product taxonomy, hand-picked, SKUs, recently viewed, and the products in the cart
* Filters: categories, tags, attributes, brands, price range, stock status, product type, keyword, date, custom field, and author, plus exclusions
* 13 presets: Studio, Runway, Lookbook, Big Sale, Spec, Market, Noir, Candy, Launch, Stage, Mosaic, Journal, and Ticker, or the theme's own product card
* 6 ready-made shop sections: New Arrivals, On Sale Now, Best Sellers, Featured Product Hero, Related Products, and Shop by Price
* Buying: Add to cart and Buy now, quantity, variation swatches or a select, variations as their own cards, and quick view
* Card details: rating, price with a sale countdown, stock bar, SKU, brand, categories, description, and badges for sale, new, featured, best seller, top rated, and out of stock; drag the parts into any order
* Images: a second image or zoom on hover, a lightbox with the gallery, and product videos
* Adds to the cart without a page reload, also on cached pages, and updates the Mini-Cart
* Carousel, continuous marquee, multiple rows, or a desktop grid that turns into a carousel on phones; hide on chosen devices
* Converts from the WooCommerce Product Collection and product grid blocks, and back to Product Collection
* Keyboard, screen reader, right-to-left and reduced-motion support

== Key Features ==

* **Multiple Transition Effects:** Slide, Fade, Coverflow, Flip, and Creative (Image Slider, and Base Slider, Flexi Content, and Testimonial in slider mode), with Cube and Cards in Image Slider; Slide and Coverflow in carousel mode and for Logo Carousel
* **Fully Responsive:** Separate settings for Desktop, Tablet, and Mobile
* **Navigation Controls:** Customizable arrows (icons or images), pagination (bullets, fraction, progressbar), autoplay progress bar, and interactive cursor follower navigation
* **Advanced Layouts & Transforms:** Continuous marquee ticker mode, vertical direction, SVG shape dividers, and one-click Core Gallery, Cover, and Group block transforms
* **Performance Optimized:** Built with Swiper.js for smooth, hardware-accelerated animations
* **Accessibility Ready:** Keyboard navigation, ARIA labels, and touch support
* **Custom Styling:** Full control over colors, typography, spacing, borders, and shadows
* **Google Fonts:** Built-in typography options with Google Fonts integration

== Support ==

If you have any questions, please email us at **[gsliderblocks@gmail.com](mailto:gsliderblocks@gmail.com)**

== Installation ==

There are no prerequisites for installing **GSlider Blocks**. Only the Product Carousel block needs another plugin, WooCommerce 9.8 or newer. You can follow the steps below to complete the installation.

= Automatic Installation =
1.  Go to `Plugins > Add New` screen from your WordPress website dashboard.
2.  Search for `GSlider Blocks`.
3.  Install and activate the plugin, that's it!

== Frequently Asked Questions ==

= Does the plugin come for free? =

Yes, it's completely free.

= Do I need WooCommerce? =

Only for the Product Carousel block, which needs WooCommerce 9.8 or newer. All other blocks work without it.

= Can I customize the appearance of each slide individually? =

Yes, each slide can be customized independently with different content, backgrounds, and styling options.

= Does GSlider Blocks work with any WordPress theme? =

Yes, GSlider Blocks is designed to work with any WordPress theme that supports the block editor.

= What is the difference between Base Slider and Flexi Content? =

Base Slider has pre-built content elements (title, subtitle, description, button) for quick setup. Flexi Content allows you to use any Gutenberg blocks inside slides for complete creative freedom.

= Why do my slides show overlapping content with Creative, Coverflow, or Flip effects? =

These are 3D transition effects where slides are stacked in layers. If your slides have transparent backgrounds, content from slides behind will show through. To fix this, add a background color or background image to each slide in your slider settings.

= Why does my Image Slider show a play/pause button after the update? =

Since version 1.2.5, an Image Slider with Autoplay on shows this button, also when it was made with an older version. Visitors who use a keyboard or a touch screen need it to stop the movement. There are two ways to switch it off:

* For one slider: open its page in the editor, turn off Play/Pause Button under Carousel Settings, and save.
* For all sliders that were saved before this version: add this line to your own code: `add_filter( 'gslider_runtime_play_pause', '__return_false' );`

A slider with a background video always keeps the button.

= Which browsers do the sliders need? =

Chrome or Edge 110, Firefox 112, Safari 16.4, or a newer version. Some details of the Image Slider presets, such as the mirror on the floor of Coverflow, show only in browsers that know them.

= Where can I explore the design system and UI components? =

You can inspect all 23 isolated Gutenberg block controls, responsive breakpoints, and design tokens in our interactive Storybook explorer:
https://noruzzamans.github.io/gslider-blocks/

== Source Code & Build Instructions ==

The uncompiled, human-readable source code (blocks, React components, scripts, build config) is publicly available at https://github.com/noruzzamans/gslider-blocks. The `build/` directory in this plugin is generated from that source.

To build and compile the production assets from source:
0. Clone the repository: `git clone https://github.com/noruzzamans/gslider-blocks`
1. Install dependencies: `npm install` and `composer install`
2. Compile production assets: `npm run build`

`assets/js/zenlightbox.min.js` and `assets/css/zenlightbox.min.css` are built from the folder `packages/zenlightbox` with `npm run zenlightbox:sync`, after `npm --prefix packages/zenlightbox ci`.

== Contributing & Community ==

GSlider Blocks is 100% open-source software! We warmly welcome community contributions, bug reports, and feedback:

* GitHub Repository: https://github.com/noruzzamans/gslider-blocks
* Contribution Guide: https://github.com/noruzzamans/gslider-blocks/blob/main/CONTRIBUTING.md
* Browse Good First Issues: https://github.com/noruzzamans/gslider-blocks/issues?q=is%3Aissue+is%3Aopen+label%3A%22good+first+issue%22
* Interactive Component Storybook: https://noruzzamans.github.io/gslider-blocks/

== AI Assistant & Developer Tooling ==

GSlider Blocks has its own Model Context Protocol (MCP) server, which runs on your computer without cloud costs. It works with AI coding assistants that support MCP, such as Claude Desktop, Cursor, Antigravity, and Cline.

Developers and designers can inspect block schemas, generate validated slider markup, and load starter design templates locally:

* NPM Package: https://www.npmjs.com/package/@gslider/mcp-server
* Instant NPX Runner: `npx -y @gslider/mcp-server`
* MCP Developer Documentation: https://github.com/noruzzamans/gslider-blocks/tree/main/packages/mcp-server

== Third-Party Libraries ==

This plugin bundles and uses the following open-source third-party libraries:
* **Swiper.js** (v14.x)
  - Source: https://swiperjs.com/
  - Repository: https://github.com/nolimits4web/swiper
  - License: MIT License (https://github.com/nolimits4web/swiper/blob/master/LICENSE)
* **ZenLightbox** (v0.1.0), this plugin's own lightbox library
  - Source: `packages/zenlightbox` in the plugin's repository (https://github.com/noruzzamans/gslider-blocks/tree/main/packages/zenlightbox)
  - License: MIT License (https://github.com/noruzzamans/gslider-blocks/blob/main/packages/zenlightbox/LICENSE)
* **fslightbox** (v3.7.4, free/basic version)
  - Source: https://fslightbox.com/ (npm: https://www.npmjs.com/package/fslightbox)
  - License: MIT License (https://github.com/banthagroup/fslightbox/blob/master/LICENSE)
* **Font Awesome Free SVG Icons** (v6.x)
  - Source: https://fontawesome.com/
  - License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/)

== Trademarks ==

GSlider Blocks is an independent plugin. It is not affiliated with, endorsed by, or sponsored by Automattic, WooCommerce, Google, or any other company named on this page. WooCommerce is a trademark of Automattic Inc. All other product names and trademarks belong to their owners and are used here only to say what the plugin works with.

== External Services ==

This plugin may connect to or load resources from external third-party services in the following scenarios:

1. **Google Fonts API**
   - **Service URL:** `https://fonts.googleapis.com`
   - **Purpose:** Dynamically loads Google Web Fonts selected by the user in the block typography settings to render custom slider fonts.
   - **Data Sent:** Only standard HTTP request headers (font family, weight variants, user agent) are sent by the browser. No personal identifiable user information is sent or stored.
   - **Terms & Privacy:**
     - Terms of Service: https://developers.google.com/fonts/terms
     - Privacy Policy: https://policies.google.com/privacy

2. **YouTube (video player)**
   - **Service URL:** `https://www.youtube-nocookie.com`
   - **Purpose:** Plays a YouTube video that the site owner added to an Image Slider slide or to a product in the Product Carousel.
   - **When:** Only after a visitor presses the play button of that video. Before that, the page holds a poster image from the site and a button, and requests nothing from YouTube.
   - **Data Sent:** The visitor's browser loads the player from YouTube's `youtube-nocookie.com` address. The request holds the video ID, the site's address (as a parameter and, where the browser allows it, as referrer), the visitor's IP address, and browser details. The player then loads its own files and the video from YouTube and Google; what it sends or stores from then on is decided by YouTube.
   - **Terms & Privacy:**
     - Terms of Service: https://www.youtube.com/t/terms
     - Privacy Policy: https://policies.google.com/privacy

3. **Vimeo (video player)**
   - **Service URL:** `https://player.vimeo.com`
   - **Purpose:** Plays a Vimeo video that the site owner added to an Image Slider slide or to a product in the Product Carousel.
   - **When:** Only after a visitor presses the play button of that video. Before that, the page holds a poster image from the site and a button, and requests nothing from Vimeo.
   - **Data Sent:** The visitor's browser loads the player with Vimeo's do-not-track parameter (`dnt=1`). The request holds the video ID (with the privacy code of an unlisted video), the site's address as referrer where the browser allows it, the visitor's IP address, and browser details. The player then loads its own files and the video from Vimeo and the hosts it uses; what it sends or stores from then on, cookies included, is decided by Vimeo.
   - **Terms & Privacy:**
     - Terms of Service: https://vimeo.com/legal
     - Privacy Policy: https://vimeo.com/legal/privacy/policy

4. **Gravatar (author pictures)**
   - **Service URL:** `https://secure.gravatar.com`
   - **Purpose:** Shows the post author's picture in the Post Carousel. The plugin uses the avatar address that WordPress returns, which is on Gravatar unless the site has changed it.
   - **When:** When a visitor views a Post Carousel that shows author pictures. They are on by default; to stop the request, turn off "Show Author Avatar" in the block for every device, or "Show Avatars" under Settings > Discussion for the whole site.
   - **Data Sent:** The visitor's browser loads the picture. The request holds a hash of the author's email address (in the picture's address), the site's address as referrer where the browser allows it, the visitor's IP address, and browser details.
   - **Terms & Privacy:**
     - Terms of Service: https://automattic.com/tos/
     - Privacy Policy: https://automattic.com/privacy/

These requests come from the visitor's browser; the plugin itself sends nothing to these services and stores nothing about the visitor for them. An image or video file that the site owner links from another host is the owner's own content, not a service of the plugin.

The plugin does not track usage or send any data about the site.

== Screenshots ==

1. All 8 blocks: Post Carousel, Product Carousel, Testimonial, Base Slider, Flexi Content, Image Slider, Logo Carousel, and News Ticker.
2. Post Carousel: show posts, pages, or any custom post type, with 13 ready-made presets.
3. Six of the 13 Post Carousel presets: Cinematic Hero, Overlay Grid, Editorial Split, Newsroom Stage, Coverflow, and Minimal Typographic.
4. Product Carousel: show products from your WooCommerce store with price, rating, sale badge, and Add to cart.
5. Six of the 13 Product Carousel presets: Lookbook, Noir, Market, Candy, Big Sale, and Mosaic.
6. Base Slider: a full-width hero slide with a title, text, and a button.
7. Testimonial: customer reviews with star ratings and author photos.
8. Image Slider with captions, and Logo Carousel.
9. Card presets of the Post Carousel in the block editor.
10. Set the number of columns for desktop, tablet, and mobile.
11. Style settings: the typography of a slide title in the block editor.

== Changelog ==

= 1.2.5 – Unreleased =
* Requirement: The blocks need WordPress 6.6 or later in the editor, so this is now the minimum version. Sliders already on your pages keep working.
* Image Slider: After the update, sliders that already have Autoplay on show a play/pause button, without saving them again. There are two ways to switch it off. For one slider, turn off Play/Pause Button under Carousel Settings and save the page. For all sliders saved before this version, return false from the filter `gslider_runtime_play_pause`.
* Image Slider: New Presets panel. The first preset, Standard, gives the look of a new slider and keeps your images, links and captions.
* Image Slider: New preset Classic: three pictures in a row with their text below, in the colors of your theme.
* Image Slider: New preset Hero: one wide picture with a very large headline and a link. It plays on its own and has a pause button.
* Image Slider: New preset Theatre: a dark room where every picture is shown whole, with a small line of text and the number below it.
* Image Slider: New preset Split: a picture beside a block of color with a large sentence, with numbers instead of dots.
* Image Slider: New preset Thumbnails: a large picture with all the others beside it, for a product or a flat.
* Image Slider: New preset Gallery Grid: two rows of black and white squares that turn page by page, for an event or a team.
* Image Slider: New preset Arches: pictures in tall arches, the middle one larger with its text below it, for a wedding, a hotel or a florist.
* Image Slider: New preset Framed: whole pictures in frames, hanging on cords at three heights like in a gallery, for an artist or a print shop.
* Image Slider: New preset Stack: a pile of printed photos on a yellow table. Flick the top one away.
* Image Slider: New preset Coverflow: square covers turned in depth above a shiny dark floor, for albums, books or posters.
* Image Slider: New preset Filmstrip: a strip of film to push along, with frame numbers and a progress line, for a photo report.
* Image Slider: New preset Marquee: a tilted ribbon of pictures that never stops, with a button to pause it.
* Image Slider: New preset Horizon: three wide strips on top of each other that move up and down, with tall arrows beside them, for landscapes and panoramas.
* Image Slider: New preset Next Up: a big poster with the next picture waiting in the corner. Press it and it grows.
* Image Slider: New preset Contents: a large list of names beside the picture, for projects, courses and studios.
* Image Slider: New pagination type Names: a list with the caption of each slide, for sliders with one slide in view.
* Image Slider: New preset Unfold: one large picture beside narrow doors with their names. Press a door to open it.
* Image Slider: Two new patterns, Thumbnail Gallery and Unfolding Panels, each with six pictures to replace with your own.
* Image Slider: A new lightbox, ZenLightbox, opens in every slider that has the lightbox on. Nothing has to be saved again.
* Image Slider lightbox: Zoom with buttons, a click, the wheel, two fingers, or the keyboard, and the caption where the slide shows it.
* Image Slider lightbox: Video slides are part of the set. A YouTube or Vimeo player still loads only after a press on its play button.
* Image Slider lightbox: Works with the keyboard and with screen readers, in the language of the site. The slider stands still while the lightbox is open and then shows the last image, and a video that plays in the slider pauses.
* Image Slider lightbox: A row of thumbnails, open on wide screens and behind a button on small ones. The controls fade when nothing happens.
* Image Slider lightbox: New panel Lightbox, for each device. It turns the counter, the thumbnails and the zoom on or off, and shows the captions as in the slides, always or never. A slideshow button can be added, and the fullscreen button removed. Without a change the lightbox stays as it is.
* Image Slider: The lightbox script now loads only on pages where a slider has the lightbox on.
* Image Slider: New effects Fade, Flip and Cube under Carousel Effect. They show one image at a time and run while Number of Columns is 1 on every device; with more columns the slider slides.
* Image Slider: New effect Cards, a stack of images. The switch Card Shadows darkens the cards behind the top one.
* Image Slider: New effect Creative with four transition styles: Push, Tilt, Depth and Shift.
* Image Slider: New transition style Corner for the effect Creative. The next picture waits small in the corner.
* Image Slider: New settings Slow Zoom and Zoom Amount under Carousel Effect. The image of the active slide zooms in or out slowly where fewer than two slides show. With Autoplay on, the play/pause button is turned on with it. Visitors who ask for less motion see no zoom.
* Image Slider: New setting Carousel Mode under Carousel Settings. Continuous Marquee moves the images as one row that never stops, at a speed you set for each device, and repeats them where there are fewer than fill it. With Natural Image Width the images keep their own widths and pass at one speed. The row waits under the pointer, while a visitor uses the keyboard in it, and with its play/pause button. Visitors who ask for less motion get the standard slider with its arrows and dots.
* Image Slider: New Carousel Mode Unfold. One image is open and the others stand beside it as narrow doors with their caption as a name; a press on a door opens it. On phones the doors lie on top of each other. New settings Doors in View and Closed Door Size.
* Image Slider: New setting Rows under Carousel Settings, for each device. Two or three rows of images slide together, with the column gap between them too. With more than one row the slider uses the Slide effect, and Rewind in place of Infinite Loop. Sliders you already have do not change.
* Image Slider: New setting Slide Direction under Layout & Content Setting. Vertical moves the slides up and down, in a slider with a height for each device. It can be vertical on some devices only, and a phone starts horizontal, so visitors can scroll past the slider. Coverflow, Flip, Cube, Cards and Creative stay horizontal. Sliders you already have do not change.
* Image Slider: New switch Natural Image Width under Carousel Settings, for each device. Landscape and portrait photos stand side by side at one height, each as wide as it is, and none is cropped unless it is wider than the slider.
* Image Slider: Number of Columns takes one decimal place, so a part of the next image can show that there is more to swipe, such as 1.2 on a phone.
* Image Slider: New setting Center the Active Slide under Carousel Settings. With a decimal number of columns, a part of the images on both sides shows.
* Image Slider: New switch Center Few Slides under Carousel Settings. Where all slides fit into the slider, they stand together in the middle, without arrows and dots.
* Image Slider: New switch Fill the Loop under Carousel Settings. A centered slider with three images or more repeats them where they are too few for a loop, so there is an image at both sides from the start. The presets Arches and Coverflow use it.
* Image Slider: New setting Rewind under Carousel Settings. At the last image, Next goes back to the first one, without a loop.
* Image Slider: New setting Slides per Step under Carousel Settings, for each device. One press or swipe can move several images or a full page, with one dot for each step.
* Image Slider: New switch Free Drag under Carousel Settings. The slider glides with a swipe and stops anywhere. Arrows and dots still go slide by slide.
* Image Slider: New switch Random Order under Carousel Settings. The slides are shuffled in the visitor's browser on each page view, so it also works on a cached page.
* Image Slider: New switch Hash Navigation under Carousel Settings. A slide with an anchor gets its own link, which opens the page at that slide. The address follows the slides and adds nothing to the browser history.
* Image Slider: New setting Play/Pause Button under Carousel Settings. Visitors can stop a slider that moves on its own, also with the keyboard and on a touch screen. It is on when you turn Autoplay on, and in the Full-Width Hero Slider pattern.
* Image Slider: New setting Autoplay Progress Line under Carousel Settings. A thin line at the top or bottom of the slider fills until the next image comes. Its color and its height per device can be set. It stands still when the slider does, and is not shown to visitors who ask for less motion.
* Image Slider: New setting Aspect Ratio under Layout & Content Setting, for each device. The slides keep the chosen shape at every width, and the page does not move when the slider starts. Sliders you already have keep their height until you choose a ratio.
* Image Slider: New settings Image Fit and Image Position under Layout & Content Setting, for each device. Cover fills the slide, Contain shows the whole image, and the position chooses which part of the image stays in view. Sliders you already have look the same until you choose a fit.
* Image Slider: New setting Image Size under Performance Settings. The slides on the front end load the chosen file, and no larger one, instead of the full upload. The lightbox still opens the full image, and the editor keeps showing it. An image without a file of that size keeps the full one, and images from other sites stay as they are.
* Image Slider: A slide can have another image on tablets and on phones, such as an upright crop. Choose them with the new button Device Images in the toolbar of the slide. The editor shows the image of the previewed device, and the lightbox opens the main image.
* Image Slider: New switch Image Overlay in the image panel of the Styles tab, for each device. A color you choose, with its transparency, lies over the images and under the captions. Clicks go through it, and a video that waits for a click has none.
* Image Slider: A slide can have its own overlay color, or none, with the new button Slide Overlay in its toolbar. It shows on every device, also where Image Overlay is off.
* Image Slider: New setting Caption Position under Layout & Content Setting. With Overlay on hover, a caption shows while the pointer is over its slide or the keyboard is used in the slider. On a touch screen it always shows.
* Image Slider: Caption Position has the choice Below image. The images keep one size, and a long caption makes only the slide longer. Default caption colors change to dark text, which can be read on a light page. An image without a fit of its own gets Cover, so it fills its frame above the caption.
* Image Slider: New Caption Position Beside image. The caption and the slide button stand in a panel beside the image, on the side and in the width you choose, and below the image on phones, or on tablets too.
* Image Slider: New switch Gradient behind caption. White caption text can then be read over a bright image.
* Image Slider: New switch Enable Slide Buttons under Show / Hide Elements. Each slide can get a button with its own text and link, which stands in the caption. Set it with the new Edit Button in the toolbar of the slide.
* Image Slider: New panel Slide Button in the Style tab with the typography of the slide buttons, their text and background color, also for hover and keyboard focus, and their padding and border radius for each device.
* Image Slider: New switch Show Thumbnails, for each device. A row of small images below the slider shows which slide is in view, and a press on one goes to its slide. Two new Thumbnails panels set their number, gap, height, corners, opacity and the color of the active one.
* Image Slider: New setting Thumbnail Position in the Thumbnails panel, for desktops and tablets. The thumbnails can stand at the left or the right of the slider, as tall as the slider, in a strip whose width you set. On phones they stay below it.
* Image Slider: A slide can play a video file from your media library. Choose Video file in the video settings of the slide. The slide shows its image until a visitor presses play, and the poster image can be replaced there too.
* Image Slider: A video file can play as a silent background loop. Choose Background loop under Playback in the video settings of the slide. The slider then always has the play/pause button, and visitors who ask for less motion see the image.
* Image Slider: New settings Play Background Video, per device, and Do Not Play for Data Saver Visitors under Performance Settings. They show while a slide has a background video. Where it does not play, the file does not load and the image shows.
* Image Slider: A video file can have a captions file (WebVTT) with a language and a label. Visitors switch the captions on in the menu of the player, and a background loop always shows them.
* Image Slider: With Autoplay on, the slider goes on after a video file that a visitor started has ended. It waits while the video plays, also when it is played again.
* Image Slider: Only one video of the Image Sliders on a page plays at a time, YouTube and Vimeo included. A caption over the image is hidden once a video file plays in its slide, so it does not cover the controls.
* Image Slider: New panel Slides in the settings. Drag a slide in the list to change its position. The preview then shows the moved slide, also after Move Left and Move Right, instead of going back to the first one.
* Image Slider: The caption and the alt text of a slide can be edited in the block, with a new button in the toolbar of the slide. An edited text stays when the gallery is opened again, the other slides follow the media library as before.
* Image Slider: A slide can be marked as decorative, so that screen readers skip its image. An image that is a link or opens the lightbox keeps its name.
* Image Slider: A slide can be hidden with a new button in its toolbar, and shown again later with its link, caption, tooltip and video. A hidden slide is not on the page and is not counted.
* Image Slider: One or more Image blocks, or Cover blocks with an image, can be turned into an Image Slider. The first heading or paragraph of a cover becomes the caption; its overlay, buttons and other blocks are not carried over.
* Image Slider: Phones and tablets now load a smaller file of each picture from the media library instead of the full upload. Nothing has to be saved again. The filter `gslider_responsive_images` turns it off, and `gslider_responsive_images_sizes` lets a theme change the sizes.
* Image Slider: With Image Fit on Cover, a photo in a slide that is taller than the shape of the photo loads a file that is large enough for the part you see, so it stays sharp.
* Image Slider: For visitors who ask for reduced motion, the slider no longer moves on its own and changes slides without animation. A change of the setting works at once.
* Image Slider: Autoplay now waits while a visitor uses the slider with the keyboard, and the Tab key goes only to links of slides that can be seen. Without arrows and dots it goes through all slides and brings each one into view.
* Image Slider: Autoplay now waits while the slider is scrolled out of view.
* Image Slider: Screen readers get only the slides that can be seen. A slider without arrows and dots hides none.
* Image Slider: Screen readers get the names of the slider, its arrows, dots and slides, and the video play button in the language of the site. Nothing has to be saved again.
* Image Slider: Captions are no longer marked as live regions, which could make a screen reader announce them while the slider moves on its own.
* Image Slider: Arrows, pagination dots and slide links show a clear two-colour ring when they are reached with the keyboard, and a slide link no longer shows a line after a mouse click. Nothing has to be saved again.
* Image Slider: Pagination dots are easier to hit. Up to 10 dots, and dynamic dots, have an area of 24 by 24 pixels each and stand 8 pixels further apart. More than 10 dots keep their spacing and get an area 24 pixels high. To get the old spacing back, set `--swiper-pagination-bullet-horizontal-gap: 4px` on the block in your own CSS.
* Image Slider: With Infinite Loop on and too few images for it, the slider goes from the last image back to the first instead of mixing up their order. Nothing has to be saved again.
* Image Slider: With Caption Position on Below image, the arrows stand in the middle of the images, and dots inside the slider stand under the captions.
* Image Slider: A slider inside a Row block or a grid column stays as wide as its place, instead of growing without end.
* Image Slider: In Safari, a slider that loops no longer moves the focused slide out of view when a visitor goes through its links with the keyboard.
* Image Slider: A slider made with version 1.2.0 or older keeps the space between its slides when its page is opened and saved again.
* Image Slider: Opening a slider made with version 1.2.0 or older no longer fills in the Additional CSS class(es) field, and a wide or full width stays set.
* Image Slider: A slider with arrows that an Author, a Contributor or a site administrator of a network saved on WordPress 7.0 or older no longer shows an error about invalid content in the editor.
* Image Slider: A slider with links no longer shows that error either after WordPress 6.6 or older added noopener to the links.
* Image Slider: Custom arrow icons show again on sliders that an Author, a Contributor or a site administrator of a network saved. Nothing has to be saved again.
* Image Slider: On a slider that an Author, a Contributor or a site administrator of a network saved, the pagination has its distance from the images again. Nothing has to be saved again.
* Image Slider: In a slider whose slides were written by hand or by a script, without an ID, each button of a slide changes only that slide in the editor. Delete removed all slides before. "Edit images" keeps these slides too.
* Image Slider: A mouse press on a slide in the editor selects the block, and the slider no longer follows the pointer over the settings afterwards.
* Image Slider: "Edit images" keeps the slides made with "Duplicate", with everything set for them. It dropped them before.
* Image Slider: The toolbar of a slide in the editor also shows when one of its buttons is reached with the keyboard, and on a narrow slide its buttons wrap instead of covering the next slide.
* Fix: The Post Carousel no longer loads author pictures when avatars are turned off under Settings > Discussion.
* Fix: The block switches on the GSlider dashboard work on sites that use SQLite, such as WordPress Playground.
* Documentation: Listed the video hosts and the author picture service under External Services.
* Developers: The new ring of the Image Slider is set on `.swiper-button-prev`, `.swiper-button-next` and `.swiper-pagination-bullet` with `:focus-visible` and the wrapper class twice, and for a slide link on `.gslider-image-slider-content-wrapper::after`. Site CSS that styles this focus has to be at least as specific.
* Developers: The REST API reports the columns and gaps an Image Slider shows when its stored setting leaves out a device.
* Developers: The filter `gslider_legacy_lightbox` brings back the previous lightbox for now. It will be removed in a later release.

= 1.2.4 – December 24, 2026 =
* New Block: Product Carousel shows the products of your WooCommerce store in a carousel. Every feature is free.
* Product Carousel sources: 16 product sources, including best sellers, top rated, related products, upsells, cross-sells, brands, SKUs, recently viewed products, and the products in the cart.
* Product Carousel filters: categories, tags, attributes, brands, exclusions, product type, price range, stock status, keyword, date, custom field, and author, with any or all matching.
* Product Carousel cards: Add to cart, Buy now, quantity, variation swatches, quick view, lightbox, a second image on hover, video, badges, a sale countdown, a stock bar, and drag-to-reorder card parts.
* Product Carousel looks: 13 presets, 6 shop section patterns, multi-row carousels, adaptive height, and a live editor preview that slides like the page.
* Product Carousel weight: one 12 KB script and a 13 KB stylesheet (gzip) beside the shared Swiper library. The image lightbox, quick view, recently viewed products, and the cart load only when used.
* Flexi Content: Added a background overlay with a colour, gradient, and opacity for each slide.
* Post Carousel: Added multi-row carousels, slides per step, centered slides, free mode, adaptive height, arrows that show only on hover or keyboard focus, and numbers, lines, and scrollbar pagination.
* Post Carousel: With the Products post type, hidden products and products shown only in search results no longer appear, as in the shop.
* Post Carousel: The Cube and Cards effects no longer make the page scroll sideways on phones and with full-width blocks.
* Post Carousel: The card entrance animation now plays when the cards come into view, and the hover lift or zoom works after it.
* Post Carousel: Card details: category labels line up with the title in Editorial Split, Split Hero, and Changelog Timeline; Split Hero keeps its text together beside the photo; the marquee's pause button no longer covers the categories; and the turned cards of the Coverflow effect are no longer shaded grey.
* Post Carousel: The marquee now stops at once when the pointer is on it, instead of first moving on to the next card, and no longer gets stuck after a link in it had keyboard focus.
* Post Carousel: The Read More arrow and custom arrow icons now always show on the page, also in blocks saved before the editor had loaded its icons.
* Base Slider, Flexi Content, Image Slider, Logo Carousel & Testimonial: Blocks with custom arrow icons or a quote icon no longer show "unexpected or invalid content" when a page is opened in another browser.
* Post Carousel: The arrows stay usable after a swipe to the first or last page, and the last page has no empty slot.
* Slider Engine: Updated Swiper to version 14.5. Sliders now need Chrome or Edge 110, Firefox 112, or Safari 16.4 and newer.
* Responsive Design: Background images and custom gradients now stay in place on tablets and phones.
* Image Slider & Logo Carousel: The chosen hover values now apply on the live site.
* Base Slider & Testimonial: New blocks now get their default content padding on every device.
* Accessibility: Keyboard focus now pauses autoplay in the Post Carousel, slides out of view are skipped by the Tab key, and the pagination dots are one tab stop with a larger tap area.
* Editor: Fixed an error when a background image is chosen or removed.
* Icon Picker: Icons can be removed again, and they show when the browser's storage is full, blocked, or outdated.
* Typography & Shadows: The font list shows the saved font, its popup stays open in Safari and on touch screens, and undo works for shadows.
* Security: Stricter checks for SVG uploads, icons, and responsive styles, and for who can read post revisions through the REST API.
* MCP Server: Released @gslider/mcp-server 1.2.0 with support for Product Carousel and custom icons, and stricter checks of CSS values and links.
* Props: Heartfelt thanks to all community contributors who helped shape this release: @faisalahammad, @harryhawwy69, @jay23606, @flaviomartil, @arrafipd, @tu-lasizzzz, @khairatjabar64-netizen.

= 1.2.3 – December 13, 2026 =
* New Block: Post Carousel shows posts, pages, or custom post types in a carousel, grid, or ticker, with 13 ready-made presets.
* New Block: News Ticker shows the latest headlines on one line, like a breaking-news bar.
* Base Slider: Added URL hash navigation so each slide can have its own link.
* Flexi Content: Added a centered slides option.
* Image Slider: Added privacy-friendly YouTube and Vimeo video slides that load the video only after a click.
* Testimonial: Added a review date, a vertical slider orientation, and transforms from the core Quote and Pullquote blocks.
* Testimonial & Flexi Content: Added Left/Right alignment for vertical slider pagination.
* Testimonial: Added a screen reader text alternative for the star rating and showed empty text fields on the editor canvas.
* Logo Carousel: Fixed each logo losing its link and tooltip when the gallery was edited.
* Slider Fixes: Kept new slides in order with Infinite Loop on, and kept slide edits in sync between the canvas, the settings panel, and undo.
* Block Fixes: Kept a saved blockId when a post is edited, matched attribute defaults to their declared types, and fixed an editor crash while loading Google Fonts.
* Style Engine: Fixed a fallback value that dropped the next CSS declaration, and hid captions on devices where Show Caption is off.
* Editor: Kept responsive control labels as they are written and named the gradient presets.
* Security: Hardened SVG upload validation to keep only known elements and attributes, drop external references, and reject unsafe DOCTYPE content, and let administrators check SVG files uploaded before this release.
* Security: The REST API now checks status and read access before expanding synced patterns, limits custom field queries to users who can edit posts, and sanitizes block attributes like slides.
* Privacy: Removed the Appsero usage-tracking client and its opt-in notice. The plugin no longer sends any usage data, and the weekly tracking event and stored opt-in options are cleared on the next admin visit.
* Admin Dashboard: Blocks Manager toggles no longer lose each other's changes, show the real failure reason for each block, offer a retry when the dashboard fails to load, and keep JavaScript-only third-party blocks visible when GSlider blocks are disabled.
* MCP Server: Released @gslider/mcp-server 1.1.0 with support for the new blocks, validation of the whole slide tree, and clearer errors for unknown slide keys.
* Props: Heartfelt thanks to all community contributors who helped shape this release: @faisalahammad, @harryhawwy69, @rue-eru, @kotlalokeshwari098.

= 1.2.2 – November 9, 2026 =
* Flexi Content: Added continuous smooth marquee ticker mode with per-device toggle, configurable scroll speed, pause-on-hover behavior, and reduced-motion support.
* Flexi Content: Added vertical slider direction with dedicated fixed height controls, top/bottom arrow alignment, and Y-axis creative transitions.
* Flexi Content: Added customizable autoplay progress countdown line indicator with per-device visibility, top/bottom positioning, height, and color controls.
* Flexi Content: Added interactive cursor follower navigation with icon, image, static text, and directional label modes plus full styling controls on the frontend.
* Flexi Content: Added top and bottom SVG shape dividers with 10 presets and per-device visibility, height units, color, opacity, flip, and invert controls.
* Flexi Content: Added optional per-device image lightbox (fsLightbox) for Image and Gallery blocks inside slides while preserving custom page links.
* Flexi Content: Added desktop grab cursor toggle for drag navigation and toolbar controls to add or duplicate slides directly in the editor.
* Block Transforms: Added native Gutenberg transforms from Core Gallery to Image Slider, Logo Carousel, and Flexi Content (excluding dynamic/bound galleries), plus Cover and Group multi-block transforms to Flexi Content.
* Image Slider: Upgraded Lightbox control to a responsive per-device toggle (Desktop, Tablet, Mobile) and supported opening custom image links safely when lightbox is disabled.
* Image Slider: Fixed normal and hover image wrapper background color output on the frontend.
* Security: Enforced strict wrapper-scoped CSS selector validation in StyleGenerator so arbitrary or unscoped selectors cannot bypass block containment.
* Style Engine: Emitted @media rules after Desktop CSS so Tablet and Mobile styles override Desktop properly, and honored Tablet/Mobile border-radius across all blocks.
* Style Engine: Fixed invalid unlinked responsive spacing CSS declarations across viewports.
* Block Fixes: Applied Global ID and Global Class cleanly once on outer slider wrappers, regenerated colliding blockId values immediately upon block or slide duplication, and guarded empty blockId pagination selectors.
* Swiper & Patterns: Enabled Swiper dynamic observers for Flexi Content sliders inside tabs and modals, scoped Swiper CSS overrides per slider, and regenerated all bundled block patterns to match current markup.
* Accessibility & i18n: Restored keyboard focus outlines in slider stylesheets per WCAG 2.4.7 and wrapped Gutenberg editor aria-label strings with i18n translations across all blocks.
* Admin Dashboard: Made dashboard React views translatable with WP-CLI makepot support, achieved WCAG AA contrast compliance, fixed ARIA/keyboard/toast live-region accessibility, enabled retry handling, and added dynamic module counts.
* Maintenance & QA: Expanded PSR-4 unit tests (SupportSVG, FontLoader), hardened WPCS test escaping and sanitization, cleaned up JSDoc tags and nested ternaries, and added the root GPLv2 LICENSE file.
* Props: Heartfelt thanks to all community contributors who helped shape this release: @faisalahammad, @harryhawwy69, @Ptraaah, @Ankitavasudev, @barkya28, @pralav-25, @riteshyadav33302111-cell.

= 1.2.1 – November 1, 2026 =
* Performance: Optimized Largest Contentful Paint (LCP) with high-priority slide image preloading and deferred non-critical script execution.
* Performance: Accelerated slider transitions with GPU-enforced CSS hardware acceleration and pre-initialized slide flex rows to eliminate Cumulative Layout Shift (CLS).
* Security: Implemented strict Content Security Policy (CSP) nonce filters for inline styles and scripts, hardening compliance with enterprise security headers.
* Accessibility: Restored visible keyboard focus rings on navigation arrows per WCAG 2.4.7 guidelines.
* Accessibility: Added support for prefers-reduced-motion media queries and enabled keyboard focus tooltips on :focus-within.
* Accessibility: Enhanced screen reader ARIA labels across pagination containers and sortable slider controls.
* Swiper Engine: Fixed active slide desynchronization in infinite loop mode by switching from activeIndex to realIndex for duplicate slides.
* Block Fixes: Corrected rating star gap units and desktop fallback handling in Testimonial Slider.
* Block Fixes: Resolved tablet background hover styling in Logo Carousel and localized button placeholders in Base Slider.
* Block Fixes: Restored core Additional CSS classes (customClassName) support on frontend wrapper in Image Slider and all blocks.
* Admin & Architecture: Cleaned up obsolete dashboard endpoints and hardened REST API routing.
* MCP AI Ecosystem: Officially published @gslider/mcp-server on NPM with zero-install npx support, model context protocol tools, and GitHub Actions trusted publishing.
* Maintenance: Cleaned up unused imports, dead variables, and refined code documentation across block components.
* Props: Heartfelt thanks to all community contributors and WordPress.org forum reporters who helped shape this release: @huzaifaalmesbah, @hmbashar, @Nethsara14, @Pushkar-Shahi, @rejaulalomkhan, @Zhiyilang, @blank-0007, @p00jitha, @Aaqibhafeezkhan, @Sinkleberg, @dbdefault, @ect2000, @irfat-ifti, @madhavidayma21, @mahender9390, @tu-lasizzzz, @devmuhib, @ateliercommodore, @jrevillini.

= 1.2.0 – October 19, 2026 =
* Storybook Design System: Integrated 23 isolated Gutenberg UI controls with live interactive explorer (https://noruzzamans.github.io/gslider-blocks/).
* Accessibility: Integrated @storybook/addon-a11y with automated WCAG 2.1 AA accessibility auditing across all inspector controls.
* Architecture: Native Gutenberg block patterns, PSR-4 singleton architecture, and decoupled headless REST API serialization (/wp-json/gslider/v1/blocks/<id>).
* Admin Dashboard: Streamlined modern admin dashboard with live metrics, quickstart guide, and block toggles.
* MCP AI Integration: Built-in local Model Context Protocol server for AI coding assistants.
* Security: Eliminated dynamic CSS file generation in wp-content/uploads/ in favor of safe, block-scoped inline styles rendered via wp_add_inline_style().
* Security: Implemented strict CSS sanitization and selector scoping to prevent arbitrary CSS injection, rejecting disallowed selectors and dangerous CSS rules.
* Security: Fully cleaned up legacy custom CSS attributes and removed unused code editor dependencies across all blocks.
* Security: Bundled Font Awesome icon library locally within the plugin, completely removing runtime remote asset fetching from external repositories.
* Documentation: Fixed 404 broken URLs in readme.txt for Appsero license and privacy policy links to valid endpoints.

= 1.1.9 – October 14, 2026 =
* Security: Removed custom CSS input editor and arbitrary code insertion across all blocks to strictly comply with WordPress.org security guidelines.
* Security: Sanitized dynamic CSS output via `wp_strip_all_tags()` and strict protocol/tag filtering in StyleGenerator.
* Compatibility: Removed deprecated `libxml_disable_entity_loader()` calls in SVG validator in favor of secure `LIBXML_NONET` flag.
* Compatibility: Fixed PHP parse issues on earlier PHP versions by removing private class constants, void return types, and trailing function-call commas.
* Compatibility: Updated minimum declared PHP version to PHP 7.4.
* Library Update: Upgraded `appsero/client` from v2.0.4 to v2.0.7.
* Documentation: Added dedicated sections for source repository, build instructions, third-party libraries, and external services disclosure.

= 1.1.8 – August 20, 2026 =
* Compliance: Updated and refactored codebase to fully adhere to all WordPress.org Plugin Directory Guidelines and Security Standards.
* Security: Hardened SVG upload validation with robust XXE injection protection and case-insensitive XSS attribute scanning.
* Security: Enhanced input sanitization, data validation, and output escaping across all blocks and controls.
* Optimization: Optimized code structure and resolved all errors/warnings per WordPress Plugin Check (PCP) requirements.
* Fix: Restored PHP 7.x compatibility (replaced PHP 8.0+ `str_contains()` with `strpos()`).
* Fix: Wrapped all `error_log()` calls in `WP_DEBUG` checks per WordPress development standards.
* Fix: Removed deprecated `load_plugin_textdomain()` call (auto-loaded by WordPress.org since WP 4.6).
* Optimization: Cleaned up redundant admin assets and optimized script loading for better performance.


= 1.1.7 – May 10, 2026 =
- Added Testimonial Slider block with Swiper.js integration
- Author Info: Display author name, designation, and customizable avatar image
- Star Rating: SVG-based star ratings with fractional support (e.g. 4.5 stars)
- Custom Rating Images: Upload custom SVG or image for rating icons
- Quote Icon: Choose between SVG icon or custom image for quote decoration
- Flexible Content Ordering: Drag to reorder content sections (quote, content, rating, author)
- RichText Editing: Edit title, testimonial text, author name, and designation directly in the editor
- Per-slide Background: Individual background color, gradient, and image with overlay and opacity controls
- Responsive Design: Fully customizable columns and spacing for Desktop, Tablet, and Mobile
- Transitions: Slide, Fade, Coverflow, Flip, and Creative in slider mode; Slide and Coverflow in carousel mode

= 1.1.6 – February 9, 2026 = 
**New Block: Image Slider**
- Added Image Slider block with Swiper.js integration
- Lightbox Support: View images in a stunning full-screen overlay
- Custom Tooltips: Add descriptive hover text with complete styling control (typography, colors, position)
- Clickable Images: Link each image to custom internal or external URLs
- Caption Support: Display and style image captions for better context
- Responsive Design: Fully customizable columns and spacing for Desktop, Tablet, and Mobile
- Transitions: Slide and Coverflow effects powered by Swiper.js

= 1.1.5 – December 30, 2025 = 
**Fixed: Fade effect initial load glitch**
- Resolved an issue where the first slide would briefly animate from right to left when using the fade effect on page load
- Improved slider initialization to disable transitions during initial positioning
- Fix applies to both wrapper and individual slide elements for consistent behavior

= 1.1.4 – December 19, 2025 = 
**New: SVG Icons support for toolbar actions**
- Icons are now consistent across Logo Carousel and Image Slider blocks
- Improved code maintainability with single-source icon management

= 1.1.3 – December 16, 2025 = 
**New Block: Logo Carousel**
- Added fully-featured Logo Carousel block with Swiper.js integration
- Logo Management: Add, remove, duplicate, and reorder logos with drag & drop
- Advanced Carousel Controls: Autoplay, infinite loop, navigation arrows, pagination (bullets/fraction/progressbar)
- Responsive Settings: Configure slides per view, spacing, and speed for Desktop, Tablet, and Mobile
- Logo Styling: Customizable hover effects including grayscale-to-color transition, opacity, scale, and lift animations
- Logo Links: Enable clickable logos with custom URLs, target, and rel attributes
- Tooltips: Add custom tooltip text with full styling controls (typography, colors, positioning, spacing, borders)
- Captions: Display logo captions with complete styling options
- Responsive Visibility: Show/hide individual logos on specific devices
- Vertical Alignment: Control logo positioning (top, middle, bottom) within slides
- Performance: Built-in lazy loading support for optimized page speed
- Navigation: Customizable arrow icons/images with flexible positioning (inside/outside)
- Accessibility: Keyboard navigation, mousewheel control, and ARIA labels
- Google Fonts: Full support for custom typography with Google Fonts integration

= 1.1.2 – December 04, 2025 = 
- **Added**: keyboard Navigation control

= 1.1.1 – November 15, 2025 = 
- **Fixed**: Minor CSS issues

= 1.1.0 – October 11, 2025 =
- **Fixed**: Fixed-height mode now uses the tallest (max-content) slide to set a uniform slider and background-image height across all Flexi Content items, resolving the navigation “bottom jump”.

= 1.0.10 – October 02, 2025 =
- **Added**: Accessibility improvements — navigation arrows.
- **Fixed**: Height unit support (px, %, vh, vw, em, rem) and range validation for min/height.
- **Fixed**: Auto-height alignment issue causing content/navigation jump.

= 1.0.9 – September 29, 2025 =
- **Added**: Minimum height option for all blocks  
- **Fixed**: Minor CSS issues  

= 1.0.8 – September 20, 2025 =
- **Added**: Auto height option for all blocks  
- **Added**: Responsive support for navigation and pagination  
- **Fixed**: Minor CSS issues  
- **Enhanced**: Settings layout design

= 1.0.7 – July 27, 2025 =
- **Added**: Base Slider Content Padding Options
- **New**: Introduced **"Flexi Content"** block support inside sliders using `gslider-blocks/flexi-content-item` with dynamic InnerBlocks integration.

= 1.0.6 – July 16, 2025 =
- **Fixed**: Resolved deprecated code issues to ensure compatibility with the latest standards.
- **Fixed**: Corrected navigation padding issues for improved layout consistency.

= 1.0.5 – July 07, 2025 =
Fixed navigation position issues

= 1.0.4 July 02 2025 =
Added: Custom Navigation Icon option for sliders.
Users can now set custom left and right navigation icons from the Navigation settings for improved design flexibility.

Added: Support for custom icon images or SVG uploads.
Users can upload their own image files or SVG icons as navigation arrows to better match their site branding and design systems.

= 1.0.3 June 27 2025 =
Enhancements:

Updated the Navigation settings panel for greater layout flexibility.

Added Position Type toggle with options: Inside and Outside.

Introduced Arrow Direction dropdown (e.g., Row, Column) for custom navigation layout.

New Offset Controls: Added adjustable Top, Right, Bottom, and Left Offset sliders with support for both % and px units.

Added Gap setting to control spacing between navigation elements, with unit selection and reset capability.

Added Padding control to define spacing around the entire navigation component.

UI Improvements:

Enhanced slider responsiveness and alignment for a smoother user experience.

Grouped controls more logically to improve usability and clarity.

= 1.0.2 June 21 2025 =
New Features:
Element Toggles: Added options to show/hide Subtitle, Title, Description, Button, Navigation, and Pagination directly from the General tab.

Style Sections: New grouped style controls for each element (Title, Subtitle, Button, etc.) for easier customization.

Advanced Options: Added Layout, Background, Border & Shadow, and Custom CSS sections under the Advanced tab.

Improvements:
Unified Control Panel: Settings are now context-aware and cleaner, combining all slider options into one organized panel.

Better UX: Enhanced slider item management and updated tab structure (General, Style, Advanced) for smoother workflow.

Replaced the old Z-index-only Advanced tab with full design control options.

Retired the basic layout for a modern, component-based settings UI.

= 1.0.0 =
Initial release
