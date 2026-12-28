var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// ../../src/blocks/image-slider/image-slider-entry.js
var image_slider_entry_exports = {};
__export(image_slider_entry_exports, {
  attributes: () => attributes_default,
  deprecated: () => deprecated_default,
  meta: () => block_default,
  presets: () => presets,
  save: () => Save,
  styling: () => styling_default
});
module.exports = __toCommonJS(image_slider_entry_exports);

// ../../src/blocks/image-slider/block.json
var block_default = {
  $schema: "https://schemas.wp.org/trunk/block.json",
  apiVersion: 3,
  name: "gslider-blocks/image-slider",
  version: "1.2.4",
  title: "Image Slider",
  category: "gslider-blocks",
  description: "Versatile image slider with captions, lightbox, and advanced interactive effects.",
  keywords: [
    "image",
    "images",
    "client image",
    "brand",
    "brand image",
    "partner",
    "carousel",
    "slider",
    "image slider"
  ],
  example: {
    attributes: {
      preview: true
    },
    viewportWidth: 410
  },
  supports: {
    html: false,
    anchor: false,
    align: [
      "wide",
      "full"
    ]
  },
  textdomain: "gslider-blocks",
  editorScript: [
    "file:./index.js",
    "gslider-blocks-swiper-script"
  ],
  editorStyle: [
    "file:./index.css",
    "gslider-blocks-swiper-style"
  ],
  style: [
    "file:./style-index.css",
    "gslider-blocks-swiper-style"
  ],
  viewScript: [
    "file:./view.js",
    "gslider-blocks-swiper-script"
  ]
};

// ../../src/blocks/image-slider/attributes/settingsAttributes.ts
var settingsAttributes = {
  /** Start Carousel Settings */
  carouselPerColumn: {
    type: "object",
    default: {
      Desktop: 1,
      Tablet: 1,
      Mobile: 1
    }
  },
  /** Rows that slide together, 1 to 3. Read it with `slideRows()`. */
  carouselRows: {
    type: "object",
    default: {
      Desktop: 1,
      Tablet: 1,
      Mobile: 1
    }
  },
  /** Slides as wide as their image at the height of the slider. */
  carouselAutoWidth: {
    type: "object",
    default: {
      Desktop: false,
      Tablet: false,
      Mobile: false
    }
  },
  carouselPerColumnGap: {
    type: "object",
    default: {
      Desktop: 0,
      Tablet: 0,
      Mobile: 0
    }
  },
  slidesPerStep: {
    type: "object",
    default: {
      Desktop: 1,
      Tablet: 1,
      Mobile: 1
    }
  },
  speed: {
    type: "object",
    default: {
      Desktop: 800,
      Tablet: 800,
      Mobile: 800
    }
  },
  autoplay: {
    type: "boolean",
    default: false
  },
  /**
   * Whether a slider with autoplay has a play/pause button. No default, so a
   * slider that never had the choice differs from one with the button off.
   */
  showPlayPause: {
    type: "boolean"
  },
  /** File of the slide images on the front end. Only PHP reads it. */
  imageSize: {
    type: "string",
    default: "full"
  },
  enableLazyLoad: {
    type: "boolean",
    default: false
  },
  /** Devices on which the looping videos play. The others show the image. */
  enableBackgroundVideo: {
    type: "object",
    default: {
      Desktop: true,
      Tablet: true,
      Mobile: true
    }
  },
  /** Whether visitors who asked their browser to save data get the image. */
  backgroundVideoSaveData: {
    type: "boolean",
    default: true
  },
  autoplayDelay: {
    type: "object",
    default: {
      Desktop: 1e3,
      Tablet: 1e3,
      Mobile: 1e3
    }
  },
  showAutoplayProgress: {
    type: "boolean",
    default: false
  },
  autoplayProgressPosition: {
    type: "string",
    default: "bottom"
  },
  autoplayProgressColor: {
    type: "string",
    default: "#007cba"
  },
  autoplayProgressHeight: {
    type: "object",
    default: {
      Desktop: 3,
      Tablet: 3,
      Mobile: 3
    }
  },
  infiniteLoop: {
    type: "boolean",
    default: true
  },
  /** Repeats the images where a centred loop has too few of them. */
  fillLoop: {
    type: "boolean",
    default: false
  },
  rewind: {
    type: "boolean",
    default: false
  },
  centeredSlides: {
    type: "boolean",
    default: false
  },
  centerFewSlides: {
    type: "boolean",
    default: false
  },
  enableRandomOrder: {
    type: "boolean",
    default: false
  },
  allowTouchMove: {
    type: "boolean",
    default: true
  },
  freeMode: {
    type: "boolean",
    default: false
  },
  pauseOnHover: {
    type: "boolean",
    default: false
  },
  stopOnLastSlide: {
    type: "boolean",
    default: false
  },
  reverseDirection: {
    type: "boolean",
    default: false
  },
  /**
   * `carousel`, `marquee` for one row that never stops, or `unfold` for one open
   * picture beside narrow doors.
   */
  carouselMode: {
    type: "string",
    default: "carousel"
  },
  /** Milliseconds for one slide to pass in a marquee. */
  marqueeSpeed: {
    type: "object",
    default: {
      Desktop: 6e3,
      Tablet: 6e3,
      Mobile: 6e3
    }
  },
  marqueePauseOnHover: {
    type: "boolean",
    default: true
  },
  /** Doors in view in the Unfold layout, 2 to 8. The open one counts. */
  unfoldDoors: {
    type: "object",
    default: {
      Desktop: 6,
      Tablet: 5,
      Mobile: 6
    }
  },
  /** Pixels of a closed door, 48 to 160. */
  unfoldClosedSize: {
    type: "object",
    default: {
      Desktop: 86,
      Tablet: 66,
      Mobile: 58
    }
  },
  carouselEffect: {
    type: "string",
    default: "slide"
  },
  /** Read it with `verticalDevices()`: not every effect can run up and down. */
  carouselDirection: {
    type: "string",
    default: "horizontal"
  },
  /** Read it with `verticalDevices()`. */
  carouselVerticalDevices: {
    type: "object",
    default: {
      Desktop: true,
      Tablet: true,
      Mobile: true
    }
  },
  /** Height of the whole slider while it is vertical. */
  carouselVerticalHeight: {
    type: "object",
    default: {
      Desktop: "",
      Tablet: "",
      Mobile: ""
    }
  },
  carouselVerticalHeightUnits: {
    type: "object",
    default: {
      Desktop: "px",
      Tablet: "px",
      Mobile: "px"
    }
  },
  /** Darkens the cards behind the top one. Only the effect `cards` reads it. */
  cardsSlideShadows: {
    type: "boolean",
    default: true
  },
  creativeTransitionStyle: {
    type: "string",
    default: "push"
  },
  /** Slow zoom on the active slide: `none`, `in` or `out`. */
  kenBurnsEffect: {
    type: "string",
    default: "none"
  },
  /** The larger scale of that zoom. */
  kenBurnsScale: {
    type: "object",
    default: {
      Desktop: 1.15,
      Tablet: 1.15,
      Mobile: 1.15
    }
  },
  /**
   * How the title and the button of a slide come in: `none`, `rise`, `lift`,
   * `focus`, `gather`, `side` or `turn`.
   */
  textEntrance: {
    type: "string",
    default: "none"
  },
  /** `slow`, `normal` or `fast`. */
  textEntranceSpeed: {
    type: "string",
    default: "normal"
  },
  mousewheelControl: {
    type: "boolean",
    default: false
  },
  keyboardNavigation: {
    type: "boolean",
    default: false
  },
  enableHashNavigation: {
    type: "boolean",
    default: false
  },
  paginationType: {
    type: "string",
    default: "bullets"
  },
  dynamicBullets: {
    type: "boolean",
    default: false
  },
  /** End Carousel Settings */
  showCaption: {
    type: "object",
    default: {
      Desktop: false,
      Tablet: false,
      Mobile: false
    }
  },
  /** Start Show/Hide Elements */
  paginationPositionType: {
    type: "string",
    default: "outside"
  },
  showNavigation: {
    type: "object",
    default: {
      Desktop: true,
      Tablet: true,
      Mobile: true
    }
  },
  showPagination: {
    type: "object",
    default: {
      Desktop: true,
      Tablet: true,
      Mobile: true
    }
  }
  /** End Show/Hide Elements */
};
var settingsAttributes_default = settingsAttributes;

// ../../src/blocks/image-slider/attributes/imageAttributes.ts
var imageAttributes = {
  /** Start image Link Settings */
  enableimageLinks: {
    type: "boolean",
    default: false
  },
  /** Whether a slide with a button text and a button link shows its button */
  enableSlideButtons: {
    type: "boolean",
    default: false
  },
  enableLightbox: {
    type: "object",
    default: {
      Desktop: false,
      Tablet: false,
      Mobile: false
    }
  },
  /** Empty for the captions the slides show, `show` or `hide`. */
  lightboxCaption: {
    type: "object",
    default: {
      Desktop: "",
      Tablet: "",
      Mobile: ""
    }
  },
  lightboxCounter: {
    type: "object",
    default: {
      Desktop: true,
      Tablet: true,
      Mobile: true
    }
  },
  lightboxThumbnails: {
    type: "object",
    default: {
      Desktop: true,
      Tablet: true,
      Mobile: true
    }
  },
  lightboxZoom: {
    type: "object",
    default: {
      Desktop: true,
      Tablet: true,
      Mobile: true
    }
  },
  lightboxFullscreen: {
    type: "object",
    default: {
      Desktop: true,
      Tablet: true,
      Mobile: true
    }
  },
  lightboxSlideshow: {
    type: "object",
    default: {
      Desktop: false,
      Tablet: false,
      Mobile: false
    }
  },
  showTooltip: {
    type: "boolean",
    default: false
  },
  imageLinkTarget: {
    type: "string",
    default: "_blank"
  },
  imageLinkRel: {
    type: "string",
    default: "noopener noreferrer"
  },
  imageLinkHoverEffect: {
    type: "string",
    default: "none"
  },
  imageLinkHoverOpacity: {
    type: "object",
    default: {
      Desktop: 0.8,
      Tablet: 0.8,
      Mobile: 0.8
    }
  },
  imageLinkHoverScale: {
    type: "object",
    default: {
      Desktop: 1.05,
      Tablet: 1.05,
      Mobile: 1.05
    }
  },
  imageLinkHoverLift: {
    type: "object",
    default: {
      Desktop: 10,
      Tablet: 10,
      Mobile: 10
    }
  },
  imageLinkHoverLiftUnits: {
    type: "object",
    default: {
      Desktop: "px",
      Tablet: "px",
      Mobile: "px"
    }
  },
  imageLinkTransitionDuration: {
    type: "object",
    default: {
      Desktop: 300,
      Tablet: 300,
      Mobile: 300
    }
  },
  /** End image Link Settings */
  /** Layout & Content Setting */
  layoutHeight: {
    type: "object",
    default: {
      Desktop: "",
      Tablet: "",
      Mobile: ""
    }
  },
  layoutHeightUnits: {
    type: "object",
    default: {
      Desktop: "px",
      Tablet: "px",
      Mobile: "px"
    }
  },
  verticalAlign: {
    type: "object",
    default: {
      Desktop: "center",
      Tablet: "center",
      Mobile: "center"
    }
  },
  imageAspectRatio: {
    type: "object",
    default: {
      Desktop: "",
      Tablet: "",
      Mobile: ""
    }
  },
  imageFit: {
    type: "object",
    default: {
      Desktop: "",
      Tablet: "",
      Mobile: ""
    }
  },
  imagePosition: {
    type: "object",
    default: {
      Desktop: "",
      Tablet: "",
      Mobile: ""
    }
  },
  /** End Layout & Content Setting */
  /** Start image Max Width */
  imageMaxWidth: {
    type: "object",
    default: {
      Desktop: "",
      Tablet: "",
      Mobile: ""
    }
  },
  imageMaxWidthUnits: {
    type: "object",
    default: {
      Desktop: "%",
      Tablet: "%",
      Mobile: "%"
    }
  },
  /** End image Max Width */
  /** Start image Padding */
  imagePaddingUnits: {
    type: "object",
    default: {
      Desktop: "px",
      Tablet: "px",
      Mobile: "px"
    }
  },
  imagePaddingDesktop: {
    type: "object",
    default: {
      top: "",
      bottom: "",
      left: "",
      right: ""
    }
  },
  imagePaddingDesktopCssStyle: {
    type: "string",
    default: ""
  },
  imagePaddingTablet: {
    type: "object",
    default: {
      top: "",
      bottom: "",
      left: "",
      right: ""
    }
  },
  imagePaddingTabletCssStyle: {
    type: "string",
    default: ""
  },
  imagePaddingMobile: {
    type: "object",
    default: {
      top: "",
      bottom: "",
      left: "",
      right: ""
    }
  },
  imagePaddingMobileCssStyle: {
    type: "string",
    default: ""
  },
  imagePaddingLink: {
    type: "boolean",
    default: true
  },
  /** End image Padding */
  /** Start image Background */
  imageNormalBackgroundType: {
    type: "string",
    default: "classic"
  },
  imageNormalClassicColor: {
    type: "string",
    default: ""
  },
  imageNormalGradientColor: {
    type: "string",
    default: ""
  },
  imageNormalCustomGradientSwitcher: {
    type: "boolean",
    default: false
  },
  imageNormalCustomGradientInputValue: {
    type: "string",
    default: ""
  },
  imageHoverBackgroundType: {
    type: "string",
    default: "classic"
  },
  imageHoverClassicColor: {
    type: "string",
    default: ""
  },
  imageHoverGradientColor: {
    type: "string",
    default: ""
  },
  imageHoverCustomGradientSwitcher: {
    type: "boolean",
    default: false
  },
  imageHoverCustomGradientInputValue: {
    type: "string",
    default: ""
  },
  /** End image Background */
  /** Start image Border */
  imageBorder: {
    type: "string",
    default: "none"
  },
  imageBorderColorSwitcher: {
    type: "string",
    default: "normal"
  },
  imageBorderColor: {
    type: "string"
  },
  imageBorderHoverColor: {
    type: "string"
  },
  imageBorderUnits: {
    type: "object",
    default: {
      Desktop: "px",
      Tablet: "px",
      Mobile: "px"
    }
  },
  imageBorderDesktop: {
    type: "object",
    default: {
      top: "",
      bottom: "",
      left: "",
      right: ""
    }
  },
  imageBorderDesktopCssStyle: {
    type: "string",
    default: ""
  },
  imageBorderTablet: {
    type: "object",
    default: {
      top: "",
      bottom: "",
      left: "",
      right: ""
    }
  },
  imageBorderTabletCssStyle: {
    type: "string",
    default: ""
  },
  imageBorderMobile: {
    type: "object",
    default: {
      top: "",
      bottom: "",
      left: "",
      right: ""
    }
  },
  imageBorderMobileCssStyle: {
    type: "string",
    default: ""
  },
  imageBorderLink: {
    type: "boolean",
    default: true
  },
  imageBorderRadiusUnits: {
    type: "object",
    default: {
      Desktop: "px",
      Tablet: "px",
      Mobile: "px"
    }
  },
  imageBorderRadiusDesktop: {
    type: "object",
    default: {
      top: "",
      bottom: "",
      left: "",
      right: ""
    }
  },
  imageBorderRadiusDesktopCssStyle: {
    type: "string",
    default: ""
  },
  imageBorderRadiusTablet: {
    type: "object",
    default: {
      top: "",
      bottom: "",
      left: "",
      right: ""
    }
  },
  imageBorderRadiusTabletCssStyle: {
    type: "string",
    default: ""
  },
  imageBorderRadiusMobile: {
    type: "object",
    default: {
      top: "",
      bottom: "",
      left: "",
      right: ""
    }
  },
  imageBorderRadiusMobileCssStyle: {
    type: "string",
    default: ""
  },
  imageBorderRadiusLink: {
    type: "boolean",
    default: true
  },
  imageBoxShadowValuesSwitcher: {
    type: "string",
    default: "normal"
  },
  imageBoxShadowValues: {
    type: "array",
    default: []
  },
  imageBoxShadowCssValue: {
    type: "string",
    default: ""
  },
  imageBoxShadowHoverValues: {
    type: "array",
    default: []
  },
  imageBoxShadowHoverCssValue: {
    type: "string",
    default: ""
  },
  /** End image Border */
  /** A color over the images */
  showImageOverlay: {
    type: "object",
    default: {
      Desktop: false,
      Tablet: false,
      Mobile: false
    }
  },
  imageOverlayColor: {
    type: "string",
    default: "#00000066"
  }
};
var imageAttributes_default = imageAttributes;

// ../../src/blocks/image-slider/attributes/captionAttributes.ts
var captionAttributes = {
  /** `''` over the image, `'hover'` over the image on hover, `'below'` the image, `'split'` beside it. */
  imageCaptionPosition: {
    type: "string",
    default: ""
  },
  /** For `'split'`: `''` image before the text, `'end'` after it. */
  imageCaptionSplitImageSide: {
    type: "string",
    default: ""
  },
  /** For `'split'`: percent of the slide that the text takes. */
  imageCaptionSplitWidth: {
    type: "object",
    default: {
      Desktop: 50,
      Tablet: 50,
      Mobile: 50
    }
  },
  /** For `'split'`: `''` text below the image on phones, `'tablet'` on tablets too. */
  imageCaptionSplitStack: {
    type: "string",
    default: ""
  },
  /** For a caption over the image. */
  imageCaptionGradient: {
    type: "boolean",
    default: false
  },
  /** Start image Caption Typography */
  imageCaptionFontFamily: {
    type: "string",
    default: ""
  },
  imageCaptionFontSize: {
    type: "object",
    default: {
      Desktop: "",
      Tablet: "",
      Mobile: ""
    }
  },
  imageCaptionFontSizeUnits: {
    type: "object",
    default: {
      Desktop: "px",
      Tablet: "px",
      Mobile: "px"
    }
  },
  imageCaptionFontWeight: {
    type: "string",
    default: ""
  },
  imageCaptionFontStyle: {
    type: "string",
    default: ""
  },
  imageCaptionTextTransform: {
    type: "string",
    default: ""
  },
  imageCaptionTextDecoration: {
    type: "string",
    default: ""
  },
  imageCaptionLineHeight: {
    type: "object",
    default: {
      Desktop: "",
      Tablet: "",
      Mobile: ""
    }
  },
  imageCaptionLineHeightUnits: {
    type: "object",
    default: {
      Desktop: "px",
      Tablet: "px",
      Mobile: "px"
    }
  },
  imageCaptionLetterSpacing: {
    type: "object",
    default: {
      Desktop: "",
      Tablet: "",
      Mobile: ""
    }
  },
  imageCaptionLetterSpacingUnits: {
    type: "object",
    default: {
      Desktop: "px",
      Tablet: "px",
      Mobile: "px"
    }
  },
  imageCaptionWordSpacing: {
    type: "object",
    default: {
      Desktop: "",
      Tablet: "",
      Mobile: ""
    }
  },
  imageCaptionWordSpacingUnits: {
    type: "object",
    default: {
      Desktop: "px",
      Tablet: "px",
      Mobile: "px"
    }
  },
  /** End image Caption Typography */
  /** Start image Caption Color */
  imageCaptionColorSwitcher: {
    type: "string",
    default: "normal"
  },
  imageCaptionColor: {
    type: "string",
    default: "#ffffff"
  },
  imageCaptionColorHover: {
    type: "string",
    default: ""
  },
  /** End image Caption Color */
  /** Start image Caption Background */
  imageCaptionNormalBackgroundType: {
    type: "string",
    default: "classic"
  },
  imageCaptionNormalClassicColor: {
    type: "string",
    default: "#00000075"
  },
  imageCaptionNormalGradientColor: {
    type: "string",
    default: ""
  },
  imageCaptionNormalCustomGradientSwitcher: {
    type: "boolean",
    default: false
  },
  imageCaptionNormalCustomGradientInputValue: {
    type: "string",
    default: ""
  },
  imageCaptionHoverBackgroundType: {
    type: "string",
    default: "classic"
  },
  imageCaptionHoverClassicColor: {
    type: "string",
    default: ""
  },
  imageCaptionHoverGradientColor: {
    type: "string",
    default: ""
  },
  imageCaptionHoverCustomGradientSwitcher: {
    type: "boolean",
    default: false
  },
  imageCaptionHoverCustomGradientInputValue: {
    type: "string",
    default: ""
  },
  /** End image Caption Background */
  /** Start image Caption Border */
  imageCaptionBorder: {
    type: "string",
    default: "none"
  },
  imageCaptionBorderColorSwitcher: {
    type: "string",
    default: "normal"
  },
  imageCaptionBorderColor: {
    type: "string"
  },
  imageCaptionBorderHoverColor: {
    type: "string"
  },
  imageCaptionBorderUnits: {
    type: "object",
    default: {
      Desktop: "px",
      Tablet: "px",
      Mobile: "px"
    }
  },
  imageCaptionBorderDesktop: {
    type: "object",
    default: {
      top: "",
      bottom: "",
      left: "",
      right: ""
    }
  },
  imageCaptionBorderDesktopCssStyle: {
    type: "string",
    default: ""
  },
  imageCaptionBorderTablet: {
    type: "object",
    default: {
      top: "",
      bottom: "",
      left: "",
      right: ""
    }
  },
  imageCaptionBorderTabletCssStyle: {
    type: "string",
    default: ""
  },
  imageCaptionBorderMobile: {
    type: "object",
    default: {
      top: "",
      bottom: "",
      left: "",
      right: ""
    }
  },
  imageCaptionBorderMobileCssStyle: {
    type: "string",
    default: ""
  },
  imageCaptionBorderLink: {
    type: "boolean",
    default: true
  },
  imageCaptionBorderRadiusUnits: {
    type: "object",
    default: {
      Desktop: "px",
      Tablet: "px",
      Mobile: "px"
    }
  },
  imageCaptionBorderRadiusDesktop: {
    type: "object",
    default: {
      top: "",
      bottom: "",
      left: "",
      right: ""
    }
  },
  imageCaptionBorderRadiusDesktopCssStyle: {
    type: "string",
    default: ""
  },
  imageCaptionBorderRadiusTablet: {
    type: "object",
    default: {
      top: "",
      bottom: "",
      left: "",
      right: ""
    }
  },
  imageCaptionBorderRadiusTabletCssStyle: {
    type: "string",
    default: ""
  },
  imageCaptionBorderRadiusMobile: {
    type: "object",
    default: {
      top: "",
      bottom: "",
      left: "",
      right: ""
    }
  },
  imageCaptionBorderRadiusMobileCssStyle: {
    type: "string",
    default: ""
  },
  imageCaptionBorderRadiusLink: {
    type: "boolean",
    default: true
  },
  /** End image Caption Border */
  /** Start image Caption Padding */
  imageCaptionPaddingUnits: {
    type: "object",
    default: {
      Desktop: "px",
      Tablet: "px",
      Mobile: "px"
    }
  },
  imageCaptionPaddingDesktop: {
    type: "object",
    default: {
      top: "",
      bottom: "",
      left: "",
      right: ""
    }
  },
  imageCaptionPaddingDesktopCssStyle: {
    type: "string",
    default: ""
  },
  imageCaptionPaddingTablet: {
    type: "object",
    default: {
      top: "",
      bottom: "",
      left: "",
      right: ""
    }
  },
  imageCaptionPaddingTabletCssStyle: {
    type: "string",
    default: ""
  },
  imageCaptionPaddingMobile: {
    type: "object",
    default: {
      top: "",
      bottom: "",
      left: "",
      right: ""
    }
  },
  imageCaptionPaddingMobileCssStyle: {
    type: "string",
    default: ""
  },
  imageCaptionPaddingLink: {
    type: "boolean",
    default: true
  }
  /** End image Caption Padding */
};
var captionAttributes_default = captionAttributes;

// ../../src/blocks/image-slider/attributes/tooltipAttributes.ts
var tooltipAttributes = {
  /** Start image Tooltip Typography */
  imageTooltipFontFamily: {
    type: "string",
    default: ""
  },
  imageTooltipFontSize: {
    type: "object",
    default: {
      Desktop: "",
      Tablet: "",
      Mobile: ""
    }
  },
  imageTooltipFontSizeUnits: {
    type: "object",
    default: {
      Desktop: "px",
      Tablet: "px",
      Mobile: "px"
    }
  },
  imageTooltipFontWeight: {
    type: "string",
    default: ""
  },
  imageTooltipFontStyle: {
    type: "string",
    default: ""
  },
  imageTooltipTextTransform: {
    type: "string",
    default: ""
  },
  imageTooltipTextDecoration: {
    type: "string",
    default: ""
  },
  imageTooltipLineHeight: {
    type: "object",
    default: {
      Desktop: "",
      Tablet: "",
      Mobile: ""
    }
  },
  imageTooltipLineHeightUnits: {
    type: "object",
    default: {
      Desktop: "px",
      Tablet: "px",
      Mobile: "px"
    }
  },
  imageTooltipLetterSpacing: {
    type: "object",
    default: {
      Desktop: "",
      Tablet: "",
      Mobile: ""
    }
  },
  imageTooltipLetterSpacingUnits: {
    type: "object",
    default: {
      Desktop: "px",
      Tablet: "px",
      Mobile: "px"
    }
  },
  imageTooltipWordSpacing: {
    type: "object",
    default: {
      Desktop: "",
      Tablet: "",
      Mobile: ""
    }
  },
  imageTooltipWordSpacingUnits: {
    type: "object",
    default: {
      Desktop: "px",
      Tablet: "px",
      Mobile: "px"
    }
  },
  /** End image Tooltip Typography */
  /** Start image Tooltip Color */
  imageTooltipColor: {
    type: "string",
    default: "#ffffff"
  },
  imageTooltipBgColor: {
    type: "string",
    default: "#00000085"
  },
  /** End image Tooltip Color */
  /** Start image Tooltip Border */
  imageTooltipBorder: {
    type: "string",
    default: "none"
  },
  imageTooltipBorderColor: {
    type: "string"
  },
  imageTooltipBorderHoverColor: {
    type: "string"
  },
  imageTooltipBorderUnits: {
    type: "object",
    default: {
      Desktop: "px",
      Tablet: "px",
      Mobile: "px"
    }
  },
  imageTooltipBorderDesktop: {
    type: "object",
    default: {
      top: "",
      bottom: "",
      left: "",
      right: ""
    }
  },
  imageTooltipBorderDesktopCssStyle: {
    type: "string",
    default: ""
  },
  imageTooltipBorderTablet: {
    type: "object",
    default: {
      top: "",
      bottom: "",
      left: "",
      right: ""
    }
  },
  imageTooltipBorderTabletCssStyle: {
    type: "string",
    default: ""
  },
  imageTooltipBorderMobile: {
    type: "object",
    default: {
      top: "",
      bottom: "",
      left: "",
      right: ""
    }
  },
  imageTooltipBorderMobileCssStyle: {
    type: "string",
    default: ""
  },
  imageTooltipBorderLink: {
    type: "boolean",
    default: true
  },
  imageTooltipBorderRadiusUnits: {
    type: "object",
    default: {
      Desktop: "px",
      Tablet: "px",
      Mobile: "px"
    }
  },
  imageTooltipBorderRadiusDesktop: {
    type: "object",
    default: {
      top: "",
      bottom: "",
      left: "",
      right: ""
    }
  },
  imageTooltipBorderRadiusDesktopCssStyle: {
    type: "string",
    default: ""
  },
  imageTooltipBorderRadiusTablet: {
    type: "object",
    default: {
      top: "",
      bottom: "",
      left: "",
      right: ""
    }
  },
  imageTooltipBorderRadiusTabletCssStyle: {
    type: "string",
    default: ""
  },
  imageTooltipBorderRadiusMobile: {
    type: "object",
    default: {
      top: "",
      bottom: "",
      left: "",
      right: ""
    }
  },
  imageTooltipBorderRadiusMobileCssStyle: {
    type: "string",
    default: ""
  },
  imageTooltipBorderRadiusLink: {
    type: "boolean",
    default: true
  },
  /** End image Tooltip Border */
  /** Start image Tooltip Padding */
  imageTooltipPaddingUnits: {
    type: "object",
    default: {
      Desktop: "px",
      Tablet: "px",
      Mobile: "px"
    }
  },
  imageTooltipPaddingDesktop: {
    type: "object",
    default: {
      top: "",
      bottom: "",
      left: "",
      right: ""
    }
  },
  imageTooltipPaddingDesktopCssStyle: {
    type: "string",
    default: ""
  },
  imageTooltipPaddingTablet: {
    type: "object",
    default: {
      top: "",
      bottom: "",
      left: "",
      right: ""
    }
  },
  imageTooltipPaddingTabletCssStyle: {
    type: "string",
    default: ""
  },
  imageTooltipPaddingMobile: {
    type: "object",
    default: {
      top: "",
      bottom: "",
      left: "",
      right: ""
    }
  },
  imageTooltipPaddingMobileCssStyle: {
    type: "string",
    default: ""
  },
  imageTooltipPaddingLink: {
    type: "boolean",
    default: true
  },
  /** End image Tooltip Padding */
  /** Start image Tooltip Position */
  imageTooltipTopPosition: {
    type: "object",
    default: {
      Desktop: "50",
      Tablet: "50",
      Mobile: "50"
    }
  },
  imageTooltipTopPositionUnits: {
    type: "object",
    default: {
      Desktop: "%",
      Tablet: "%",
      Mobile: "%"
    }
  },
  imageTooltipLeftPosition: {
    type: "object",
    default: {
      Desktop: "50",
      Tablet: "50",
      Mobile: "50"
    }
  },
  imageTooltipLeftPositionUnits: {
    type: "object",
    default: {
      Desktop: "%",
      Tablet: "%",
      Mobile: "%"
    }
  }
  /** End image Tooltip Position */
};
var tooltipAttributes_default = tooltipAttributes;

// ../../src/blocks/image-slider/attributes/buttonAttributes.ts
var buttonAttributes = {
  /** Start Slide Button Typography */
  imageButtonFontFamily: {
    type: "string",
    default: ""
  },
  imageButtonFontSize: {
    type: "object",
    default: {
      Desktop: "",
      Tablet: "",
      Mobile: ""
    }
  },
  imageButtonFontSizeUnits: {
    type: "object",
    default: {
      Desktop: "px",
      Tablet: "px",
      Mobile: "px"
    }
  },
  imageButtonFontWeight: {
    type: "string",
    default: ""
  },
  imageButtonFontStyle: {
    type: "string",
    default: ""
  },
  imageButtonTextTransform: {
    type: "string",
    default: ""
  },
  imageButtonTextDecoration: {
    type: "string",
    default: ""
  },
  imageButtonLineHeight: {
    type: "object",
    default: {
      Desktop: "",
      Tablet: "",
      Mobile: ""
    }
  },
  imageButtonLineHeightUnits: {
    type: "object",
    default: {
      Desktop: "px",
      Tablet: "px",
      Mobile: "px"
    }
  },
  imageButtonLetterSpacing: {
    type: "object",
    default: {
      Desktop: "",
      Tablet: "",
      Mobile: ""
    }
  },
  imageButtonLetterSpacingUnits: {
    type: "object",
    default: {
      Desktop: "px",
      Tablet: "px",
      Mobile: "px"
    }
  },
  imageButtonWordSpacing: {
    type: "object",
    default: {
      Desktop: "",
      Tablet: "",
      Mobile: ""
    }
  },
  imageButtonWordSpacingUnits: {
    type: "object",
    default: {
      Desktop: "px",
      Tablet: "px",
      Mobile: "px"
    }
  },
  /** End Slide Button Typography */
  /** Start Slide Button Color */
  imageButtonColorSwitcher: {
    type: "string",
    default: "normal"
  },
  imageButtonColor: {
    type: "string",
    default: ""
  },
  imageButtonColorHover: {
    type: "string",
    default: ""
  },
  imageButtonBgColor: {
    type: "string",
    default: ""
  },
  imageButtonBgColorHover: {
    type: "string",
    default: ""
  },
  /** End Slide Button Color */
  /** Start Slide Button Padding */
  imageButtonPaddingUnits: {
    type: "object",
    default: {
      Desktop: "px",
      Tablet: "px",
      Mobile: "px"
    }
  },
  imageButtonPaddingDesktop: {
    type: "object",
    default: {
      top: "",
      bottom: "",
      left: "",
      right: ""
    }
  },
  imageButtonPaddingDesktopCssStyle: {
    type: "string",
    default: ""
  },
  imageButtonPaddingTablet: {
    type: "object",
    default: {
      top: "",
      bottom: "",
      left: "",
      right: ""
    }
  },
  imageButtonPaddingTabletCssStyle: {
    type: "string",
    default: ""
  },
  imageButtonPaddingMobile: {
    type: "object",
    default: {
      top: "",
      bottom: "",
      left: "",
      right: ""
    }
  },
  imageButtonPaddingMobileCssStyle: {
    type: "string",
    default: ""
  },
  imageButtonPaddingLink: {
    type: "boolean",
    default: true
  },
  /** End Slide Button Padding */
  /** Start Slide Button Border Radius */
  imageButtonBorderRadiusUnits: {
    type: "object",
    default: {
      Desktop: "px",
      Tablet: "px",
      Mobile: "px"
    }
  },
  imageButtonBorderRadiusDesktop: {
    type: "object",
    default: {
      top: "",
      bottom: "",
      left: "",
      right: ""
    }
  },
  imageButtonBorderRadiusDesktopCssStyle: {
    type: "string",
    default: ""
  },
  imageButtonBorderRadiusTablet: {
    type: "object",
    default: {
      top: "",
      bottom: "",
      left: "",
      right: ""
    }
  },
  imageButtonBorderRadiusTabletCssStyle: {
    type: "string",
    default: ""
  },
  imageButtonBorderRadiusMobile: {
    type: "object",
    default: {
      top: "",
      bottom: "",
      left: "",
      right: ""
    }
  },
  imageButtonBorderRadiusMobileCssStyle: {
    type: "string",
    default: ""
  },
  imageButtonBorderRadiusLink: {
    type: "boolean",
    default: true
  }
  /** End Slide Button Border Radius */
};
var buttonAttributes_default = buttonAttributes;

// ../../src/blocks/image-slider/attributes/navigationAttributes.ts
var navigationAttributes = {
  /** Start Navigation Custom Arrows */
  navigationArrowsIconSwitcher: {
    type: "boolean",
    default: false
  },
  navigationArrowsIconLeftAlign: {
    type: "string",
    default: "icon"
  },
  navigationArrowsIconLeft: {
    type: "string",
    default: "arrow-left"
  },
  navigationArrowsIconLeftImageUrl: {
    type: "string",
    default: ""
  },
  navigationArrowsIconLeftImageAlt: {
    type: "string",
    default: "Left Arrow"
  },
  navigationArrowsIconLeftImageID: {
    type: "string",
    default: ""
  },
  navigationArrowsIconRightAlign: {
    type: "string",
    default: "icon"
  },
  navigationArrowsIconRight: {
    type: "string",
    default: "arrow-right"
  },
  navigationArrowsIconRightImageUrl: {
    type: "string",
    default: ""
  },
  navigationArrowsIconRightImageAlt: {
    type: "string",
    default: "Right Arrow"
  },
  navigationArrowsIconRightImageID: {
    type: "string",
    default: ""
  },
  /** End Navigation Custom Arrows */
  /** Start Navigation Arrow Size */
  navigationArrowSize: {
    type: "object",
    default: {
      Desktop: "16",
      Tablet: "16",
      Mobile: "14"
    }
  },
  navigationArrowSizeUnits: {
    type: "object",
    default: {
      Desktop: "px",
      Tablet: "px",
      Mobile: "px"
    }
  },
  /** End Navigation Arrow Size */
  /** Start Navigation Arrow Color */
  navigationArrowColorSwitcher: {
    type: "string",
    default: "normal"
  },
  navigationArrowColor: {
    type: "string",
    default: "#333333"
  },
  navigationArrowColorHover: {
    type: "string",
    default: ""
  },
  /** End Navigation Arrow Color */
  /** Start Navigation Arrow Background */
  navigationArrowNormalBackgroundType: {
    type: "string",
    default: "classic"
  },
  navigationArrowNormalClassicColor: {
    type: "string",
    default: "#d2d2d2c7"
  },
  navigationArrowNormalGradientColor: {
    type: "string",
    default: ""
  },
  navigationArrowNormalCustomGradientSwitcher: {
    type: "boolean",
    default: false
  },
  navigationArrowNormalCustomGradientInputValue: {
    type: "string",
    default: ""
  },
  navigationArrowHoverBackgroundType: {
    type: "string",
    default: "classic"
  },
  navigationArrowHoverClassicColor: {
    type: "string",
    default: "#787878b8"
  },
  navigationArrowHoverGradientColor: {
    type: "string",
    default: ""
  },
  navigationArrowHoverCustomGradientSwitcher: {
    type: "boolean",
    default: false
  },
  navigationArrowHoverCustomGradientInputValue: {
    type: "string",
    default: ""
  },
  /** End Navigation Arrow Background */
  /** Start Navigation Arrow Width & Height */
  navigationArrowWidth: {
    type: "object",
    default: {
      Desktop: "46",
      Tablet: "46",
      Mobile: "32"
    }
  },
  navigationArrowWidthUnits: {
    type: "object",
    default: {
      Desktop: "px",
      Tablet: "px",
      Mobile: "px"
    }
  },
  navigationArrowHeight: {
    type: "object",
    default: {
      Desktop: "46",
      Tablet: "46",
      Mobile: "32"
    }
  },
  navigationArrowHeightUnits: {
    type: "object",
    default: {
      Desktop: "px",
      Tablet: "px",
      Mobile: "px"
    }
  },
  /** End Navigation Arrow Width & Height */
  /** Start Navigation Arrow Border */
  navigationArrowBorder: {
    type: "string",
    default: "none"
  },
  navigationArrowBorderColorSwitcher: {
    type: "string",
    default: "normal"
  },
  navigationArrowBorderColor: {
    type: "string",
    default: ""
  },
  navigationArrowBorderHoverColor: {
    type: "string",
    default: ""
  },
  navigationArrowBorderUnits: {
    type: "object",
    default: {
      Desktop: "px",
      Tablet: "px",
      Mobile: "px"
    }
  },
  navigationArrowDesktopBorder: {
    type: "object",
    default: {
      top: "",
      bottom: "",
      left: "",
      right: ""
    }
  },
  navigationArrowDesktopBorderCssStyle: {
    type: "string",
    default: ""
  },
  navigationArrowTabletBorder: {
    type: "object",
    default: {
      top: "",
      bottom: "",
      left: "",
      right: ""
    }
  },
  navigationArrowTabletBorderCssStyle: {
    type: "string",
    default: ""
  },
  navigationArrowMobileBorder: {
    type: "object",
    default: {
      top: "",
      bottom: "",
      left: "",
      right: ""
    }
  },
  navigationArrowMobileBorderCssStyle: {
    type: "string",
    default: ""
  },
  navigationArrowBorderLink: {
    type: "boolean",
    default: true
  },
  /** End Navigation Arrow Border */
  /** Start Navigation Arrow Border Radius */
  navigationArrowBorderRadiusUnits: {
    type: "object",
    default: {
      Desktop: "px",
      Tablet: "px",
      Mobile: "px"
    }
  },
  navigationArrowDesktopBorderRadius: {
    type: "object",
    default: {
      top: "50",
      bottom: "50",
      left: "50",
      right: "50"
    }
  },
  navigationArrowDesktopBorderRadiusCssStyle: {
    type: "string",
    default: ""
  },
  navigationArrowTabletBorderRadius: {
    type: "object",
    default: {
      top: "50",
      bottom: "50",
      left: "50",
      right: "50"
    }
  },
  navigationArrowTabletBorderRadiusCssStyle: {
    type: "string",
    default: ""
  },
  navigationArrowMobileBorderRadius: {
    type: "object",
    default: {
      top: "50",
      bottom: "50",
      left: "50",
      right: "50"
    }
  },
  navigationArrowMobileBorderRadiusCssStyle: {
    type: "string",
    default: ""
  },
  navigationArrowBorderRadiusLink: {
    type: "boolean",
    default: true
  },
  /** End Navigation Arrow Border Radius */
  /** Start Navigation Arrow Box Shadow */
  navigationArrowBoxShadowValuesSwitcher: {
    type: "string",
    default: "normal"
  },
  navigationArrowBoxShadowValues: {
    type: "array",
    default: []
  },
  navigationArrowBoxShadowCssValue: {
    type: "string",
    default: ""
  },
  navigationArrowBoxShadowHoverValues: {
    type: "array",
    default: []
  },
  navigationArrowBoxShadowHoverCssValue: {
    type: "string",
    default: ""
  },
  /** End Navigation Arrow Box Shadow */
  /** Start Navigation Arrow Position */
  navigationArrowPositionType: {
    type: "string",
    default: "inside"
  },
  navigationArrowPosition: {
    type: "string",
    default: "center"
  },
  navigationArrowDirection: {
    type: "string",
    default: "row"
  },
  navigationArrowPositionTopOffset: {
    type: "object",
    default: {
      Desktop: "",
      Tablet: "",
      Mobile: ""
    }
  },
  navigationArrowPositionTopOffsetUnits: {
    type: "object",
    default: {
      Desktop: "%",
      Tablet: "%",
      Mobile: "%"
    }
  },
  navigationArrowPositionLeftOffset: {
    type: "object",
    default: {
      Desktop: "",
      Tablet: "",
      Mobile: ""
    }
  },
  navigationArrowPositionLeftOffsetUnits: {
    type: "object",
    default: {
      Desktop: "%",
      Tablet: "%",
      Mobile: "%"
    }
  },
  navigationArrowPositionRightOffset: {
    type: "object",
    default: {
      Desktop: "",
      Tablet: "",
      Mobile: ""
    }
  },
  navigationArrowPositionRightOffsetUnits: {
    type: "object",
    default: {
      Desktop: "%",
      Tablet: "%",
      Mobile: "%"
    }
  },
  navigationArrowPositionBottomOffset: {
    type: "object",
    default: {
      Desktop: "",
      Tablet: "",
      Mobile: ""
    }
  },
  navigationArrowPositionBottomOffsetUnits: {
    type: "object",
    default: {
      Desktop: "%",
      Tablet: "%",
      Mobile: "%"
    }
  },
  navigationArrowGap: {
    type: "object",
    default: {
      Desktop: "10",
      Tablet: "10",
      Mobile: "10"
    }
  },
  navigationArrowGapUnits: {
    type: "object",
    default: {
      Desktop: "px",
      Tablet: "px",
      Mobile: "px"
    }
  },
  navigationArrowPositionOutsidePadding: {
    type: "object",
    default: {
      Desktop: "60",
      Tablet: "60",
      Mobile: "45"
    }
  },
  navigationArrowPositionOutsidePaddingUnits: {
    type: "object",
    default: {
      Desktop: "px",
      Tablet: "px",
      Mobile: "px"
    }
  }
  /** End Navigation Arrow Position */
};
var navigationAttributes_default = navigationAttributes;

// ../../src/blocks/image-slider/attributes/paginationAttributes.ts
var paginationAttributes = {
  /** Start Pagination Dots Margin */
  paginationDotsMarginUnits: {
    type: "object",
    default: {
      Desktop: "px",
      Tablet: "px",
      Mobile: "px"
    }
  },
  paginationDotsDesktopMargin: {
    type: "object",
    default: {
      top: "",
      bottom: "",
      left: "",
      right: ""
    }
  },
  paginationDotsDesktopMarginCssStyle: {
    type: "string",
    default: ""
  },
  paginationDotsTabletMargin: {
    type: "object",
    default: {
      top: "",
      bottom: "",
      left: "",
      right: ""
    }
  },
  paginationDotsTabletMarginCssStyle: {
    type: "string",
    default: ""
  },
  paginationDotsMobileMargin: {
    type: "object",
    default: {
      top: "",
      bottom: "",
      left: "",
      right: ""
    }
  },
  paginationDotsMobileMarginCssStyle: {
    type: "string",
    default: ""
  },
  paginationDotsMarginLink: {
    type: "boolean",
    default: true
  },
  /** End Pagination Dots Margin */
  /** Start Pagination Dots Position */
  paginationDotsPosition: {
    type: "object",
    default: {
      Desktop: "",
      Tablet: "",
      Mobile: ""
    }
  },
  paginationDotsPositionUnits: {
    type: "object",
    default: {
      Desktop: "%",
      Tablet: "%",
      Mobile: "%"
    }
  },
  paginationProgressbarPosition: {
    type: "object",
    default: {
      Desktop: "",
      Tablet: "",
      Mobile: ""
    }
  },
  paginationProgressbarPositionUnits: {
    type: "object",
    default: {
      Desktop: "%",
      Tablet: "%",
      Mobile: "%"
    }
  },
  /** End Pagination Dots Position */
  /** Start Pagination Outside Offset */
  paginationOutsideOffset: {
    type: "object",
    default: {
      Desktop: "30",
      Tablet: "30",
      Mobile: "30"
    }
  },
  paginationOutsideOffsetUnits: {
    type: "object",
    default: {
      Desktop: "px",
      Tablet: "px",
      Mobile: "px"
    }
  },
  /** End Pagination Outside Offset */
  /** Start Pagination Dots Style */
  paginationDotsSwitcher: {
    type: "string",
    default: "normal"
  },
  paginationNormalDotsBgColor: {
    type: "string",
    default: "#333333"
  },
  paginationActiveDotsBgColor: {
    type: "string",
    default: ""
  },
  paginationNormalDotsWidth: {
    type: "object",
    default: {
      Desktop: "8",
      Tablet: "8",
      Mobile: "8"
    }
  },
  paginationNormalDotsWidthUnits: {
    type: "object",
    default: {
      Desktop: "px",
      Tablet: "px",
      Mobile: "px"
    }
  },
  paginationNormalDotsHeight: {
    type: "object",
    default: {
      Desktop: "8",
      Tablet: "8",
      Mobile: "8"
    }
  },
  paginationNormalDotsHeightUnits: {
    type: "object",
    default: {
      Desktop: "px",
      Tablet: "px",
      Mobile: "px"
    }
  },
  /** End Pagination Dots Style */
  /** Start Pagination Dots Border */
  paginationNormalDotsBorder: {
    type: "string",
    default: "none"
  },
  paginationNormalDotsBorderColorSwitcher: {
    type: "string",
    default: "normal"
  },
  paginationNormalDotsBorderColor: {
    type: "string",
    default: ""
  },
  paginationNormalDotsBorderHoverColor: {
    type: "string"
  },
  paginationNormalDotsBorderUnits: {
    type: "object",
    default: {
      Desktop: "px",
      Tablet: "px",
      Mobile: "px"
    }
  },
  paginationNormalDotsDesktopBorder: {
    type: "object",
    default: {
      top: "",
      bottom: "",
      left: "",
      right: ""
    }
  },
  paginationNormalDotsDesktopBorderCssStyle: {
    type: "string",
    default: ""
  },
  paginationNormalDotsTabletBorder: {
    type: "object",
    default: {
      top: "",
      bottom: "",
      left: "",
      right: ""
    }
  },
  paginationNormalDotsTabletBorderCssStyle: {
    type: "string",
    default: ""
  },
  paginationNormalDotsMobileBorder: {
    type: "object",
    default: {
      top: "",
      bottom: "",
      left: "",
      right: ""
    }
  },
  paginationNormalDotsMobileBorderCssStyle: {
    type: "string",
    default: ""
  },
  paginationNormalDotsBorderLink: {
    type: "boolean",
    default: true
  },
  /** End Pagination Dots Border */
  /** Start Pagination Dots Border Radius */
  paginationNormalDotsBorderRadius: {
    type: "object",
    default: {
      Desktop: "",
      Tablet: "",
      Mobile: ""
    }
  },
  paginationNormalDotsBorderRadiusUnits: {
    type: "object",
    default: {
      Desktop: "px",
      Tablet: "px",
      Mobile: "px"
    }
  },
  paginationNormalDotsDesktopBorderRadius: {
    type: "object",
    default: {
      top: "50",
      bottom: "50",
      left: "50",
      right: "50"
    }
  },
  paginationNormalDotsDesktopBorderRadiusCssStyle: {
    type: "string",
    default: ""
  },
  paginationNormalDotsTabletBorderRadius: {
    type: "object",
    default: {
      top: "50",
      bottom: "50",
      left: "50",
      right: "50"
    }
  },
  paginationNormalDotsTabletBorderRadiusCssStyle: {
    type: "string",
    default: ""
  },
  paginationNormalDotsMobileBorderRadius: {
    type: "object",
    default: {
      top: "50",
      bottom: "50",
      left: "50",
      right: "50"
    }
  },
  paginationNormalDotsMobileBorderRadiusCssStyle: {
    type: "string",
    default: ""
  },
  paginationNormalDotsBorderRadiusLink: {
    type: "boolean",
    default: true
  },
  /** End Pagination Dots Border Radius */
  /** Start Active Pagination Dots Width & Height */
  paginationActiveDotsWidth: {
    type: "object",
    default: {
      Desktop: "",
      Tablet: "",
      Mobile: ""
    }
  },
  paginationActiveDotsWidthUnits: {
    type: "object",
    default: {
      Desktop: "px",
      Tablet: "px",
      Mobile: "px"
    }
  },
  paginationActiveDotsHeight: {
    type: "object",
    default: {
      Desktop: "",
      Tablet: "",
      Mobile: ""
    }
  },
  paginationActiveDotsHeightUnits: {
    type: "object",
    default: {
      Desktop: "px",
      Tablet: "px",
      Mobile: "px"
    }
  },
  /** End Active Pagination Dots Width & Height */
  /** Start Active Pagination Dots Border */
  paginationActiveDotsBorder: {
    type: "string",
    default: "none"
  },
  paginationActiveDotsBorderColorSwitcher: {
    type: "string",
    default: "normal"
  },
  paginationActiveDotsBorderColor: {
    type: "string",
    default: ""
  },
  paginationActiveDotsBorderHoverColor: {
    type: "string"
  },
  paginationActiveDotsBorderUnits: {
    type: "object",
    default: {
      Desktop: "px",
      Tablet: "px",
      Mobile: "px"
    }
  },
  paginationActiveDotsDesktopBorder: {
    type: "object",
    default: {
      top: "",
      bottom: "",
      left: "",
      right: ""
    }
  },
  paginationActiveDotsDesktopBorderCssStyle: {
    type: "string",
    default: ""
  },
  paginationActiveDotsTabletBorder: {
    type: "object",
    default: {
      top: "",
      bottom: "",
      left: "",
      right: ""
    }
  },
  paginationActiveDotsTabletBorderCssStyle: {
    type: "string",
    default: ""
  },
  paginationActiveDotsMobileBorder: {
    type: "object",
    default: {
      top: "",
      bottom: "",
      left: "",
      right: ""
    }
  },
  paginationActiveDotsMobileBorderCssStyle: {
    type: "string",
    default: ""
  },
  paginationActiveDotsBorderLink: {
    type: "boolean",
    default: true
  },
  /** End Active Pagination Dots Border */
  /** Start Active Pagination Dots Border Radius */
  paginationActiveDotsBorderRadiusUnits: {
    type: "object",
    default: {
      Desktop: "px",
      Tablet: "px",
      Mobile: "px"
    }
  },
  paginationActiveDotsDesktopBorderRadius: {
    type: "object",
    default: {
      top: "",
      bottom: "",
      left: "",
      right: ""
    }
  },
  paginationActiveDotsDesktopBorderRadiusCssStyle: {
    type: "string",
    default: ""
  },
  paginationActiveDotsTabletBorderRadius: {
    type: "object",
    default: {
      top: "",
      bottom: "",
      left: "",
      right: ""
    }
  },
  paginationActiveDotsTabletBorderRadiusCssStyle: {
    type: "string",
    default: ""
  },
  paginationActiveDotsMobileBorderRadius: {
    type: "object",
    default: {
      top: "",
      bottom: "",
      left: "",
      right: ""
    }
  },
  paginationActiveDotsMobileBorderRadiusCssStyle: {
    type: "string",
    default: ""
  },
  paginationActiveDotsBorderRadiusLink: {
    type: "boolean",
    default: true
  },
  /** End Active Pagination Dots Border Radius */
  /** Start Fraction Typography */
  paginationFractionFontFamily: {
    type: "string",
    default: ""
  },
  paginationFractionFontSize: {
    type: "object",
    default: {
      Desktop: "",
      Tablet: "",
      Mobile: ""
    }
  },
  paginationFractionFontSizeUnits: {
    type: "object",
    default: {
      Desktop: "px",
      Tablet: "px",
      Mobile: "px"
    }
  },
  paginationFractionFontWeight: {
    type: "string",
    default: ""
  },
  paginationFractionFontStyle: {
    type: "string",
    default: ""
  },
  paginationFractionTextTransform: {
    type: "string",
    default: ""
  },
  paginationFractionTextDecoration: {
    type: "string",
    default: ""
  },
  paginationFractionLineHeight: {
    type: "object",
    default: {
      Desktop: "",
      Tablet: "",
      Mobile: ""
    }
  },
  paginationFractionLineHeightUnits: {
    type: "object",
    default: {
      Desktop: "px",
      Tablet: "px",
      Mobile: "px"
    }
  },
  paginationFractionLetterSpacing: {
    type: "object",
    default: {
      Desktop: "",
      Tablet: "",
      Mobile: ""
    }
  },
  paginationFractionLetterSpacingUnits: {
    type: "object",
    default: {
      Desktop: "px",
      Tablet: "px",
      Mobile: "px"
    }
  },
  paginationFractionWordSpacing: {
    type: "object",
    default: {
      Desktop: "",
      Tablet: "",
      Mobile: ""
    }
  },
  paginationFractionWordSpacingUnits: {
    type: "object",
    default: {
      Desktop: "px",
      Tablet: "px",
      Mobile: "px"
    }
  },
  /** End Fraction Typography */
  /** Start Fraction Color */
  paginationFractionColorSwitcher: {
    type: "string",
    default: "normal"
  },
  paginationFractionColor: {
    type: "string",
    default: ""
  },
  paginationFractionColorHover: {
    type: "string",
    default: ""
  },
  /** End Fraction Color */
  /** Start Progressbar */
  paginationProgressbarBGColorSwitcher: {
    type: "string",
    default: "normal"
  },
  paginationProgressbarBGColor: {
    type: "string",
    default: ""
  },
  paginationProgressbarBGActiveColor: {
    type: "string"
  },
  paginationProgressbarHeight: {
    type: "object",
    default: {
      Desktop: "",
      Tablet: "",
      Mobile: ""
    }
  },
  paginationProgressbarHeightUnits: {
    type: "object",
    default: {
      Desktop: "px",
      Tablet: "px",
      Mobile: "px"
    }
  }
  /** End Progressbar */
};
var paginationAttributes_default = paginationAttributes;

// ../../src/blocks/image-slider/attributes/globalAttributes.ts
var globalAttributes = {
  /** Start Global Setting */
  /** Start Global Margin */
  globalMarginUnits: {
    type: "object",
    default: {
      Desktop: "px",
      Tablet: "px",
      Mobile: "px"
    }
  },
  globalMarginDesktop: {
    type: "object",
    default: {
      top: "",
      bottom: "",
      left: "",
      right: ""
    }
  },
  globalMarginDesktopCssStyle: {
    type: "string",
    default: ""
  },
  globalMarginTablet: {
    type: "object",
    default: {
      top: "",
      bottom: "",
      left: "",
      right: ""
    }
  },
  globalMarginTabletCssStyle: {
    type: "string",
    default: ""
  },
  globalMarginMobile: {
    type: "object",
    default: {
      top: "",
      bottom: "",
      left: "",
      right: ""
    }
  },
  globalMarginMobileCssStyle: {
    type: "string",
    default: ""
  },
  globalMarginLink: {
    type: "boolean",
    default: true
  },
  /** End Global Margin */
  /** Start Global Padding */
  globalPaddingUnits: {
    type: "object",
    default: {
      Desktop: "px",
      Tablet: "px",
      Mobile: "px"
    }
  },
  globalPaddingDesktop: {
    type: "object",
    default: {
      top: "",
      bottom: "",
      left: "",
      right: ""
    }
  },
  globalPaddingDesktopCssStyle: {
    type: "string",
    default: ""
  },
  globalPaddingTablet: {
    type: "object",
    default: {
      top: "",
      bottom: "",
      left: "",
      right: ""
    }
  },
  globalPaddingTabletCssStyle: {
    type: "string",
    default: ""
  },
  globalPaddingMobile: {
    type: "object",
    default: {
      top: "",
      bottom: "",
      left: "",
      right: ""
    }
  },
  globalPaddingMobileCssStyle: {
    type: "string",
    default: ""
  },
  globalPaddingLink: {
    type: "boolean",
    default: true
  },
  /** End Global Padding */
  /** Start Global Z-Index */
  globalZIndex: {
    type: "object",
    default: {
      Desktop: "",
      Tablet: "",
      Mobile: ""
    }
  },
  globalID: {
    type: "string",
    default: ""
  },
  globalClass: {
    type: "string",
    default: ""
  },
  /** End Global Z-Index */
  /** Start Global Background */
  globalNormalBackgroundType: {
    type: "string",
    default: "classic"
  },
  globalNormalClassicColor: {
    type: "string",
    default: ""
  },
  globalNormalGradientColor: {
    type: "string",
    default: ""
  },
  globalNormalCustomGradientSwitcher: {
    type: "boolean",
    default: false
  },
  globalNormalCustomGradientInputValue: {
    type: "string",
    default: ""
  },
  globalNormalBackgroundImageUrl: {
    type: "object",
    default: {
      Desktop: "",
      Tablet: "",
      Mobile: ""
    }
  },
  globalNormalBackgroundImagePosition: {
    type: "object",
    default: {
      Desktop: { x: 0.5, y: 0.5 },
      Tablet: { x: 0.5, y: 0.5 },
      Mobile: { x: 0.5, y: 0.5 }
    }
  },
  globalNormalBackgroundImageAttachment: {
    type: "object",
    default: {
      Desktop: "scroll",
      Tablet: "scroll",
      Mobile: "scroll"
    }
  },
  globalNormalBackgroundImageRepeat: {
    type: "object",
    default: {
      Desktop: "no-repeat",
      Tablet: "no-repeat",
      Mobile: "no-repeat"
    }
  },
  globalNormalBackgroundImageSize: {
    type: "object",
    default: {
      Desktop: "cover",
      Tablet: "cover",
      Mobile: "cover"
    }
  },
  globalHoverBackgroundType: {
    type: "string",
    default: "classic"
  },
  globalHoverClassicColor: {
    type: "string",
    default: ""
  },
  globalHoverGradientColor: {
    type: "string",
    default: ""
  },
  globalHoverCustomGradientSwitcher: {
    type: "boolean",
    default: false
  },
  globalHoverCustomGradientInputValue: {
    type: "string",
    default: ""
  },
  globalHoverBackgroundImageUrl: {
    type: "object",
    default: {
      Desktop: "",
      Tablet: "",
      Mobile: ""
    }
  },
  globalHoverBackgroundImagePosition: {
    type: "object",
    default: {
      Desktop: { x: 0.5, y: 0.5 },
      Tablet: { x: 0.5, y: 0.5 },
      Mobile: { x: 0.5, y: 0.5 }
    }
  },
  globalHoverBackgroundImageAttachment: {
    type: "object",
    default: {
      Desktop: "scroll",
      Tablet: "scroll",
      Mobile: "scroll"
    }
  },
  globalHoverBackgroundImageRepeat: {
    type: "object",
    default: {
      Desktop: "no-repeat",
      Tablet: "no-repeat",
      Mobile: "no-repeat"
    }
  },
  globalHoverBackgroundImageSize: {
    type: "object",
    default: {
      Desktop: "cover",
      Tablet: "cover",
      Mobile: "cover"
    }
  },
  /** End Global Background */
  /** Start Global Border */
  globalBorder: {
    type: "string",
    default: "none"
  },
  globalBorderColorSwitcher: {
    type: "string",
    default: "normal"
  },
  globalBorderColor: {
    type: "string"
  },
  globalBorderHoverColor: {
    type: "string"
  },
  globalBorderUnits: {
    type: "object",
    default: {
      Desktop: "px",
      Tablet: "px",
      Mobile: "px"
    }
  },
  globalBorderDesktop: {
    type: "object",
    default: {
      top: "",
      bottom: "",
      left: "",
      right: ""
    }
  },
  globalBorderDesktopCssStyle: {
    type: "string",
    default: ""
  },
  globalBorderTablet: {
    type: "object",
    default: {
      top: "",
      bottom: "",
      left: "",
      right: ""
    }
  },
  globalBorderTabletCssStyle: {
    type: "string",
    default: ""
  },
  globalBorderMobile: {
    type: "object",
    default: {
      top: "",
      bottom: "",
      left: "",
      right: ""
    }
  },
  globalBorderMobileCssStyle: {
    type: "string",
    default: ""
  },
  globalBorderLink: {
    type: "boolean",
    default: true
  },
  globalBorderRadiusUnits: {
    type: "object",
    default: {
      Desktop: "px",
      Tablet: "px",
      Mobile: "px"
    }
  },
  globalBorderRadiusDesktop: {
    type: "object",
    default: {
      top: "",
      bottom: "",
      left: "",
      right: ""
    }
  },
  globalBorderRadiusDesktopCssStyle: {
    type: "string",
    default: ""
  },
  globalBorderRadiusTablet: {
    type: "object",
    default: {
      top: "",
      bottom: "",
      left: "",
      right: ""
    }
  },
  globalBorderRadiusTabletCssStyle: {
    type: "string",
    default: ""
  },
  globalBorderRadiusMobile: {
    type: "object",
    default: {
      top: "",
      bottom: "",
      left: "",
      right: ""
    }
  },
  globalBorderRadiusMobileCssStyle: {
    type: "string",
    default: ""
  },
  globalBorderRadiusLink: {
    type: "boolean",
    default: true
  },
  globalBoxShadowValuesSwitcher: {
    type: "string",
    default: "normal"
  },
  globalBoxShadowValues: {
    type: "array",
    default: []
  },
  globalBoxShadowCssValue: {
    type: "string",
    default: ""
  },
  globalBoxShadowHoverValues: {
    type: "array",
    default: []
  },
  globalBoxShadowHoverCssValue: {
    type: "string",
    default: ""
  }
  /** End Global Border */
};
var globalAttributes_default = globalAttributes;

// ../../src/blocks/image-slider/attributes/thumbnailAttributes.ts
var thumbnailAttributes = {
  /** Per device, like showCaption. The shared `showThumbsNav` is one boolean. */
  showThumbnails: {
    type: "object",
    default: {
      Desktop: false,
      Tablet: false,
      Mobile: false
    }
  },
  /** `below`, `left` or `right`. On a phone it is always below. */
  thumbnailPosition: {
    type: "object",
    default: {
      Desktop: "below",
      Tablet: "below",
      Mobile: "below"
    }
  },
  thumbnailsPerView: {
    type: "object",
    default: {
      Desktop: 6,
      Tablet: 5,
      Mobile: 4
    }
  },
  /** Pixels, as the height and the radius. */
  thumbnailGap: {
    type: "object",
    default: {
      Desktop: 10,
      Tablet: 10,
      Mobile: 8
    }
  },
  thumbnailHeight: {
    type: "object",
    default: {
      Desktop: 72,
      Tablet: 64,
      Mobile: 48
    }
  },
  /** Width of a strip at a side, in pixels. A phone has none. */
  thumbnailSideWidth: {
    type: "object",
    default: {
      Desktop: 96,
      Tablet: 80,
      Mobile: 72
    }
  },
  thumbnailBorderRadius: {
    type: "object",
    default: {
      Desktop: 8,
      Tablet: 8,
      Mobile: 8
    }
  },
  thumbnailInactiveOpacity: {
    type: "object",
    default: {
      Desktop: 0.6,
      Tablet: 0.6,
      Mobile: 0.6
    }
  },
  /** Empty for the colour of the stylesheet. */
  thumbnailActiveBorderColor: {
    type: "string",
    default: ""
  }
};
var thumbnailAttributes_default = thumbnailAttributes;

// ../../src/blocks/image-slider/attributes.ts
var attributes = {
  blockId: {
    type: "string",
    default: ""
  },
  deviceType: {
    type: "string",
    default: "Desktop"
  },
  blockStyle: {
    type: "string",
    default: ""
  },
  /** Slug of the chosen preset. Empty until one is chosen. */
  presetStyle: {
    type: "string",
    default: ""
  },
  /** Layout of that preset. Empty for a preset that has only one. */
  presetLayout: {
    type: "string",
    default: ""
  },
  images: {
    type: "array",
    default: [],
    items: {
      type: "object",
      properties: {
        id: { type: "number" },
        url: { type: "string" },
        alt: { type: "string" },
        /** Saved with an empty alt, unless the image is a link */
        altDecorative: { type: "boolean" },
        /** Keeps its caption and alt when the gallery is opened again */
        textEdited: { type: "boolean" },
        /** Only in the editor. A slide that is shown has no such key */
        hidden: { type: "boolean" },
        link: { type: "string" },
        caption: { type: "string" },
        tooltipText: { type: "string" },
        /** The slide opens with this hash in the address. Only when set */
        slideHash: { type: "string" },
        /** Old slides have no video keys, which means the same as 'html5' */
        videoSource: { type: "string" },
        videoExternalUrl: { type: "string" },
        videoExternalId: { type: "string" },
        /** Only with the source 'file' */
        videoFileUrl: { type: "string" },
        videoFileId: { type: "number" },
        /** 'background' for a muted loop. Only when set */
        videoPlayback: { type: "string" },
        /** Captions of a video file, as WebVTT. Only when set */
        videoCaptionsUrl: { type: "string" },
        videoCaptionsId: { type: "number" },
        videoCaptionsLang: { type: "string" },
        videoCaptionsLabel: { type: "string" },
        /** The button in the caption box. Only when set */
        buttonText: { type: "string" },
        buttonLink: { type: "string" },
        buttonTargetLink: { type: "boolean" },
        buttonNofollow: { type: "boolean" },
        buttonSponsored: { type: "boolean" },
        /** Over its image, instead of the color of the block. Only when set */
        overlayColor: { type: "string" },
        /** Instead of the image on smaller screens. Only when set */
        tabletImageUrl: { type: "string" },
        tabletImageId: { type: "number" },
        mobileImageUrl: { type: "string" },
        mobileImageId: { type: "number" }
      }
    }
  },
  ...settingsAttributes_default,
  ...imageAttributes_default,
  ...captionAttributes_default,
  ...tooltipAttributes_default,
  ...buttonAttributes_default,
  ...navigationAttributes_default,
  ...paginationAttributes_default,
  ...globalAttributes_default,
  ...thumbnailAttributes_default
};
var attributes_default = attributes;

// ../../src/blocks/image-slider/save.tsx
var import_block_editor = require("@wordpress/block-editor");

// ../../src/carousel/autoWidth.ts
var DEVICES = ["Desktop", "Tablet", "Mobile"];
var autoWidthOf = (value) => {
  const autoWidth = {
    Desktop: value?.Desktop === true,
    Tablet: value?.Tablet === true,
    Mobile: value?.Mobile === true
  };
  return DEVICES.some((device) => autoWidth[device]) ? autoWidth : null;
};
var perViewFor = (autoWidth, device, columns) => autoWidth?.[device] ? "auto" : columns;
var autoWidthClasses = (autoWidth) => DEVICES.filter((device) => autoWidth?.[device]).map((device) => ` is-auto-width-${device.toLowerCase()}`).join("");

// ../../src/carousel/imageAlt.ts
var resolveAlt = ({
  alt,
  decorative,
  linked,
  fallback
}) => decorative && !linked ? "" : alt || fallback;

// ../../src/carousel/marquee.ts
var MIN_SPEED = 500;
var MAX_SPEED = 3e4;
var DEFAULT_SPEED = 6e3;
var speedOf = (value) => {
  const speed = Math.round(parseFloat(String(value)));
  return Number.isFinite(speed) ? Math.min(MAX_SPEED, Math.max(MIN_SPEED, speed)) : DEFAULT_SPEED;
};
var marqueeSpeedOf = (value) => ({
  Desktop: speedOf(value?.Desktop),
  Tablet: speedOf(value?.Tablet),
  Mobile: speedOf(value?.Mobile)
});

// ../../src/carousel/rows.ts
var MAX_ROWS = 3;
var rowsOf = (value) => {
  const rows = {};
  ["Desktop", "Tablet", "Mobile"].forEach((device) => {
    const count = parseInt(value?.[device], 10);
    rows[device] = Number.isNaN(count) ? 1 : Math.max(1, Math.min(MAX_ROWS, count));
  });
  return Object.values(rows).every((count) => count === 1) ? null : rows;
};
var carouselRowsOf = (attributes2, { direction, mode, centered, layoutMode } = {}) => direction === "vertical" || mode === "marquee" || centered || ["grid", "newsroom"].includes(layoutMode) ? null : rowsOf(attributes2?.carouselRows);
var gridFor = (rows, device) => rows ? { grid: { rows: rows[device] ?? 1, fill: "column" } } : {};

// ../../src/carousel/slideHash.ts
var cleanSlideHash = (value = "") => value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

// ../../src/carousel/playPauseNames.ts
var UNNAMED_CLASS = "is-unnamed";
var PLAY_PAUSE_ICONS = '<svg class="gslider-play-pause-icon is-pause" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg><svg class="gslider-play-pause-icon is-play" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z"/></svg>';

// ../../src/carousel/PlayPauseButton.tsx
var import_jsx_runtime = require("react/jsx-runtime");
var PlayPauseButton = ({
  labelPause,
  labelPlay,
  paused = false,
  onClick
}) => labelPause === void 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
  "button",
  {
    type: "button",
    className: `gslider-play-pause ${UNNAMED_CLASS}`
  }
) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
  "button",
  {
    type: "button",
    className: "gslider-play-pause",
    "aria-label": paused ? labelPlay : labelPause,
    "data-label-pause": labelPause,
    "data-label-play": labelPlay,
    onClick,
    dangerouslySetInnerHTML: { __html: PLAY_PAUSE_ICONS }
  }
);
var PlayPauseButton_default = PlayPauseButton;

// ../../src/carousel/slidesPerStep.ts
var DEVICES2 = ["Desktop", "Tablet", "Mobile"];
var stepsOf = (value) => {
  const steps = Object.fromEntries(
    DEVICES2.map((device) => {
      const step = parseInt(value?.[device], 10);
      return [device, Number.isNaN(step) || step < 0 ? 1 : step];
    })
  );
  return DEVICES2.every((device) => steps[device] === 1) ? null : steps;
};
var slidesPerGroup = (step, perView) => {
  const whole = Math.max(
    1,
    Math.floor(parseFloat(perView) || 1)
  );
  return step === 0 ? whole : Math.max(1, Math.min(step, whole));
};

// ../../src/utils/iconLibrary.ts
var import_i18n = require("@wordpress/i18n");
var STORAGE_KEY = "iconData";
var VERSION_KEY = "iconDataVersion";
var getPageState = () => {
  window.gsliderSavedIcons = window.gsliderSavedIcons || {
    library: null,
    hasRequested: false,
    request: null,
    hasFailed: false
  };
  return window.gsliderSavedIcons;
};
var getIconsUrl = () => {
  const { iconsUrl, pluginUrl = "/wp-content/plugins/gslider-blocks/" } = window.GSliderBlocksData || {};
  return iconsUrl || `${pluginUrl}assets/icon-library/font-awesome.json`;
};
var getVersion = () => window.GSliderBlocksData?.iconsVersion || "";
var readStorage = () => {
  try {
    const stored = JSON.parse(
      window.localStorage.getItem(STORAGE_KEY)
    );
    return stored && typeof stored === "object" ? {
      library: stored,
      version: window.localStorage.getItem(VERSION_KEY) || ""
    } : null;
  } catch (error) {
    return null;
  }
};
var getLoadedLibrary = () => {
  const state = getPageState();
  if (!state.library && !state.hasFailed) {
    const stored = readStorage();
    if (stored?.version === getVersion()) {
      state.library = stored.library;
    }
  }
  return state.library;
};
var keepLibrary = (library) => {
  const state = getPageState();
  state.library = library;
  state.hasFailed = false;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(library));
    window.localStorage.setItem(VERSION_KEY, getVersion());
  } catch (error) {
  }
  return library;
};
var fallBackToOlderLibrary = () => {
  const state = getPageState();
  state.hasFailed = true;
  state.library = readStorage()?.library || null;
  return state.library;
};
var fetchLibrary = () => {
  const loaded = getLoadedLibrary();
  if (loaded) {
    return Promise.resolve(loaded);
  }
  const state = getPageState();
  if (!state.request) {
    state.request = window.fetch(getIconsUrl()).then((response) => {
      if (!response.ok) {
        throw new Error("Network response was not ok");
      }
      return response.json();
    }).then(keepLibrary).catch((error) => {
      console.error(
        (0, import_i18n.__)("Error fetching icon data:", "gslider-blocks"),
        error
      );
      return fallBackToOlderLibrary();
    }).finally(() => {
      state.request = null;
    });
  }
  return state.request;
};

// ../../src/components/icon-picker/components/fetchSvgicons.js
var fetchSvgIcons = () => fetchLibrary();
var fetchSvgicons_default = fetchSvgIcons;

// ../../src/components/icon-picker/components/icon-picker/controls/parseIcon.js
function parseSVG(svg) {
  svg = svg.replace("far ", "");
  svg = svg.replace("fas ", "");
  svg = svg.replace("fab ", "");
  svg = svg.replace("fa-", "");
  svg = svg.replace("fa ", "");
  return svg;
}
var parseIcon_default = parseSVG;

// ../../src/utils/savedIcon.tsx
var import_jsx_runtime2 = require("react/jsx-runtime");
var ALIGN_SHAPES = {
  "align-center": {
    fillRule: "evenodd",
    clipRule: "evenodd",
    d: "M4 2H14V0H4V2ZM0 7H18V5H0V7ZM4 12H14V10H4V12Z"
  },
  "align-left": {
    fillRule: "evenodd",
    clipRule: "evenodd",
    d: "M10 2H0V0H10V2ZM18 7H0V5H18V7ZM10 12H0V10H10V12Z"
  },
  "align-right": {
    fillRule: "evenodd",
    clipRule: "evenodd",
    d: "M8 2H18V0H8V2ZM0 7H18V5H0V7ZM8 12H18V10H8V12Z"
  },
  "align-justify": {
    d: "M0 0H18V2H0V0ZM0 5.00001H18V7.00001H0V5.00001ZM0 10H18V12H0V10Z"
  }
};
var printsIcons = true;
var requestLibrary = () => {
  const state = getPageState();
  const url = window.GSliderBlocksData?.iconsUrl;
  if (state.hasRequested || !url) {
    return null;
  }
  state.hasRequested = true;
  let loaded = null;
  try {
    const request = new window.XMLHttpRequest();
    request.open("GET", url, false);
    request.send();
    if (request.status === 200) {
      loaded = JSON.parse(request.responseText);
    }
  } catch (error) {
    loaded = null;
  }
  if (!loaded) {
    fetchSvgicons_default();
    return fallBackToOlderLibrary();
  }
  return keepLibrary(loaded);
};
var getLibrary = () => {
  if (typeof window === "undefined") {
    return null;
  }
  return getLoadedLibrary() || requestLibrary();
};
var renderSavedIcon = (icon) => {
  if (!printsIcons) {
    return null;
  }
  const name = typeof icon === "string" ? parseIcon_default(icon) : "";
  const svg = name && getLibrary()?.[name]?.svg;
  const shape = svg?.brands || svg?.solid;
  if (!shape?.path) {
    return null;
  }
  if (ALIGN_SHAPES[name]) {
    return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
      "svg",
      {
        width: "18",
        height: "12",
        viewBox: "0 0 18 12",
        xmlns: "http://www.w3.org/2000/svg",
        children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("path", { ...ALIGN_SHAPES[name] })
      }
    );
  }
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
    "svg",
    {
      xmlns: "https://www.w3.org/2000/svg",
      viewBox: `0 0 ${shape.width} ${shape.height}`,
      children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("path", { d: shape.path })
    }
  );
};
var saveWithoutIcons = (save) => (props) => {
  printsIcons = false;
  try {
    return save(props);
  } finally {
    printsIcons = true;
  }
};
var withIconlessVersions = (deprecated, current2) => [
  ...deprecated,
  ...[current2, ...deprecated].map((version) => ({
    ...version,
    save: saveWithoutIcons(version.save)
  }))
];
var savedIcon_default = renderSavedIcon;

// ../../src/blocks/image-slider/captionClasses.ts
var POSITION_CLASSES = /* @__PURE__ */ new Map([
  ["hover", "is-caption-hover"],
  ["below", "is-caption-below"],
  ["split", "is-caption-split"]
]);
var hasCaptionGradient = (attributes2) => !!attributes2.imageCaptionGradient && !["below", "split"].includes(attributes2.imageCaptionPosition);
var captionClasses = (attributes2) => {
  const position = POSITION_CLASSES.get(attributes2.imageCaptionPosition);
  return `${position ? ` ${position}` : ""}${hasCaptionGradient(attributes2) ? " has-caption-gradient" : ""}`;
};
var captionClasses_default = captionClasses;

// ../../src/carousel/videoCaptions.ts
var FILE_URL = /^https?:\/\/[^\s"'<>]+$/i;
var isCaptionsUrl = (value) => {
  if (typeof value !== "string" || !FILE_URL.test(value)) {
    return false;
  }
  try {
    return /\.vtt$/i.test(new URL(value).pathname);
  } catch (error) {
    return false;
  }
};

// ../../src/blocks/image-slider/captionsFile.tsx
var import_jsx_runtime3 = require("react/jsx-runtime");
var captionsData = (item) => item.videoSource === "file" && isCaptionsUrl(item.videoCaptionsUrl) ? {
  "data-captions-src": item.videoCaptionsUrl,
  "data-captions-lang": item.videoCaptionsLang || void 0,
  "data-captions-label": item.videoCaptionsLabel || void 0
} : {};
var captionsTrack = (item) => isCaptionsUrl(item.videoCaptionsUrl) ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
  "track",
  {
    default: true,
    kind: "captions",
    src: item.videoCaptionsUrl,
    srcLang: item.videoCaptionsLang || void 0,
    label: item.videoCaptionsLabel || void 0
  }
) : null;

// ../../src/blocks/image-slider/curtain.ts
var CURTAIN = "curtain";
var CURTAIN_CLASS = "is-effect-curtain";

// ../../src/blocks/image-slider/rise.ts
var RISE = "rise";
var RISE_CLASS = "is-effect-rise";

// ../../src/blocks/image-slider/slices.ts
var SLICES = "slices";
var SLICES_CLASS = "is-effect-slices";

// ../../src/blocks/image-slider/lineup.ts
var LINEUP = "lineup";
var LINEUP_CLASS = "is-effect-lineup";
var FIRST = 0.12;
var LAST = 1 - FIRST;
var isLineup = ({
  carouselEffect
}) => carouselEffect === LINEUP;

// ../../src/blocks/image-slider/mosaic.ts
var MOSAIC = "mosaic";
var MOSAIC_CLASS = "is-effect-mosaic";
var isMosaic = ({
  carouselEffect
}) => carouselEffect === MOSAIC;
var withMosaic = (attributes2) => isMosaic(attributes2) && !autoWidthOf(attributes2.carouselAutoWidth) ? {
  ...attributes2,
  centeredSlides: true,
  centerFewSlides: false,
  freeMode: false,
  infiniteLoop: false,
  rewind: !!(attributes2.infiniteLoop || attributes2.rewind)
} : attributes2;

// ../../src/blocks/image-slider/taper.ts
var TAPER = "taper";
var TAPER_CLASS = "is-effect-taper";
var ONE_STEP = { Desktop: 1, Tablet: 1, Mobile: 1 };
var isTaper = ({
  carouselEffect
}) => carouselEffect === TAPER;
var withTaper = (attributes2) => isTaper(attributes2) && !autoWidthOf(attributes2.carouselAutoWidth) ? {
  ...attributes2,
  centeredSlides: false,
  centerFewSlides: false,
  freeMode: false,
  slidesPerStep: ONE_STEP
} : attributes2;

// ../../src/blocks/image-slider/captionSplit.ts
var PANEL_WIDTH = { min: 20, max: 70, default: 50 };
var isSplit = ({
  imageCaptionPosition
}) => imageCaptionPosition === "split";
var stackReason = ({
  carouselAutoWidth,
  carouselEffect,
  imageCaptionSplitStack
}, device) => {
  if (carouselAutoWidth?.[device] === true) {
    return "natural-width";
  }
  if (isLineup({ carouselEffect })) {
    return "lineup";
  }
  if (isMosaic({ carouselEffect })) {
    return "mosaic";
  }
  if (isTaper({ carouselEffect })) {
    return "taper";
  }
  return device === "Mobile" || device === "Tablet" && imageCaptionSplitStack === "tablet" ? "chosen" : "";
};
var panelWidth = ({
  imageCaptionSplitWidth
}, device) => {
  const width = Math.round(
    parseFloat(String(imageCaptionSplitWidth?.[device]))
  );
  return width >= PANEL_WIDTH.min && width <= PANEL_WIDTH.max ? width : PANEL_WIDTH.default;
};
var sideClass = ({ imageCaptionSplitImageSide }) => imageCaptionSplitImageSide === "end" ? " is-caption-split-reverse" : "";
var splitClasses = (attributes2) => isSplit(attributes2) ? `${sideClass(attributes2)}${stackReason(attributes2, "Tablet") ? " is-caption-split-stack-tablet" : ""}${stackReason(attributes2, "Desktop") ? " is-caption-split-stack-desktop" : ""}` : "";

// ../../src/carousel/deviceImage.ts
var deviceImageSources = ({ tabletUrl, mobileUrl }, { tabletMax, mobileMax }) => [
  [mobileMax, mobileUrl],
  [tabletMax, tabletUrl]
].flatMap(([max, url]) => {
  const address = url?.trim();
  return address ? [
    {
      media: `(max-width: ${max}px)`,
      // A space would end the address in a `srcset`.
      srcset: address.replace(/\s/g, "%20")
    }
  ] : [];
});

// ../../src/blocks/image-slider/visibleSlides.ts
var visibleSlides = (images) => images.filter(({ hidden }) => hidden !== true);
var visibleSlides_default = visibleSlides;

// ../../src/blocks/image-slider/deviceImages.tsx
var import_jsx_runtime4 = require("react/jsx-runtime");
var WIDTHS = { tabletMax: 1024, mobileMax: 767 };
var sourcesOf = ({ tabletImageUrl, mobileImageUrl }) => deviceImageSources(
  { tabletUrl: tabletImageUrl, mobileUrl: mobileImageUrl },
  WIDTHS
);
var hasDeviceImage = (images = []) => visibleSlides_default(images).some(ownsDeviceImage);
var ownsDeviceImage = (item) => sourcesOf(item).length > 0;
var withDeviceImages = (item, image) => {
  const sources = sourcesOf(item);
  return sources.length ? /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("picture", { children: [
    sources.map(({ media, srcset }) => /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("source", { media, srcSet: srcset }, media)),
    image
  ] }) : image;
};

// ../../src/carousel/styling/cssColor.ts
var HEX = /^#(?:[\da-f]{3,4}|[\da-f]{6}|[\da-f]{8})$/i;
var COLOR_FUNCTION = /^(?:rgb|hsl)a?\([\da-z\s.,%/+-]+\)$/i;
var CUSTOM_PROPERTY = /^var\(\s*--[\w-]+\s*\)$/;
var safeColor = (value) => {
  const color = typeof value === "string" ? value.trim() : "";
  return [HEX, COLOR_FUNCTION, CUSTOM_PROPERTY].some(
    (form) => form.test(color)
  ) ? color : "";
};

// ../../src/blocks/image-slider/imageOverlay.ts
var DEVICES3 = ["Desktop", "Tablet", "Mobile"];
var isOn = ({ showImageOverlay }, device) => showImageOverlay?.[device] === true;
var hasBlockOverlay = (attributes2) => DEVICES3.some((device) => isOn(attributes2, device));
var slideOverlayColor = ({ overlayColor }) => safeColor(overlayColor);
var hasImageOverlay = (attributes2) => hasBlockOverlay(attributes2) || attributes2.images.some(slideOverlayColor);
var slideClass = (index) => `has-slide-overlay-${index + 1}`;
var slideOverlayClass = (images, slide) => slideOverlayColor(slide) ? ` ${slideClass(images.indexOf(slide))}` : "";
var slideOverlays = (images) => images.flatMap((slide, index) => {
  const color = slideOverlayColor(slide);
  return color ? [{ className: slideClass(index), color }] : [];
});
var imageOverlayColorOn = (attributes2, device) => isOn(attributes2, device) && safeColor(attributes2.imageOverlayColor) || "transparent";

// ../../src/blocks/image-slider/lightboxOptions.ts
var SETTINGS = {
  caption: "lightboxCaption",
  counter: "lightboxCounter",
  thumbnails: "lightboxThumbnails",
  zoom: "lightboxZoom",
  fullscreen: "lightboxFullscreen",
  slideshow: "lightboxSlideshow"
};
var DEFAULTS = {
  caption: "",
  counter: true,
  thumbnails: true,
  zoom: true,
  fullscreen: true,
  slideshow: false
};
var ADDED_LATER = ["fullscreen", "slideshow"];
var CAPTION_CHOICES = ["", "show", "hide"];
var NAMES = Object.keys(SETTINGS);
var DEVICES4 = ["Desktop", "Tablet", "Mobile"];
var choiceOf = (name, value) => {
  const isValid = name === "caption" ? CAPTION_CHOICES.includes(value) : typeof value === "boolean";
  return isValid ? value : DEFAULTS[name];
};
var lightboxOptionsToSave = (attributes2) => {
  const choices = NAMES.map((name) => {
    const stored = attributes2[SETTINGS[name]];
    return [
      name,
      Object.fromEntries(
        DEVICES4.map((device) => [
          device,
          choiceOf(name, stored?.[device])
        ])
      )
    ];
  });
  const changed = choices.filter(
    ([name, devices]) => DEVICES4.some((device) => devices[device] !== DEFAULTS[name])
  ).map(([name]) => name);
  return changed.length ? JSON.stringify(
    Object.fromEntries(
      choices.filter(
        ([name]) => !ADDED_LATER.includes(name) || changed.includes(name)
      )
    )
  ) : "";
};

// ../../src/blocks/image-slider/marquee.ts
var NO_DEVICE = { Desktop: false, Tablet: false, Mobile: false };
var isMarquee = ({
  carouselMode
}) => carouselMode === "marquee";
var withMarquee = (attributes2) => isMarquee(attributes2) ? {
  ...attributes2,
  autoplay: true,
  pauseOnHover: attributes2.marqueePauseOnHover,
  stopOnLastSlide: false,
  showAutoplayProgress: false,
  carouselEffect: "slide",
  kenBurnsEffect: "none",
  centeredSlides: false,
  showThumbnails: NO_DEVICE,
  enableHashNavigation: false
} : attributes2;

// ../../src/carousel/carouselEffect.ts
var EFFECTS = ["slide", "coverflow", "fade", "cube", "flip", "cards"];
var SINGLE_POST_EFFECTS = ["fade", "cube", "flip", "cards"];
var DEFAULT_COLUMNS = { Desktop: 3, Tablet: 2, Mobile: 1 };
var showsOnePost = (perColumn) => Object.keys(DEFAULT_COLUMNS).every(
  (device) => parseInt(
    perColumn?.[device] ?? DEFAULT_COLUMNS[device],
    10
  ) === 1
);
var canFade = (attributes2 = {}, layout = {}) => {
  const { carouselMode, enableSpotlight, carouselPerColumn } = attributes2;
  if (layout.paged) {
    return true;
  }
  if (["marquee", "mobile-only"].includes(carouselMode) || enableSpotlight) {
    return false;
  }
  return Boolean(layout.stage) || showsOnePost(carouselPerColumn);
};
var resolveCarouselEffect = (attributes2 = {}, layout = {}) => {
  const effect = EFFECTS.includes(attributes2.carouselEffect) ? attributes2.carouselEffect : "slide";
  return SINGLE_POST_EFFECTS.includes(effect) && !canFade(attributes2, layout) ? "slide" : effect;
};
var HORIZONTAL_ONLY_EFFECTS = ["coverflow", "cube", "flip", "cards"];
var resolveCarouselDirection = (attributes2 = {}, layout = {}) => {
  const { carouselDirection, carouselMode, enableSpotlight } = attributes2;
  if (carouselDirection !== "vertical" || (carouselMode || "carousel") !== "carousel" || enableSpotlight || layout.paged || layout.stage || HORIZONTAL_ONLY_EFFECTS.includes(
    resolveCarouselEffect(attributes2, layout)
  )) {
    return "horizontal";
  }
  return "vertical";
};

// ../../src/blocks/image-slider/ring.ts
var RING = "ring";
var RING_CLASS = "is-effect-ring";
var EYE = 2.15;
var EDGE_ON = 1 / (1 + EYE);
var isRing = ({
  carouselEffect
}) => carouselEffect === RING;

// ../../src/carousel/styling/mediaFrame.ts
var POSITIONS = [
  "top left",
  "top center",
  "top right",
  "center left",
  "center center",
  "center right",
  "bottom left",
  "bottom center",
  "bottom right"
];
var resolveByDevice = (value) => {
  const Desktop = value.Desktop;
  const Tablet = value.Tablet || Desktop;
  return { Desktop, Tablet, Mobile: value.Mobile || Tablet };
};
var frameDeclarations = (ratio) => {
  const sides = /^([1-9]\d*)\/([1-9]\d*)$/.exec(ratio);
  return sides ? `aspect-ratio: ${sides[1]} / ${sides[2]}; height: auto;` : "";
};
var fitDeclarations = (fit, position) => {
  if (fit !== "cover" && fit !== "contain") {
    return "";
  }
  const place = POSITIONS.includes(position) ? ` object-position: ${position};` : "";
  return `width: 100%; height: 100%; object-fit: ${fit};${place}`;
};
var preInitProperties = (perView, gap) => {
  const columns = Math.max(1, parseFloat(String(perView)) || 1);
  const space = parseInt(String(gap), 10) || 0;
  return `--gslider-per-view: ${columns}; --gslider-gap: ${space}px;`;
};

// ../../src/blocks/image-slider/vertical.ts
var DEVICES5 = ["Desktop", "Tablet", "Mobile"];
var canBeVertical = (attributes2) => attributes2.carouselEffect !== "creative" && attributes2.carouselEffect !== CURTAIN && attributes2.carouselEffect !== RISE && attributes2.carouselEffect !== SLICES && !isRing(attributes2) && !isLineup(attributes2) && !isMosaic(attributes2) && !isTaper(attributes2) && resolveCarouselDirection(attributes2) === "vertical";
var verticalDevices = (attributes2) => {
  const vertical = canBeVertical(attributes2);
  const isOn2 = (device) => vertical && attributes2.carouselVerticalDevices?.[device] !== false;
  return {
    Desktop: isOn2("Desktop"),
    Tablet: isOn2("Tablet"),
    Mobile: isOn2("Mobile")
  };
};
var isVertical = (attributes2) => Object.values(verticalDevices(attributes2)).includes(true);
var hasTwoDirections = (attributes2) => new Set(Object.values(verticalDevices(attributes2))).size > 1;
var verticalClasses = (attributes2) => {
  const vertical = verticalDevices(attributes2);
  if (!hasTwoDirections(attributes2)) {
    return vertical.Desktop ? " is-direction-vertical" : "";
  }
  return ` is-direction-vertical is-direction-by-device${DEVICES5.filter(
    (device) => vertical[device]
  ).map((device) => ` is-vertical-${device.toLowerCase()}`).join("")}`;
};
var withVertical = (attributes2) => {
  if (!isVertical(attributes2)) {
    return attributes2;
  }
  const vertical = verticalDevices(attributes2);
  const { carouselAutoWidth, imageAspectRatio } = attributes2;
  const ratios = resolveByDevice(imageAspectRatio);
  const autoWidthOn = (device) => !vertical[device] && carouselAutoWidth?.[device] === true;
  const ratioOn = (device) => vertical[device] ? "none" : ratios[device] || "none";
  return {
    ...attributes2,
    carouselAutoWidth: {
      Desktop: autoWidthOn("Desktop"),
      Tablet: autoWidthOn("Tablet"),
      Mobile: autoWidthOn("Mobile")
    },
    dynamicBullets: false,
    imageAspectRatio: {
      Desktop: ratioOn("Desktop"),
      Tablet: ratioOn("Tablet"),
      Mobile: ratioOn("Mobile")
    }
  };
};

// ../../src/blocks/image-slider/rows.ts
var slideRows = (attributes2) => {
  const rows = carouselRowsOf(attributes2, {
    mode: attributes2.carouselMode,
    centered: attributes2.centeredSlides
  });
  if (!rows) {
    return rows;
  }
  const autoWidth = autoWidthOf(attributes2.carouselAutoWidth);
  const vertical = verticalDevices(attributes2);
  const rowsOn = (device) => autoWidth?.[device] || vertical[device] ? 1 : rows[device];
  return rowsOf({
    Desktop: rowsOn("Desktop"),
    Tablet: rowsOn("Tablet"),
    Mobile: rowsOn("Mobile")
  });
};
var withRows = (attributes2) => {
  const rows = slideRows(attributes2);
  if (!rows) {
    return attributes2;
  }
  const { infiniteLoop, rewind, kenBurnsEffect, showThumbnails } = attributes2;
  const hasThumbnails2 = (device) => showThumbnails?.[device] === true && rows[device] === 1;
  return {
    ...attributes2,
    infiniteLoop: false,
    rewind: infiniteLoop || rewind,
    carouselEffect: "slide",
    // An effect can keep a slider horizontal, and it is gone now.
    carouselDirection: isVertical(attributes2) ? "vertical" : "horizontal",
    kenBurnsEffect: Object.values(rows).includes(1) ? kenBurnsEffect : "none",
    showThumbnails: {
      Desktop: hasThumbnails2("Desktop"),
      Tablet: hasThumbnails2("Tablet"),
      Mobile: hasThumbnails2("Mobile")
    }
  };
};

// ../../src/blocks/image-slider/slideEffect.ts
var SINGLE_SLIDE_EFFECTS = [
  "fade",
  "flip",
  "cube",
  "cards",
  "creative",
  CURTAIN,
  RISE,
  SLICES
];
var isSingleSlideEffect = (effect) => SINGLE_SLIDE_EFFECTS.includes(effect);
var effectToSave = (effect, hasNaturalWidth) => hasNaturalWidth && (isSingleSlideEffect(effect) || [RING, LINEUP, MOSAIC, TAPER].includes(effect)) ? "slide" : effect;
var showsMoreThanOne = (columns) => Object.values(columns ?? {}).some((count) => Number(count) > 1);
var showsSingleSlide = (effect, columns) => isSingleSlideEffect(effect) && !showsMoreThanOne(columns) && canFade({
  carouselPerColumn: columns
});

// ../../src/blocks/image-slider/fewSlides.ts
var canCenterFewSlides = (attributes2) => {
  const { carouselEffect, carouselPerColumn, centeredSlides, infiniteLoop } = withMosaic(attributes2);
  const effect = effectToSave(
    carouselEffect,
    !!autoWidthOf(withVertical(attributes2).carouselAutoWidth)
  );
  return !infiniteLoop && !centeredSlides && !isMarquee(attributes2) && !slideRows(attributes2) && effect !== TAPER && !showsSingleSlide(effect, carouselPerColumn);
};
var centersFewSlides = (attributes2) => attributes2.centerFewSlides === true && canCenterFewSlides(attributes2);

// ../../src/carousel/loopFill.ts
var MIN_SLIDES = 3;

// ../../src/blocks/image-slider/freeDrag.ts
var FREE_DRAG = { freeMode: { enabled: true, momentum: true } };
var canDragFreely = ({
  allowTouchMove,
  carouselAutoWidth,
  carouselEffect,
  carouselMode,
  carouselPerColumn
}) => allowTouchMove && !isMarquee({ carouselMode }) && !showsSingleSlide(
  effectToSave(carouselEffect, !!autoWidthOf(carouselAutoWidth)),
  carouselPerColumn
);
var usesFreeDrag = (attributes2) => attributes2.freeMode && canDragFreely(attributes2);

// ../../src/blocks/image-slider/videoFile.ts
var FILE_URL2 = /^https?:\/\/[^\s"'<>]+$/i;
var FILE_TYPE = /\.(mp4|m4v|webm|ogv|ogg|mov)$/i;
var isFileVideoUrl = (url) => {
  if (typeof url !== "string" || !FILE_URL2.test(url)) {
    return false;
  }
  try {
    return FILE_TYPE.test(new URL(url).pathname);
  } catch (error) {
    return false;
  }
};
var isFileVideo = ({
  videoSource,
  videoFileUrl
}) => videoSource === "file" && isFileVideoUrl(videoFileUrl);
var isBackgroundVideo = (item) => item.videoPlayback === "background" && isFileVideo(item);
var hasBackgroundVideo = (images = []) => visibleSlides_default(images).some(isBackgroundVideo);

// ../../src/blocks/image-slider/playPause.ts
var showsPlayPause = ({
  autoplay,
  carouselMode,
  showPlayPause,
  images
}) => showPlayPause === true && (autoplay === true || isMarquee({ carouselMode })) || hasBackgroundVideo(images);

// ../../src/blocks/image-slider/slowZoom.ts
var hasSlowZoom = ({
  kenBurnsEffect
}) => kenBurnsEffect === "in" || kenBurnsEffect === "out";
var canZoomOn = (carouselPerColumn, device, carouselAutoWidth) => carouselAutoWidth?.[device] !== true && (Number(carouselPerColumn?.[device]) || (device === "Mobile" ? 1 : 2)) < 2;
var slowZoomRest = (attributes2, device) => {
  const { carouselAutoWidth, carouselPerColumn, kenBurnsScale } = attributes2;
  const hasOneRow = (slideRows(attributes2)?.[device] ?? 1) === 1;
  return hasOneRow && canZoomOn(carouselPerColumn, device, carouselAutoWidth) ? `scale(${Number(kenBurnsScale?.[device]) || 1.15})` : "none";
};

// ../../src/blocks/image-slider/captionPosition.ts
var OFF_IMAGE = ["below", "split"];
var GROUPS = [
  // Light text on a dark bar, or dark text on whatever is behind the slider.
  {
    overlay: {
      imageCaptionColor: "#ffffff",
      imageCaptionNormalBackgroundType: "classic",
      imageCaptionNormalClassicColor: "#00000075"
    },
    below: {
      imageCaptionColor: "#1e1e1e",
      imageCaptionNormalBackgroundType: "classic",
      imageCaptionNormalClassicColor: "#00000000"
    }
  },
  // Without Cover there is empty room between a low image and its caption.
  {
    overlay: { imageFit: { Desktop: "", Tablet: "", Mobile: "" } },
    below: { imageFit: { Desktop: "cover", Tablet: "", Mobile: "" } }
  }
];
var isSame = (one, other) => one && other && typeof one === "object" && typeof other === "object" ? Object.entries({ ...one, ...other }).every(
  ([key]) => isSame(
    one[key],
    other[key]
  )
) : one === other;
var captionPositionUpdates = (attributes2, position) => {
  const groupOf = (value) => OFF_IMAGE.includes(value ?? "") ? "below" : "overlay";
  const from = groupOf(attributes2.imageCaptionPosition);
  const to = groupOf(position);
  if (from === to) {
    return {};
  }
  const untouched = GROUPS.filter(
    (group) => Object.entries(group[from]).every(
      ([name, value]) => isSame(attributes2[name], value)
    )
  );
  return Object.assign({}, ...untouched.map((group) => group[to]));
};
var captionPosition_default = captionPositionUpdates;

// ../../src/blocks/image-slider/unfold.ts
var NO_DEVICE2 = { Desktop: false, Tablet: false, Mobile: false };
var ONE = { Desktop: 1, Tablet: 1, Mobile: 1 };
var NO_RATIO = { Desktop: "none", Tablet: "none", Mobile: "none" };
var DOORS = { min: 2, max: 8, default: 6 };
var CLOSED_SIZE = { min: 48, max: 160, default: 86 };
var isUnfold = ({
  carouselMode
}) => carouselMode === "unfold";
var withUnfold = (attributes2) => {
  if (!isUnfold(attributes2)) {
    return attributes2;
  }
  const { imageCaptionPosition, imageFit, infiniteLoop, rewind } = attributes2;
  const isOffImage = imageCaptionPosition === "below" || imageCaptionPosition === "split";
  return {
    ...attributes2,
    ...isOffImage && {
      ...captionPosition_default(attributes2, ""),
      imageCaptionPosition: ""
    },
    carouselPerColumn: ONE,
    carouselAutoWidth: NO_DEVICE2,
    carouselRows: ONE,
    slidesPerStep: ONE,
    centeredSlides: false,
    centerFewSlides: false,
    carouselEffect: "slide",
    kenBurnsEffect: "none",
    freeMode: false,
    carouselDirection: "horizontal",
    showThumbnails: NO_DEVICE2,
    imageAspectRatio: NO_RATIO,
    // A picture that leaves a part of its door empty is no door.
    imageFit: imageFit?.Desktop ? imageFit : { Tablet: "", Mobile: "", ...imageFit, Desktop: "cover" },
    infiniteLoop: false,
    rewind: !!(infiniteLoop || rewind)
  };
};
var within = (value, limits) => {
  const number = Math.round(parseFloat(String(value)));
  return Number.isNaN(number) ? limits.default : Math.min(limits.max, Math.max(limits.min, number));
};
var unfoldDoorsOf = ({ unfoldDoors }, device, count) => Math.min(within(unfoldDoors?.[device], DOORS), Math.max(1, count));
var unfoldClosedSizeOf = ({ unfoldClosedSize }, device) => within(unfoldClosedSize?.[device], CLOSED_SIZE);

// ../../src/blocks/image-slider/fillLoop.ts
var FILL_LOOP = "has-filled-loop";
var canFillLoop = (attributes2) => {
  const { carouselAutoWidth, carouselEffect, centeredSlides, images } = attributes2;
  return !!attributes2.infiniteLoop && (!!centeredSlides || isRing(attributes2) || isLineup(attributes2) || isTaper(attributes2)) && ["slide", "coverflow", RING, LINEUP, TAPER].includes(
    carouselEffect
  ) && !autoWidthOf(carouselAutoWidth) && !isVertical(attributes2) && !isMarquee(attributes2) && !isUnfold(attributes2) && !usesFreeDrag(attributes2) && !hasSlowZoom(attributes2) && !images.some(({ videoSource }) => videoSource);
};
var fillsLoop = (attributes2) => attributes2.fillLoop === true && canFillLoop(attributes2) && visibleSlides_default(attributes2.images).length >= MIN_SLIDES;

// ../../src/blocks/image-slider/names.ts
var NAMES2 = "names";
var DEVICES6 = ["Desktop", "Tablet", "Mobile"];
var canHaveNames = (attributes2) => !isMarquee(attributes2) && !slideRows(attributes2) && !autoWidthOf(withVertical(attributes2).carouselAutoWidth) && DEVICES6.every(
  (device) => Number(attributes2.carouselPerColumn?.[device]) === 1
);
var withNames = (attributes2) => {
  if (attributes2.paginationType !== NAMES2) {
    return attributes2;
  }
  return canHaveNames(attributes2) ? {
    ...attributes2,
    paginationPositionType: "outside",
    dynamicBullets: false
  } : { ...attributes2, paginationType: "bullets" };
};
var namesClass = ({
  paginationType
}) => paginationType === NAMES2 ? " has-names" : "";

// ../../src/blocks/image-slider/presetClass.ts
var isSlug = (value) => /^[a-z0-9-]+$/.test(value ?? "");
var presetClass = ({
  presetStyle,
  presetLayout
}) => {
  if (!isSlug(presetStyle)) {
    return "";
  }
  const layout = isSlug(presetLayout) ? ` has-layout-${presetLayout}` : "";
  return `${layout} is-preset-${presetStyle}`;
};
var presetClass_default = presetClass;

// ../../src/blocks/image-slider/progressLine.ts
var showsProgressLine = ({
  autoplay,
  showAutoplayProgress
}) => autoplay === true && showAutoplayProgress === true;
var progressLine_default = showsProgressLine;

// ../../src/carousel/textEntrance.ts
var ENTRANCE_UNITS = {
  rise: "line",
  lift: "letter",
  focus: "word",
  gather: "letter",
  side: "line",
  turn: "word"
};

// ../../src/blocks/image-slider/textEntrance.ts
var ONE_TEXT = ["coverflow", RING, LINEUP];
var offersTextEntrance = (attributes2) => {
  const {
    carouselAutoWidth,
    carouselEffect,
    carouselPerColumn,
    imageCaptionPosition
  } = attributes2;
  return !isMarquee(attributes2) && !isUnfold(attributes2) && !slideRows(withVertical(attributes2)) && !autoWidthOf(carouselAutoWidth) && imageCaptionPosition !== "hover" && ![MOSAIC, TAPER].includes(carouselEffect) && (ONE_TEXT.includes(carouselEffect) || Object.values(carouselPerColumn ?? {}).some(
    (columns) => Number(columns) < 2
  ));
};
var textEntranceOf = (attributes2) => Object.keys(ENTRANCE_UNITS).includes(attributes2.textEntrance) && offersTextEntrance(attributes2) ? attributes2.textEntrance : "";
var textEntranceClasses = (attributes2) => {
  const entrance = textEntranceOf(attributes2);
  const { textEntranceSpeed } = attributes2;
  return entrance ? ` has-text-entrance is-text-${entrance}${["slow", "fast"].includes(textEntranceSpeed) ? ` is-text-${textEntranceSpeed}` : ""}` : "";
};

// ../../src/carousel/linkRel.ts
var linkRel = ({ newTab, nofollow, sponsored }) => [
  nofollow && "nofollow",
  sponsored && "sponsored",
  newTab && "noopener noreferrer"
].filter(Boolean).join(" ") || void 0;
var linkRel_default = linkRel;

// ../../src/blocks/image-slider/slideButton.ts
var trimmed = (value) => typeof value === "string" ? value.trim() : "";
var slideButton = ({ enableSlideButtons }, item) => {
  const text = trimmed(item.buttonText);
  const href = trimmed(item.buttonLink);
  if (!enableSlideButtons || !text || !href) {
    return null;
  }
  return {
    text,
    link: {
      href,
      target: item.buttonTargetLink ? "_blank" : void 0,
      rel: linkRel_default({
        newTab: item.buttonTargetLink,
        nofollow: item.buttonNofollow,
        sponsored: item.buttonSponsored
      })
    }
  };
};
var slideButton_default = slideButton;

// ../../src/blocks/image-slider/slideKey.ts
var slideKey = ({ id }, index) => id || `place-${index}`;
var slideKey_default = slideKey;

// ../../src/blocks/image-slider/thumbnailSide.ts
var sideThumbs = ({
  showThumbnails,
  thumbnailPosition
}) => {
  const sideOn = (device) => {
    const position = thumbnailPosition?.[device];
    return showThumbnails?.[device] === true && (position === "left" || position === "right") ? position : "";
  };
  return {
    Desktop: sideOn("Desktop"),
    Tablet: sideOn("Tablet"),
    Mobile: ""
  };
};
var sideThumbsClasses = ({
  Desktop,
  Tablet
}) => (Desktop && ` is-thumbs-${Desktop}-desktop`) + (Tablet && ` is-thumbs-${Tablet}-tablet`);

// ../../src/blocks/image-slider/thumbnailStrip.tsx
var import_jsx_runtime5 = require("react/jsx-runtime");
var thumbnailGapOf = ({ thumbnailGap }, device) => {
  const gap = parseFloat(String(thumbnailGap?.[device]));
  return gap >= 0 ? gap : thumbnailAttributes_default.thumbnailGap.default[device];
};
var hasThumbnails = ({
  showThumbnails
}) => showThumbnails?.Desktop === true || showThumbnails?.Tablet === true || showThumbnails?.Mobile === true;
var renderThumbnailStrip = (attributes2, slides, isVideo2) => {
  if (!hasThumbnails(attributes2) || slides.length < 2) {
    return null;
  }
  const sides = sideThumbs(attributes2);
  const hasSide = sides.Desktop || sides.Tablet;
  const settingsOn = (device) => ({
    spaceBetween: thumbnailGapOf(attributes2, device),
    // On every device or on none: Swiper keeps what a breakpoint leaves out.
    ...hasSide && {
      direction: sides[device] ? "vertical" : "horizontal"
    }
  });
  const settings = {
    breakpoints: {
      0: settingsOn("Mobile"),
      768: settingsOn("Tablet"),
      1025: settingsOn("Desktop")
    }
  };
  return /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
    "div",
    {
      className: "gslider-post-thumbs swiper",
      role: "group",
      "aria-label": "Slide thumbnails",
      "data-thumbs-settings": JSON.stringify(settings),
      children: /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { className: "swiper-wrapper", children: slides.map((slide, index) => /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
        "button",
        {
          type: "button",
          className: `swiper-slide gslider-newsroom-queue-item${isVideo2(slide) ? " is-video" : ""}`,
          "aria-label": slide.alt?.trim() || slide.caption?.trim() || `Slide ${index + 1}`,
          children: /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { className: "gslider-queue-thumb", children: /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("img", { src: slide.url, alt: "", loading: "lazy" }) })
        },
        slideKey_default(slide, index)
      )) })
    }
  );
};
var thumbnailStrip_default = renderThumbnailStrip;

// ../../src/blocks/image-slider/save.tsx
var import_jsx_runtime6 = require("react/jsx-runtime");
var VIDEO_ID_PATTERNS = {
  youtube: /^[\w-]{11}$/,
  vimeo: /^\d+(\/[\da-f]+)?$/
};
var isExternalVideo = (item) => (item.videoSource === "youtube" || item.videoSource === "vimeo") && !!item.videoExternalId && VIDEO_ID_PATTERNS[item.videoSource].test(item.videoExternalId);
var isVideo = (item) => isExternalVideo(item) || isFileVideo(item) && !isBackgroundVideo(item);
function Save({ attributes: stored }) {
  const chosen = withUnfold(stored);
  const vertical = isVertical(chosen);
  const attributes2 = withNames(
    withTaper(
      withMosaic(withRows(withVertical(withMarquee(chosen))))
    )
  );
  const rows = slideRows(attributes2);
  const centersFew = centersFewSlides(chosen);
  const {
    blockId,
    carouselAutoWidth,
    carouselPerColumn,
    carouselPerColumnGap,
    slidesPerStep,
    speed,
    autoplay,
    autoplayDelay,
    autoplayProgressPosition,
    infiniteLoop,
    rewind,
    centeredSlides,
    allowTouchMove,
    pauseOnHover,
    stopOnLastSlide,
    reverseDirection,
    carouselEffect,
    cardsSlideShadows,
    creativeTransitionStyle,
    mousewheelControl,
    keyboardNavigation,
    enableHashNavigation,
    paginationType,
    dynamicBullets,
    images,
    showCaption,
    paginationPositionType,
    showNavigation,
    showPagination,
    globalID,
    globalClass,
    navigationArrowPositionType,
    navigationArrowPosition,
    navigationArrowsIconSwitcher,
    navigationArrowsIconLeftAlign,
    navigationArrowsIconLeft,
    navigationArrowsIconLeftImageUrl,
    navigationArrowsIconLeftImageAlt,
    navigationArrowsIconRightAlign,
    navigationArrowsIconRight,
    navigationArrowsIconRightImageUrl,
    navigationArrowsIconRightImageAlt,
    enableimageLinks,
    enableLightbox,
    enableBackgroundVideo,
    backgroundVideoSaveData,
    showTooltip,
    imageLinkTarget,
    imageLinkRel,
    imageLinkHoverEffect,
    enableLazyLoad,
    enableRandomOrder
  } = attributes2;
  const shownImages = visibleSlides_default(images);
  const hasSlides = shownImages.length > 0;
  const isShuffled = enableRandomOrder && hasSlides;
  const marqueeSpeed = isMarquee(attributes2) && marqueeSpeedOf(attributes2.marqueeSpeed);
  const trimmedGlobalClass = globalClass?.trim();
  const autoWidth = autoWidthOf(carouselAutoWidth);
  const effect = effectToSave(carouselEffect, !!autoWidth);
  const thumbnailStrip = thumbnailStrip_default(
    attributes2,
    shownImages,
    isVideo
  );
  const blockProps = import_block_editor.useBlockProps.save({
    className: `gslider-image-slider-wrapper ${blockId} ${navigationArrowPositionType} ${navigationArrowPosition} ${showPagination?.Desktop || showPagination?.Tablet || showPagination?.Mobile ? "has-pagination" : ""}${trimmedGlobalClass ? ` ${trimmedGlobalClass}` : ""}${captionClasses_default(attributes2)}${thumbnailStrip ? " has-thumb-strip" : ""}${hasSlowZoom(attributes2) ? " has-ken-burns" : ""}${textEntranceClasses(chosen)}${autoWidthClasses(autoWidth)}${isMarquee(attributes2) ? " is-mode-marquee" : ""}${verticalClasses(chosen)}${hasImageOverlay(attributes2) ? " has-image-overlay" : ""}${rows ? " has-rows" : ""}${thumbnailStrip ? sideThumbsClasses(sideThumbs(attributes2)) : ""}${splitClasses(attributes2)}${centersFew ? " has-few-centered" : ""}${fillsLoop(attributes2) ? ` ${FILL_LOOP}` : ""}${isUnfold(attributes2) ? " is-mode-unfold" : ""}${effect === RING ? ` ${RING_CLASS}` : ""}${effect === LINEUP ? ` ${LINEUP_CLASS}` : ""}${effect === MOSAIC ? ` ${MOSAIC_CLASS}` : ""}${effect === TAPER ? ` ${TAPER_CLASS}` : ""}${effect === CURTAIN ? ` ${CURTAIN_CLASS}` : ""}${effect === RISE && showsSingleSlide(RISE, carouselPerColumn) ? ` ${RISE_CLASS}` : ""}${effect === SLICES && showsSingleSlide(SLICES, carouselPerColumn) ? ` ${SLICES_CLASS}` : ""}${namesClass(attributes2)}${presetClass_default(chosen)}`,
    ...globalID ? { id: globalID } : {}
  });
  const captionEnabled = {
    Mobile: !!showCaption?.Mobile,
    Tablet: !!showCaption?.Tablet,
    Desktop: !!showCaption?.Desktop
  };
  const anyCaptionEnabled = captionEnabled.Mobile || captionEnabled.Tablet || captionEnabled.Desktop;
  const navigationEnabled = {
    Mobile: !!showNavigation?.Mobile,
    Tablet: !!showNavigation?.Tablet,
    Desktop: !!showNavigation?.Desktop
  };
  const anyNavigationEnabled = navigationEnabled.Mobile || navigationEnabled.Tablet || navigationEnabled.Desktop;
  const paginationEnabled = {
    Mobile: !!showPagination?.Mobile,
    Tablet: !!showPagination?.Tablet,
    Desktop: !!showPagination?.Desktop
  };
  const anyPaginationEnabled = paginationEnabled.Mobile || paginationEnabled.Tablet || paginationEnabled.Desktop;
  const lightboxDevices = ["Desktop", "Tablet", "Mobile"].filter((device) => enableLightbox?.[device] === true).join(" ");
  const lightboxOptions = lightboxDevices && shownImages.some(
    (item) => !isVideo(item) && !isBackgroundVideo(item)
  ) && lightboxOptionsToSave(attributes2);
  const hasLoopingVideo = hasBackgroundVideo(images);
  const videoDevices = ["Desktop", "Tablet", "Mobile"].filter(
    (device) => enableBackgroundVideo?.[device] !== false
  );
  const linkOnLightboxOff = enableimageLinks && lightboxDevices && lightboxDevices !== "Desktop Tablet Mobile";
  const steps = centeredSlides ? null : stepsOf(slidesPerStep);
  const stepOf = (device, columns) => steps && { slidesPerGroup: slidesPerGroup(steps[device], columns) };
  const perView = {
    Mobile: perViewFor(
      autoWidth,
      "Mobile",
      carouselPerColumn?.Mobile || 1
    ),
    Tablet: perViewFor(
      autoWidth,
      "Tablet",
      carouselPerColumn?.Tablet || 2
    ),
    Desktop: perViewFor(
      autoWidth,
      "Desktop",
      carouselPerColumn?.Desktop || 2
    )
  };
  const swiperSettings = JSON.stringify({
    effect,
    // Responsive breakpoints for Desktop, Tablet, and Mobile
    breakpoints: {
      0: {
        slidesPerView: perView.Mobile,
        spaceBetween: carouselPerColumnGap?.Mobile || 0,
        speed: speed?.Mobile || 800,
        autoplay: autoplay ? {
          delay: autoplayDelay?.Mobile || 1e3
        } : false,
        navigation: { enabled: navigationEnabled.Mobile },
        pagination: { enabled: paginationEnabled.Mobile },
        ...stepOf("Mobile", perView.Mobile),
        ...gridFor(rows, "Mobile")
      },
      768: {
        slidesPerView: perView.Tablet,
        spaceBetween: carouselPerColumnGap?.Tablet ?? 20,
        speed: speed?.Tablet || 800,
        autoplay: autoplay ? {
          delay: autoplayDelay?.Tablet || 1e3
        } : false,
        navigation: { enabled: navigationEnabled.Tablet },
        pagination: { enabled: paginationEnabled.Tablet },
        ...stepOf("Tablet", perView.Tablet),
        ...gridFor(rows, "Tablet")
      },
      1025: {
        slidesPerView: perView.Desktop,
        spaceBetween: carouselPerColumnGap?.Desktop ?? 20,
        speed: speed?.Desktop || 800,
        autoplay: autoplay ? {
          delay: autoplayDelay?.Desktop || 1e3
        } : false,
        navigation: { enabled: navigationEnabled.Desktop },
        pagination: { enabled: paginationEnabled.Desktop },
        ...stepOf("Desktop", perView.Desktop),
        ...gridFor(rows, "Desktop")
      }
    },
    // Common settings
    loop: infiniteLoop,
    autoplay: autoplay ? {
      pauseOnMouseEnter: pauseOnHover,
      disableOnInteraction: false,
      stopOnLastSlide,
      reverseDirection
    } : false,
    allowTouchMove,
    // The page scrolls on at the first and the last slide.
    mousewheel: vertical && mousewheelControl ? { releaseOnEdges: true } : mousewheelControl,
    keyboard: keyboardNavigation ? {
      enabled: true,
      onlyInViewport: true,
      pageUpDown: false
    } : false,
    navigation: {
      enabled: anyNavigationEnabled,
      nextEl: ".swiper-button-next",
      prevEl: ".swiper-button-prev"
    },
    pagination: {
      enabled: anyPaginationEnabled,
      // Patterns keep blockId empty, so fall back to an unscoped selector.
      el: blockId ? `.${blockId} .swiper-pagination-image-slider` : ".swiper-pagination-image-slider",
      type: paginationType === NAMES2 ? "bullets" : paginationType,
      dynamicBullets: paginationType === "bullets" ? dynamicBullets : false,
      clickable: true,
      // Of the bar's two places the one along the top.
      ...vertical && { progressbarOpposite: true }
    },
    // Last and only when set, so markup of existing blocks stays the same.
    ...centeredSlides && { centeredSlides: true },
    // Swiper takes one of the two.
    ...rewind && !infiniteLoop && { rewind: true },
    ...effect === "cards" && {
      cardsEffect: { slideShadows: cardsSlideShadows }
    },
    ...usesFreeDrag(attributes2) && FREE_DRAG,
    ...vertical && {
      direction: "vertical",
      touchReleaseOnEdges: true
    },
    ...centersFew && { centerInsufficientSlides: true }
  });
  const altOf = (item, kind, linked) => resolveAlt({
    alt: item.alt,
    decorative: item.altDecorative,
    linked,
    fallback: `${kind} ${shownImages.indexOf(item) + 1}`
  });
  const renderItemMedia = (item) => {
    if (isBackgroundVideo(item)) {
      return /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "gslider-autoplay-video-box", children: [
        withDeviceImages(
          item,
          /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
            "img",
            {
              src: item.url,
              alt: altOf(item, "image", false),
              loading: enableLazyLoad ? "lazy" : void 0
            }
          )
        ),
        /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
          "video",
          {
            className: "gslider-autoplay-video",
            src: item.videoFileUrl,
            muted: true,
            loop: true,
            playsInline: true,
            preload: "none",
            "aria-hidden": "true",
            children: captionsTrack(item)
          }
        )
      ] });
    }
    if (isVideo(item)) {
      return /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)(
        "div",
        {
          className: "gslider-embed-video",
          "data-embed-type": item.videoSource,
          "data-embed-id": item.videoSource === "file" ? item.videoFileUrl : item.videoExternalId,
          ...captionsData(item),
          children: [
            withDeviceImages(
              item,
              /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
                "img",
                {
                  className: "gslider-embed-video-poster",
                  src: item.url,
                  alt: altOf(item, "video", false),
                  loading: enableLazyLoad ? "lazy" : void 0
                }
              )
            ),
            /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
              "button",
              {
                type: "button",
                className: "gslider-embed-video-play",
                "aria-label": "Play video"
              }
            )
          ]
        }
      );
    }
    if (lightboxDevices) {
      return /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
        "a",
        {
          href: item.url,
          "data-fslightbox": blockId,
          "data-caption": item.caption,
          className: "gslider-image-link",
          ...linkOnLightboxOff && item.link && {
            "data-image-link": item.link,
            "data-image-link-target": imageLinkTarget,
            "data-image-link-rel": imageLinkRel
          },
          children: withDeviceImages(
            item,
            /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
              "img",
              {
                src: item.url,
                alt: altOf(item, "image", true),
                loading: enableLazyLoad ? "lazy" : void 0
              }
            )
          )
        }
      );
    }
    return /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(import_jsx_runtime6.Fragment, { children: enableimageLinks && item.link ? /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
      "a",
      {
        href: item.link,
        target: imageLinkTarget,
        rel: imageLinkRel,
        className: "gslider-image-link",
        children: withDeviceImages(
          item,
          /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
            "img",
            {
              src: item.url,
              alt: altOf(item, "image", true),
              loading: enableLazyLoad ? "lazy" : void 0
            }
          )
        )
      }
    ) : withDeviceImages(
      item,
      /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
        "img",
        {
          src: item.url,
          alt: altOf(item, "image", false),
          loading: enableLazyLoad ? "lazy" : void 0
        }
      )
    ) });
  };
  const renderCaption = (item) => {
    const caption = anyCaptionEnabled && item.caption;
    const button = slideButton_default(attributes2, item);
    if (button) {
      return /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "gslider-image-slider-caption has-button", children: [
        caption && /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { className: "gslider-image-slider-caption-text", children: caption }),
        /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { className: "gslider-image-slider-button-wrap", children: /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
          "a",
          {
            className: "gslider-image-slider-button",
            ...button.link,
            children: button.text
          }
        ) })
      ] });
    }
    return caption ? /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { className: "gslider-image-slider-caption", "aria-live": "polite", children: caption }) : null;
  };
  return /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)(
    "div",
    {
      ...blockProps,
      "data-swiper-settings": swiperSettings,
      ...lightboxDevices && {
        "data-slide-lightbox": lightboxDevices
      },
      ...lightboxOptions && {
        "data-lightbox-options": lightboxOptions
      },
      ...hasLoopingVideo && videoDevices.length < 3 && {
        "data-autoplay-video-devices": videoDevices.join(" ")
      },
      ...hasLoopingVideo && backgroundVideoSaveData === false && {
        "data-autoplay-video-save-data": "ignore"
      },
      ...effect === "creative" && {
        "data-transition-style": creativeTransitionStyle
      },
      ...isShuffled && { "data-random-order": "true" },
      ...marqueeSpeed && {
        "data-marquee-speed": `${marqueeSpeed.Desktop} ${marqueeSpeed.Tablet} ${marqueeSpeed.Mobile}`
      },
      children: [
        /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "swiper", role: "region", "aria-label": "Image Slider", children: [
          hasSlides && showsPlayPause(attributes2) && /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(PlayPauseButton_default, {}),
          /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { className: "swiper-wrapper", children: shownImages.map((item, index) => /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)(
            "div",
            {
              className: `swiper-slide`,
              "data-hash": enableHashNavigation && cleanSlideHash(item.slideHash) || void 0,
              children: [
                /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "gslider-image-slider-content-wrapper", children: [
                  /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)(
                    "div",
                    {
                      className: `gslider-image-item${slideOverlayClass(
                        images,
                        item
                      )}`,
                      "data-hover-effect": imageLinkHoverEffect,
                      children: [
                        renderItemMedia(item),
                        showTooltip && item.tooltipText && /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { className: "gslider-image-tooltip", children: item.tooltipText })
                      ]
                    }
                  ),
                  renderCaption(item)
                ] }),
                isUnfold(attributes2) && anyCaptionEnabled && item.caption && /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
                  "span",
                  {
                    className: "gslider-image-slider-door-name",
                    "aria-hidden": "true",
                    children: item.caption
                  }
                )
              ]
            },
            slideKey_default(item, index)
          )) }),
          anyNavigationEnabled && !navigationArrowsIconSwitcher && navigationArrowPositionType === "inside" && /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(import_jsx_runtime6.Fragment, { children: /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)(
            "div",
            {
              className: `gslider-navigation-default-icon-wrapper ${navigationArrowPositionType} ${navigationArrowPosition}`,
              children: [
                /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
                  "div",
                  {
                    className: "swiper-button-prev",
                    role: "button",
                    tabIndex: 0,
                    "aria-label": "Previous slide"
                  }
                ),
                /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
                  "div",
                  {
                    className: "swiper-button-next",
                    role: "button",
                    tabIndex: 0,
                    "aria-label": "Next slide"
                  }
                )
              ]
            }
          ) }),
          anyNavigationEnabled && navigationArrowsIconSwitcher && navigationArrowPositionType === "inside" && /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)(
            "div",
            {
              className: `gslider-navigation-custom-icon-wrapper ${navigationArrowPositionType} ${navigationArrowPosition}`,
              children: [
                /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
                  "div",
                  {
                    className: "swiper-button-prev",
                    role: "button",
                    tabIndex: 0,
                    "aria-label": "Previous slide",
                    children: navigationArrowsIconLeftAlign === "image" && navigationArrowsIconLeftImageUrl ? /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
                      "img",
                      {
                        src: navigationArrowsIconLeftImageUrl,
                        alt: navigationArrowsIconLeftImageAlt
                      }
                    ) : savedIcon_default(navigationArrowsIconLeft)
                  }
                ),
                /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
                  "div",
                  {
                    className: "swiper-button-next",
                    role: "button",
                    tabIndex: 0,
                    "aria-label": "Next slide",
                    children: navigationArrowsIconRightAlign === "image" && navigationArrowsIconRightImageUrl ? /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
                      "img",
                      {
                        src: navigationArrowsIconRightImageUrl,
                        alt: navigationArrowsIconRightImageAlt
                      }
                    ) : savedIcon_default(navigationArrowsIconRight)
                  }
                )
              ]
            }
          ),
          anyPaginationEnabled && paginationPositionType === "inside" && /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(import_jsx_runtime6.Fragment, { children: /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
            "div",
            {
              className: "swiper-pagination swiper-pagination-image-slider",
              "aria-label": "Carousel pagination"
            }
          ) }),
          hasSlides && progressLine_default(attributes2) && /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
            "div",
            {
              className: `gslider-autoplay-progress position-${autoplayProgressPosition}`,
              "aria-hidden": "true",
              children: /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { className: "gslider-autoplay-progress-fill" })
            }
          )
        ] }),
        anyNavigationEnabled && !navigationArrowsIconSwitcher && navigationArrowPositionType === "outside" && /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(import_jsx_runtime6.Fragment, { children: /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)(
          "div",
          {
            className: `gslider-navigation-default-icon-wrapper ${navigationArrowPositionType} ${navigationArrowPosition}`,
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
                "div",
                {
                  className: "swiper-button-prev",
                  role: "button",
                  tabIndex: 0,
                  "aria-label": "Previous slide"
                }
              ),
              /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
                "div",
                {
                  className: "swiper-button-next",
                  role: "button",
                  tabIndex: 0,
                  "aria-label": "Next slide"
                }
              )
            ]
          }
        ) }),
        anyNavigationEnabled && navigationArrowsIconSwitcher && navigationArrowPositionType === "outside" && /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)(
          "div",
          {
            className: `gslider-navigation-custom-icon-wrapper ${navigationArrowPositionType} ${navigationArrowPosition}`,
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
                "div",
                {
                  className: "swiper-button-prev",
                  role: "button",
                  tabIndex: 0,
                  "aria-label": "Previous slide",
                  children: navigationArrowsIconLeftAlign === "image" && navigationArrowsIconLeftImageUrl ? /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
                    "img",
                    {
                      src: navigationArrowsIconLeftImageUrl,
                      alt: navigationArrowsIconLeftImageAlt
                    }
                  ) : savedIcon_default(navigationArrowsIconLeft)
                }
              ),
              /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
                "div",
                {
                  className: "swiper-button-next",
                  role: "button",
                  tabIndex: 0,
                  "aria-label": "Next slide",
                  children: navigationArrowsIconRightAlign === "image" && navigationArrowsIconRightImageUrl ? /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
                    "img",
                    {
                      src: navigationArrowsIconRightImageUrl,
                      alt: navigationArrowsIconRightImageAlt
                    }
                  ) : savedIcon_default(navigationArrowsIconRight)
                }
              )
            ]
          }
        ),
        anyPaginationEnabled && paginationPositionType === "outside" && /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(import_jsx_runtime6.Fragment, { children: /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
          "div",
          {
            className: `swiper-pagination swiper-pagination-image-slider${blockId ? ` swiper-pagination-${blockId}` : ""}`,
            "aria-label": "Carousel pagination"
          }
        ) }),
        thumbnailStrip
      ]
    }
  );
}

// ../../src/blocks/image-slider/styling/helpers.ts
var resolveGradient = (customEnabled, customValue, gradient, classic) => {
  if (customEnabled && customValue) {
    return customValue;
  }
  if (gradient) {
    return gradient;
  }
  return classic;
};
var ratioDeclarations = (attributes2, device) => attributes2.carouselAutoWidth?.[device] === true ? "" : frameDeclarations(
  resolveByDevice(attributes2.imageAspectRatio)[device]
);
var DEFAULT_HEIGHT = "clamp(250px, 50vh, 500px)";
var lengthOfHeight = ({ layoutHeight, layoutHeightUnits }, device) => {
  const devices = ["Mobile", "Tablet", "Desktop"];
  const from = devices.slice(devices.indexOf(device)).find((name) => layoutHeight?.[name]);
  const unit = from && (layoutHeightUnits?.[from] || "px");
  return from && unit !== "%" ? `${layoutHeight[from]}${unit}` : DEFAULT_HEIGHT;
};
var boxSizeDeclarations = (attributes2, device) => {
  const vertical = verticalDevices(attributes2);
  if (vertical[device]) {
    return "";
  }
  const ratio = ratioDeclarations(attributes2, device);
  if (ratio) {
    return ratio;
  }
  const { layoutHeight, layoutHeightUnits } = attributes2;
  const heightOf = (name) => layoutHeight[name] ? `${layoutHeight[name]}${layoutHeightUnits[name]}` : "";
  const ownHeight = heightOf(device);
  const larger = device === "Mobile" ? "Tablet" : device === "Tablet" && "Desktop";
  if (larger && (vertical[larger] || ratioDeclarations(attributes2, larger))) {
    const height = ownHeight || heightOf(larger) || heightOf("Desktop") || DEFAULT_HEIGHT;
    return `aspect-ratio: auto; height: ${height};`;
  }
  return ownHeight ? `height: ${ownHeight};` : "";
};
var verticalHeightDeclaration = (attributes2, device, perView, gap) => {
  const {
    carouselVerticalHeight,
    carouselVerticalHeightUnits,
    layoutHeight,
    layoutHeightUnits
  } = attributes2;
  const devices = ["Mobile", "Tablet", "Desktop"].slice(
    ["Mobile", "Tablet", "Desktop"].indexOf(device)
  );
  const valueOf = (heights, units) => {
    const name = devices.find((item) => heights?.[item]);
    return name ? `${heights[name]}${units?.[name] || "px"}` : "";
  };
  const height = valueOf(
    carouselVerticalHeight,
    carouselVerticalHeightUnits
  );
  if (height) {
    return ` --gslider-vertical-height: ${height};`;
  }
  const slideHeight = valueOf(layoutHeight, layoutHeightUnits);
  if (!slideHeight) {
    return "";
  }
  const count = Math.max(1, parseFloat(String(perView)) || 1);
  const gaps = (count - 1) * (parseInt(String(gap), 10) || 0);
  return ` --gslider-vertical-height: calc(${count} * ${slideHeight} + ${Number(
    gaps.toFixed(2)
  )}px);`;
};
var preInitDeclarations = (attributes2, device) => {
  const { carouselPerColumn, carouselPerColumnGap } = attributes2;
  const hasRatio = ["Desktop", "Tablet", "Mobile"].some(
    (name) => ratioDeclarations(attributes2, name)
  );
  const vertical = isVertical(attributes2);
  const rows = slideRows(attributes2);
  if (!hasRatio && !autoWidthOf(attributes2.carouselAutoWidth) && !vertical && !rows && !isMosaic(attributes2) && !isTaper(attributes2) && !centersFewSlides(attributes2)) {
    return "";
  }
  const [perView, gap] = device === "Mobile" ? [
    carouselPerColumn?.Mobile || 1,
    carouselPerColumnGap?.Mobile || 0
  ] : [
    carouselPerColumn?.[device] || 2,
    carouselPerColumnGap?.[device] ?? 20
  ];
  return `${preInitProperties(perView, gap)}${rows ? ` --gslider-rows: ${rows[device]};` : ""}${verticalDevices(attributes2)[device] ? verticalHeightDeclaration(attributes2, device, perView, gap) : ""}`;
};
var imageFitDeclarations = (attributes2, device) => fitDeclarations(
  resolveByDevice(attributes2.imageFit)[device],
  resolveByDevice(attributes2.imagePosition)[device]
);
var imageFitRules = (attributes2, device) => {
  const declarations = imageFitDeclarations(attributes2, device);
  if (!declarations) {
    return "";
  }
  const box = `.${attributes2.blockId}.gslider-image-slider-wrapper .gslider-image-slider-content-wrapper`;
  return `
        ${box} .gslider-image-item,
        ${box} .gslider-image-item > .gslider-image-link {
            height: 100%;
        }
        ${box} .gslider-image-item > img,
        ${box} .gslider-image-link > img${hasDeviceImage(attributes2.images) ? `,
        ${box} .gslider-image-item > picture > img,
        ${box} .gslider-image-link > picture > img` : ""} {
            ${declarations}
        }
	`;
};
var loopingVideoRules = (attributes2, device) => {
  const { blockId, images, imageMaxWidth, imageMaxWidthUnits } = attributes2;
  if (!hasBackgroundVideo(images)) {
    return "";
  }
  const slide = `.${blockId}.gslider-image-slider-wrapper .gslider-image-slider-content-wrapper`;
  const box = `${slide} .gslider-autoplay-video-box`;
  const video = `${slide} .gslider-autoplay-video`;
  const fit = imageFitDeclarations(attributes2, device);
  const isCover = resolveByDevice(attributes2.imageFit)[device] === "cover";
  return `${imageMaxWidth?.[device] ? `
        ${video} {
            max-width: ${imageMaxWidth[device]}${imageMaxWidthUnits[device]};
            margin: 0 auto;
        }` : ""}${fit ? `
        ${box} {
            height: 100%;
        }
        ${box} > img${hasDeviceImage(images) ? `,
        ${box} > picture > img` : ""}${isCover ? `,
        ${video}` : ""} {
            ${fit}
        }` : ""}`;
};

// ../../src/blocks/image-slider/styling/buildGlobalStyles.ts
var getGlobalBackgroundNormalStyles = (attributes2, device) => {
  const {
    globalNormalBackgroundType,
    globalNormalClassicColor,
    globalNormalGradientColor,
    globalNormalCustomGradientSwitcher,
    globalNormalCustomGradientInputValue,
    globalNormalBackgroundImageUrl,
    globalNormalBackgroundImagePosition,
    globalNormalBackgroundImageAttachment,
    globalNormalBackgroundImageRepeat,
    globalNormalBackgroundImageSize
  } = attributes2;
  const bgType = globalNormalBackgroundType;
  const bgColor = globalNormalClassicColor;
  const bgGradient = globalNormalGradientColor;
  const customGradient = globalNormalCustomGradientInputValue;
  const customGradientEnabled = globalNormalCustomGradientSwitcher;
  const bgImageUrl = globalNormalBackgroundImageUrl?.[device];
  const largerImageUrl = device === "Mobile" && globalNormalBackgroundImageUrl?.Tablet || device !== "Desktop" && globalNormalBackgroundImageUrl?.Desktop;
  const bgImagePosition = globalNormalBackgroundImagePosition?.[device];
  const bgAttachment = globalNormalBackgroundImageAttachment?.[device];
  const bgRepeat = globalNormalBackgroundImageRepeat?.[device];
  const bgSize = globalNormalBackgroundImageSize?.[device];
  if (bgType === "gradient") {
    if (customGradientEnabled && customGradient) {
      return { background: customGradient };
    } else if (bgGradient) {
      return { background: bgGradient };
    } else if (bgColor) {
      return { background: bgColor };
    }
    return {};
  }
  const colorProperty = !bgImageUrl && largerImageUrl ? "background-color" : "background";
  let styles = bgColor ? { [colorProperty]: bgColor } : {};
  if (bgType !== "gradient" && bgImageUrl) {
    styles = {
      ...styles,
      "background-image": `url(${bgImageUrl})`,
      "background-position": bgImagePosition ? `${bgImagePosition.x * 100}% ${bgImagePosition.y * 100}%` : "50% 50%",
      "background-attachment": bgAttachment || void 0,
      "background-repeat": bgRepeat || void 0,
      "background-size": bgSize || void 0
    };
  }
  return styles;
};
var getGlobalBackgroundHoverStyles = (attributes2, device) => {
  const {
    globalHoverBackgroundType,
    globalHoverClassicColor,
    globalHoverGradientColor,
    globalHoverCustomGradientSwitcher,
    globalHoverCustomGradientInputValue,
    globalHoverBackgroundImageUrl,
    globalHoverBackgroundImagePosition,
    globalHoverBackgroundImageAttachment,
    globalHoverBackgroundImageRepeat,
    globalHoverBackgroundImageSize
  } = attributes2;
  const bgType = globalHoverBackgroundType;
  const bgColor = globalHoverClassicColor;
  const bgGradient = globalHoverGradientColor;
  const customGradient = globalHoverCustomGradientInputValue;
  const customGradientEnabled = globalHoverCustomGradientSwitcher;
  const bgImageUrl = globalHoverBackgroundImageUrl?.[device];
  const largerImageUrl = device === "Mobile" && globalHoverBackgroundImageUrl?.Tablet || device !== "Desktop" && globalHoverBackgroundImageUrl?.Desktop;
  const bgImagePosition = globalHoverBackgroundImagePosition?.[device];
  const bgAttachment = globalHoverBackgroundImageAttachment?.[device];
  const bgRepeat = globalHoverBackgroundImageRepeat?.[device];
  const bgSize = globalHoverBackgroundImageSize?.[device];
  if (bgType === "gradient") {
    if (customGradientEnabled && customGradient) {
      return { background: customGradient };
    } else if (bgGradient) {
      return { background: bgGradient };
    } else if (bgColor) {
      return { background: bgColor };
    }
    return {};
  }
  const colorProperty = !bgImageUrl && largerImageUrl ? "background-color" : "background";
  let styles = bgColor ? { [colorProperty]: bgColor } : {};
  if (bgType !== "gradient" && bgImageUrl) {
    styles = {
      ...styles,
      "background-image": `url(${bgImageUrl})`,
      "background-position": bgImagePosition ? `${bgImagePosition.x * 100}% ${bgImagePosition.y * 100}%` : "50% 50%",
      "background-attachment": bgAttachment || void 0,
      "background-repeat": bgRepeat || void 0,
      "background-size": bgSize || void 0
    };
  }
  return styles;
};
var globalBackgroundStyleObjectToString = (styleObj) => Object.entries(styleObj).map(([key, value]) => `${key}: ${value};`).join(" ");
var overlayDeclaration = (attributes2, device) => hasBlockOverlay(attributes2) ? `--gslider-image-overlay: ${imageOverlayColorOn(
  attributes2,
  device
)};` : "";
var buildGlobalDesktop = (attributes2) => {
  const {
    blockId,
    globalMarginDesktopCssStyle,
    globalPaddingDesktopCssStyle,
    globalZIndex,
    globalBorder,
    globalBorderColor,
    globalBorderHoverColor,
    globalBorderDesktopCssStyle,
    globalBorderRadiusDesktopCssStyle,
    globalBoxShadowCssValue,
    globalBoxShadowHoverCssValue
  } = attributes2;
  const globalDesktopBackgroundNormalStyles = globalBackgroundStyleObjectToString(
    getGlobalBackgroundNormalStyles(attributes2, "Desktop")
  );
  const globalDesktopBackgroundHoverStyles = globalBackgroundStyleObjectToString(
    getGlobalBackgroundHoverStyles(attributes2, "Desktop")
  );
  return `
        .${blockId}.gslider-image-slider-wrapper {
            ${globalDesktopBackgroundNormalStyles}${preInitDeclarations(
    attributes2,
    "Desktop"
  )}${overlayDeclaration(attributes2, "Desktop")}
            ${globalMarginDesktopCssStyle ? `margin: ${globalMarginDesktopCssStyle};` : ""} 
            ${globalPaddingDesktopCssStyle ? `padding: ${globalPaddingDesktopCssStyle};` : ""}
            ${globalBorder ? `border: ${globalBorder};` : ""}
			${globalBorderDesktopCssStyle ? `border-width: ${globalBorderDesktopCssStyle};` : ""}  
			${globalBorderRadiusDesktopCssStyle ? `border-radius: ${globalBorderRadiusDesktopCssStyle} !important;` : ""}
            ${globalBorderColor ? `border-color: ${globalBorderColor};` : ""}
            ${globalBoxShadowCssValue ? `box-shadow: ${globalBoxShadowCssValue} !important;` : ""}
            ${globalZIndex.Desktop ? `z-index: ${globalZIndex.Desktop};` : ""}
            box-sizing: border-box;
            position: relative;
            transition: background-color .3s ease-in-out, border-color .3s ease-in-out, box-shadow .3s ease-in-out;
        }
        .${blockId}.gslider-image-slider-wrapper:hover {
            ${globalDesktopBackgroundHoverStyles}
            ${globalBorderHoverColor ? `border-color: ${globalBorderHoverColor};` : ""}
            ${globalBoxShadowHoverCssValue ? `box-shadow: ${globalBoxShadowHoverCssValue} !important;` : ""}
        }

        .${blockId} .swiper-slide {
            display: flex;
            align-items: center;
            justify-content: center;
        }
	`;
};
var buildGlobalTablet = (attributes2) => {
  const {
    blockId,
    globalMarginTabletCssStyle,
    globalPaddingTabletCssStyle,
    globalZIndex,
    globalBorderTabletCssStyle,
    globalBorderRadiusTabletCssStyle
  } = attributes2;
  const globalTabletBackgroundNormalStyles = globalBackgroundStyleObjectToString(
    getGlobalBackgroundNormalStyles(attributes2, "Tablet")
  );
  const globalTabletBackgroundHoverStyles = globalBackgroundStyleObjectToString(
    getGlobalBackgroundHoverStyles(attributes2, "Tablet")
  );
  return `
            .${blockId}.gslider-image-slider-wrapper {
                ${globalTabletBackgroundNormalStyles}${preInitDeclarations(
    attributes2,
    "Tablet"
  )}${overlayDeclaration(attributes2, "Tablet")}
                ${globalMarginTabletCssStyle ? `margin: ${globalMarginTabletCssStyle};` : ""} 
                ${globalPaddingTabletCssStyle ? `padding: ${globalPaddingTabletCssStyle};` : ""}
                ${globalBorderTabletCssStyle ? `border-width: ${globalBorderTabletCssStyle};` : ""}  
                ${globalBorderRadiusTabletCssStyle ? `border-radius: ${globalBorderRadiusTabletCssStyle} !important;` : ""}
                ${globalZIndex.Tablet ? `z-index: ${globalZIndex.Tablet};` : ""}
            }
            .${blockId}.gslider-image-slider-wrapper:hover { 
                ${globalTabletBackgroundHoverStyles}
            }
	`;
};
var buildGlobalMobile = (attributes2) => {
  const {
    blockId,
    globalMarginMobileCssStyle,
    globalPaddingMobileCssStyle,
    globalZIndex,
    globalBorderMobileCssStyle,
    globalBorderRadiusMobileCssStyle
  } = attributes2;
  const globalMobileBackgroundNormalStyles = globalBackgroundStyleObjectToString(
    getGlobalBackgroundNormalStyles(attributes2, "Mobile")
  );
  const globalMobileBackgroundHoverStyles = globalBackgroundStyleObjectToString(
    getGlobalBackgroundHoverStyles(attributes2, "Mobile")
  );
  return `
            .${blockId}.gslider-image-slider-wrapper {
                ${globalMobileBackgroundNormalStyles}${preInitDeclarations(
    attributes2,
    "Mobile"
  )}${overlayDeclaration(attributes2, "Mobile")}
                ${globalMarginMobileCssStyle ? `margin: ${globalMarginMobileCssStyle};` : ""} 
                ${globalPaddingMobileCssStyle ? `padding: ${globalPaddingMobileCssStyle};` : ""}
                ${globalBorderMobileCssStyle ? `border-width: ${globalBorderMobileCssStyle};` : ""}  
                ${globalBorderRadiusMobileCssStyle ? `border-radius: ${globalBorderRadiusMobileCssStyle} !important;` : ""}
                ${globalZIndex.Mobile ? `z-index: ${globalZIndex.Mobile};` : ""}
            }
            .${blockId}.gslider-image-slider-wrapper:hover { 
                ${globalMobileBackgroundHoverStyles}
            }
	`;
};

// ../../src/blocks/image-slider/styling/buildImageStyles.ts
var getImageBackgroundNormalStyles = (attributes2) => {
  const {
    imageNormalBackgroundType,
    imageNormalClassicColor,
    imageNormalGradientColor,
    imageNormalCustomGradientSwitcher,
    imageNormalCustomGradientInputValue
  } = attributes2;
  const bgType = imageNormalBackgroundType;
  const bgColor = imageNormalClassicColor;
  const bgGradient = imageNormalGradientColor;
  const customGradient = imageNormalCustomGradientInputValue;
  const customGradientEnabled = imageNormalCustomGradientSwitcher;
  if (bgType === "gradient") {
    if (customGradientEnabled && customGradient) {
      return { background: customGradient };
    } else if (bgGradient) {
      return { background: bgGradient };
    } else if (bgColor) {
      return { background: bgColor };
    }
    return {};
  }
  return bgColor ? { background: bgColor } : {};
};
var getImageBackgroundHoverStyles = (attributes2) => {
  const {
    imageHoverBackgroundType,
    imageHoverClassicColor,
    imageHoverGradientColor,
    imageHoverCustomGradientSwitcher,
    imageHoverCustomGradientInputValue
  } = attributes2;
  const bgType = imageHoverBackgroundType;
  const bgColor = imageHoverClassicColor;
  const bgGradient = imageHoverGradientColor;
  const customGradient = imageHoverCustomGradientInputValue;
  const customGradientEnabled = imageHoverCustomGradientSwitcher;
  if (bgType === "gradient") {
    if (customGradientEnabled && customGradient) {
      return { background: customGradient };
    } else if (bgGradient) {
      return { background: bgGradient };
    } else if (bgColor) {
      return { background: bgColor };
    }
    return {};
  }
  return bgColor ? { background: bgColor } : {};
};
var imageBackgroundStyleObjectToString = (styleObj) => Object.entries(styleObj).map(([key, value]) => `${key}: ${value};`).join(" ");
var buildImageDesktop = (attributes2) => {
  const {
    blockId,
    verticalAlign,
    imageLinkHoverEffect,
    imageLinkHoverOpacity,
    imageLinkHoverScale,
    imageLinkHoverLift,
    imageLinkHoverLiftUnits,
    imageLinkTransitionDuration,
    imageMaxWidth,
    imageMaxWidthUnits,
    imagePaddingDesktopCssStyle,
    imageBorder,
    imageBorderColor,
    imageBorderHoverColor,
    imageBorderDesktopCssStyle,
    imageBorderRadiusDesktopCssStyle,
    imageBoxShadowCssValue,
    imageBoxShadowHoverCssValue
  } = attributes2;
  const imageBackgroundNormalStyles = imageBackgroundStyleObjectToString(
    getImageBackgroundNormalStyles(attributes2)
  );
  const imageBackgroundHoverStyles = imageBackgroundStyleObjectToString(
    getImageBackgroundHoverStyles(attributes2)
  );
  return `
        .${blockId}.gslider-image-slider-wrapper .gslider-image-slider-content-wrapper {
            ${boxSizeDeclarations(attributes2, "Desktop")}
            ${imagePaddingDesktopCssStyle ? `padding: ${imagePaddingDesktopCssStyle};` : ""}
            ${imageBorder ? `border: ${imageBorder};` : ""}
			${imageBorderDesktopCssStyle ? `border-width: ${imageBorderDesktopCssStyle};` : ""}  
			${imageBorderRadiusDesktopCssStyle ? `border-radius: ${imageBorderRadiusDesktopCssStyle} !important;` : ""}
            ${imageBorderColor ? `border-color: ${imageBorderColor};` : ""}
            ${imageBoxShadowCssValue ? `box-shadow: ${imageBoxShadowCssValue} !important;` : ""}
            display: flex;
            align-items: center;
            justify-content: ${verticalAlign.Desktop || "center"};
            transition: background-color .3s ease-in-out, border-color .3s ease-in-out, box-shadow .3s ease-in-out;
            ${imageBackgroundNormalStyles}
        }
        .${blockId}.gslider-image-slider-wrapper .gslider-image-slider-content-wrapper:hover {
            ${imageBackgroundHoverStyles}
            ${imageBorderHoverColor ? `border-color: ${imageBorderHoverColor};` : ""}
            ${imageBoxShadowHoverCssValue ? `box-shadow: ${imageBoxShadowHoverCssValue} !important;` : ""}
        }
        .${blockId}.gslider-image-slider-wrapper .gslider-image-slider-content-wrapper img {
            ${imageMaxWidth.Desktop ? `max-width: ${imageMaxWidth.Desktop}${imageMaxWidthUnits.Desktop};` : ""}
            display: block;
            height: auto;
            margin: 0 auto;
        }
        ${imageFitRules(attributes2, "Desktop")}${loopingVideoRules(
    attributes2,
    "Desktop"
  )}

        .${blockId}.gslider-image-slider-wrapper .gslider-image-item {
            display: block;
            transition: transform ${imageLinkTransitionDuration?.Desktop || 300}ms ease, opacity ${imageLinkTransitionDuration?.Desktop || 300}ms ease, filter ${imageLinkTransitionDuration?.Desktop || 300}ms ease;
            --hover-opacity: ${imageLinkHoverOpacity?.Desktop || 0.8};
            --hover-scale: ${imageLinkHoverScale?.Desktop || 1.05};
            --hover-lift: ${imageLinkHoverLift?.Desktop || 10}${imageLinkHoverLiftUnits?.Desktop || "px"};
            --transition-duration: ${imageLinkTransitionDuration?.Desktop || 300}ms;
        }
        .${blockId}.gslider-image-slider-wrapper .gslider-image-item:hover {
            ${imageLinkHoverEffect === "opacity" || imageLinkHoverEffect === "both" ? "opacity: var(--hover-opacity);" : ""}
            ${imageLinkHoverEffect === "scale" || imageLinkHoverEffect === "both" ? "transform: scale(var(--hover-scale));" : ""}
            ${imageLinkHoverEffect === "move-up" ? "transform: translateY(calc(-1 * var(--hover-lift)));" : ""}
        }
	`;
};
var buildImageTablet = (attributes2) => {
  const {
    blockId,
    verticalAlign,
    imageLinkHoverOpacity,
    imageLinkHoverScale,
    imageLinkHoverLift,
    imageLinkHoverLiftUnits,
    imageLinkTransitionDuration,
    imageMaxWidth,
    imageMaxWidthUnits,
    imagePaddingTabletCssStyle,
    imageBorderTabletCssStyle,
    imageBorderRadiusTabletCssStyle
  } = attributes2;
  return `
            .${blockId}.gslider-image-slider-wrapper .gslider-image-slider-content-wrapper {
                ${boxSizeDeclarations(attributes2, "Tablet")}
                ${imagePaddingTabletCssStyle ? `padding: ${imagePaddingTabletCssStyle};` : ""}
			    ${imageBorderTabletCssStyle ? `border-width: ${imageBorderTabletCssStyle};` : ""}  
                ${imageBorderRadiusTabletCssStyle ? `border-radius: ${imageBorderRadiusTabletCssStyle} !important;` : ""}
                display: flex;
                align-items: center;
                justify-content: ${verticalAlign.Tablet || "center"};
            }

            .${blockId}.gslider-image-slider-wrapper .gslider-image-slider-content-wrapper img {
                ${imageMaxWidth.Tablet ? `max-width: ${imageMaxWidth.Tablet}${imageMaxWidthUnits.Tablet};` : ""}
            }
            ${imageFitRules(attributes2, "Tablet")}${loopingVideoRules(
    attributes2,
    "Tablet"
  )}

            .${blockId}.gslider-image-slider-wrapper .gslider-image-item {
                display: block;
                transition: transform ${imageLinkTransitionDuration?.Tablet || 300}ms ease, opacity ${imageLinkTransitionDuration?.Tablet || 300}ms ease, filter ${imageLinkTransitionDuration?.Tablet || 300}ms ease;
                --hover-opacity: ${imageLinkHoverOpacity?.Tablet || 0.8};
                --hover-scale: ${imageLinkHoverScale?.Tablet || 1.05};
                --hover-lift: ${imageLinkHoverLift?.Tablet || 10}${imageLinkHoverLiftUnits?.Tablet || "px"};
                --transition-duration: ${imageLinkTransitionDuration?.Tablet || 300}ms;
            }
	`;
};
var buildImageMobile = (attributes2) => {
  const {
    blockId,
    verticalAlign,
    imageLinkHoverOpacity,
    imageLinkHoverScale,
    imageLinkHoverLift,
    imageLinkHoverLiftUnits,
    imageLinkTransitionDuration,
    imageMaxWidth,
    imageMaxWidthUnits,
    imagePaddingMobileCssStyle,
    imageBorderMobileCssStyle,
    imageBorderRadiusMobileCssStyle
  } = attributes2;
  return `
            .${blockId}.gslider-image-slider-wrapper .gslider-image-slider-content-wrapper {
                ${boxSizeDeclarations(attributes2, "Mobile")}
                ${imagePaddingMobileCssStyle ? `padding: ${imagePaddingMobileCssStyle};` : ""}
                ${imageBorderMobileCssStyle ? `border-width: ${imageBorderMobileCssStyle};` : ""}  
                ${imageBorderRadiusMobileCssStyle ? `border-radius: ${imageBorderRadiusMobileCssStyle} !important;` : ""}
                display: flex;
                align-items: center;
                justify-content: ${verticalAlign.Mobile || "center"};
            }

            .${blockId}.gslider-image-slider-wrapper .gslider-image-slider-content-wrapper img {
                ${imageMaxWidth.Mobile ? `max-width: ${imageMaxWidth.Mobile}${imageMaxWidthUnits.Mobile};` : ""}
            }
            ${imageFitRules(attributes2, "Mobile")}${loopingVideoRules(
    attributes2,
    "Mobile"
  )}

            .${blockId}.gslider-image-slider-wrapper .gslider-image-item {
                display: block;
                transition: transform ${imageLinkTransitionDuration?.Mobile || 300}ms ease, opacity ${imageLinkTransitionDuration?.Mobile || 300}ms ease, filter ${imageLinkTransitionDuration?.Mobile || 300}ms ease;
                --hover-opacity: ${imageLinkHoverOpacity?.Mobile || 0.8};
                --hover-scale: ${imageLinkHoverScale?.Mobile || 1.05};
                --hover-lift: ${imageLinkHoverLift?.Mobile || 10}${imageLinkHoverLiftUnits?.Mobile || "px"};
                --transition-duration: ${imageLinkTransitionDuration?.Mobile || 300}ms;
            }
	`;
};

// ../../src/blocks/image-slider/styling/buildArrowsOffStyles.ts
var MEDIA = {
  Desktop: "(min-width: 1025px)",
  Tablet: "(min-width: 768px) and (max-width: 1024.98px)",
  Mobile: "(max-width: 767.98px)"
};
var PADDING_FROM = {
  Desktop: ["Desktop"],
  Tablet: ["Tablet", "Desktop"],
  Mobile: ["Mobile", "Tablet", "Desktop"]
};
var sharesRoom = (attributes2, device) => {
  const {
    navigationArrowPosition: position,
    paginationPositionType,
    paginationType,
    presetStyle,
    showPagination
  } = attributes2;
  if (paginationPositionType !== "outside" || !showPagination?.[device]) {
    return false;
  }
  return ["gallery-grid", "stack"].includes(presetStyle) && paginationType !== "progressbar" && position.startsWith("bottom-");
};
var buildArrowsOff = (attributes2) => {
  const { blockId, navigationArrowPositionType, showNavigation } = attributes2;
  if (navigationArrowPositionType !== "outside") {
    return "";
  }
  const wrapper = `.${blockId}.gslider-image-slider-wrapper.outside`;
  return Object.keys(MEDIA).filter((device) => !showNavigation?.[device]).map((device) => {
    const padding = PADDING_FROM[device].map(
      (name) => attributes2[`globalPadding${name}CssStyle`]
    ).find(Boolean);
    return `
        @media only screen and ${MEDIA[device]} {
            ${sharesRoom(attributes2, device) ? "" : `${wrapper} { padding: ${padding || "0"}; }`}
            ${wrapper} > .gslider-navigation-default-icon-wrapper,
            ${wrapper} > .gslider-navigation-custom-icon-wrapper { display: none !important; }
        }
	`;
  }).join("");
};
var buildArrowsOffStyles_default = buildArrowsOff;

// ../../src/blocks/image-slider/styling/buildCaptionBelowStyles.ts
var buildCaptionBelow = (attributes2, device) => {
  const { blockId, imageCaptionPosition } = attributes2;
  const size = boxSizeDeclarations(attributes2, device) || device === "Desktop" && `height: ${DEFAULT_HEIGHT};`;
  if (imageCaptionPosition !== "below" || !size || verticalDevices(attributes2)[device]) {
    return "";
  }
  const wrapper = `.${blockId}.gslider-image-slider-wrapper`;
  return `
        ${wrapper}.is-caption-below .gslider-image-slider-content-wrapper .gslider-image-item {
            ${size}
        }
	`;
};
var buildCaptionBelowStyles_default = buildCaptionBelow;

// ../../src/blocks/image-slider/styling/buildCaptionSplitStyles.ts
var DEVICES7 = ["Desktop", "Tablet", "Mobile"];
var imageSize = (attributes2, device) => {
  const larger = DEVICES7.slice(0, DEVICES7.indexOf(device)).reverse();
  const isStacked = !!stackReason(attributes2, device);
  const wasStacked = larger.length > 0 && !!stackReason(attributes2, larger[0]);
  if (!isStacked) {
    return wasStacked ? "aspect-ratio: auto; height: auto;" : "";
  }
  if (verticalDevices(attributes2)[device]) {
    return "";
  }
  const size = boxSizeDeclarations(attributes2, device);
  if (size || wasStacked) {
    return size;
  }
  const { layoutHeight, layoutHeightUnits } = attributes2;
  const from = larger.find((name) => layoutHeight[name]);
  return `height: ${from ? `${layoutHeight[from]}${layoutHeightUnits[from]}` : DEFAULT_HEIGHT};`;
};
var buildCaptionSplit = (attributes2, device) => {
  if (!isSplit(attributes2)) {
    return "";
  }
  const wrapper = `.${attributes2.blockId}.gslider-image-slider-wrapper`;
  const image = ".gslider-image-slider-content-wrapper .gslider-image-item";
  const size = imageSize(attributes2, device);
  return `${stackReason(attributes2, device) ? "" : `
        ${wrapper}.is-caption-split {
            --gslider-caption-split-width: ${panelWidth(
    attributes2,
    device
  )}%;
        }`}${size ? `
        ${wrapper}.is-caption-split ${image},
        ${wrapper}.is-caption-below ${image} {
            ${size}
        }` : ""}
	`;
};
var buildCaptionSplitStyles_default = buildCaptionSplit;

// ../../src/blocks/image-slider/styling/buildCaptionStyles.ts
var buildCaptionDesktop = (attributes2) => {
  const {
    blockId,
    showCaption,
    imageCaptionFontFamily,
    imageCaptionFontSize,
    imageCaptionFontSizeUnits,
    imageCaptionFontWeight,
    imageCaptionFontStyle,
    imageCaptionTextTransform,
    imageCaptionTextDecoration,
    imageCaptionLineHeight,
    imageCaptionLineHeightUnits,
    imageCaptionLetterSpacing,
    imageCaptionLetterSpacingUnits,
    imageCaptionWordSpacing,
    imageCaptionWordSpacingUnits,
    imageCaptionColor,
    imageCaptionColorHover,
    imageCaptionNormalBackgroundType,
    imageCaptionNormalClassicColor,
    imageCaptionNormalGradientColor,
    imageCaptionNormalCustomGradientSwitcher,
    imageCaptionNormalCustomGradientInputValue,
    imageCaptionHoverBackgroundType,
    imageCaptionHoverClassicColor,
    imageCaptionHoverGradientColor,
    imageCaptionHoverCustomGradientSwitcher,
    imageCaptionHoverCustomGradientInputValue,
    imageCaptionBorder,
    imageCaptionBorderColor,
    imageCaptionBorderHoverColor,
    imageCaptionBorderDesktopCssStyle,
    imageCaptionBorderRadiusDesktopCssStyle,
    imageCaptionPaddingDesktopCssStyle
  } = attributes2;
  return `
        .${blockId}.gslider-image-slider-wrapper .gslider-image-slider-caption {
            display: ${showCaption?.Desktop ? "block" : "none"};           
        
            ${imageCaptionFontFamily ? `font-family: ${imageCaptionFontFamily};` : ""} 
            ${imageCaptionFontSize.Desktop && imageCaptionFontSizeUnits.Desktop ? `font-size: ${imageCaptionFontSize.Desktop}${imageCaptionFontSizeUnits.Desktop};` : ""}
            ${imageCaptionFontWeight ? `font-weight: ${imageCaptionFontWeight};` : ""}
            ${imageCaptionFontStyle ? `font-style: ${imageCaptionFontStyle};` : ""}
            ${imageCaptionTextTransform ? `text-transform: ${imageCaptionTextTransform};` : ""}
            ${imageCaptionTextDecoration ? `text-decoration: ${imageCaptionTextDecoration};` : ""}
            ${imageCaptionLineHeight.Desktop && imageCaptionLineHeightUnits.Desktop ? `line-height: ${imageCaptionLineHeight.Desktop}${imageCaptionLineHeightUnits.Desktop};` : ""}
            ${imageCaptionLetterSpacing.Desktop && imageCaptionLetterSpacingUnits.Desktop ? `letter-spacing: ${imageCaptionLetterSpacing.Desktop}${imageCaptionLetterSpacingUnits.Desktop};` : ""}
            ${imageCaptionWordSpacing.Desktop && imageCaptionWordSpacingUnits.Desktop ? `word-spacing: ${imageCaptionWordSpacing.Desktop}${imageCaptionWordSpacingUnits.Desktop};` : ""}

            ${imageCaptionColor ? `color: ${imageCaptionColor};` : ""}
            ${imageCaptionNormalBackgroundType === "gradient" ? `  
                background: ${resolveGradient(
    imageCaptionNormalCustomGradientSwitcher,
    imageCaptionNormalCustomGradientInputValue,
    imageCaptionNormalGradientColor,
    imageCaptionNormalClassicColor
  )};
            ` : `
                ${imageCaptionNormalClassicColor ? `background: ${imageCaptionNormalClassicColor};` : ""}
            `}
            ${imageCaptionPaddingDesktopCssStyle ? `padding: ${imageCaptionPaddingDesktopCssStyle};` : ""}
            ${imageCaptionBorder ? `border: ${imageCaptionBorder};` : ""}
			${imageCaptionBorderDesktopCssStyle ? `border-width: ${imageCaptionBorderDesktopCssStyle};` : ""}  
			${imageCaptionBorderRadiusDesktopCssStyle ? `border-radius: ${imageCaptionBorderRadiusDesktopCssStyle} !important;` : ""}
            ${imageCaptionBorderColor ? `border-color: ${imageCaptionBorderColor};` : ""}
            transition: color .3s ease-in-out, background-color .3s ease-in-out, border-color .3s ease-in-out;
        }

        .${blockId}.gslider-image-slider-wrapper .gslider-image-slider-caption:hover {
            ${imageCaptionColorHover ? `color: ${imageCaptionColorHover};` : ""}
            ${imageCaptionHoverBackgroundType === "gradient" ? `  
                background: ${resolveGradient(
    imageCaptionHoverCustomGradientSwitcher,
    imageCaptionHoverCustomGradientInputValue,
    imageCaptionHoverGradientColor,
    imageCaptionHoverClassicColor
  )};
            ` : `
                ${imageCaptionHoverClassicColor ? `background: ${imageCaptionHoverClassicColor};` : ""}
            `}
            ${imageCaptionBorderHoverColor ? `border-color: ${imageCaptionBorderHoverColor};` : ""}
        }
	`;
};
var buildCaptionTablet = (attributes2) => {
  const {
    blockId,
    showCaption,
    imageCaptionFontSize,
    imageCaptionFontSizeUnits,
    imageCaptionLineHeight,
    imageCaptionLineHeightUnits,
    imageCaptionLetterSpacing,
    imageCaptionLetterSpacingUnits,
    imageCaptionWordSpacing,
    imageCaptionWordSpacingUnits,
    imageCaptionBorderTabletCssStyle,
    imageCaptionBorderRadiusTabletCssStyle,
    imageCaptionPaddingTabletCssStyle
  } = attributes2;
  return `
            .${blockId}.gslider-image-slider-wrapper .gslider-image-slider-caption {
            display: ${showCaption?.Tablet ? "block" : "none"};
                ${imageCaptionFontSize.Tablet && imageCaptionFontSizeUnits.Tablet ? `font-size: ${imageCaptionFontSize.Tablet}${imageCaptionFontSizeUnits.Tablet};` : ""}
                ${imageCaptionLineHeight.Tablet && imageCaptionLineHeightUnits.Tablet ? `line-height: ${imageCaptionLineHeight.Tablet}${imageCaptionLineHeightUnits.Tablet};` : ""}
                ${imageCaptionLetterSpacing.Tablet && imageCaptionLetterSpacingUnits.Tablet ? `letter-spacing: ${imageCaptionLetterSpacing.Tablet}${imageCaptionLetterSpacingUnits.Tablet};` : ""}
                ${imageCaptionWordSpacing.Tablet && imageCaptionWordSpacingUnits.Tablet ? `word-spacing: ${imageCaptionWordSpacing.Tablet}${imageCaptionWordSpacingUnits.Tablet};` : ""}
                ${imageCaptionPaddingTabletCssStyle ? `padding: ${imageCaptionPaddingTabletCssStyle};` : ""}
                ${imageCaptionBorderTabletCssStyle ? `border-width: ${imageCaptionBorderTabletCssStyle};` : ""}  
                ${imageCaptionBorderRadiusTabletCssStyle ? `border-radius: ${imageCaptionBorderRadiusTabletCssStyle} !important;` : ""}
            }
	`;
};
var buildCaptionMobile = (attributes2) => {
  const {
    blockId,
    showCaption,
    imageCaptionFontSize,
    imageCaptionFontSizeUnits,
    imageCaptionLineHeight,
    imageCaptionLineHeightUnits,
    imageCaptionLetterSpacing,
    imageCaptionLetterSpacingUnits,
    imageCaptionWordSpacing,
    imageCaptionWordSpacingUnits,
    imageCaptionBorderMobileCssStyle,
    imageCaptionBorderRadiusMobileCssStyle,
    imageCaptionPaddingMobileCssStyle
  } = attributes2;
  return `
            .${blockId}.gslider-image-slider-wrapper .gslider-image-slider-caption {
            display: ${showCaption?.Mobile ? "block" : "none"};
                ${imageCaptionFontSize.Mobile && imageCaptionFontSizeUnits.Mobile ? `font-size: ${imageCaptionFontSize.Mobile}${imageCaptionFontSizeUnits.Mobile};` : ""}
                ${imageCaptionLineHeight.Mobile && imageCaptionLineHeightUnits.Mobile ? `line-height: ${imageCaptionLineHeight.Mobile}${imageCaptionLineHeightUnits.Mobile};` : ""}
                ${imageCaptionLetterSpacing.Mobile && imageCaptionLetterSpacingUnits.Mobile ? `letter-spacing: ${imageCaptionLetterSpacing.Mobile}${imageCaptionLetterSpacingUnits.Mobile};` : ""}
                ${imageCaptionWordSpacing.Mobile && imageCaptionWordSpacingUnits.Mobile ? `word-spacing: ${imageCaptionWordSpacing.Mobile}${imageCaptionWordSpacingUnits.Mobile};` : ""}
                ${imageCaptionPaddingMobileCssStyle ? `padding: ${imageCaptionPaddingMobileCssStyle};` : ""}
                ${imageCaptionBorderMobileCssStyle ? `border-width: ${imageCaptionBorderMobileCssStyle};` : ""}  
                ${imageCaptionBorderRadiusMobileCssStyle ? `border-radius: ${imageCaptionBorderRadiusMobileCssStyle} !important;` : ""}
            }
	`;
};

// ../../src/blocks/image-slider/styling/buildButtonStyles.ts
var rule = (selector, declarations) => declarations.trim() ? `${selector} { ${declarations} }` : "";
var buttonOf = (blockId) => `.${blockId}.gslider-image-slider-wrapper .gslider-image-slider-button`;
var buildFocusColors = (attributes2) => {
  const {
    blockId,
    imageButtonColor,
    imageButtonBgColor,
    imageButtonColorHover,
    imageButtonBgColorHover
  } = attributes2;
  const hasHover = imageButtonColorHover || imageButtonBgColorHover;
  if (!imageButtonColor && !imageButtonBgColor && !hasHover) {
    return "";
  }
  const focus = `${buttonOf(
    blockId
  )}.gslider-image-slider-button.gslider-image-slider-button:focus`;
  const color = imageButtonColor || "#1e1e1e";
  const background = imageButtonBgColor || "#fff";
  return `${rule(
    focus,
    `color: ${color}; background-color: ${background};`
  )} ${hasHover ? rule(
    `${focus}:hover, ${focus}:focus-visible`,
    `color: ${imageButtonColorHover || color}; background-color: ${imageButtonBgColorHover || background};`
  ) : ""}`;
};
var buildButtonDesktop = (attributes2) => {
  const {
    blockId,
    enableSlideButtons,
    imageButtonFontFamily,
    imageButtonFontWeight,
    imageButtonFontStyle,
    imageButtonTextTransform,
    imageButtonTextDecoration,
    imageButtonColor,
    imageButtonBgColor,
    imageButtonColorHover,
    imageButtonBgColorHover,
    imageButtonFontSize,
    imageButtonFontSizeUnits,
    imageButtonLineHeight,
    imageButtonLineHeightUnits,
    imageButtonLetterSpacing,
    imageButtonLetterSpacingUnits,
    imageButtonWordSpacing,
    imageButtonWordSpacingUnits,
    imageButtonPaddingDesktopCssStyle,
    imageButtonBorderRadiusDesktopCssStyle
  } = attributes2;
  if (!enableSlideButtons) {
    return "";
  }
  const button = buttonOf(blockId);
  const look = rule(
    button,
    `
		${imageButtonFontFamily ? `font-family: ${imageButtonFontFamily};` : ""}
		${imageButtonFontWeight ? `font-weight: ${imageButtonFontWeight};` : ""}
		${imageButtonFontStyle ? `font-style: ${imageButtonFontStyle};` : ""}
		${imageButtonTextTransform ? `text-transform: ${imageButtonTextTransform};` : ""}
		${imageButtonTextDecoration ? `text-decoration: ${imageButtonTextDecoration};` : ""}
		${imageButtonColor ? `color: ${imageButtonColor};` : ""}
		${imageButtonBgColor ? `background-color: ${imageButtonBgColor};` : ""}
		${imageButtonFontSize.Desktop && imageButtonFontSizeUnits.Desktop ? `font-size: ${imageButtonFontSize.Desktop}${imageButtonFontSizeUnits.Desktop};` : ""}
		${imageButtonLineHeight.Desktop && imageButtonLineHeightUnits.Desktop ? `line-height: ${imageButtonLineHeight.Desktop}${imageButtonLineHeightUnits.Desktop};` : ""}
		${imageButtonLetterSpacing.Desktop && imageButtonLetterSpacingUnits.Desktop ? `letter-spacing: ${imageButtonLetterSpacing.Desktop}${imageButtonLetterSpacingUnits.Desktop};` : ""}
		${imageButtonWordSpacing.Desktop && imageButtonWordSpacingUnits.Desktop ? `word-spacing: ${imageButtonWordSpacing.Desktop}${imageButtonWordSpacingUnits.Desktop};` : ""}
		${imageButtonPaddingDesktopCssStyle ? `padding: ${imageButtonPaddingDesktopCssStyle};` : ""}
		${imageButtonBorderRadiusDesktopCssStyle ? `border-radius: ${imageButtonBorderRadiusDesktopCssStyle};` : ""}
		`
  );
  const hover = rule(
    `${button}:hover, ${button}:focus-visible`,
    `
		${imageButtonColorHover ? `color: ${imageButtonColorHover};` : ""}
		${imageButtonBgColorHover ? `background-color: ${imageButtonBgColorHover};` : ""}
		`
  );
  return `${look} ${hover} ${buildFocusColors(attributes2)}`;
};
var buildButtonTablet = (attributes2) => {
  const {
    blockId,
    enableSlideButtons,
    imageButtonFontSize,
    imageButtonFontSizeUnits,
    imageButtonLineHeight,
    imageButtonLineHeightUnits,
    imageButtonLetterSpacing,
    imageButtonLetterSpacingUnits,
    imageButtonWordSpacing,
    imageButtonWordSpacingUnits,
    imageButtonPaddingTabletCssStyle,
    imageButtonBorderRadiusTabletCssStyle
  } = attributes2;
  if (!enableSlideButtons) {
    return "";
  }
  const button = buttonOf(blockId);
  return rule(
    button,
    `
		${imageButtonFontSize.Tablet && imageButtonFontSizeUnits.Tablet ? `font-size: ${imageButtonFontSize.Tablet}${imageButtonFontSizeUnits.Tablet};` : ""}
		${imageButtonLineHeight.Tablet && imageButtonLineHeightUnits.Tablet ? `line-height: ${imageButtonLineHeight.Tablet}${imageButtonLineHeightUnits.Tablet};` : ""}
		${imageButtonLetterSpacing.Tablet && imageButtonLetterSpacingUnits.Tablet ? `letter-spacing: ${imageButtonLetterSpacing.Tablet}${imageButtonLetterSpacingUnits.Tablet};` : ""}
		${imageButtonWordSpacing.Tablet && imageButtonWordSpacingUnits.Tablet ? `word-spacing: ${imageButtonWordSpacing.Tablet}${imageButtonWordSpacingUnits.Tablet};` : ""}
		${imageButtonPaddingTabletCssStyle ? `padding: ${imageButtonPaddingTabletCssStyle};` : ""}
		${imageButtonBorderRadiusTabletCssStyle ? `border-radius: ${imageButtonBorderRadiusTabletCssStyle};` : ""}
		`
  );
};
var buildButtonMobile = (attributes2) => {
  const {
    blockId,
    enableSlideButtons,
    imageButtonFontSize,
    imageButtonFontSizeUnits,
    imageButtonLineHeight,
    imageButtonLineHeightUnits,
    imageButtonLetterSpacing,
    imageButtonLetterSpacingUnits,
    imageButtonWordSpacing,
    imageButtonWordSpacingUnits,
    imageButtonPaddingMobileCssStyle,
    imageButtonBorderRadiusMobileCssStyle
  } = attributes2;
  if (!enableSlideButtons) {
    return "";
  }
  const button = buttonOf(blockId);
  return rule(
    button,
    `
		${imageButtonFontSize.Mobile && imageButtonFontSizeUnits.Mobile ? `font-size: ${imageButtonFontSize.Mobile}${imageButtonFontSizeUnits.Mobile};` : ""}
		${imageButtonLineHeight.Mobile && imageButtonLineHeightUnits.Mobile ? `line-height: ${imageButtonLineHeight.Mobile}${imageButtonLineHeightUnits.Mobile};` : ""}
		${imageButtonLetterSpacing.Mobile && imageButtonLetterSpacingUnits.Mobile ? `letter-spacing: ${imageButtonLetterSpacing.Mobile}${imageButtonLetterSpacingUnits.Mobile};` : ""}
		${imageButtonWordSpacing.Mobile && imageButtonWordSpacingUnits.Mobile ? `word-spacing: ${imageButtonWordSpacing.Mobile}${imageButtonWordSpacingUnits.Mobile};` : ""}
		${imageButtonPaddingMobileCssStyle ? `padding: ${imageButtonPaddingMobileCssStyle};` : ""}
		${imageButtonBorderRadiusMobileCssStyle ? `border-radius: ${imageButtonBorderRadiusMobileCssStyle};` : ""}
		`
  );
};

// ../../src/blocks/image-slider/styling/buildTooltipStyles.ts
var buildTooltipDesktop = (attributes2) => {
  const {
    blockId,
    imageTooltipFontFamily,
    imageTooltipFontSize,
    imageTooltipFontSizeUnits,
    imageTooltipFontWeight,
    imageTooltipFontStyle,
    imageTooltipTextTransform,
    imageTooltipTextDecoration,
    imageTooltipLineHeight,
    imageTooltipLineHeightUnits,
    imageTooltipLetterSpacing,
    imageTooltipLetterSpacingUnits,
    imageTooltipWordSpacing,
    imageTooltipWordSpacingUnits,
    imageTooltipColor,
    imageTooltipBgColor,
    imageTooltipBorder,
    imageTooltipBorderColor,
    imageTooltipBorderDesktopCssStyle,
    imageTooltipBorderRadiusDesktopCssStyle,
    imageTooltipPaddingDesktopCssStyle,
    imageTooltipTopPosition,
    imageTooltipTopPositionUnits,
    imageTooltipLeftPosition,
    imageTooltipLeftPositionUnits
  } = attributes2;
  return `
        .${blockId}.gslider-image-slider-wrapper .gslider-image-tooltip {           
            ${imageTooltipFontFamily ? `font-family: ${imageTooltipFontFamily};` : ""} 
            ${imageTooltipFontSize.Desktop && imageTooltipFontSizeUnits.Desktop ? `font-size: ${imageTooltipFontSize.Desktop}${imageTooltipFontSizeUnits.Desktop};` : ""}
            ${imageTooltipFontWeight ? `font-weight: ${imageTooltipFontWeight};` : ""}
            ${imageTooltipFontStyle ? `font-style: ${imageTooltipFontStyle};` : ""}
            ${imageTooltipTextTransform ? `text-transform: ${imageTooltipTextTransform};` : ""}
            ${imageTooltipTextDecoration ? `text-decoration: ${imageTooltipTextDecoration};` : ""}
            ${imageTooltipLineHeight.Desktop && imageTooltipLineHeightUnits.Desktop ? `line-height: ${imageTooltipLineHeight.Desktop}${imageTooltipLineHeightUnits.Desktop};` : ""}
            ${imageTooltipLetterSpacing.Desktop && imageTooltipLetterSpacingUnits.Desktop ? `letter-spacing: ${imageTooltipLetterSpacing.Desktop}${imageTooltipLetterSpacingUnits.Desktop};` : ""}
            ${imageTooltipWordSpacing.Desktop && imageTooltipWordSpacingUnits.Desktop ? `word-spacing: ${imageTooltipWordSpacing.Desktop}${imageTooltipWordSpacingUnits.Desktop};` : ""}

            ${imageTooltipColor ? `color: ${imageTooltipColor};` : ""}
            ${imageTooltipBgColor ? `background-color: ${imageTooltipBgColor};` : ""}
            ${imageTooltipPaddingDesktopCssStyle ? `padding: ${imageTooltipPaddingDesktopCssStyle};` : ""}
            ${imageTooltipBorder ? `border: ${imageTooltipBorder};` : ""}
			${imageTooltipBorderDesktopCssStyle ? `border-width: ${imageTooltipBorderDesktopCssStyle};` : ""}  
			${imageTooltipBorderRadiusDesktopCssStyle ? `border-radius: ${imageTooltipBorderRadiusDesktopCssStyle} !important;` : ""}
            ${imageTooltipBorderColor ? `border-color: ${imageTooltipBorderColor};` : ""}
            ${imageTooltipTopPosition.Desktop && imageTooltipTopPositionUnits.Desktop ? `top: ${imageTooltipTopPosition.Desktop}${imageTooltipTopPositionUnits.Desktop};` : ""}
            ${imageTooltipLeftPosition.Desktop && imageTooltipLeftPositionUnits.Desktop ? `left: ${imageTooltipLeftPosition.Desktop}${imageTooltipLeftPositionUnits.Desktop};` : ""}
            transition: opacity .3s ease-in-out, visibility .3s ease-in-out, transform .3s ease-in-out;
        }
	`;
};
var buildTooltipTablet = (attributes2) => {
  const {
    blockId,
    imageTooltipFontSize,
    imageTooltipFontSizeUnits,
    imageTooltipLineHeight,
    imageTooltipLineHeightUnits,
    imageTooltipLetterSpacing,
    imageTooltipLetterSpacingUnits,
    imageTooltipWordSpacing,
    imageTooltipWordSpacingUnits,
    imageTooltipBorderTabletCssStyle,
    imageTooltipBorderRadiusTabletCssStyle,
    imageTooltipPaddingTabletCssStyle,
    imageTooltipTopPosition,
    imageTooltipTopPositionUnits,
    imageTooltipLeftPosition,
    imageTooltipLeftPositionUnits
  } = attributes2;
  return `
            .${blockId}.gslider-image-slider-wrapper .gslider-image-tooltip {
                ${imageTooltipFontSize.Tablet && imageTooltipFontSizeUnits.Tablet ? `font-size: ${imageTooltipFontSize.Tablet}${imageTooltipFontSizeUnits.Tablet};` : ""}
                ${imageTooltipLineHeight.Tablet && imageTooltipLineHeightUnits.Tablet ? `line-height: ${imageTooltipLineHeight.Tablet}${imageTooltipLineHeightUnits.Tablet};` : ""}
                ${imageTooltipLetterSpacing.Tablet && imageTooltipLetterSpacingUnits.Tablet ? `letter-spacing: ${imageTooltipLetterSpacing.Tablet}${imageTooltipLetterSpacingUnits.Tablet};` : ""}
                ${imageTooltipWordSpacing.Tablet && imageTooltipWordSpacingUnits.Tablet ? `word-spacing: ${imageTooltipWordSpacing.Tablet}${imageTooltipWordSpacingUnits.Tablet};` : ""}
                ${imageTooltipPaddingTabletCssStyle ? `padding: ${imageTooltipPaddingTabletCssStyle};` : ""}
                ${imageTooltipBorderTabletCssStyle ? `border-width: ${imageTooltipBorderTabletCssStyle};` : ""}  
                ${imageTooltipBorderRadiusTabletCssStyle ? `border-radius: ${imageTooltipBorderRadiusTabletCssStyle} !important;` : ""}
                ${imageTooltipTopPosition.Tablet && imageTooltipTopPositionUnits.Tablet ? `top: ${imageTooltipTopPosition.Tablet}${imageTooltipTopPositionUnits.Tablet};` : ""}
                ${imageTooltipLeftPosition.Tablet && imageTooltipLeftPositionUnits.Tablet ? `left: ${imageTooltipLeftPosition.Tablet}${imageTooltipLeftPositionUnits.Tablet};` : ""}
            }
	`;
};
var buildTooltipMobile = (attributes2) => {
  const {
    blockId,
    imageTooltipFontSize,
    imageTooltipFontSizeUnits,
    imageTooltipLineHeight,
    imageTooltipLineHeightUnits,
    imageTooltipLetterSpacing,
    imageTooltipLetterSpacingUnits,
    imageTooltipWordSpacing,
    imageTooltipWordSpacingUnits,
    imageTooltipBorderMobileCssStyle,
    imageTooltipBorderRadiusMobileCssStyle,
    imageTooltipPaddingMobileCssStyle,
    imageTooltipTopPosition,
    imageTooltipTopPositionUnits,
    imageTooltipLeftPosition,
    imageTooltipLeftPositionUnits
  } = attributes2;
  return `
            .${blockId}.gslider-image-slider-wrapper .gslider-image-tooltip {
                ${imageTooltipFontSize.Mobile && imageTooltipFontSizeUnits.Mobile ? `font-size: ${imageTooltipFontSize.Mobile}${imageTooltipFontSizeUnits.Mobile};` : ""}
                ${imageTooltipLineHeight.Mobile && imageTooltipLineHeightUnits.Mobile ? `line-height: ${imageTooltipLineHeight.Mobile}${imageTooltipLineHeightUnits.Mobile};` : ""}
                ${imageTooltipLetterSpacing.Mobile && imageTooltipLetterSpacingUnits.Mobile ? `letter-spacing: ${imageTooltipLetterSpacing.Mobile}${imageTooltipLetterSpacingUnits.Mobile};` : ""}
                ${imageTooltipWordSpacing.Mobile && imageTooltipWordSpacingUnits.Mobile ? `word-spacing: ${imageTooltipWordSpacing.Mobile}${imageTooltipWordSpacingUnits.Mobile};` : ""}
                ${imageTooltipPaddingMobileCssStyle ? `padding: ${imageTooltipPaddingMobileCssStyle};` : ""}
                ${imageTooltipBorderMobileCssStyle ? `border-width: ${imageTooltipBorderMobileCssStyle};` : ""}  
                ${imageTooltipBorderRadiusMobileCssStyle ? `border-radius: ${imageTooltipBorderRadiusMobileCssStyle} !important;` : ""}
                ${imageTooltipTopPosition.Mobile && imageTooltipTopPositionUnits.Mobile ? `top: ${imageTooltipTopPosition.Mobile}${imageTooltipTopPositionUnits.Mobile};` : ""}
                ${imageTooltipLeftPosition.Mobile && imageTooltipLeftPositionUnits.Mobile ? `left: ${imageTooltipLeftPosition.Mobile}${imageTooltipLeftPositionUnits.Mobile};` : ""}
            }
	`;
};

// ../../src/blocks/image-slider/styling/buildNavigationStyles.ts
var centerRoom = (attributes2, device) => {
  const {
    navigationArrowPositionOutsidePadding: values,
    navigationArrowPositionOutsidePaddingUnits: units
  } = attributes2;
  const larger = ["Tablet", "Desktop"].find(
    (name) => values[name] && (name === "Desktop" || device === "Mobile")
  );
  const source = hasTwoDirections(attributes2) && !values[device] && larger || device;
  return `${values[source]}${units[source]}`;
};
var centerPadding = (attributes2, device) => {
  const size = centerRoom(attributes2, device);
  return verticalDevices(attributes2)[device] ? `${size} 0` : `0 ${size}`;
};
var LINE_PRESETS = ["orbit", "framed", "next-up"];
var orbitArrows = (attributes2, device) => {
  const { blockId, presetStyle } = attributes2;
  if (presetStyle !== "orbit") {
    return "";
  }
  const sizes = [
    [
      "width",
      attributes2.navigationArrowWidth[device],
      attributes2.navigationArrowWidthUnits[device]
    ],
    [
      "height",
      attributes2.navigationArrowHeight[device],
      attributes2.navigationArrowHeightUnits[device]
    ],
    [
      "gap",
      attributes2.navigationArrowGap[device],
      attributes2.navigationArrowGapUnits[device]
    ]
  ].filter(([, value, unit]) => value && unit !== "%").map(
    ([name, value, unit]) => `--gslider-orbit-arrow-${name}: ${value}${unit};`
  );
  return sizes.length ? `.${blockId} { ${sizes.join(" ")} }` : "";
};
var buildNavigationDesktop = (attributes2) => {
  const arrowShadow = (value) => `box-shadow: ${value};${LINE_PRESETS.includes(attributes2.presetStyle) || attributes2.presetStyle === "coverflow" && attributes2.presetLayout === "lineup" || attributes2.presetStyle === "gallery-grid" && attributes2.presetLayout === "mosaic" || attributes2.presetStyle === "unfold" && ["taper", "steps"].includes(
    String(attributes2.presetLayout)
  ) ? ` --gslider-arrow-shadow: ${value};` : ""}`;
  const {
    blockId,
    navigationArrowSize,
    navigationArrowSizeUnits,
    navigationArrowColor,
    navigationArrowColorHover,
    navigationArrowNormalBackgroundType,
    navigationArrowNormalClassicColor,
    navigationArrowNormalGradientColor,
    navigationArrowNormalCustomGradientSwitcher,
    navigationArrowNormalCustomGradientInputValue,
    navigationArrowHoverBackgroundType,
    navigationArrowHoverClassicColor,
    navigationArrowHoverGradientColor,
    navigationArrowHoverCustomGradientSwitcher,
    navigationArrowHoverCustomGradientInputValue,
    navigationArrowWidth,
    navigationArrowWidthUnits,
    navigationArrowHeight,
    navigationArrowHeightUnits,
    navigationArrowBorder,
    navigationArrowBorderColor,
    navigationArrowBorderHoverColor,
    navigationArrowDesktopBorderCssStyle,
    navigationArrowDesktopBorderRadiusCssStyle,
    navigationArrowBoxShadowCssValue,
    navigationArrowBoxShadowHoverCssValue,
    navigationArrowPositionType,
    navigationArrowPosition,
    navigationArrowDirection,
    navigationArrowPositionTopOffset,
    navigationArrowPositionTopOffsetUnits,
    navigationArrowPositionLeftOffset,
    navigationArrowPositionLeftOffsetUnits,
    navigationArrowPositionRightOffset,
    navigationArrowPositionRightOffsetUnits,
    navigationArrowPositionBottomOffset,
    navigationArrowPositionBottomOffsetUnits,
    navigationArrowGap,
    navigationArrowGapUnits,
    navigationArrowPositionOutsidePadding,
    navigationArrowPositionOutsidePaddingUnits
  } = attributes2;
  return `
        ${orbitArrows(attributes2, "Desktop")}
        .${blockId}.gslider-image-slider-wrapper.outside {
            ${navigationArrowPosition === "top-left" || navigationArrowPosition === "top-center" || navigationArrowPosition === "top-right" ? `
                padding: ${navigationArrowPositionOutsidePadding.Desktop}${navigationArrowPositionOutsidePaddingUnits.Desktop} 0 0;
            ` : ""}
    
            ${navigationArrowPosition === "bottom-left" || navigationArrowPosition === "bottom-center" || navigationArrowPosition === "bottom-right" ? `
                padding: 0 0 ${navigationArrowPositionOutsidePadding.Desktop}${navigationArrowPositionOutsidePaddingUnits.Desktop};
            ` : ""}

            ${navigationArrowPosition === "center" ? `
                padding: ${centerPadding(attributes2, "Desktop")};

            ` : ""}
        }

        ${navigationArrowPosition && navigationArrowPosition !== "center" ? `
            .${blockId} .gslider-navigation-default-icon-wrapper.${navigationArrowPositionType}.${navigationArrowPosition},
            .${blockId} .gslider-navigation-custom-icon-wrapper.${navigationArrowPositionType}.${navigationArrowPosition} {
                z-index: 100 !important;
            }

            .${blockId} .gslider-navigation-default-icon-wrapper.${navigationArrowPositionType}.${navigationArrowPosition},
            .${blockId} .gslider-navigation-custom-icon-wrapper.${navigationArrowPositionType}.${navigationArrowPosition} {
                display: flex;
                align-items: center;
                justify-content: center;
                flex-direction: ${navigationArrowDirection};
                gap: ${navigationArrowGap.Desktop ? `${navigationArrowGap.Desktop}${navigationArrowGapUnits.Desktop}` : "10px"};
                position: absolute;
                z-index: 100;
        
                ${navigationArrowPosition === "top-left" ? `
                    top: ${navigationArrowPositionTopOffset.Desktop ? `${navigationArrowPositionTopOffset.Desktop}${navigationArrowPositionTopOffsetUnits.Desktop}` : "0"};
                    left: ${navigationArrowPositionLeftOffset.Desktop ? `${navigationArrowPositionLeftOffset.Desktop}${navigationArrowPositionLeftOffsetUnits.Desktop}` : "0"};
                ` : ""}
        
                ${navigationArrowPosition === "top-center" ? `
                    top: ${navigationArrowPositionTopOffset.Desktop ? `${navigationArrowPositionTopOffset.Desktop}${navigationArrowPositionTopOffsetUnits.Desktop}` : "0"};
                    left: ${navigationArrowPositionLeftOffset.Desktop ? `${navigationArrowPositionLeftOffset.Desktop}${navigationArrowPositionLeftOffsetUnits.Desktop}` : "50%"};
                    transform: translateX(-50%);
                ` : ""}
        
                ${navigationArrowPosition === "top-right" ? `
                    top: ${navigationArrowPositionTopOffset.Desktop ? `${navigationArrowPositionTopOffset.Desktop}${navigationArrowPositionTopOffsetUnits.Desktop}` : "0"};
                    right: ${navigationArrowPositionRightOffset.Desktop ? `${navigationArrowPositionRightOffset.Desktop}${navigationArrowPositionRightOffsetUnits.Desktop}` : "0"};
                ` : ""}
        
                ${navigationArrowPosition === "bottom-left" ? `
                    bottom: ${navigationArrowPositionBottomOffset.Desktop ? `${navigationArrowPositionBottomOffset.Desktop}${navigationArrowPositionBottomOffsetUnits.Desktop}` : "0"};
                    left: ${navigationArrowPositionLeftOffset.Desktop ? `${navigationArrowPositionLeftOffset.Desktop}${navigationArrowPositionLeftOffsetUnits.Desktop}` : "0"};
                ` : ""}
        
                ${navigationArrowPosition === "bottom-center" ? `
                    bottom: ${navigationArrowPositionBottomOffset.Desktop ? `${navigationArrowPositionBottomOffset.Desktop}${navigationArrowPositionBottomOffsetUnits.Desktop}` : "0"};
                    left: ${navigationArrowPositionLeftOffset.Desktop ? `${navigationArrowPositionLeftOffset.Desktop}${navigationArrowPositionLeftOffsetUnits.Desktop}` : "50%"};
                    transform: translateX(-50%);
                ` : ""}
        
                ${navigationArrowPosition === "bottom-right" ? `
                    bottom: ${navigationArrowPositionBottomOffset.Desktop ? `${navigationArrowPositionBottomOffset.Desktop}${navigationArrowPositionBottomOffsetUnits.Desktop}` : "0"};
                    right: ${navigationArrowPositionRightOffset.Desktop ? `${navigationArrowPositionRightOffset.Desktop}${navigationArrowPositionRightOffsetUnits.Desktop}` : "0"};
                ` : ""}
            }
        
            .${blockId} .gslider-navigation-default-icon-wrapper.${navigationArrowPositionType}.${navigationArrowPosition} .swiper-button-prev,
            .${blockId} .gslider-navigation-default-icon-wrapper.${navigationArrowPositionType}.${navigationArrowPosition} .swiper-button-next,
            .${blockId} .gslider-navigation-custom-icon-wrapper.${navigationArrowPositionType}.${navigationArrowPosition} .swiper-button-prev,
            .${blockId} .gslider-navigation-custom-icon-wrapper.${navigationArrowPositionType}.${navigationArrowPosition} .swiper-button-next {
                position: relative;
                top: auto;
                right: auto;
                bottom: auto;
                left: auto;
                margin: 0 !important;
            }
        ` : ""}

        .${blockId} .gslider-navigation-custom-icon-wrapper .swiper-button-prev:after,
        .${blockId} .gslider-navigation-custom-icon-wrapper .swiper-button-next:after {
            display: none !important;
        }
        
        .${blockId} .swiper-button-prev,
        .${blockId} .swiper-button-next {
            ${navigationArrowColor ? `color: ${navigationArrowColor};` : ""}
            ${navigationArrowNormalBackgroundType === "gradient" ? `  
                background: ${resolveGradient(
    navigationArrowNormalCustomGradientSwitcher,
    navigationArrowNormalCustomGradientInputValue,
    navigationArrowNormalGradientColor,
    navigationArrowNormalClassicColor
  )};
            ` : `
                ${navigationArrowNormalClassicColor ? `background: ${navigationArrowNormalClassicColor};` : ""}
            `}
            ${navigationArrowBorder ? `border: ${navigationArrowBorder};` : ""}
			${navigationArrowDesktopBorderCssStyle ? `border-width: ${navigationArrowDesktopBorderCssStyle};` : ""}  
			${navigationArrowDesktopBorderRadiusCssStyle ? `border-radius: ${navigationArrowDesktopBorderRadiusCssStyle};` : ""}
            ${navigationArrowBorderColor ? `border-color: ${navigationArrowBorderColor};` : ""}
            ${navigationArrowBoxShadowCssValue ? arrowShadow(navigationArrowBoxShadowCssValue) : ""}
            ${navigationArrowWidth.Desktop ? `width: ${navigationArrowWidth.Desktop}${navigationArrowWidthUnits.Desktop};` : ""}
            ${navigationArrowHeight.Desktop ? `height: ${navigationArrowHeight.Desktop}${navigationArrowHeightUnits.Desktop};` : ""}
            transition: color .3s ease-in-out, background-color .3s ease-in-out, border-color .3s ease-in-out, box-shadow .3s ease-in-out, transform .3s ease-in-out;
        }
        .${blockId} .swiper-button-prev:hover,
        .${blockId} .swiper-button-next:hover {
            ${navigationArrowColorHover ? `color: ${navigationArrowColorHover};` : ""}
            ${navigationArrowHoverBackgroundType === "gradient" ? `
                background: ${resolveGradient(
    navigationArrowHoverCustomGradientSwitcher,
    navigationArrowHoverCustomGradientInputValue,
    navigationArrowHoverGradientColor,
    navigationArrowHoverClassicColor
  )};
            ` : `
                ${navigationArrowHoverClassicColor ? `background: ${navigationArrowHoverClassicColor};` : ""}
            `}
            ${navigationArrowBorderHoverColor ? `border-color: ${navigationArrowBorderHoverColor};` : ""}
            ${navigationArrowBoxShadowHoverCssValue ? arrowShadow(navigationArrowBoxShadowHoverCssValue) : ""}
        }

        .${blockId} .gslider-navigation-custom-icon-wrapper .swiper-button-prev svg,
        .${blockId} .gslider-navigation-custom-icon-wrapper .swiper-button-next svg {
            ${navigationArrowColor ? `fill: ${navigationArrowColor};` : ""}
            ${navigationArrowSize.Desktop ? `width: ${navigationArrowSize.Desktop}${navigationArrowSizeUnits.Desktop};` : ""}
            ${navigationArrowSize.Desktop ? `height: ${navigationArrowSize.Desktop}${navigationArrowSizeUnits.Desktop};` : ""}
        }

        .${blockId} .gslider-navigation-custom-icon-wrapper .swiper-button-prev img,
        .${blockId} .gslider-navigation-custom-icon-wrapper .swiper-button-next img {
            ${navigationArrowSize.Desktop ? `width: ${navigationArrowSize.Desktop}${navigationArrowSizeUnits.Desktop};` : ""}
            ${navigationArrowSize.Desktop ? `height: ${navigationArrowSize.Desktop}${navigationArrowSizeUnits.Desktop};` : ""}
        }

        .${blockId} .gslider-navigation-custom-icon-wrapper .swiper-button-prev:hover svg,
        .${blockId} .gslider-navigation-custom-icon-wrapper .swiper-button-next:hover svg {
            ${navigationArrowColorHover ? `fill: ${navigationArrowColorHover};` : ""}
        }

        .${blockId} .swiper-button-prev:after,
        .${blockId} .swiper-button-next:after {
            ${navigationArrowSize.Desktop ? `font-size: ${navigationArrowSize.Desktop}${navigationArrowSizeUnits.Desktop};` : ""}
        }
	`;
};
var buildNavigationTablet = (attributes2) => {
  const {
    blockId,
    navigationArrowSize,
    navigationArrowSizeUnits,
    navigationArrowWidth,
    navigationArrowWidthUnits,
    navigationArrowHeight,
    navigationArrowHeightUnits,
    navigationArrowTabletBorderCssStyle,
    navigationArrowTabletBorderRadiusCssStyle,
    navigationArrowPositionType,
    navigationArrowPosition,
    navigationArrowPositionTopOffset,
    navigationArrowPositionTopOffsetUnits,
    navigationArrowPositionLeftOffset,
    navigationArrowPositionLeftOffsetUnits,
    navigationArrowPositionRightOffset,
    navigationArrowPositionRightOffsetUnits,
    navigationArrowPositionBottomOffset,
    navigationArrowPositionBottomOffsetUnits,
    navigationArrowGap,
    navigationArrowGapUnits,
    navigationArrowPositionOutsidePadding,
    navigationArrowPositionOutsidePaddingUnits
  } = attributes2;
  return `
        ${orbitArrows(attributes2, "Tablet")}
            .${blockId}.gslider-image-slider-wrapper.outside {
                ${navigationArrowPosition === "top-left" || navigationArrowPosition === "top-center" || navigationArrowPosition === "top-right" ? `
                    padding: ${navigationArrowPositionOutsidePadding.Tablet}${navigationArrowPositionOutsidePaddingUnits.Tablet} 0 0;
                ` : ""}
        
                ${navigationArrowPosition === "bottom-left" || navigationArrowPosition === "bottom-center" || navigationArrowPosition === "bottom-right" ? `
                    padding: 0 0 ${navigationArrowPositionOutsidePadding.Tablet}${navigationArrowPositionOutsidePaddingUnits.Tablet};
                ` : ""}
        
                ${navigationArrowPosition === "center" ? `
                    padding: ${centerPadding(attributes2, "Tablet")};

                ` : ""}
            }

            ${navigationArrowPosition && navigationArrowPosition !== "center" ? `

                .${blockId} .gslider-navigation-default-icon-wrapper.${navigationArrowPositionType}.${navigationArrowPosition},
                .${blockId} .gslider-navigation-custom-icon-wrapper.${navigationArrowPositionType}.${navigationArrowPosition} { 
                    gap: ${navigationArrowGap.Tablet ? `${navigationArrowGap.Tablet}${navigationArrowGapUnits.Tablet}` : "10px"};
                    ${navigationArrowPosition === "top-left" ? `
                        top: ${navigationArrowPositionTopOffset.Tablet ? `${navigationArrowPositionTopOffset.Tablet}${navigationArrowPositionTopOffsetUnits.Tablet}` : "0"};
                        left: ${navigationArrowPositionLeftOffset.Tablet ? `${navigationArrowPositionLeftOffset.Tablet}${navigationArrowPositionLeftOffsetUnits.Tablet}` : "0"};
                    ` : ""}
            
                    ${navigationArrowPosition === "top-center" ? `
                        top: ${navigationArrowPositionTopOffset.Tablet ? `${navigationArrowPositionTopOffset.Tablet}${navigationArrowPositionTopOffsetUnits.Tablet}` : "0"};
                        left: ${navigationArrowPositionLeftOffset.Tablet ? `${navigationArrowPositionLeftOffset.Tablet}${navigationArrowPositionLeftOffsetUnits.Tablet}` : "50%"};
                        transform: translateX(-50%);
                    ` : ""}
            
                    ${navigationArrowPosition === "top-right" ? `
                        top: ${navigationArrowPositionTopOffset.Tablet ? `${navigationArrowPositionTopOffset.Tablet}${navigationArrowPositionTopOffsetUnits.Tablet}` : "0"};
                        right: ${navigationArrowPositionRightOffset.Tablet ? `${navigationArrowPositionRightOffset.Tablet}${navigationArrowPositionRightOffsetUnits.Tablet}` : "0"};
                    ` : ""}
            
                    ${navigationArrowPosition === "bottom-left" ? `
                        bottom: ${navigationArrowPositionBottomOffset.Tablet ? `${navigationArrowPositionBottomOffset.Tablet}${navigationArrowPositionBottomOffsetUnits.Tablet}` : "0"};
                        left: ${navigationArrowPositionLeftOffset.Tablet ? `${navigationArrowPositionLeftOffset.Tablet}${navigationArrowPositionLeftOffsetUnits.Tablet}` : "0"};
                    ` : ""}
            
                    ${navigationArrowPosition === "bottom-center" ? `
                        bottom: ${navigationArrowPositionBottomOffset.Tablet ? `${navigationArrowPositionBottomOffset.Tablet}${navigationArrowPositionBottomOffsetUnits.Tablet}` : "0"};
                        left: ${navigationArrowPositionLeftOffset.Tablet ? `${navigationArrowPositionLeftOffset.Tablet}${navigationArrowPositionLeftOffsetUnits.Tablet}` : "50%"};
                        transform: translateX(-50%);
                    ` : ""}
            
                    ${navigationArrowPosition === "bottom-right" ? `
                        bottom: ${navigationArrowPositionBottomOffset.Tablet ? `${navigationArrowPositionBottomOffset.Tablet}${navigationArrowPositionBottomOffsetUnits.Tablet}` : "0"};
                        right: ${navigationArrowPositionRightOffset.Tablet ? `${navigationArrowPositionRightOffset.Tablet}${navigationArrowPositionRightOffsetUnits.Tablet}` : "0"};
                    ` : ""}
                }
                    
            ` : ""}

            .${blockId} .swiper-button-prev,
            .${blockId} .swiper-button-next {
                ${navigationArrowTabletBorderCssStyle ? `border-width: ${navigationArrowTabletBorderCssStyle};` : ""}  
                ${navigationArrowTabletBorderRadiusCssStyle ? `border-radius: ${navigationArrowTabletBorderRadiusCssStyle};` : ""}
                ${navigationArrowWidth.Tablet ? `width: ${navigationArrowWidth.Tablet}${navigationArrowWidthUnits.Tablet};` : ""}
                ${navigationArrowHeight.Tablet ? `height: ${navigationArrowHeight.Tablet}${navigationArrowHeightUnits.Tablet};` : ""}
            }

            .${blockId} .gslider-navigation-custom-icon-wrapper .swiper-button-prev svg,
            .${blockId} .gslider-navigation-custom-icon-wrapper .swiper-button-next svg {
                ${navigationArrowSize.Tablet ? `width: ${navigationArrowSize.Tablet}${navigationArrowSizeUnits.Tablet};` : ""}
                ${navigationArrowSize.Tablet ? `height: ${navigationArrowSize.Tablet}${navigationArrowSizeUnits.Tablet};` : ""}
            }

            .${blockId} .gslider-navigation-custom-icon-wrapper .swiper-button-prev img,
            .${blockId} .gslider-navigation-custom-icon-wrapper .swiper-button-next img {
                ${navigationArrowSize.Tablet ? `width: ${navigationArrowSize.Tablet}${navigationArrowSizeUnits.Tablet};` : ""}
                ${navigationArrowSize.Tablet ? `height: ${navigationArrowSize.Tablet}${navigationArrowSizeUnits.Tablet};` : ""}
            }

            .${blockId} .swiper-button-prev:after,
            .${blockId} .swiper-button-next:after {
                ${navigationArrowSize.Tablet ? `font-size: ${navigationArrowSize.Tablet}${navigationArrowSizeUnits.Tablet};` : ""}
            }
	`;
};
var buildNavigationMobile = (attributes2) => {
  const {
    blockId,
    navigationArrowSize,
    navigationArrowSizeUnits,
    navigationArrowWidth,
    navigationArrowWidthUnits,
    navigationArrowHeight,
    navigationArrowHeightUnits,
    navigationArrowMobileBorderCssStyle,
    navigationArrowMobileBorderRadiusCssStyle,
    navigationArrowPositionType,
    navigationArrowPosition,
    navigationArrowPositionTopOffset,
    navigationArrowPositionTopOffsetUnits,
    navigationArrowPositionLeftOffset,
    navigationArrowPositionLeftOffsetUnits,
    navigationArrowPositionRightOffset,
    navigationArrowPositionRightOffsetUnits,
    navigationArrowPositionBottomOffset,
    navigationArrowPositionBottomOffsetUnits,
    navigationArrowGap,
    navigationArrowGapUnits,
    navigationArrowPositionOutsidePadding,
    navigationArrowPositionOutsidePaddingUnits
  } = attributes2;
  return `
        ${orbitArrows(attributes2, "Mobile")}
            .${blockId}.gslider-image-slider-wrapper.outside {
                ${navigationArrowPosition === "top-left" || navigationArrowPosition === "top-center" || navigationArrowPosition === "top-right" ? `
                    padding: ${navigationArrowPositionOutsidePadding.Mobile}${navigationArrowPositionOutsidePaddingUnits.Mobile} 0 0;
                ` : ""}
        
                ${navigationArrowPosition === "bottom-left" || navigationArrowPosition === "bottom-center" || navigationArrowPosition === "bottom-right" ? `
                    padding: 0 0 ${navigationArrowPositionOutsidePadding.Mobile}${navigationArrowPositionOutsidePaddingUnits.Mobile};
                ` : ""}
        
                ${navigationArrowPosition === "center" ? `
                    padding: ${centerPadding(attributes2, "Mobile")};

                ` : ""}
            }

            ${navigationArrowPosition && navigationArrowPosition !== "center" ? `
                .${blockId} .gslider-navigation-default-icon-wrapper.${navigationArrowPositionType}.${navigationArrowPosition},
                .${blockId} .gslider-navigation-custom-icon-wrapper.${navigationArrowPositionType}.${navigationArrowPosition} {
                    gap: ${navigationArrowGap.Mobile ? `${navigationArrowGap.Mobile}${navigationArrowGapUnits.Mobile}` : "10px"};
                    ${navigationArrowPosition === "top-left" ? `
                        top: ${navigationArrowPositionTopOffset.Mobile ? `${navigationArrowPositionTopOffset.Mobile}${navigationArrowPositionTopOffsetUnits.Mobile}` : "0"};
                        left: ${navigationArrowPositionLeftOffset.Mobile ? `${navigationArrowPositionLeftOffset.Mobile}${navigationArrowPositionLeftOffsetUnits.Mobile}` : "0"};
                    ` : ""}
            
                    ${navigationArrowPosition === "top-center" ? `
                        top: ${navigationArrowPositionTopOffset.Mobile ? `${navigationArrowPositionTopOffset.Mobile}${navigationArrowPositionTopOffsetUnits.Mobile}` : "0"};
                        left: ${navigationArrowPositionLeftOffset.Mobile ? `${navigationArrowPositionLeftOffset.Mobile}${navigationArrowPositionLeftOffsetUnits.Mobile}` : "50%"};
                        transform: translateX(-50%);
                    ` : ""}
            
                    ${navigationArrowPosition === "top-right" ? `
                        top: ${navigationArrowPositionTopOffset.Mobile ? `${navigationArrowPositionTopOffset.Mobile}${navigationArrowPositionTopOffsetUnits.Mobile}` : "0"};
                        right: ${navigationArrowPositionRightOffset.Mobile ? `${navigationArrowPositionRightOffset.Mobile}${navigationArrowPositionRightOffsetUnits.Mobile}` : "0"};
                    ` : ""}
            
                    ${navigationArrowPosition === "bottom-left" ? `
                        bottom: ${navigationArrowPositionBottomOffset.Mobile ? `${navigationArrowPositionBottomOffset.Mobile}${navigationArrowPositionBottomOffsetUnits.Mobile}` : "0"};
                        left: ${navigationArrowPositionLeftOffset.Mobile ? `${navigationArrowPositionLeftOffset.Mobile}${navigationArrowPositionLeftOffsetUnits.Mobile}` : "0"};
                    ` : ""}
            
                    ${navigationArrowPosition === "bottom-center" ? `
                        bottom: ${navigationArrowPositionBottomOffset.Mobile ? `${navigationArrowPositionBottomOffset.Mobile}${navigationArrowPositionBottomOffsetUnits.Mobile}` : "0"};
                        left: ${navigationArrowPositionLeftOffset.Mobile ? `${navigationArrowPositionLeftOffset.Mobile}${navigationArrowPositionLeftOffsetUnits.Mobile}` : "50%"};
                        transform: translateX(-50%);
                    ` : ""}
            
                    ${navigationArrowPosition === "bottom-right" ? `
                        bottom: ${navigationArrowPositionBottomOffset.Mobile ? `${navigationArrowPositionBottomOffset.Mobile}${navigationArrowPositionBottomOffsetUnits.Mobile}` : "0"};
                        right: ${navigationArrowPositionRightOffset.Mobile ? `${navigationArrowPositionRightOffset.Mobile}${navigationArrowPositionRightOffsetUnits.Mobile}` : "0"};
                    ` : ""}
                }
                    
            ` : ""}

            .${blockId} .swiper-button-prev,
            .${blockId} .swiper-button-next {
                ${navigationArrowMobileBorderCssStyle ? `border-width: ${navigationArrowMobileBorderCssStyle};` : ""}  
                ${navigationArrowMobileBorderRadiusCssStyle ? `border-radius: ${navigationArrowMobileBorderRadiusCssStyle};` : ""}
                ${navigationArrowWidth.Mobile ? `width: ${navigationArrowWidth.Mobile}${navigationArrowWidthUnits.Mobile};` : ""}
                ${navigationArrowHeight.Mobile ? `height: ${navigationArrowHeight.Mobile}${navigationArrowHeightUnits.Mobile};` : ""}
            }

            .${blockId} .gslider-navigation-custom-icon-wrapper .swiper-button-prev svg,
            .${blockId} .gslider-navigation-custom-icon-wrapper .swiper-button-next svg {
                ${navigationArrowSize.Mobile ? `width: ${navigationArrowSize.Mobile}${navigationArrowSizeUnits.Mobile};` : ""}
                ${navigationArrowSize.Mobile ? `height: ${navigationArrowSize.Mobile}${navigationArrowSizeUnits.Mobile};` : ""}
            }

            .${blockId} .gslider-navigation-custom-icon-wrapper .swiper-button-prev img,
            .${blockId} .gslider-navigation-custom-icon-wrapper .swiper-button-next img {
                ${navigationArrowSize.Mobile ? `width: ${navigationArrowSize.Mobile}${navigationArrowSizeUnits.Mobile};` : ""}
                ${navigationArrowSize.Mobile ? `height: ${navigationArrowSize.Mobile}${navigationArrowSizeUnits.Mobile};` : ""}
            }

            .${blockId} .swiper-button-prev:after,
            .${blockId} .swiper-button-next:after {
                ${navigationArrowSize.Mobile ? `font-size: ${navigationArrowSize.Mobile}${navigationArrowSizeUnits.Mobile};` : ""}
            }
	`;
};

// ../../src/blocks/image-slider/styling/buildPaginationStyles.ts
var getPaginationPositionCss = (paginationType, progressbarPosition, progressbarUnits, dotsPosition, dotsUnits, device) => {
  if (paginationType === "progressbar") {
    return progressbarPosition[device] ? `top: ${progressbarPosition[device]}${progressbarUnits[device]} !important;` : "";
  }
  return dotsPosition[device] ? `bottom: ${dotsPosition[device]}${dotsUnits[device]} !important;` : "";
};
var getResponsiveOutsideOffset = (offsetObj, unitObj, devices) => {
  for (const device of devices) {
    if (offsetObj?.[device]) {
      return `${offsetObj[device]}${unitObj?.[device] || "px"}`;
    }
  }
  return "30px";
};
var getHasPaginationCss = (blockId, showPagination, device, fallbackDevices, offset) => {
  const rule2 = (marginBottom) => `.${blockId}.gslider-image-slider-wrapper.has-pagination { margin-bottom: ${marginBottom}; }`;
  if (showPagination?.[device]) {
    return rule2(offset);
  }
  if (fallbackDevices.some((d) => showPagination?.[d])) {
    return rule2("0");
  }
  return "";
};
var verticalBullets = (attributes2) => isVertical(attributes2) ? `.${attributes2.blockId}.gslider-image-slider-wrapper.is-direction-vertical .swiper-pagination-bullets.swiper-pagination-vertical, ` : "";
var textClass = ({ paginationType }) => paginationType === NAMES2 ? "swiper-pagination-bullets" : "swiper-pagination-fraction";
var nameCount = (attributes2, device) => attributes2.paginationType === NAMES2 ? `.${attributes2.blockId}.gslider-image-slider-wrapper { --gslider-names: ${attributes2.showPagination?.[device] ? visibleSlides_default(attributes2.images || []).length : 0}; }` : "";
var buildPaginationDesktop = (attributes2) => {
  const {
    blockId,
    paginationType,
    paginationPositionType,
    showPagination,
    paginationDotsDesktopMarginCssStyle,
    paginationDotsPosition,
    paginationDotsPositionUnits,
    paginationProgressbarPosition,
    paginationProgressbarPositionUnits,
    paginationOutsideOffset,
    paginationOutsideOffsetUnits,
    paginationNormalDotsBgColor,
    paginationActiveDotsBgColor,
    paginationNormalDotsWidth,
    paginationNormalDotsWidthUnits,
    paginationNormalDotsHeight,
    paginationNormalDotsHeightUnits,
    paginationNormalDotsBorder,
    paginationNormalDotsBorderColor,
    paginationNormalDotsBorderHoverColor,
    paginationNormalDotsDesktopBorderCssStyle,
    paginationNormalDotsDesktopBorderRadiusCssStyle,
    paginationActiveDotsWidth,
    paginationActiveDotsWidthUnits,
    paginationActiveDotsHeight,
    paginationActiveDotsHeightUnits,
    paginationActiveDotsBorder,
    paginationActiveDotsBorderColor,
    paginationActiveDotsBorderHoverColor,
    paginationActiveDotsDesktopBorderCssStyle,
    paginationActiveDotsDesktopBorderRadiusCssStyle,
    paginationFractionFontFamily,
    paginationFractionFontSize,
    paginationFractionFontSizeUnits,
    paginationFractionFontWeight,
    paginationFractionFontStyle,
    paginationFractionTextTransform,
    paginationFractionTextDecoration,
    paginationFractionLineHeight,
    paginationFractionLineHeightUnits,
    paginationFractionLetterSpacing,
    paginationFractionLetterSpacingUnits,
    paginationFractionWordSpacing,
    paginationFractionWordSpacingUnits,
    paginationFractionColor,
    paginationFractionColorHover,
    paginationProgressbarBGColor,
    paginationProgressbarBGActiveColor,
    paginationProgressbarHeight,
    paginationProgressbarHeightUnits
  } = attributes2;
  return `
        ${nameCount(
    attributes2,
    "Desktop"
  )}.${blockId} .swiper-pagination {
            ${getPaginationPositionCss(
    paginationType,
    paginationProgressbarPosition,
    paginationProgressbarPositionUnits,
    paginationDotsPosition,
    paginationDotsPositionUnits,
    "Desktop"
  )}
            ${paginationDotsDesktopMarginCssStyle ? `margin: ${paginationDotsDesktopMarginCssStyle};` : ""}
        }

        ${paginationType === NAMES2 ? "" : `.${blockId} .swiper-pagination-bullet {
            ${paginationNormalDotsBgColor ? `background-color: ${paginationNormalDotsBgColor};` : ""}
            ${paginationNormalDotsBorder ? `border: ${paginationNormalDotsBorder};` : ""}
			${paginationNormalDotsDesktopBorderCssStyle ? `border-width: ${paginationNormalDotsDesktopBorderCssStyle};` : ""}   
			${paginationNormalDotsDesktopBorderRadiusCssStyle ? `border-radius: ${paginationNormalDotsDesktopBorderRadiusCssStyle};` : ""}
            ${paginationNormalDotsBorderColor ? `border-color: ${paginationNormalDotsBorderColor};` : ""}
            ${paginationNormalDotsWidth.Desktop ? `width: ${paginationNormalDotsWidth.Desktop}${paginationNormalDotsWidthUnits.Desktop};` : ""}
            ${paginationNormalDotsHeight.Desktop ? `height: ${paginationNormalDotsHeight.Desktop}${paginationNormalDotsHeightUnits.Desktop};` : ""}
        }

        .${blockId} .swiper-pagination-bullet-active {
            ${paginationActiveDotsBgColor ? `background-color: ${paginationActiveDotsBgColor};` : ""}
            ${paginationActiveDotsBorder ? `border: ${paginationActiveDotsBorder};` : ""}
			${paginationActiveDotsDesktopBorderCssStyle ? `border-width: ${paginationActiveDotsDesktopBorderCssStyle};` : ""}   
			${paginationActiveDotsDesktopBorderRadiusCssStyle ? `border-radius: ${paginationActiveDotsDesktopBorderRadiusCssStyle};` : ""}
            ${paginationActiveDotsBorderColor ? `border-color: ${paginationActiveDotsBorderColor};` : ""}
            ${paginationActiveDotsWidth.Desktop ? `width: ${paginationActiveDotsWidth.Desktop}${paginationActiveDotsWidthUnits.Desktop};` : ""}
            ${paginationActiveDotsHeight.Desktop ? `height: ${paginationActiveDotsHeight.Desktop}${paginationActiveDotsHeightUnits.Desktop};` : ""}
        }

        .${blockId} .swiper-pagination-bullet:hover {
            ${paginationNormalDotsBorderHoverColor ? `border-color: ${paginationNormalDotsBorderHoverColor};` : ""}
        }

        .${blockId} .swiper-pagination-bullet-active:hover {
            ${paginationActiveDotsBorderHoverColor ? `border-color: ${paginationActiveDotsBorderHoverColor};` : ""}
        }`}

        .${blockId} .${textClass(attributes2)} { 
            ${paginationFractionFontFamily ? `font-family: ${paginationFractionFontFamily};` : ""}
            ${paginationFractionFontSize.Desktop && paginationFractionFontSizeUnits.Desktop ? `font-size: ${paginationFractionFontSize.Desktop}${paginationFractionFontSizeUnits.Desktop};` : ""}
            ${paginationFractionFontWeight ? `font-weight: ${paginationFractionFontWeight};` : ""}
            ${paginationFractionFontStyle ? `font-style: ${paginationFractionFontStyle};` : ""}
            ${paginationFractionTextTransform ? `text-transform: ${paginationFractionTextTransform};` : ""}
            ${paginationFractionTextDecoration ? `text-decoration: ${paginationFractionTextDecoration};` : ""}
            ${paginationFractionLineHeight.Desktop && paginationFractionLineHeightUnits.Desktop ? `line-height: ${paginationFractionLineHeight.Desktop}${paginationFractionLineHeightUnits.Desktop};` : ""}
            ${paginationFractionLetterSpacing.Desktop && paginationFractionLetterSpacingUnits.Desktop ? `letter-spacing: ${paginationFractionLetterSpacing.Desktop}${paginationFractionLetterSpacingUnits.Desktop};` : ""}
            ${paginationFractionWordSpacing.Desktop && paginationFractionWordSpacingUnits.Desktop ? `word-spacing: ${paginationFractionWordSpacing.Desktop}${paginationFractionWordSpacingUnits.Desktop};` : ""}
            ${paginationFractionColor ? `color: ${paginationFractionColor};` : ""}
            transition: color .3s ease-in-out;
        }

        .${blockId} .${paginationType === NAMES2 ? "swiper-pagination-bullet" : "swiper-pagination-fraction"}:hover {
            ${paginationFractionColorHover ? `color: ${paginationFractionColorHover};` : ""}
        }

        .${blockId} .swiper-pagination-progressbar {
            ${paginationProgressbarBGColor ? `background-color: ${paginationProgressbarBGColor};` : ""}
            ${paginationProgressbarHeight.Desktop ? `height: ${paginationProgressbarHeight.Desktop}${paginationProgressbarHeightUnits.Desktop};` : ""}
        }

        .${blockId} .swiper-pagination-progressbar .swiper-pagination-progressbar-fill {
            ${paginationProgressbarBGActiveColor ? `background-color: ${paginationProgressbarBGActiveColor};` : ""}
        }

        ${paginationPositionType === "outside" ? `   
            .${blockId}.gslider-image-slider-wrapper .swiper-horizontal>.swiper-pagination-bullets,
            .${blockId}.gslider-image-slider-wrapper .swiper-pagination-bullets.swiper-pagination-horizontal,
            ${verticalBullets(
    attributes2
  )}.${blockId}.gslider-image-slider-wrapper .swiper-pagination-custom,
            .${blockId}.gslider-image-slider-wrapper .swiper-pagination-fraction {
                bottom: -${paginationOutsideOffset?.Desktop ? `${paginationOutsideOffset.Desktop}${paginationOutsideOffsetUnits?.Desktop || "px"}` : "30px"} !important;
            }
        ` : ""}

        ${paginationPositionType === "outside" && showPagination?.Desktop ? `
        .${blockId}.gslider-image-slider-wrapper.has-pagination {
            margin-bottom: ${paginationOutsideOffset?.Desktop ? `${paginationOutsideOffset.Desktop}${paginationOutsideOffsetUnits?.Desktop || "px"}` : "30px"};
        }
        ` : ""}
	`;
};
var buildPaginationTablet = (attributes2) => {
  const {
    blockId,
    paginationType,
    paginationPositionType,
    showPagination,
    paginationDotsTabletMarginCssStyle,
    paginationDotsPosition,
    paginationDotsPositionUnits,
    paginationProgressbarPosition,
    paginationProgressbarPositionUnits,
    paginationOutsideOffset,
    paginationOutsideOffsetUnits,
    paginationNormalDotsWidth,
    paginationNormalDotsWidthUnits,
    paginationNormalDotsHeight,
    paginationNormalDotsHeightUnits,
    paginationNormalDotsTabletBorderCssStyle,
    paginationNormalDotsTabletBorderRadiusCssStyle,
    paginationActiveDotsWidth,
    paginationActiveDotsWidthUnits,
    paginationActiveDotsHeight,
    paginationActiveDotsHeightUnits,
    paginationActiveDotsTabletBorderCssStyle,
    paginationActiveDotsTabletBorderRadiusCssStyle,
    paginationFractionFontSize,
    paginationFractionFontSizeUnits,
    paginationFractionLineHeight,
    paginationFractionLineHeightUnits,
    paginationFractionLetterSpacing,
    paginationFractionLetterSpacingUnits,
    paginationFractionWordSpacing,
    paginationFractionWordSpacingUnits,
    paginationProgressbarHeight,
    paginationProgressbarHeightUnits
  } = attributes2;
  return `
            ${nameCount(
    attributes2,
    "Tablet"
  )}.${blockId} .swiper-pagination {
                ${getPaginationPositionCss(
    paginationType,
    paginationProgressbarPosition,
    paginationProgressbarPositionUnits,
    paginationDotsPosition,
    paginationDotsPositionUnits,
    "Tablet"
  )}
                ${paginationDotsTabletMarginCssStyle ? `margin: ${paginationDotsTabletMarginCssStyle};` : ""}
            }

            ${paginationType === NAMES2 ? "" : `.${blockId} .swiper-pagination-bullet {
                ${paginationNormalDotsTabletBorderCssStyle ? `border-width: ${paginationNormalDotsTabletBorderCssStyle};` : ""}   
                ${paginationNormalDotsTabletBorderRadiusCssStyle ? `border-radius: ${paginationNormalDotsTabletBorderRadiusCssStyle};` : ""}
                ${paginationNormalDotsWidth.Tablet ? `width: ${paginationNormalDotsWidth.Tablet}${paginationNormalDotsWidthUnits.Tablet};` : ""}
                ${paginationNormalDotsHeight.Tablet ? `height: ${paginationNormalDotsHeight.Tablet}${paginationNormalDotsHeightUnits.Tablet};` : ""}
            }

            .${blockId} .swiper-pagination-bullet-active {
                ${paginationActiveDotsTabletBorderCssStyle ? `border-width: ${paginationActiveDotsTabletBorderCssStyle};` : ""}   
                ${paginationActiveDotsTabletBorderRadiusCssStyle ? `border-radius: ${paginationActiveDotsTabletBorderRadiusCssStyle};` : ""}
                ${paginationActiveDotsWidth.Tablet ? `width: ${paginationActiveDotsWidth.Tablet}${paginationActiveDotsWidthUnits.Tablet};` : ""}
                ${paginationActiveDotsHeight.Tablet ? `height: ${paginationActiveDotsHeight.Tablet}${paginationActiveDotsHeightUnits.Tablet};` : ""}
            }`}

            .${blockId} .${textClass(attributes2)} { 
                ${paginationFractionFontSize.Tablet && paginationFractionFontSizeUnits.Tablet ? `font-size: ${paginationFractionFontSize.Tablet}${paginationFractionFontSizeUnits.Tablet};` : ""}
                ${paginationFractionLineHeight.Tablet && paginationFractionLineHeightUnits.Tablet ? `line-height: ${paginationFractionLineHeight.Tablet}${paginationFractionLineHeightUnits.Tablet};` : ""}
                ${paginationFractionLetterSpacing.Tablet && paginationFractionLetterSpacingUnits.Tablet ? `letter-spacing: ${paginationFractionLetterSpacing.Tablet}${paginationFractionLetterSpacingUnits.Tablet};` : ""}
                ${paginationFractionWordSpacing.Tablet && paginationFractionWordSpacingUnits.Tablet ? `word-spacing: ${paginationFractionWordSpacing.Tablet}${paginationFractionWordSpacingUnits.Tablet};` : ""}
            }

            .${blockId} .swiper-pagination-progressbar {
                ${paginationProgressbarHeight.Tablet ? `height: ${paginationProgressbarHeight.Tablet}${paginationProgressbarHeightUnits.Tablet};` : ""}
            }

            ${paginationPositionType === "outside" ? `   
                .${blockId}.gslider-image-slider-wrapper .swiper-horizontal>.swiper-pagination-bullets,
                .${blockId}.gslider-image-slider-wrapper .swiper-pagination-bullets.swiper-pagination-horizontal,
                ${verticalBullets(
    attributes2
  )}.${blockId}.gslider-image-slider-wrapper .swiper-pagination-custom,
                .${blockId}.gslider-image-slider-wrapper .swiper-pagination-fraction {
                    bottom: -${getResponsiveOutsideOffset(
    paginationOutsideOffset,
    paginationOutsideOffsetUnits,
    ["Tablet", "Desktop"]
  )} !important;
                }
            ` : ""}

            ${paginationPositionType === "outside" ? `
                ${getHasPaginationCss(
    blockId,
    showPagination,
    "Tablet",
    ["Desktop"],
    getResponsiveOutsideOffset(
      paginationOutsideOffset,
      paginationOutsideOffsetUnits,
      ["Tablet", "Desktop"]
    )
  )}
            ` : ""}
	`;
};
var buildPaginationMobile = (attributes2) => {
  const {
    blockId,
    paginationType,
    paginationPositionType,
    showPagination,
    paginationDotsMobileMarginCssStyle,
    paginationDotsPosition,
    paginationDotsPositionUnits,
    paginationProgressbarPosition,
    paginationProgressbarPositionUnits,
    paginationOutsideOffset,
    paginationOutsideOffsetUnits,
    paginationNormalDotsWidth,
    paginationNormalDotsWidthUnits,
    paginationNormalDotsHeight,
    paginationNormalDotsHeightUnits,
    paginationNormalDotsMobileBorderCssStyle,
    paginationNormalDotsMobileBorderRadiusCssStyle,
    paginationActiveDotsWidth,
    paginationActiveDotsWidthUnits,
    paginationActiveDotsHeight,
    paginationActiveDotsHeightUnits,
    paginationActiveDotsMobileBorderCssStyle,
    paginationActiveDotsMobileBorderRadiusCssStyle,
    paginationFractionFontSize,
    paginationFractionFontSizeUnits,
    paginationFractionLineHeight,
    paginationFractionLineHeightUnits,
    paginationFractionLetterSpacing,
    paginationFractionLetterSpacingUnits,
    paginationFractionWordSpacing,
    paginationFractionWordSpacingUnits,
    paginationProgressbarHeight,
    paginationProgressbarHeightUnits
  } = attributes2;
  return `
            ${nameCount(
    attributes2,
    "Mobile"
  )}.${blockId} .swiper-pagination {
                ${getPaginationPositionCss(
    paginationType,
    paginationProgressbarPosition,
    paginationProgressbarPositionUnits,
    paginationDotsPosition,
    paginationDotsPositionUnits,
    "Mobile"
  )}
                ${paginationDotsMobileMarginCssStyle ? `margin: ${paginationDotsMobileMarginCssStyle};` : ""}
            }

            ${paginationType === NAMES2 ? "" : `.${blockId} .swiper-pagination-bullet {
                ${paginationNormalDotsMobileBorderCssStyle ? `border-width: ${paginationNormalDotsMobileBorderCssStyle};` : ""}   
                ${paginationNormalDotsMobileBorderRadiusCssStyle ? `border-radius: ${paginationNormalDotsMobileBorderRadiusCssStyle};` : ""}
                ${paginationNormalDotsWidth.Mobile ? `width: ${paginationNormalDotsWidth.Mobile}${paginationNormalDotsWidthUnits.Mobile};` : ""}
                ${paginationNormalDotsHeight.Mobile ? `height: ${paginationNormalDotsHeight.Mobile}${paginationNormalDotsHeightUnits.Mobile};` : ""}
            }

            .${blockId} .swiper-pagination-bullet-active {
                ${paginationActiveDotsMobileBorderCssStyle ? `border-width: ${paginationActiveDotsMobileBorderCssStyle};` : ""}   
                ${paginationActiveDotsMobileBorderRadiusCssStyle ? `border-radius: ${paginationActiveDotsMobileBorderRadiusCssStyle};` : ""}
                ${paginationActiveDotsWidth.Mobile ? `width: ${paginationActiveDotsWidth.Mobile}${paginationActiveDotsWidthUnits.Mobile};` : ""}
                ${paginationActiveDotsHeight.Mobile ? `height: ${paginationActiveDotsHeight.Mobile}${paginationActiveDotsHeightUnits.Mobile};` : ""}
            }`}

            .${blockId} .${textClass(attributes2)} { 
                ${paginationFractionFontSize.Mobile && paginationFractionFontSizeUnits.Mobile ? `font-size: ${paginationFractionFontSize.Mobile}${paginationFractionFontSizeUnits.Mobile};` : ""}
                ${paginationFractionLineHeight.Mobile && paginationFractionLineHeightUnits.Mobile ? `line-height: ${paginationFractionLineHeight.Mobile}${paginationFractionLineHeightUnits.Mobile};` : ""}
                ${paginationFractionLetterSpacing.Mobile && paginationFractionLetterSpacingUnits.Mobile ? `letter-spacing: ${paginationFractionLetterSpacing.Mobile}${paginationFractionLetterSpacingUnits.Mobile};` : ""}
                ${paginationFractionWordSpacing.Mobile && paginationFractionWordSpacingUnits.Mobile ? `word-spacing: ${paginationFractionWordSpacing.Mobile}${paginationFractionWordSpacingUnits.Mobile};` : ""}
            }

            .${blockId} .swiper-pagination-progressbar {
                ${paginationProgressbarHeight.Mobile ? `height: ${paginationProgressbarHeight.Mobile}${paginationProgressbarHeightUnits.Mobile};` : ""}
            }

            ${paginationPositionType === "outside" ? `   
                .${blockId}.gslider-image-slider-wrapper .swiper-horizontal>.swiper-pagination-bullets,
                .${blockId}.gslider-image-slider-wrapper .swiper-pagination-bullets.swiper-pagination-horizontal,
                ${verticalBullets(
    attributes2
  )}.${blockId}.gslider-image-slider-wrapper .swiper-pagination-custom,
                .${blockId}.gslider-image-slider-wrapper .swiper-pagination-fraction {
                    bottom: -${getResponsiveOutsideOffset(
    paginationOutsideOffset,
    paginationOutsideOffsetUnits,
    ["Mobile", "Tablet", "Desktop"]
  )} !important;
                }
            ` : ""}

            ${paginationPositionType === "outside" ? `
                ${getHasPaginationCss(
    blockId,
    showPagination,
    "Mobile",
    ["Desktop", "Tablet"],
    getResponsiveOutsideOffset(
      paginationOutsideOffset,
      paginationOutsideOffsetUnits,
      ["Mobile", "Tablet", "Desktop"]
    )
  )}
            ` : ""}
	`;
};

// ../../src/blocks/image-slider/styling/buildMarqueeStyles.ts
var buildMarquee = (attributes2, device) => {
  if (!isMarquee(attributes2)) {
    return "";
  }
  const margin = attributes2[`globalMargin${device}CssStyle`];
  const padding = attributes2[`globalPadding${device}CssStyle`];
  if (!margin && !padding) {
    return "";
  }
  const sides = margin?.trim().split(/\s+/) ?? [];
  const bottom = sides[2] ?? sides[0];
  return `
        .${attributes2.blockId}.gslider-image-slider-wrapper {
            ${bottom ? `--gslider-marquee-margin-bottom: ${bottom};` : ""}
            ${padding ? `--gslider-marquee-padding: ${padding};` : ""}
        }
	`;
};
var buildMarqueeStyles_default = buildMarquee;

// ../../src/blocks/image-slider/pageFill.ts
var pageFillProperties = (attributes2, device, count) => {
  const { presetStyle, carouselPerColumn, carouselPerColumnGap } = attributes2;
  const rows = presetStyle === "gallery-grid" && slideRows(attributes2);
  if (!rows || !count) {
    return {};
  }
  const hasTwoRows = rows[device] === 2;
  const columns = Number(carouselPerColumn[device]) || 1;
  const gap = Number(carouselPerColumnGap[device]) || 0;
  const areTall = hasTwoRows && count <= Math.min(2, columns);
  const used = areTall ? count : Math.ceil(count / 2);
  const isShort = hasTwoRows && used < columns;
  return {
    "--gslider-fill-width": isShort ? `calc((100% - ${(used - 1) * gap}px) / ${used})` : "0px",
    "--gslider-fill-height": areTall ? "100%" : "0px",
    "--gslider-fill-shift": areTall && count === 2 ? `${-gap}px` : "0px",
    "--gslider-fill-last": areTall || hasTwoRows && count % 2 ? "100%" : "0px"
  };
};

// ../../src/blocks/image-slider/styling/buildPageFillStyles.ts
var buildPageFill = (attributes2, device) => {
  const properties = Object.entries(
    pageFillProperties(
      attributes2,
      device,
      visibleSlides_default(attributes2.images || []).length
    )
  ).map(([name, value]) => `${name}: ${value};`);
  return properties.length ? `
        .${attributes2.blockId}.gslider-image-slider-wrapper {
            ${properties.join("\n            ")}
        }` : "";
};
var buildPageFillStyles_default = buildPageFill;

// ../../src/blocks/image-slider/styling/buildProgressLineStyles.ts
var progressHeightOf = ({
  autoplayProgressHeight
}, device) => `${Number(autoplayProgressHeight?.[device]) || 3}px`;
var buildProgressLine = (attributes2, device) => {
  if (!progressLine_default(attributes2)) {
    return "";
  }
  const { blockId, autoplayProgressColor } = attributes2;
  const color = device === "Desktop" && autoplayProgressColor ? `--gslider-autoplay-progress-color: ${autoplayProgressColor};` : "";
  return `
        .${blockId}.gslider-image-slider-wrapper {
            --gslider-autoplay-progress-height: ${progressHeightOf(
    attributes2,
    device
  )};
            ${color}
        }
    `;
};
var buildProgressLineStyles_default = buildProgressLine;

// ../../src/blocks/image-slider/styling/buildSlideButtonStyles.ts
var buildSlideButton = (attributes2, device) => {
  const { blockId, enableSlideButtons, showCaption } = attributes2;
  if (!enableSlideButtons) {
    return "";
  }
  const box = `.${blockId}.gslider-image-slider-wrapper .gslider-image-slider-caption.has-button`;
  return `
        ${box} {
            display: block;
        }
        ${box} .gslider-image-slider-caption-text {
            display: ${showCaption?.[device] ? "block" : "none"};
        }
	`;
};
var buildSlideButtonStyles_default = buildSlideButton;

// ../../src/blocks/image-slider/styling/buildSlideOverlayStyles.ts
var buildSlideOverlays = (attributes2) => slideOverlays(attributes2.images).map(
  ({ className, color }) => `
        .${attributes2.blockId}.gslider-image-slider-wrapper .gslider-image-item.${className} {
            --gslider-image-overlay: ${color};
        }`
).join("");
var buildSlideOverlayStyles_default = buildSlideOverlays;

// ../../src/blocks/image-slider/styling/buildSlowZoomStyles.ts
var POSITION = /^(top|center|bottom) (left|center|right)$/;
var durationOf = (attributes2, device) => {
  const { autoplay, autoplayDelay, speed } = attributes2;
  if (!autoplay) {
    return "5s";
  }
  const delay = Number(autoplayDelay?.[device]) || 1e3;
  return `${delay + (Number(speed?.[device]) || 800)}ms`;
};
var buildSlowZoom = (attributes2, device) => {
  if (!hasSlowZoom(attributes2)) {
    return "";
  }
  const { blockId, imagePosition, kenBurnsEffect, kenBurnsScale } = attributes2;
  const scale = Number(kenBurnsScale?.[device]) || 1.15;
  const position = imagePosition?.[device];
  const isOut = kenBurnsEffect === "out";
  return `
        .${blockId}.gslider-image-slider-wrapper {
            --gslider-ken-burns-from: ${isOut ? scale : 1};
            --gslider-ken-burns-to: ${isOut ? 1 : scale};
            --gslider-ken-burns-duration: ${durationOf(attributes2, device)};
            ${isOut ? `--gslider-slow-zoom-rest: ${slowZoomRest(
    attributes2,
    device
  )};` : ""}
            ${POSITION.test(position) ? `--gslider-ken-burns-origin: ${position};` : ""}
        }
	`;
};
var buildSlowZoomStyles_default = buildSlowZoom;

// ../../src/blocks/image-slider/styling/buildThumbnailStyles.ts
var thumbnailProperties = (attributes2, device, isAtSide = false) => {
  const { showThumbnails, thumbnailActiveBorderColor: ringColor } = attributes2;
  if (showThumbnails[device] !== true) {
    return {
      "--gslider-thumbs-display": "none",
      "--gslider-thumb-height": "0px",
      "--gslider-thumb-gap": "0px"
    };
  }
  const numberOf = (name, min) => {
    const value = parseFloat(String(attributes2[name]?.[device]));
    return value >= min ? value : thumbnailAttributes_default[name].default[device];
  };
  return {
    "--gslider-thumbs-display": "grid",
    "--gslider-thumb-gap": "12px",
    "--gslider-thumb-columns": `${numberOf("thumbnailsPerView", 1)}`,
    "--gslider-thumb-space": `${thumbnailGapOf(attributes2, device)}px`,
    ...isAtSide ? {
      "--gslider-thumb-side-width": `${numberOf(
        "thumbnailSideWidth",
        24
      )}px`,
      // The number that fits, over the height of the slider.
      "--gslider-thumb-height": "calc((100% - (var(--gslider-thumb-columns) - 1) * var(--gslider-thumb-space)) / var(--gslider-thumb-columns))"
    } : {
      "--gslider-thumb-height": `${numberOf(
        "thumbnailHeight",
        1
      )}px`
    },
    "--gslider-thumb-radius": `${numberOf(
      "thumbnailBorderRadius",
      0
    )}px`,
    "--gslider-thumb-opacity": `${numberOf(
      "thumbnailInactiveOpacity",
      0
    )}`,
    ...ringColor && { "--gslider-thumb-ring": ringColor }
  };
};
var arrowRoom = (attributes2, device) => {
  const {
    navigationArrowPositionType,
    navigationArrowPosition,
    navigationArrowPositionOutsidePadding: size,
    navigationArrowPositionOutsidePaddingUnits: units,
    showNavigation
  } = attributes2;
  if (navigationArrowPositionType !== "outside" || navigationArrowPosition !== "center") {
    return {};
  }
  if (!showNavigation?.[device]) {
    return {
      "--gslider-thumb-room-block": "0px",
      "--gslider-thumb-room-inline": "0px"
    };
  }
  const vertical = verticalDevices(attributes2)[device];
  if (hasTwoDirections(attributes2)) {
    const room = centerRoom(attributes2, device);
    return {
      "--gslider-thumb-room-block": vertical ? room : "0px",
      "--gslider-thumb-room-inline": vertical ? "0px" : room
    };
  }
  return size?.[device] && units?.[device] ? {
    [vertical ? "--gslider-thumb-room-block" : "--gslider-thumb-room-inline"]: `${size[device]}${units[device]}`
  } : {};
};
var buildThumbnails = (attributes2, device) => {
  if (!hasThumbnails(attributes2)) {
    return "";
  }
  const isAtSide = sideThumbs(attributes2)[device] !== "";
  const properties = Object.entries({
    ...thumbnailProperties(attributes2, device, isAtSide),
    ...isAtSide && arrowRoom(attributes2, device)
  }).map(([name, value]) => `${name}: ${value};`);
  return `
        .${attributes2.blockId}.gslider-image-slider-wrapper.has-thumb-strip {
            ${properties.join("\n            ")}
        }
	`;
};
var buildThumbnailStyles_default = buildThumbnails;

// ../../src/blocks/image-slider/styling/buildFramedStyles.ts
var buildFramed = (attributes2, device) => attributes2.presetStyle === "framed" ? `
        .${attributes2.blockId}.gslider-image-slider-wrapper { --gslider-framed-height: ${lengthOfHeight(
  attributes2,
  device
)}; }` : "";
var buildFramedStyles_default = buildFramed;

// ../../src/blocks/image-slider/styling/buildUnfoldStyles.ts
var unfoldProperties = (attributes2, device, count) => {
  if (!isUnfold(attributes2)) {
    return {};
  }
  const gap = parseFloat(
    String(attributes2.carouselPerColumnGap?.[device])
  );
  const radius = attributes2[`imageBorderRadius${device}CssStyle`];
  return {
    "--gslider-unfold-doors": String(
      unfoldDoorsOf(attributes2, device, count)
    ),
    "--gslider-unfold-closed": `${unfoldClosedSizeOf(
      attributes2,
      device
    )}px`,
    "--gslider-unfold-gap": `${gap > 0 ? gap : 0}px`,
    "--gslider-unfold-height": lengthOfHeight(attributes2, device),
    "--gslider-unfold-names": attributes2.showCaption?.[device] ? "block" : "none",
    ...radius && { "--gslider-unfold-radius": radius }
  };
};
var buildUnfold = (attributes2, device) => isUnfold(attributes2) ? `
        .${attributes2.blockId}.gslider-image-slider-wrapper {
            ${Object.entries(
  unfoldProperties(
    attributes2,
    device,
    visibleSlides_default(attributes2.images).length
  )
).map(([name, value]) => `${name}: ${value};`).join(" ")}
        }` : "";
var buildUnfoldStyles_default = buildUnfold;

// ../../src/blocks/image-slider/styling.ts
var generateImageSliderStyle = (chosen) => {
  const attributes2 = withNames(
    withTaper(
      withMosaic(
        withRows(withVertical(withMarquee(withUnfold(chosen))))
      )
    )
  );
  const imageSliderCSS = `
        ${buildGlobalDesktop(attributes2)}
        
        ${buildImageDesktop(attributes2)}

        ${buildSlideOverlayStyles_default(attributes2)}

        ${buildCaptionBelowStyles_default(attributes2, "Desktop")}${buildCaptionSplitStyles_default(
    attributes2,
    "Desktop"
  )}

        ${buildCaptionDesktop(attributes2)}


        ${buildSlideButtonStyles_default(attributes2, "Desktop")}

        ${buildButtonDesktop(attributes2)}

        ${buildTooltipDesktop(attributes2)}

        ${buildNavigationDesktop(attributes2)}

        ${buildPaginationDesktop(attributes2)}

        ${buildSlowZoomStyles_default(attributes2, "Desktop")}

        ${buildThumbnailStyles_default(attributes2, "Desktop")}

        ${buildProgressLineStyles_default(attributes2, "Desktop")}

        ${buildMarqueeStyles_default(attributes2, "Desktop")}${buildPageFillStyles_default(
    attributes2,
    "Desktop"
  )}${buildUnfoldStyles_default(attributes2, "Desktop")}${buildFramedStyles_default(
    attributes2,
    "Desktop"
  )}

        @media only screen and (max-width: 1024px) {

            ${buildGlobalTablet(attributes2)}

            ${buildImageTablet(attributes2)}

            ${buildCaptionBelowStyles_default(attributes2, "Tablet")}${buildCaptionSplitStyles_default(
    attributes2,
    "Tablet"
  )}

            ${buildCaptionTablet(attributes2)}


            ${buildSlideButtonStyles_default(attributes2, "Tablet")}

            ${buildButtonTablet(attributes2)}

            ${buildTooltipTablet(attributes2)}

            ${buildNavigationTablet(attributes2)}

            ${buildPaginationTablet(attributes2)}

            ${buildSlowZoomStyles_default(attributes2, "Tablet")}

            ${buildThumbnailStyles_default(attributes2, "Tablet")}

            ${buildProgressLineStyles_default(attributes2, "Tablet")}

            ${buildMarqueeStyles_default(attributes2, "Tablet")}${buildPageFillStyles_default(
    attributes2,
    "Tablet"
  )}${buildUnfoldStyles_default(attributes2, "Tablet")}${buildFramedStyles_default(
    attributes2,
    "Tablet"
  )}
        }
        
        @media only screen and (max-width: 767px) {

            ${buildGlobalMobile(attributes2)}

            ${buildImageMobile(attributes2)}

            ${buildCaptionBelowStyles_default(attributes2, "Mobile")}${buildCaptionSplitStyles_default(
    attributes2,
    "Mobile"
  )}

            ${buildCaptionMobile(attributes2)}


            ${buildSlideButtonStyles_default(attributes2, "Mobile")}

            ${buildButtonMobile(attributes2)}

            ${buildTooltipMobile(attributes2)}

            ${buildNavigationMobile(attributes2)}

            ${buildPaginationMobile(attributes2)}

            ${buildSlowZoomStyles_default(attributes2, "Mobile")}

            ${buildThumbnailStyles_default(attributes2, "Mobile")}

            ${buildProgressLineStyles_default(attributes2, "Mobile")}

            ${buildMarqueeStyles_default(attributes2, "Mobile")}${buildPageFillStyles_default(
    attributes2,
    "Mobile"
  )}${buildUnfoldStyles_default(attributes2, "Mobile")}${buildFramedStyles_default(
    attributes2,
    "Mobile"
  )}
        }

        ${buildArrowsOffStyles_default(attributes2)}
    `;
  return `${imageSliderCSS}`.replace(/\s+/g, " ").trim();
};
var styling_default = generateImageSliderStyle;

// ../../src/utils/filteredSave.ts
var import_element = require("@wordpress/element");
var withChangedProps = (node, change) => {
  if (Array.isArray(node)) {
    return node.map((child) => withChangedProps(child, change));
  }
  if (!(0, import_element.isValidElement)(node) || typeof node.type !== "string" && node.type !== import_element.Fragment) {
    return node;
  }
  const { children, ...current2 } = node.props;
  const props = change(current2, node.type);
  if (node.key !== null) {
    props.key = node.key;
  }
  const inside = withChangedProps(children, change);
  return Array.isArray(inside) ? (0, import_element.createElement)(node.type, props, ...inside) : (0, import_element.createElement)(node.type, props, inside);
};
var copyVersions = (versions2, change) => versions2.map((version) => ({
  ...version,
  save: (props) => withChangedProps(version.save(props), change)
}));
var withoutAttributes = (versions2, attributeSets) => attributeSets.filter((names) => names.length).flatMap(
  (names) => copyVersions(
    versions2,
    (props) => Object.fromEntries(
      Object.entries(props).filter(
        ([name]) => !names.includes(name)
      )
    )
  )
);
var withNoopener = (versions2) => copyVersions(versions2, (props, type) => {
  if (type !== "a" || typeof props.target !== "string") {
    return { ...props };
  }
  const words = (props.rel ?? "").split(/\s+/).filter(Boolean);
  return {
    ...props,
    rel: [.../* @__PURE__ */ new Set([...words, "noopener"])].join(" ")
  };
});

// ../../src/blocks/image-slider/deprecated.tsx
var import_block_editor2 = require("@wordpress/block-editor");
var import_jsx_runtime7 = require("react/jsx-runtime");
var legacyAttributes = {
  ...attributes_default,
  enableLightbox: {
    type: "boolean",
    default: false
  }
};
var migrateLightbox = (attributes2) => {
  const enabled = attributes2.enableLightbox === true;
  return {
    ...attributes2,
    enableLightbox: {
      Desktop: enabled,
      Tablet: enabled,
      Mobile: enabled
    }
  };
};
var migrateGapAndLightbox = (attributes2) => {
  const { carouselPerColumnGap } = attributes2;
  return migrateLightbox({
    ...attributes2,
    carouselPerColumnGap: {
      ...carouselPerColumnGap,
      Desktop: carouselPerColumnGap?.Desktop || 20,
      Tablet: carouselPerColumnGap?.Tablet || 20
    }
  });
};
var oldSupports = {
  html: false,
  className: false,
  align: ["wide", "full"]
};
var BLOCK_CLASS = "wp-block-gslider-blocks-image-slider";
var withoutBlockClass = (migrate) => (attributes2) => {
  const { className = "", ...migrated } = migrate(attributes2);
  const typed = className.split(/\s+/).filter((name) => name && name !== BLOCK_CLASS).join(" ");
  return typed ? { ...migrated, className: typed } : migrated;
};
var v1_1_5 = {
  attributes: legacyAttributes,
  migrate: withoutBlockClass(migrateGapAndLightbox),
  supports: oldSupports,
  save({ attributes: attributes2 }) {
    const {
      blockId,
      carouselPerColumn,
      carouselPerColumnGap,
      speed,
      autoplay,
      autoplayDelay,
      infiniteLoop,
      allowTouchMove,
      pauseOnHover,
      stopOnLastSlide,
      reverseDirection,
      carouselEffect,
      mousewheelControl,
      keyboardNavigation,
      paginationType,
      dynamicBullets,
      images,
      showCaption,
      paginationPositionType,
      showNavigation,
      showPagination,
      globalID,
      globalClass,
      navigationArrowPositionType,
      navigationArrowPosition,
      navigationArrowsIconSwitcher,
      navigationArrowsIconLeftAlign,
      navigationArrowsIconLeft,
      navigationArrowsIconLeftImageUrl,
      navigationArrowsIconLeftImageAlt,
      navigationArrowsIconRightAlign,
      navigationArrowsIconRight,
      navigationArrowsIconRightImageUrl,
      navigationArrowsIconRightImageAlt,
      enableimageLinks,
      enableLightbox,
      showTooltip,
      imageLinkTarget,
      imageLinkRel,
      imageLinkHoverEffect,
      enableLazyLoad
    } = attributes2;
    const blockProps = import_block_editor2.useBlockProps.save({
      className: `gslider-image-slider-wrapper ${blockId} ${navigationArrowPositionType} ${navigationArrowPosition} ${showPagination ? "has-pagination" : ""}`
    });
    const captionEnabled = {
      Mobile: !!showCaption?.Mobile,
      Tablet: !!showCaption?.Tablet,
      Desktop: !!showCaption?.Desktop
    };
    const anyCaptionEnabled = captionEnabled.Mobile || captionEnabled.Tablet || captionEnabled.Desktop;
    const navigationEnabled = {
      Mobile: !!showNavigation?.Mobile,
      Tablet: !!showNavigation?.Tablet,
      Desktop: !!showNavigation?.Desktop
    };
    const anyNavigationEnabled = navigationEnabled.Mobile || navigationEnabled.Tablet || navigationEnabled.Desktop;
    const paginationEnabled = {
      Mobile: !!showPagination?.Mobile,
      Tablet: !!showPagination?.Tablet,
      Desktop: !!showPagination?.Desktop
    };
    const anyPaginationEnabled = paginationEnabled.Mobile || paginationEnabled.Tablet || paginationEnabled.Desktop;
    const swiperSettings = JSON.stringify({
      effect: carouselEffect,
      breakpoints: {
        0: {
          slidesPerView: carouselPerColumn?.Mobile || 1,
          spaceBetween: carouselPerColumnGap?.Mobile || 0,
          speed: speed?.Mobile || 800,
          autoplay: autoplay ? { delay: autoplayDelay?.Mobile || 1e3 } : false,
          navigation: { enabled: navigationEnabled.Mobile },
          pagination: { enabled: paginationEnabled.Mobile }
        },
        768: {
          slidesPerView: carouselPerColumn?.Tablet || 2,
          spaceBetween: carouselPerColumnGap?.Tablet || 20,
          speed: speed?.Tablet || 800,
          autoplay: autoplay ? { delay: autoplayDelay?.Tablet || 1e3 } : false,
          navigation: { enabled: navigationEnabled.Tablet },
          pagination: { enabled: paginationEnabled.Tablet }
        },
        1025: {
          slidesPerView: carouselPerColumn?.Desktop || 2,
          spaceBetween: carouselPerColumnGap?.Desktop || 20,
          speed: speed?.Desktop || 800,
          autoplay: autoplay ? { delay: autoplayDelay?.Desktop || 1e3 } : false,
          navigation: { enabled: navigationEnabled.Desktop },
          pagination: { enabled: paginationEnabled.Desktop }
        }
      },
      loop: infiniteLoop,
      autoplay: autoplay ? {
        pauseOnMouseEnter: pauseOnHover,
        disableOnInteraction: false,
        stopOnLastSlide,
        reverseDirection
      } : false,
      allowTouchMove,
      mousewheel: mousewheelControl,
      keyboard: keyboardNavigation ? { enabled: true, onlyInViewport: true, pageUpDown: false } : false,
      navigation: {
        enabled: anyNavigationEnabled,
        nextEl: ".swiper-button-next",
        prevEl: ".swiper-button-prev"
      },
      pagination: {
        enabled: anyPaginationEnabled,
        el: `.${blockId} .swiper-pagination-image-slider`,
        type: paginationType,
        dynamicBullets: paginationType === "bullets" ? dynamicBullets : false,
        clickable: true
      }
    });
    return /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { ...blockProps, "data-swiper-settings": swiperSettings, children: [
      /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "swiper", role: "region", "aria-label": "Image Slider", children: [
        /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("div", { className: "swiper-wrapper", children: images.map((item) => /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("div", { className: `swiper-slide`, children: /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)(
          "div",
          {
            className: `gslider-image-slider-content-wrapper ${globalClass}`,
            ...globalID && { id: globalID },
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)(
                "div",
                {
                  className: "gslider-image-item",
                  "data-hover-effect": imageLinkHoverEffect,
                  children: [
                    enableLightbox ? /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
                      "a",
                      {
                        href: item.url,
                        "data-fslightbox": blockId,
                        "data-caption": item.caption,
                        className: "gslider-image-link",
                        children: /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
                          "img",
                          {
                            src: item.url,
                            alt: item.alt || `image ${images.indexOf(
                              item
                            ) + 1}`,
                            loading: enableLazyLoad ? "lazy" : void 0
                          }
                        )
                      }
                    ) : /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(import_jsx_runtime7.Fragment, { children: enableimageLinks && item.link ? /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
                      "a",
                      {
                        href: item.link,
                        target: imageLinkTarget,
                        rel: imageLinkRel,
                        className: "gslider-image-link",
                        children: /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
                          "img",
                          {
                            src: item.url,
                            alt: item.alt || `image ${images.indexOf(
                              item
                            ) + 1}`,
                            loading: enableLazyLoad ? "lazy" : void 0
                          }
                        )
                      }
                    ) : /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
                      "img",
                      {
                        src: item.url,
                        alt: item.alt || `image ${images.indexOf(
                          item
                        ) + 1}`,
                        loading: enableLazyLoad ? "lazy" : void 0
                      }
                    ) }),
                    showTooltip && item.tooltipText && /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("div", { className: "gslider-image-tooltip", children: item.tooltipText })
                  ]
                }
              ),
              anyCaptionEnabled && item.caption ? /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
                "div",
                {
                  className: "gslider-image-slider-caption",
                  "aria-live": "polite",
                  children: item.caption
                }
              ) : null
            ]
          }
        ) }, item.id)) }),
        anyNavigationEnabled && navigationArrowPositionType === "inside" && !navigationArrowsIconSwitcher && /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)(
          "div",
          {
            className: `gslider-navigation-default-icon-wrapper ${navigationArrowPositionType} ${navigationArrowPosition}`,
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
                "div",
                {
                  className: "swiper-button-prev",
                  role: "button",
                  tabIndex: 0,
                  "aria-label": "Previous slide"
                }
              ),
              /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
                "div",
                {
                  className: "swiper-button-next",
                  role: "button",
                  tabIndex: 0,
                  "aria-label": "Next slide"
                }
              )
            ]
          }
        ),
        anyPaginationEnabled && paginationPositionType === "inside" && /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
          "div",
          {
            className: "swiper-pagination swiper-pagination-image-slider",
            "aria-label": "Carousel pagination"
          }
        )
      ] }),
      anyNavigationEnabled && navigationArrowPositionType === "outside" && !navigationArrowsIconSwitcher && /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)(
        "div",
        {
          className: `gslider-navigation-default-icon-wrapper ${navigationArrowPositionType} ${navigationArrowPosition}`,
          children: [
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
              "div",
              {
                className: "swiper-button-prev",
                role: "button",
                tabIndex: 0,
                "aria-label": "Previous slide"
              }
            ),
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
              "div",
              {
                className: "swiper-button-next",
                role: "button",
                tabIndex: 0,
                "aria-label": "Next slide"
              }
            )
          ]
        }
      ),
      anyPaginationEnabled && paginationPositionType === "outside" && /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
        "div",
        {
          className: "swiper-pagination swiper-pagination-image-slider",
          "aria-label": "Carousel pagination"
        }
      )
    ] });
  }
};
var v1_1_6 = {
  attributes: legacyAttributes,
  migrate: withoutBlockClass(migrateGapAndLightbox),
  supports: oldSupports,
  save({ attributes: attributes2 }) {
    const {
      blockId,
      carouselPerColumn,
      carouselPerColumnGap,
      speed,
      autoplay,
      autoplayDelay,
      infiniteLoop,
      allowTouchMove,
      pauseOnHover,
      stopOnLastSlide,
      reverseDirection,
      carouselEffect,
      mousewheelControl,
      keyboardNavigation,
      paginationType,
      dynamicBullets,
      images,
      showCaption,
      paginationPositionType,
      showNavigation,
      showPagination,
      globalID,
      globalClass,
      navigationArrowPositionType,
      navigationArrowPosition,
      navigationArrowsIconSwitcher,
      navigationArrowsIconLeftAlign,
      navigationArrowsIconLeft,
      navigationArrowsIconLeftImageUrl,
      navigationArrowsIconLeftImageAlt,
      navigationArrowsIconRightAlign,
      navigationArrowsIconRight,
      navigationArrowsIconRightImageUrl,
      navigationArrowsIconRightImageAlt,
      enableimageLinks,
      enableLightbox,
      showTooltip,
      imageLinkTarget,
      imageLinkRel,
      imageLinkHoverEffect,
      imageLinkHoverOpacity,
      imageLinkHoverScale,
      imageLinkHoverLift,
      imageLinkHoverLiftUnits,
      imageLinkTransitionDuration,
      enableLazyLoad
    } = attributes2;
    const blockProps = import_block_editor2.useBlockProps.save({
      className: `gslider-image-slider-wrapper ${blockId} ${navigationArrowPositionType} ${navigationArrowPosition} ${showPagination ? "has-pagination" : ""}`
    });
    const captionEnabled = {
      Mobile: !!showCaption?.Mobile,
      Tablet: !!showCaption?.Tablet,
      Desktop: !!showCaption?.Desktop
    };
    const anyCaptionEnabled = captionEnabled.Mobile || captionEnabled.Tablet || captionEnabled.Desktop;
    const navigationEnabled = {
      Mobile: !!showNavigation?.Mobile,
      Tablet: !!showNavigation?.Tablet,
      Desktop: !!showNavigation?.Desktop
    };
    const anyNavigationEnabled = navigationEnabled.Mobile || navigationEnabled.Tablet || navigationEnabled.Desktop;
    const paginationEnabled = {
      Mobile: !!showPagination?.Mobile,
      Tablet: !!showPagination?.Tablet,
      Desktop: !!showPagination?.Desktop
    };
    const anyPaginationEnabled = paginationEnabled.Mobile || paginationEnabled.Tablet || paginationEnabled.Desktop;
    const swiperSettings = JSON.stringify({
      effect: carouselEffect,
      // Responsive breakpoints for Desktop, Tablet, and Mobile
      breakpoints: {
        0: {
          slidesPerView: carouselPerColumn?.Mobile || 1,
          spaceBetween: carouselPerColumnGap?.Mobile || 0,
          speed: speed?.Mobile || 800,
          autoplay: autoplay ? {
            delay: autoplayDelay?.Mobile || 1e3
          } : false,
          navigation: { enabled: navigationEnabled.Mobile },
          pagination: { enabled: paginationEnabled.Mobile }
        },
        768: {
          slidesPerView: carouselPerColumn?.Tablet || 2,
          spaceBetween: carouselPerColumnGap?.Tablet || 20,
          speed: speed?.Tablet || 800,
          autoplay: autoplay ? {
            delay: autoplayDelay?.Tablet || 1e3
          } : false,
          navigation: { enabled: navigationEnabled.Tablet },
          pagination: { enabled: paginationEnabled.Tablet }
        },
        1025: {
          slidesPerView: carouselPerColumn?.Desktop || 2,
          spaceBetween: carouselPerColumnGap?.Desktop || 20,
          speed: speed?.Desktop || 800,
          autoplay: autoplay ? {
            delay: autoplayDelay?.Desktop || 1e3
          } : false,
          navigation: { enabled: navigationEnabled.Desktop },
          pagination: { enabled: paginationEnabled.Desktop }
        }
      },
      // Common settings
      loop: infiniteLoop,
      autoplay: autoplay ? {
        pauseOnMouseEnter: pauseOnHover,
        disableOnInteraction: false,
        stopOnLastSlide,
        reverseDirection
      } : false,
      allowTouchMove,
      mousewheel: mousewheelControl,
      keyboard: keyboardNavigation ? {
        enabled: true,
        onlyInViewport: true,
        pageUpDown: false
      } : false,
      navigation: {
        enabled: anyNavigationEnabled,
        nextEl: ".swiper-button-next",
        prevEl: ".swiper-button-prev"
      },
      pagination: {
        enabled: anyPaginationEnabled,
        el: `.${blockId} .swiper-pagination-image-slider`,
        type: paginationType,
        dynamicBullets: paginationType === "bullets" ? dynamicBullets : false,
        clickable: true
      }
    });
    return /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { ...blockProps, "data-swiper-settings": swiperSettings, children: [
      /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "swiper", role: "region", "aria-label": "Image Slider", children: [
        /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("div", { className: "swiper-wrapper", children: images.map((item) => /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("div", { className: `swiper-slide`, children: /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)(
          "div",
          {
            className: `gslider-image-slider-content-wrapper ${globalClass}`,
            ...globalID && { id: globalID },
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)(
                "div",
                {
                  className: "gslider-image-item",
                  "data-hover-effect": imageLinkHoverEffect,
                  children: [
                    enableLightbox ? /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
                      "a",
                      {
                        href: item.url,
                        "data-fslightbox": blockId,
                        "data-caption": item.caption,
                        className: "gslider-image-link",
                        children: /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
                          "img",
                          {
                            src: item.url,
                            alt: item.alt || `image ${images.indexOf(
                              item
                            ) + 1}`,
                            loading: enableLazyLoad ? "lazy" : void 0
                          }
                        )
                      }
                    ) : /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(import_jsx_runtime7.Fragment, { children: enableimageLinks && item.link ? /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
                      "a",
                      {
                        href: item.link,
                        target: imageLinkTarget,
                        rel: imageLinkRel,
                        className: "gslider-image-link",
                        children: /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
                          "img",
                          {
                            src: item.url,
                            alt: item.alt || `image ${images.indexOf(
                              item
                            ) + 1}`,
                            loading: enableLazyLoad ? "lazy" : void 0
                          }
                        )
                      }
                    ) : /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
                      "img",
                      {
                        src: item.url,
                        alt: item.alt || `image ${images.indexOf(
                          item
                        ) + 1}`,
                        loading: enableLazyLoad ? "lazy" : void 0
                      }
                    ) }),
                    showTooltip && item.tooltipText && /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("div", { className: "gslider-image-tooltip", children: item.tooltipText })
                  ]
                }
              ),
              anyCaptionEnabled && item.caption ? /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
                "div",
                {
                  className: "gslider-image-slider-caption",
                  "aria-live": "polite",
                  children: item.caption
                }
              ) : null
            ]
          }
        ) }, item.id)) }),
        anyNavigationEnabled && !navigationArrowsIconSwitcher && navigationArrowPositionType === "inside" && /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(import_jsx_runtime7.Fragment, { children: /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)(
          "div",
          {
            className: `gslider-navigation-default-icon-wrapper ${navigationArrowPositionType} ${navigationArrowPosition}`,
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
                "div",
                {
                  className: "swiper-button-prev",
                  role: "button",
                  tabIndex: 0,
                  "aria-label": "Previous slide"
                }
              ),
              /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
                "div",
                {
                  className: "swiper-button-next",
                  role: "button",
                  tabIndex: 0,
                  "aria-label": "Next slide"
                }
              )
            ]
          }
        ) }),
        anyNavigationEnabled && navigationArrowsIconSwitcher && navigationArrowPositionType === "inside" && (navigationArrowsIconLeftAlign === "icon" || navigationArrowsIconRightAlign === "icon") && /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)(
          "div",
          {
            className: `gslider-navigation-custom-icon-wrapper ${navigationArrowPositionType} ${navigationArrowPosition}`,
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
                "div",
                {
                  className: "swiper-button-prev",
                  role: "button",
                  tabIndex: 0,
                  "aria-label": "Previous slide",
                  children: savedIcon_default(navigationArrowsIconLeft)
                }
              ),
              /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
                "div",
                {
                  className: "swiper-button-next",
                  role: "button",
                  tabIndex: 0,
                  "aria-label": "Next slide",
                  children: savedIcon_default(navigationArrowsIconRight)
                }
              )
            ]
          }
        ),
        anyNavigationEnabled && navigationArrowsIconSwitcher && navigationArrowPositionType === "inside" && (navigationArrowsIconLeftAlign === "image" || navigationArrowsIconRightAlign === "image") && (navigationArrowsIconLeftImageUrl || navigationArrowsIconRightImageUrl) && /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)(
          "div",
          {
            className: `gslider-navigation-custom-icon-wrapper ${navigationArrowPositionType} ${navigationArrowPosition}`,
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
                "div",
                {
                  className: "swiper-button-prev",
                  role: "button",
                  tabIndex: 0,
                  "aria-label": "Previous slide",
                  children: /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
                    "img",
                    {
                      src: navigationArrowsIconLeftImageUrl,
                      alt: navigationArrowsIconLeftImageAlt
                    }
                  )
                }
              ),
              /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
                "div",
                {
                  className: "swiper-button-next",
                  role: "button",
                  tabIndex: 0,
                  "aria-label": "Next slide",
                  children: /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
                    "img",
                    {
                      src: navigationArrowsIconRightImageUrl,
                      alt: navigationArrowsIconRightImageAlt
                    }
                  )
                }
              )
            ]
          }
        ),
        anyPaginationEnabled && paginationPositionType === "inside" && /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(import_jsx_runtime7.Fragment, { children: /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
          "div",
          {
            className: "swiper-pagination swiper-pagination-image-slider",
            "aria-label": "Carousel pagination"
          }
        ) })
      ] }),
      anyNavigationEnabled && !navigationArrowsIconSwitcher && navigationArrowPositionType === "outside" && /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(import_jsx_runtime7.Fragment, { children: /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)(
        "div",
        {
          className: `gslider-navigation-default-icon-wrapper ${navigationArrowPositionType} ${navigationArrowPosition}`,
          children: [
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
              "div",
              {
                className: "swiper-button-prev",
                role: "button",
                tabIndex: 0,
                "aria-label": "Previous slide"
              }
            ),
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
              "div",
              {
                className: "swiper-button-next",
                role: "button",
                tabIndex: 0,
                "aria-label": "Next slide"
              }
            )
          ]
        }
      ) }),
      anyNavigationEnabled && navigationArrowsIconSwitcher && navigationArrowPositionType === "outside" && (navigationArrowsIconLeftAlign === "icon" || navigationArrowsIconRightAlign === "icon") && /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)(
        "div",
        {
          className: `gslider-navigation-custom-icon-wrapper ${navigationArrowPositionType} ${navigationArrowPosition}`,
          children: [
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
              "div",
              {
                className: "swiper-button-prev",
                role: "button",
                tabIndex: 0,
                "aria-label": "Previous slide",
                children: savedIcon_default(navigationArrowsIconLeft)
              }
            ),
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
              "div",
              {
                className: "swiper-button-next",
                role: "button",
                tabIndex: 0,
                "aria-label": "Next slide",
                children: savedIcon_default(navigationArrowsIconRight)
              }
            )
          ]
        }
      ),
      anyNavigationEnabled && navigationArrowsIconSwitcher && navigationArrowPositionType === "outside" && (navigationArrowsIconLeftAlign === "image" || navigationArrowsIconRightAlign === "image") && (navigationArrowsIconLeftImageUrl || navigationArrowsIconRightImageUrl) && /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)(
        "div",
        {
          className: `gslider-navigation-custom-icon-wrapper ${navigationArrowPositionType} ${navigationArrowPosition}`,
          children: [
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
              "div",
              {
                className: "swiper-button-prev",
                role: "button",
                tabIndex: 0,
                "aria-label": "Previous slide",
                children: /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
                  "img",
                  {
                    src: navigationArrowsIconLeftImageUrl,
                    alt: navigationArrowsIconLeftImageAlt
                  }
                )
              }
            ),
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
              "div",
              {
                className: "swiper-button-next",
                role: "button",
                tabIndex: 0,
                "aria-label": "Next slide",
                children: /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
                  "img",
                  {
                    src: navigationArrowsIconRightImageUrl,
                    alt: navigationArrowsIconRightImageAlt
                  }
                )
              }
            )
          ]
        }
      ),
      anyPaginationEnabled && paginationPositionType === "outside" && /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(import_jsx_runtime7.Fragment, { children: /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
        "div",
        {
          className: `swiper-pagination swiper-pagination-image-slider swiper-pagination-${blockId}`,
          "aria-label": "Carousel pagination"
        }
      ) })
    ] });
  }
};
var v1_1_7 = {
  attributes: legacyAttributes,
  migrate: withoutBlockClass(migrateLightbox),
  // Up to 1.2.0 has-pagination was printed with the dots off as well. A newer
  // version accepts such a slider and takes the class for one the user typed.
  isEligible: ({ showPagination, className = "" }) => !!showPagination && !Object.values(showPagination).some(Boolean) && !className.split(/\s+/).includes("has-pagination"),
  supports: oldSupports,
  save({ attributes: attributes2 }) {
    const {
      blockId,
      carouselPerColumn,
      carouselPerColumnGap,
      speed,
      autoplay,
      autoplayDelay,
      infiniteLoop,
      allowTouchMove,
      pauseOnHover,
      stopOnLastSlide,
      reverseDirection,
      carouselEffect,
      mousewheelControl,
      keyboardNavigation,
      paginationType,
      dynamicBullets,
      images,
      showCaption,
      paginationPositionType,
      showNavigation,
      showPagination,
      globalID,
      globalClass,
      navigationArrowPositionType,
      navigationArrowPosition,
      navigationArrowsIconSwitcher,
      navigationArrowsIconLeftAlign,
      navigationArrowsIconLeft,
      navigationArrowsIconLeftImageUrl,
      navigationArrowsIconLeftImageAlt,
      navigationArrowsIconRightAlign,
      navigationArrowsIconRight,
      navigationArrowsIconRightImageUrl,
      navigationArrowsIconRightImageAlt,
      enableimageLinks,
      enableLightbox,
      showTooltip,
      imageLinkTarget,
      imageLinkRel,
      imageLinkHoverEffect,
      imageLinkHoverOpacity,
      imageLinkHoverScale,
      imageLinkHoverLift,
      imageLinkHoverLiftUnits,
      imageLinkTransitionDuration,
      enableLazyLoad
    } = attributes2;
    const blockProps = import_block_editor2.useBlockProps.save({
      className: `gslider-image-slider-wrapper ${blockId} ${navigationArrowPositionType} ${navigationArrowPosition} ${showPagination ? "has-pagination" : ""}`
    });
    const captionEnabled = {
      Mobile: !!showCaption?.Mobile,
      Tablet: !!showCaption?.Tablet,
      Desktop: !!showCaption?.Desktop
    };
    const anyCaptionEnabled = captionEnabled.Mobile || captionEnabled.Tablet || captionEnabled.Desktop;
    const navigationEnabled = {
      Mobile: !!showNavigation?.Mobile,
      Tablet: !!showNavigation?.Tablet,
      Desktop: !!showNavigation?.Desktop
    };
    const anyNavigationEnabled = navigationEnabled.Mobile || navigationEnabled.Tablet || navigationEnabled.Desktop;
    const paginationEnabled = {
      Mobile: !!showPagination?.Mobile,
      Tablet: !!showPagination?.Tablet,
      Desktop: !!showPagination?.Desktop
    };
    const anyPaginationEnabled = paginationEnabled.Mobile || paginationEnabled.Tablet || paginationEnabled.Desktop;
    const swiperSettings = JSON.stringify({
      effect: carouselEffect,
      // Responsive breakpoints for Desktop, Tablet, and Mobile
      breakpoints: {
        0: {
          slidesPerView: carouselPerColumn?.Mobile || 1,
          spaceBetween: carouselPerColumnGap?.Mobile || 0,
          speed: speed?.Mobile || 800,
          autoplay: autoplay ? {
            delay: autoplayDelay?.Mobile || 1e3
          } : false,
          navigation: { enabled: navigationEnabled.Mobile },
          pagination: { enabled: paginationEnabled.Mobile }
        },
        768: {
          slidesPerView: carouselPerColumn?.Tablet || 2,
          spaceBetween: carouselPerColumnGap?.Tablet ?? 20,
          speed: speed?.Tablet || 800,
          autoplay: autoplay ? {
            delay: autoplayDelay?.Tablet || 1e3
          } : false,
          navigation: { enabled: navigationEnabled.Tablet },
          pagination: { enabled: paginationEnabled.Tablet }
        },
        1025: {
          slidesPerView: carouselPerColumn?.Desktop || 2,
          spaceBetween: carouselPerColumnGap?.Desktop ?? 20,
          speed: speed?.Desktop || 800,
          autoplay: autoplay ? {
            delay: autoplayDelay?.Desktop || 1e3
          } : false,
          navigation: { enabled: navigationEnabled.Desktop },
          pagination: { enabled: paginationEnabled.Desktop }
        }
      },
      // Common settings
      loop: infiniteLoop,
      autoplay: autoplay ? {
        pauseOnMouseEnter: pauseOnHover,
        disableOnInteraction: false,
        stopOnLastSlide,
        reverseDirection
      } : false,
      allowTouchMove,
      mousewheel: mousewheelControl,
      keyboard: keyboardNavigation ? {
        enabled: true,
        onlyInViewport: true,
        pageUpDown: false
      } : false,
      navigation: {
        enabled: anyNavigationEnabled,
        nextEl: ".swiper-button-next",
        prevEl: ".swiper-button-prev"
      },
      pagination: {
        enabled: anyPaginationEnabled,
        el: `.${blockId} .swiper-pagination-image-slider`,
        type: paginationType,
        dynamicBullets: paginationType === "bullets" ? dynamicBullets : false,
        clickable: true
      }
    });
    return /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { ...blockProps, "data-swiper-settings": swiperSettings, children: [
      /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "swiper", role: "region", "aria-label": "Image Slider", children: [
        /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("div", { className: "swiper-wrapper", children: images.map((item) => /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("div", { className: `swiper-slide`, children: /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)(
          "div",
          {
            className: `gslider-image-slider-content-wrapper ${globalClass}`,
            ...globalID && { id: globalID },
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)(
                "div",
                {
                  className: "gslider-image-item",
                  "data-hover-effect": imageLinkHoverEffect,
                  children: [
                    enableLightbox ? /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
                      "a",
                      {
                        href: item.url,
                        "data-fslightbox": blockId,
                        "data-caption": item.caption,
                        className: "gslider-image-link",
                        children: /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
                          "img",
                          {
                            src: item.url,
                            alt: item.alt || `image ${images.indexOf(
                              item
                            ) + 1}`,
                            loading: enableLazyLoad ? "lazy" : void 0
                          }
                        )
                      }
                    ) : /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(import_jsx_runtime7.Fragment, { children: enableimageLinks && item.link ? /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
                      "a",
                      {
                        href: item.link,
                        target: imageLinkTarget,
                        rel: imageLinkRel,
                        className: "gslider-image-link",
                        children: /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
                          "img",
                          {
                            src: item.url,
                            alt: item.alt || `image ${images.indexOf(
                              item
                            ) + 1}`,
                            loading: enableLazyLoad ? "lazy" : void 0
                          }
                        )
                      }
                    ) : /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
                      "img",
                      {
                        src: item.url,
                        alt: item.alt || `image ${images.indexOf(
                          item
                        ) + 1}`,
                        loading: enableLazyLoad ? "lazy" : void 0
                      }
                    ) }),
                    showTooltip && item.tooltipText && /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("div", { className: "gslider-image-tooltip", children: item.tooltipText })
                  ]
                }
              ),
              anyCaptionEnabled && item.caption ? /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
                "div",
                {
                  className: "gslider-image-slider-caption",
                  "aria-live": "polite",
                  children: item.caption
                }
              ) : null
            ]
          }
        ) }, item.id)) }),
        anyNavigationEnabled && !navigationArrowsIconSwitcher && navigationArrowPositionType === "inside" && /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(import_jsx_runtime7.Fragment, { children: /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)(
          "div",
          {
            className: `gslider-navigation-default-icon-wrapper ${navigationArrowPositionType} ${navigationArrowPosition}`,
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
                "div",
                {
                  className: "swiper-button-prev",
                  role: "button",
                  tabIndex: 0,
                  "aria-label": "Previous slide"
                }
              ),
              /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
                "div",
                {
                  className: "swiper-button-next",
                  role: "button",
                  tabIndex: 0,
                  "aria-label": "Next slide"
                }
              )
            ]
          }
        ) }),
        anyNavigationEnabled && navigationArrowsIconSwitcher && navigationArrowPositionType === "inside" && (navigationArrowsIconLeftAlign === "icon" || navigationArrowsIconRightAlign === "icon") && /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)(
          "div",
          {
            className: `gslider-navigation-custom-icon-wrapper ${navigationArrowPositionType} ${navigationArrowPosition}`,
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
                "div",
                {
                  className: "swiper-button-prev",
                  role: "button",
                  tabIndex: 0,
                  "aria-label": "Previous slide",
                  children: savedIcon_default(navigationArrowsIconLeft)
                }
              ),
              /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
                "div",
                {
                  className: "swiper-button-next",
                  role: "button",
                  tabIndex: 0,
                  "aria-label": "Next slide",
                  children: savedIcon_default(navigationArrowsIconRight)
                }
              )
            ]
          }
        ),
        anyNavigationEnabled && navigationArrowsIconSwitcher && navigationArrowPositionType === "inside" && (navigationArrowsIconLeftAlign === "image" || navigationArrowsIconRightAlign === "image") && (navigationArrowsIconLeftImageUrl || navigationArrowsIconRightImageUrl) && /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)(
          "div",
          {
            className: `gslider-navigation-custom-icon-wrapper ${navigationArrowPositionType} ${navigationArrowPosition}`,
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
                "div",
                {
                  className: "swiper-button-prev",
                  role: "button",
                  tabIndex: 0,
                  "aria-label": "Previous slide",
                  children: /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
                    "img",
                    {
                      src: navigationArrowsIconLeftImageUrl,
                      alt: navigationArrowsIconLeftImageAlt
                    }
                  )
                }
              ),
              /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
                "div",
                {
                  className: "swiper-button-next",
                  role: "button",
                  tabIndex: 0,
                  "aria-label": "Next slide",
                  children: /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
                    "img",
                    {
                      src: navigationArrowsIconRightImageUrl,
                      alt: navigationArrowsIconRightImageAlt
                    }
                  )
                }
              )
            ]
          }
        ),
        anyPaginationEnabled && paginationPositionType === "inside" && /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(import_jsx_runtime7.Fragment, { children: /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
          "div",
          {
            className: "swiper-pagination swiper-pagination-image-slider",
            "aria-label": "Carousel pagination"
          }
        ) })
      ] }),
      anyNavigationEnabled && !navigationArrowsIconSwitcher && navigationArrowPositionType === "outside" && /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(import_jsx_runtime7.Fragment, { children: /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)(
        "div",
        {
          className: `gslider-navigation-default-icon-wrapper ${navigationArrowPositionType} ${navigationArrowPosition}`,
          children: [
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
              "div",
              {
                className: "swiper-button-prev",
                role: "button",
                tabIndex: 0,
                "aria-label": "Previous slide"
              }
            ),
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
              "div",
              {
                className: "swiper-button-next",
                role: "button",
                tabIndex: 0,
                "aria-label": "Next slide"
              }
            )
          ]
        }
      ) }),
      anyNavigationEnabled && navigationArrowsIconSwitcher && navigationArrowPositionType === "outside" && (navigationArrowsIconLeftAlign === "icon" || navigationArrowsIconRightAlign === "icon") && /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)(
        "div",
        {
          className: `gslider-navigation-custom-icon-wrapper ${navigationArrowPositionType} ${navigationArrowPosition}`,
          children: [
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
              "div",
              {
                className: "swiper-button-prev",
                role: "button",
                tabIndex: 0,
                "aria-label": "Previous slide",
                children: savedIcon_default(navigationArrowsIconLeft)
              }
            ),
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
              "div",
              {
                className: "swiper-button-next",
                role: "button",
                tabIndex: 0,
                "aria-label": "Next slide",
                children: savedIcon_default(navigationArrowsIconRight)
              }
            )
          ]
        }
      ),
      anyNavigationEnabled && navigationArrowsIconSwitcher && navigationArrowPositionType === "outside" && (navigationArrowsIconLeftAlign === "image" || navigationArrowsIconRightAlign === "image") && (navigationArrowsIconLeftImageUrl || navigationArrowsIconRightImageUrl) && /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)(
        "div",
        {
          className: `gslider-navigation-custom-icon-wrapper ${navigationArrowPositionType} ${navigationArrowPosition}`,
          children: [
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
              "div",
              {
                className: "swiper-button-prev",
                role: "button",
                tabIndex: 0,
                "aria-label": "Previous slide",
                children: /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
                  "img",
                  {
                    src: navigationArrowsIconLeftImageUrl,
                    alt: navigationArrowsIconLeftImageAlt
                  }
                )
              }
            ),
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
              "div",
              {
                className: "swiper-button-next",
                role: "button",
                tabIndex: 0,
                "aria-label": "Next slide",
                children: /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
                  "img",
                  {
                    src: navigationArrowsIconRightImageUrl,
                    alt: navigationArrowsIconRightImageAlt
                  }
                )
              }
            )
          ]
        }
      ),
      anyPaginationEnabled && paginationPositionType === "outside" && /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(import_jsx_runtime7.Fragment, { children: /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
        "div",
        {
          className: `swiper-pagination swiper-pagination-image-slider swiper-pagination-${blockId}`,
          "aria-label": "Carousel pagination"
        }
      ) })
    ] });
  }
};
var v1_2_0 = {
  attributes: legacyAttributes,
  migrate: withoutBlockClass(migrateLightbox),
  supports: oldSupports,
  save({ attributes: attributes2 }) {
    const {
      blockId,
      carouselPerColumn,
      carouselPerColumnGap,
      speed,
      autoplay,
      autoplayDelay,
      infiniteLoop,
      allowTouchMove,
      pauseOnHover,
      stopOnLastSlide,
      reverseDirection,
      carouselEffect,
      mousewheelControl,
      keyboardNavigation,
      paginationType,
      dynamicBullets,
      images,
      showCaption,
      paginationPositionType,
      showNavigation,
      showPagination,
      globalID,
      globalClass,
      navigationArrowPositionType,
      navigationArrowPosition,
      navigationArrowsIconSwitcher,
      navigationArrowsIconLeftAlign,
      navigationArrowsIconLeft,
      navigationArrowsIconLeftImageUrl,
      navigationArrowsIconLeftImageAlt,
      navigationArrowsIconRightAlign,
      navigationArrowsIconRight,
      navigationArrowsIconRightImageUrl,
      navigationArrowsIconRightImageAlt,
      enableimageLinks,
      enableLightbox,
      showTooltip,
      imageLinkTarget,
      imageLinkRel,
      imageLinkHoverEffect,
      imageLinkHoverOpacity,
      imageLinkHoverScale,
      imageLinkHoverLift,
      imageLinkHoverLiftUnits,
      imageLinkTransitionDuration,
      enableLazyLoad
    } = attributes2;
    const blockProps = import_block_editor2.useBlockProps.save({
      className: `gslider-image-slider-wrapper ${blockId} ${navigationArrowPositionType} ${navigationArrowPosition} ${showPagination?.Desktop || showPagination?.Tablet || showPagination?.Mobile ? "has-pagination" : ""}`
    });
    const captionEnabled = {
      Mobile: !!showCaption?.Mobile,
      Tablet: !!showCaption?.Tablet,
      Desktop: !!showCaption?.Desktop
    };
    const anyCaptionEnabled = captionEnabled.Mobile || captionEnabled.Tablet || captionEnabled.Desktop;
    const navigationEnabled = {
      Mobile: !!showNavigation?.Mobile,
      Tablet: !!showNavigation?.Tablet,
      Desktop: !!showNavigation?.Desktop
    };
    const anyNavigationEnabled = navigationEnabled.Mobile || navigationEnabled.Tablet || navigationEnabled.Desktop;
    const paginationEnabled = {
      Mobile: !!showPagination?.Mobile,
      Tablet: !!showPagination?.Tablet,
      Desktop: !!showPagination?.Desktop
    };
    const anyPaginationEnabled = paginationEnabled.Mobile || paginationEnabled.Tablet || paginationEnabled.Desktop;
    const swiperSettings = JSON.stringify({
      effect: carouselEffect,
      // Responsive breakpoints for Desktop, Tablet, and Mobile
      breakpoints: {
        0: {
          slidesPerView: carouselPerColumn?.Mobile || 1,
          spaceBetween: carouselPerColumnGap?.Mobile || 0,
          speed: speed?.Mobile || 800,
          autoplay: autoplay ? {
            delay: autoplayDelay?.Mobile || 1e3
          } : false,
          navigation: { enabled: navigationEnabled.Mobile },
          pagination: { enabled: paginationEnabled.Mobile }
        },
        768: {
          slidesPerView: carouselPerColumn?.Tablet || 2,
          spaceBetween: carouselPerColumnGap?.Tablet ?? 20,
          speed: speed?.Tablet || 800,
          autoplay: autoplay ? {
            delay: autoplayDelay?.Tablet || 1e3
          } : false,
          navigation: { enabled: navigationEnabled.Tablet },
          pagination: { enabled: paginationEnabled.Tablet }
        },
        1025: {
          slidesPerView: carouselPerColumn?.Desktop || 2,
          spaceBetween: carouselPerColumnGap?.Desktop ?? 20,
          speed: speed?.Desktop || 800,
          autoplay: autoplay ? {
            delay: autoplayDelay?.Desktop || 1e3
          } : false,
          navigation: { enabled: navigationEnabled.Desktop },
          pagination: { enabled: paginationEnabled.Desktop }
        }
      },
      // Common settings
      loop: infiniteLoop,
      autoplay: autoplay ? {
        pauseOnMouseEnter: pauseOnHover,
        disableOnInteraction: false,
        stopOnLastSlide,
        reverseDirection
      } : false,
      allowTouchMove,
      mousewheel: mousewheelControl,
      keyboard: keyboardNavigation ? {
        enabled: true,
        onlyInViewport: true,
        pageUpDown: false
      } : false,
      navigation: {
        enabled: anyNavigationEnabled,
        nextEl: ".swiper-button-next",
        prevEl: ".swiper-button-prev"
      },
      pagination: {
        enabled: anyPaginationEnabled,
        el: `.${blockId} .swiper-pagination-image-slider`,
        type: paginationType,
        dynamicBullets: paginationType === "bullets" ? dynamicBullets : false,
        clickable: true
      }
    });
    return /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { ...blockProps, "data-swiper-settings": swiperSettings, children: [
      /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "swiper", role: "region", "aria-label": "Image Slider", children: [
        /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("div", { className: "swiper-wrapper", children: images.map((item) => /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("div", { className: `swiper-slide`, children: /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)(
          "div",
          {
            className: `gslider-image-slider-content-wrapper ${globalClass}`,
            ...globalID && { id: globalID },
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)(
                "div",
                {
                  className: "gslider-image-item",
                  "data-hover-effect": imageLinkHoverEffect,
                  children: [
                    enableLightbox ? /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
                      "a",
                      {
                        href: item.url,
                        "data-fslightbox": blockId,
                        "data-caption": item.caption,
                        className: "gslider-image-link",
                        children: /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
                          "img",
                          {
                            src: item.url,
                            alt: item.alt || `image ${images.indexOf(
                              item
                            ) + 1}`,
                            loading: enableLazyLoad ? "lazy" : void 0
                          }
                        )
                      }
                    ) : /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(import_jsx_runtime7.Fragment, { children: enableimageLinks && item.link ? /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
                      "a",
                      {
                        href: item.link,
                        target: imageLinkTarget,
                        rel: imageLinkRel,
                        className: "gslider-image-link",
                        children: /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
                          "img",
                          {
                            src: item.url,
                            alt: item.alt || `image ${images.indexOf(
                              item
                            ) + 1}`,
                            loading: enableLazyLoad ? "lazy" : void 0
                          }
                        )
                      }
                    ) : /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
                      "img",
                      {
                        src: item.url,
                        alt: item.alt || `image ${images.indexOf(
                          item
                        ) + 1}`,
                        loading: enableLazyLoad ? "lazy" : void 0
                      }
                    ) }),
                    showTooltip && item.tooltipText && /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("div", { className: "gslider-image-tooltip", children: item.tooltipText })
                  ]
                }
              ),
              anyCaptionEnabled && item.caption ? /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
                "div",
                {
                  className: "gslider-image-slider-caption",
                  "aria-live": "polite",
                  children: item.caption
                }
              ) : null
            ]
          }
        ) }, item.id)) }),
        anyNavigationEnabled && !navigationArrowsIconSwitcher && navigationArrowPositionType === "inside" && /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(import_jsx_runtime7.Fragment, { children: /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)(
          "div",
          {
            className: `gslider-navigation-default-icon-wrapper ${navigationArrowPositionType} ${navigationArrowPosition}`,
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
                "div",
                {
                  className: "swiper-button-prev",
                  role: "button",
                  tabIndex: 0,
                  "aria-label": "Previous slide"
                }
              ),
              /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
                "div",
                {
                  className: "swiper-button-next",
                  role: "button",
                  tabIndex: 0,
                  "aria-label": "Next slide"
                }
              )
            ]
          }
        ) }),
        anyNavigationEnabled && navigationArrowsIconSwitcher && navigationArrowPositionType === "inside" && (navigationArrowsIconLeftAlign === "icon" || navigationArrowsIconRightAlign === "icon") && /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)(
          "div",
          {
            className: `gslider-navigation-custom-icon-wrapper ${navigationArrowPositionType} ${navigationArrowPosition}`,
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
                "div",
                {
                  className: "swiper-button-prev",
                  role: "button",
                  tabIndex: 0,
                  "aria-label": "Previous slide",
                  children: savedIcon_default(navigationArrowsIconLeft)
                }
              ),
              /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
                "div",
                {
                  className: "swiper-button-next",
                  role: "button",
                  tabIndex: 0,
                  "aria-label": "Next slide",
                  children: savedIcon_default(navigationArrowsIconRight)
                }
              )
            ]
          }
        ),
        anyNavigationEnabled && navigationArrowsIconSwitcher && navigationArrowPositionType === "inside" && (navigationArrowsIconLeftAlign === "image" || navigationArrowsIconRightAlign === "image") && (navigationArrowsIconLeftImageUrl || navigationArrowsIconRightImageUrl) && /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)(
          "div",
          {
            className: `gslider-navigation-custom-icon-wrapper ${navigationArrowPositionType} ${navigationArrowPosition}`,
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
                "div",
                {
                  className: "swiper-button-prev",
                  role: "button",
                  tabIndex: 0,
                  "aria-label": "Previous slide",
                  children: /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
                    "img",
                    {
                      src: navigationArrowsIconLeftImageUrl,
                      alt: navigationArrowsIconLeftImageAlt
                    }
                  )
                }
              ),
              /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
                "div",
                {
                  className: "swiper-button-next",
                  role: "button",
                  tabIndex: 0,
                  "aria-label": "Next slide",
                  children: /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
                    "img",
                    {
                      src: navigationArrowsIconRightImageUrl,
                      alt: navigationArrowsIconRightImageAlt
                    }
                  )
                }
              )
            ]
          }
        ),
        anyPaginationEnabled && paginationPositionType === "inside" && /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(import_jsx_runtime7.Fragment, { children: /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
          "div",
          {
            className: "swiper-pagination swiper-pagination-image-slider",
            "aria-label": "Carousel pagination"
          }
        ) })
      ] }),
      anyNavigationEnabled && !navigationArrowsIconSwitcher && navigationArrowPositionType === "outside" && /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(import_jsx_runtime7.Fragment, { children: /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)(
        "div",
        {
          className: `gslider-navigation-default-icon-wrapper ${navigationArrowPositionType} ${navigationArrowPosition}`,
          children: [
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
              "div",
              {
                className: "swiper-button-prev",
                role: "button",
                tabIndex: 0,
                "aria-label": "Previous slide"
              }
            ),
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
              "div",
              {
                className: "swiper-button-next",
                role: "button",
                tabIndex: 0,
                "aria-label": "Next slide"
              }
            )
          ]
        }
      ) }),
      anyNavigationEnabled && navigationArrowsIconSwitcher && navigationArrowPositionType === "outside" && (navigationArrowsIconLeftAlign === "icon" || navigationArrowsIconRightAlign === "icon") && /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)(
        "div",
        {
          className: `gslider-navigation-custom-icon-wrapper ${navigationArrowPositionType} ${navigationArrowPosition}`,
          children: [
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
              "div",
              {
                className: "swiper-button-prev",
                role: "button",
                tabIndex: 0,
                "aria-label": "Previous slide",
                children: savedIcon_default(navigationArrowsIconLeft)
              }
            ),
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
              "div",
              {
                className: "swiper-button-next",
                role: "button",
                tabIndex: 0,
                "aria-label": "Next slide",
                children: savedIcon_default(navigationArrowsIconRight)
              }
            )
          ]
        }
      ),
      anyNavigationEnabled && navigationArrowsIconSwitcher && navigationArrowPositionType === "outside" && (navigationArrowsIconLeftAlign === "image" || navigationArrowsIconRightAlign === "image") && (navigationArrowsIconLeftImageUrl || navigationArrowsIconRightImageUrl) && /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)(
        "div",
        {
          className: `gslider-navigation-custom-icon-wrapper ${navigationArrowPositionType} ${navigationArrowPosition}`,
          children: [
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
              "div",
              {
                className: "swiper-button-prev",
                role: "button",
                tabIndex: 0,
                "aria-label": "Previous slide",
                children: /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
                  "img",
                  {
                    src: navigationArrowsIconLeftImageUrl,
                    alt: navigationArrowsIconLeftImageAlt
                  }
                )
              }
            ),
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
              "div",
              {
                className: "swiper-button-next",
                role: "button",
                tabIndex: 0,
                "aria-label": "Next slide",
                children: /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
                  "img",
                  {
                    src: navigationArrowsIconRightImageUrl,
                    alt: navigationArrowsIconRightImageAlt
                  }
                )
              }
            )
          ]
        }
      ),
      anyPaginationEnabled && paginationPositionType === "outside" && /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(import_jsx_runtime7.Fragment, { children: /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
        "div",
        {
          className: `swiper-pagination swiper-pagination-image-slider swiper-pagination-${blockId}`,
          "aria-label": "Carousel pagination"
        }
      ) })
    ] });
  }
};
var v1_2_1 = {
  attributes: legacyAttributes,
  migrate: migrateLightbox,
  // A slider with no images saves the same markup, so it stays valid and would lose the old value
  isEligible: (attributes2, innerBlocks, { blockNode }) => typeof blockNode?.attrs?.enableLightbox === "boolean",
  supports: {
    html: false,
    anchor: false,
    align: ["wide", "full"]
  },
  save({ attributes: attributes2 }) {
    const {
      blockId,
      carouselPerColumn,
      carouselPerColumnGap,
      speed,
      autoplay,
      autoplayDelay,
      infiniteLoop,
      allowTouchMove,
      pauseOnHover,
      stopOnLastSlide,
      reverseDirection,
      carouselEffect,
      mousewheelControl,
      keyboardNavigation,
      paginationType,
      dynamicBullets,
      images,
      showCaption,
      paginationPositionType,
      showNavigation,
      showPagination,
      globalID,
      globalClass,
      navigationArrowPositionType,
      navigationArrowPosition,
      navigationArrowsIconSwitcher,
      navigationArrowsIconLeftAlign,
      navigationArrowsIconLeft,
      navigationArrowsIconLeftImageUrl,
      navigationArrowsIconLeftImageAlt,
      navigationArrowsIconRightAlign,
      navigationArrowsIconRight,
      navigationArrowsIconRightImageUrl,
      navigationArrowsIconRightImageAlt,
      enableimageLinks,
      enableLightbox,
      showTooltip,
      imageLinkTarget,
      imageLinkRel,
      imageLinkHoverEffect,
      enableLazyLoad
    } = attributes2;
    const blockProps = import_block_editor2.useBlockProps.save({
      className: `gslider-image-slider-wrapper ${blockId} ${navigationArrowPositionType} ${navigationArrowPosition} ${showPagination?.Desktop || showPagination?.Tablet || showPagination?.Mobile ? "has-pagination" : ""}`
    });
    const captionEnabled = {
      Mobile: !!showCaption?.Mobile,
      Tablet: !!showCaption?.Tablet,
      Desktop: !!showCaption?.Desktop
    };
    const anyCaptionEnabled = captionEnabled.Mobile || captionEnabled.Tablet || captionEnabled.Desktop;
    const navigationEnabled = {
      Mobile: !!showNavigation?.Mobile,
      Tablet: !!showNavigation?.Tablet,
      Desktop: !!showNavigation?.Desktop
    };
    const anyNavigationEnabled = navigationEnabled.Mobile || navigationEnabled.Tablet || navigationEnabled.Desktop;
    const paginationEnabled = {
      Mobile: !!showPagination?.Mobile,
      Tablet: !!showPagination?.Tablet,
      Desktop: !!showPagination?.Desktop
    };
    const anyPaginationEnabled = paginationEnabled.Mobile || paginationEnabled.Tablet || paginationEnabled.Desktop;
    const swiperSettings = JSON.stringify({
      effect: carouselEffect,
      // Responsive breakpoints for Desktop, Tablet, and Mobile
      breakpoints: {
        0: {
          slidesPerView: carouselPerColumn?.Mobile || 1,
          spaceBetween: carouselPerColumnGap?.Mobile || 0,
          speed: speed?.Mobile || 800,
          autoplay: autoplay ? {
            delay: autoplayDelay?.Mobile || 1e3
          } : false,
          navigation: { enabled: navigationEnabled.Mobile },
          pagination: { enabled: paginationEnabled.Mobile }
        },
        768: {
          slidesPerView: carouselPerColumn?.Tablet || 2,
          spaceBetween: carouselPerColumnGap?.Tablet ?? 20,
          speed: speed?.Tablet || 800,
          autoplay: autoplay ? {
            delay: autoplayDelay?.Tablet || 1e3
          } : false,
          navigation: { enabled: navigationEnabled.Tablet },
          pagination: { enabled: paginationEnabled.Tablet }
        },
        1025: {
          slidesPerView: carouselPerColumn?.Desktop || 2,
          spaceBetween: carouselPerColumnGap?.Desktop ?? 20,
          speed: speed?.Desktop || 800,
          autoplay: autoplay ? {
            delay: autoplayDelay?.Desktop || 1e3
          } : false,
          navigation: { enabled: navigationEnabled.Desktop },
          pagination: { enabled: paginationEnabled.Desktop }
        }
      },
      // Common settings
      loop: infiniteLoop,
      autoplay: autoplay ? {
        pauseOnMouseEnter: pauseOnHover,
        disableOnInteraction: false,
        stopOnLastSlide,
        reverseDirection
      } : false,
      allowTouchMove,
      mousewheel: mousewheelControl,
      keyboard: keyboardNavigation ? {
        enabled: true,
        onlyInViewport: true,
        pageUpDown: false
      } : false,
      navigation: {
        enabled: anyNavigationEnabled,
        nextEl: ".swiper-button-next",
        prevEl: ".swiper-button-prev"
      },
      pagination: {
        enabled: anyPaginationEnabled,
        el: `.${blockId} .swiper-pagination-image-slider`,
        type: paginationType,
        dynamicBullets: paginationType === "bullets" ? dynamicBullets : false,
        clickable: true
      }
    });
    return /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { ...blockProps, "data-swiper-settings": swiperSettings, children: [
      /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "swiper", role: "region", "aria-label": "Image Slider", children: [
        /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("div", { className: "swiper-wrapper", children: images.map((item) => /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("div", { className: `swiper-slide`, children: /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)(
          "div",
          {
            className: `gslider-image-slider-content-wrapper ${globalClass}`,
            ...globalID && { id: globalID },
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)(
                "div",
                {
                  className: "gslider-image-item",
                  "data-hover-effect": imageLinkHoverEffect,
                  children: [
                    enableLightbox ? /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
                      "a",
                      {
                        href: item.url,
                        "data-fslightbox": blockId,
                        "data-caption": item.caption,
                        className: "gslider-image-link",
                        children: /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
                          "img",
                          {
                            src: item.url,
                            alt: item.alt || `image ${images.indexOf(
                              item
                            ) + 1}`,
                            loading: enableLazyLoad ? "lazy" : void 0
                          }
                        )
                      }
                    ) : /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(import_jsx_runtime7.Fragment, { children: enableimageLinks && item.link ? /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
                      "a",
                      {
                        href: item.link,
                        target: imageLinkTarget,
                        rel: imageLinkRel,
                        className: "gslider-image-link",
                        children: /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
                          "img",
                          {
                            src: item.url,
                            alt: item.alt || `image ${images.indexOf(
                              item
                            ) + 1}`,
                            loading: enableLazyLoad ? "lazy" : void 0
                          }
                        )
                      }
                    ) : /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
                      "img",
                      {
                        src: item.url,
                        alt: item.alt || `image ${images.indexOf(
                          item
                        ) + 1}`,
                        loading: enableLazyLoad ? "lazy" : void 0
                      }
                    ) }),
                    showTooltip && item.tooltipText && /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("div", { className: "gslider-image-tooltip", children: item.tooltipText })
                  ]
                }
              ),
              anyCaptionEnabled && item.caption ? /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
                "div",
                {
                  className: "gslider-image-slider-caption",
                  "aria-live": "polite",
                  children: item.caption
                }
              ) : null
            ]
          }
        ) }, item.id)) }),
        anyNavigationEnabled && !navigationArrowsIconSwitcher && navigationArrowPositionType === "inside" && /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(import_jsx_runtime7.Fragment, { children: /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)(
          "div",
          {
            className: `gslider-navigation-default-icon-wrapper ${navigationArrowPositionType} ${navigationArrowPosition}`,
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
                "div",
                {
                  className: "swiper-button-prev",
                  role: "button",
                  tabIndex: 0,
                  "aria-label": "Previous slide"
                }
              ),
              /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
                "div",
                {
                  className: "swiper-button-next",
                  role: "button",
                  tabIndex: 0,
                  "aria-label": "Next slide"
                }
              )
            ]
          }
        ) }),
        anyNavigationEnabled && navigationArrowsIconSwitcher && navigationArrowPositionType === "inside" && /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)(
          "div",
          {
            className: `gslider-navigation-custom-icon-wrapper ${navigationArrowPositionType} ${navigationArrowPosition}`,
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
                "div",
                {
                  className: "swiper-button-prev",
                  role: "button",
                  tabIndex: 0,
                  "aria-label": "Previous slide",
                  children: navigationArrowsIconLeftAlign === "image" && navigationArrowsIconLeftImageUrl ? /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
                    "img",
                    {
                      src: navigationArrowsIconLeftImageUrl,
                      alt: navigationArrowsIconLeftImageAlt
                    }
                  ) : savedIcon_default(navigationArrowsIconLeft)
                }
              ),
              /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
                "div",
                {
                  className: "swiper-button-next",
                  role: "button",
                  tabIndex: 0,
                  "aria-label": "Next slide",
                  children: navigationArrowsIconRightAlign === "image" && navigationArrowsIconRightImageUrl ? /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
                    "img",
                    {
                      src: navigationArrowsIconRightImageUrl,
                      alt: navigationArrowsIconRightImageAlt
                    }
                  ) : savedIcon_default(navigationArrowsIconRight)
                }
              )
            ]
          }
        ),
        anyPaginationEnabled && paginationPositionType === "inside" && /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(import_jsx_runtime7.Fragment, { children: /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
          "div",
          {
            className: "swiper-pagination swiper-pagination-image-slider",
            "aria-label": "Carousel pagination"
          }
        ) })
      ] }),
      anyNavigationEnabled && !navigationArrowsIconSwitcher && navigationArrowPositionType === "outside" && /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(import_jsx_runtime7.Fragment, { children: /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)(
        "div",
        {
          className: `gslider-navigation-default-icon-wrapper ${navigationArrowPositionType} ${navigationArrowPosition}`,
          children: [
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
              "div",
              {
                className: "swiper-button-prev",
                role: "button",
                tabIndex: 0,
                "aria-label": "Previous slide"
              }
            ),
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
              "div",
              {
                className: "swiper-button-next",
                role: "button",
                tabIndex: 0,
                "aria-label": "Next slide"
              }
            )
          ]
        }
      ) }),
      anyNavigationEnabled && navigationArrowsIconSwitcher && navigationArrowPositionType === "outside" && /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)(
        "div",
        {
          className: `gslider-navigation-custom-icon-wrapper ${navigationArrowPositionType} ${navigationArrowPosition}`,
          children: [
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
              "div",
              {
                className: "swiper-button-prev",
                role: "button",
                tabIndex: 0,
                "aria-label": "Previous slide",
                children: navigationArrowsIconLeftAlign === "image" && navigationArrowsIconLeftImageUrl ? /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
                  "img",
                  {
                    src: navigationArrowsIconLeftImageUrl,
                    alt: navigationArrowsIconLeftImageAlt
                  }
                ) : savedIcon_default(navigationArrowsIconLeft)
              }
            ),
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
              "div",
              {
                className: "swiper-button-next",
                role: "button",
                tabIndex: 0,
                "aria-label": "Next slide",
                children: navigationArrowsIconRightAlign === "image" && navigationArrowsIconRightImageUrl ? /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
                  "img",
                  {
                    src: navigationArrowsIconRightImageUrl,
                    alt: navigationArrowsIconRightImageAlt
                  }
                ) : savedIcon_default(navigationArrowsIconRight)
              }
            )
          ]
        }
      ),
      anyPaginationEnabled && paginationPositionType === "outside" && /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(import_jsx_runtime7.Fragment, { children: /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
        "div",
        {
          className: `swiper-pagination swiper-pagination-image-slider swiper-pagination-${blockId}`,
          "aria-label": "Carousel pagination"
        }
      ) })
    ] });
  }
};
var v1_2_1_globalid = {
  attributes: attributes_default,
  supports: {
    html: false,
    anchor: false,
    align: ["wide", "full"]
  },
  save({ attributes: attributes2 }) {
    const {
      blockId,
      carouselPerColumn,
      carouselPerColumnGap,
      speed,
      autoplay,
      autoplayDelay,
      infiniteLoop,
      allowTouchMove,
      pauseOnHover,
      stopOnLastSlide,
      reverseDirection,
      carouselEffect,
      mousewheelControl,
      keyboardNavigation,
      paginationType,
      dynamicBullets,
      images,
      showCaption,
      paginationPositionType,
      showNavigation,
      showPagination,
      globalID,
      globalClass,
      navigationArrowPositionType,
      navigationArrowPosition,
      navigationArrowsIconSwitcher,
      navigationArrowsIconLeftAlign,
      navigationArrowsIconLeft,
      navigationArrowsIconLeftImageUrl,
      navigationArrowsIconLeftImageAlt,
      navigationArrowsIconRightAlign,
      navigationArrowsIconRight,
      navigationArrowsIconRightImageUrl,
      navigationArrowsIconRightImageAlt,
      enableimageLinks,
      enableLightbox,
      showTooltip,
      imageLinkTarget,
      imageLinkRel,
      imageLinkHoverEffect,
      enableLazyLoad
    } = attributes2;
    const blockProps = import_block_editor2.useBlockProps.save({
      className: `gslider-image-slider-wrapper ${blockId} ${navigationArrowPositionType} ${navigationArrowPosition} ${showPagination?.Desktop || showPagination?.Tablet || showPagination?.Mobile ? "has-pagination" : ""}`
    });
    const captionEnabled = {
      Mobile: !!showCaption?.Mobile,
      Tablet: !!showCaption?.Tablet,
      Desktop: !!showCaption?.Desktop
    };
    const anyCaptionEnabled = captionEnabled.Mobile || captionEnabled.Tablet || captionEnabled.Desktop;
    const navigationEnabled = {
      Mobile: !!showNavigation?.Mobile,
      Tablet: !!showNavigation?.Tablet,
      Desktop: !!showNavigation?.Desktop
    };
    const anyNavigationEnabled = navigationEnabled.Mobile || navigationEnabled.Tablet || navigationEnabled.Desktop;
    const paginationEnabled = {
      Mobile: !!showPagination?.Mobile,
      Tablet: !!showPagination?.Tablet,
      Desktop: !!showPagination?.Desktop
    };
    const anyPaginationEnabled = paginationEnabled.Mobile || paginationEnabled.Tablet || paginationEnabled.Desktop;
    const lightboxDevices = ["Desktop", "Tablet", "Mobile"].filter(
      (device) => enableLightbox?.[device] === true
    ).join(" ");
    const linkOnLightboxOff = enableimageLinks && lightboxDevices && lightboxDevices !== "Desktop Tablet Mobile";
    const swiperSettings = JSON.stringify({
      effect: carouselEffect,
      // Responsive breakpoints for Desktop, Tablet, and Mobile
      breakpoints: {
        0: {
          slidesPerView: carouselPerColumn?.Mobile || 1,
          spaceBetween: carouselPerColumnGap?.Mobile || 0,
          speed: speed?.Mobile || 800,
          autoplay: autoplay ? {
            delay: autoplayDelay?.Mobile || 1e3
          } : false,
          navigation: { enabled: navigationEnabled.Mobile },
          pagination: { enabled: paginationEnabled.Mobile }
        },
        768: {
          slidesPerView: carouselPerColumn?.Tablet || 2,
          spaceBetween: carouselPerColumnGap?.Tablet ?? 20,
          speed: speed?.Tablet || 800,
          autoplay: autoplay ? {
            delay: autoplayDelay?.Tablet || 1e3
          } : false,
          navigation: { enabled: navigationEnabled.Tablet },
          pagination: { enabled: paginationEnabled.Tablet }
        },
        1025: {
          slidesPerView: carouselPerColumn?.Desktop || 2,
          spaceBetween: carouselPerColumnGap?.Desktop ?? 20,
          speed: speed?.Desktop || 800,
          autoplay: autoplay ? {
            delay: autoplayDelay?.Desktop || 1e3
          } : false,
          navigation: { enabled: navigationEnabled.Desktop },
          pagination: { enabled: paginationEnabled.Desktop }
        }
      },
      // Common settings
      loop: infiniteLoop,
      autoplay: autoplay ? {
        pauseOnMouseEnter: pauseOnHover,
        disableOnInteraction: false,
        stopOnLastSlide,
        reverseDirection
      } : false,
      allowTouchMove,
      mousewheel: mousewheelControl,
      keyboard: keyboardNavigation ? {
        enabled: true,
        onlyInViewport: true,
        pageUpDown: false
      } : false,
      navigation: {
        enabled: anyNavigationEnabled,
        nextEl: ".swiper-button-next",
        prevEl: ".swiper-button-prev"
      },
      pagination: {
        enabled: anyPaginationEnabled,
        // Patterns keep blockId empty, so fall back to an unscoped selector.
        el: blockId ? `.${blockId} .swiper-pagination-image-slider` : ".swiper-pagination-image-slider",
        type: paginationType,
        dynamicBullets: paginationType === "bullets" ? dynamicBullets : false,
        clickable: true
      }
    });
    return /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)(
      "div",
      {
        ...blockProps,
        "data-swiper-settings": swiperSettings,
        ...lightboxDevices && {
          "data-slide-lightbox": lightboxDevices
        },
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "swiper", role: "region", "aria-label": "Image Slider", children: [
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("div", { className: "swiper-wrapper", children: images.map((item) => /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("div", { className: `swiper-slide`, children: /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)(
              "div",
              {
                className: `gslider-image-slider-content-wrapper ${globalClass}`,
                ...globalID && { id: globalID },
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)(
                    "div",
                    {
                      className: "gslider-image-item",
                      "data-hover-effect": imageLinkHoverEffect,
                      children: [
                        lightboxDevices ? /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
                          "a",
                          {
                            href: item.url,
                            "data-fslightbox": blockId,
                            "data-caption": item.caption,
                            className: "gslider-image-link",
                            ...linkOnLightboxOff && item.link && {
                              "data-image-link": item.link,
                              "data-image-link-target": imageLinkTarget,
                              "data-image-link-rel": imageLinkRel
                            },
                            children: /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
                              "img",
                              {
                                src: item.url,
                                alt: item.alt || `image ${images.indexOf(
                                  item
                                ) + 1}`,
                                loading: enableLazyLoad ? "lazy" : void 0
                              }
                            )
                          }
                        ) : /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(import_jsx_runtime7.Fragment, { children: enableimageLinks && item.link ? /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
                          "a",
                          {
                            href: item.link,
                            target: imageLinkTarget,
                            rel: imageLinkRel,
                            className: "gslider-image-link",
                            children: /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
                              "img",
                              {
                                src: item.url,
                                alt: item.alt || `image ${images.indexOf(
                                  item
                                ) + 1}`,
                                loading: enableLazyLoad ? "lazy" : void 0
                              }
                            )
                          }
                        ) : /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
                          "img",
                          {
                            src: item.url,
                            alt: item.alt || `image ${images.indexOf(
                              item
                            ) + 1}`,
                            loading: enableLazyLoad ? "lazy" : void 0
                          }
                        ) }),
                        showTooltip && item.tooltipText && /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("div", { className: "gslider-image-tooltip", children: item.tooltipText })
                      ]
                    }
                  ),
                  anyCaptionEnabled && item.caption ? /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
                    "div",
                    {
                      className: "gslider-image-slider-caption",
                      "aria-live": "polite",
                      children: item.caption
                    }
                  ) : null
                ]
              }
            ) }, item.id)) }),
            anyNavigationEnabled && !navigationArrowsIconSwitcher && navigationArrowPositionType === "inside" && /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(import_jsx_runtime7.Fragment, { children: /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)(
              "div",
              {
                className: `gslider-navigation-default-icon-wrapper ${navigationArrowPositionType} ${navigationArrowPosition}`,
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
                    "div",
                    {
                      className: "swiper-button-prev",
                      role: "button",
                      tabIndex: 0,
                      "aria-label": "Previous slide"
                    }
                  ),
                  /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
                    "div",
                    {
                      className: "swiper-button-next",
                      role: "button",
                      tabIndex: 0,
                      "aria-label": "Next slide"
                    }
                  )
                ]
              }
            ) }),
            anyNavigationEnabled && navigationArrowsIconSwitcher && navigationArrowPositionType === "inside" && /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)(
              "div",
              {
                className: `gslider-navigation-custom-icon-wrapper ${navigationArrowPositionType} ${navigationArrowPosition}`,
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
                    "div",
                    {
                      className: "swiper-button-prev",
                      role: "button",
                      tabIndex: 0,
                      "aria-label": "Previous slide",
                      children: navigationArrowsIconLeftAlign === "image" && navigationArrowsIconLeftImageUrl ? /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
                        "img",
                        {
                          src: navigationArrowsIconLeftImageUrl,
                          alt: navigationArrowsIconLeftImageAlt
                        }
                      ) : savedIcon_default(navigationArrowsIconLeft)
                    }
                  ),
                  /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
                    "div",
                    {
                      className: "swiper-button-next",
                      role: "button",
                      tabIndex: 0,
                      "aria-label": "Next slide",
                      children: navigationArrowsIconRightAlign === "image" && navigationArrowsIconRightImageUrl ? /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
                        "img",
                        {
                          src: navigationArrowsIconRightImageUrl,
                          alt: navigationArrowsIconRightImageAlt
                        }
                      ) : savedIcon_default(navigationArrowsIconRight)
                    }
                  )
                ]
              }
            ),
            anyPaginationEnabled && paginationPositionType === "inside" && /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(import_jsx_runtime7.Fragment, { children: /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
              "div",
              {
                className: "swiper-pagination swiper-pagination-image-slider",
                "aria-label": "Carousel pagination"
              }
            ) })
          ] }),
          anyNavigationEnabled && !navigationArrowsIconSwitcher && navigationArrowPositionType === "outside" && /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(import_jsx_runtime7.Fragment, { children: /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)(
            "div",
            {
              className: `gslider-navigation-default-icon-wrapper ${navigationArrowPositionType} ${navigationArrowPosition}`,
              children: [
                /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
                  "div",
                  {
                    className: "swiper-button-prev",
                    role: "button",
                    tabIndex: 0,
                    "aria-label": "Previous slide"
                  }
                ),
                /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
                  "div",
                  {
                    className: "swiper-button-next",
                    role: "button",
                    tabIndex: 0,
                    "aria-label": "Next slide"
                  }
                )
              ]
            }
          ) }),
          anyNavigationEnabled && navigationArrowsIconSwitcher && navigationArrowPositionType === "outside" && /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)(
            "div",
            {
              className: `gslider-navigation-custom-icon-wrapper ${navigationArrowPositionType} ${navigationArrowPosition}`,
              children: [
                /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
                  "div",
                  {
                    className: "swiper-button-prev",
                    role: "button",
                    tabIndex: 0,
                    "aria-label": "Previous slide",
                    children: navigationArrowsIconLeftAlign === "image" && navigationArrowsIconLeftImageUrl ? /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
                      "img",
                      {
                        src: navigationArrowsIconLeftImageUrl,
                        alt: navigationArrowsIconLeftImageAlt
                      }
                    ) : savedIcon_default(navigationArrowsIconLeft)
                  }
                ),
                /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
                  "div",
                  {
                    className: "swiper-button-next",
                    role: "button",
                    tabIndex: 0,
                    "aria-label": "Next slide",
                    children: navigationArrowsIconRightAlign === "image" && navigationArrowsIconRightImageUrl ? /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
                      "img",
                      {
                        src: navigationArrowsIconRightImageUrl,
                        alt: navigationArrowsIconRightImageAlt
                      }
                    ) : savedIcon_default(navigationArrowsIconRight)
                  }
                )
              ]
            }
          ),
          anyPaginationEnabled && paginationPositionType === "outside" && /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(import_jsx_runtime7.Fragment, { children: /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
            "div",
            {
              className: `swiper-pagination swiper-pagination-image-slider${blockId ? ` swiper-pagination-${blockId}` : ""}`,
              "aria-label": "Carousel pagination"
            }
          ) })
        ]
      }
    );
  }
};
var versions = [v1_2_1_globalid, v1_2_1, v1_2_0, v1_1_7, v1_1_6, v1_1_5];
var current = {
  apiVersion: block_default.apiVersion,
  supports: block_default.supports,
  attributes: attributes_default,
  save: Save
};
var withIconless = withIconlessVersions(versions, current);
var iconless = withIconless.slice(versions.length);
var withFiltered = [
  ...withIconless,
  ...withoutAttributes(iconless, [["tabIndex"]])
];
var deprecated_default = [
  ...withFiltered,
  ...withNoopener([current, ...withFiltered])
];

// ../../src/blocks/image-slider/image-slider-entry.js
var presets = [];
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  attributes,
  deprecated,
  meta,
  presets,
  save,
  styling
});
