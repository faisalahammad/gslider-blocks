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

// ../../src/blocks/product-carousel/product-carousel-entry.js
var product_carousel_entry_exports = {};
__export(product_carousel_entry_exports, {
  attributes: () => attributes_default,
  deprecated: () => deprecated_default,
  meta: () => block_default,
  presets: () => PRODUCT_CAROUSEL_PRESETS,
  save: () => save,
  styling: () => styling_default
});
module.exports = __toCommonJS(product_carousel_entry_exports);

// ../../src/blocks/product-carousel/block.json
var block_default = {
  $schema: "https://schemas.wp.org/trunk/block.json",
  apiVersion: 3,
  name: "gslider-blocks/product-carousel",
  version: "1.2.5",
  title: "Product Carousel",
  category: "gslider-blocks",
  description: "Show WooCommerce products in a carousel: the latest, featured, on sale, from a category or tag, or picked by hand.",
  keywords: [
    "product",
    "products",
    "woocommerce",
    "shop",
    "carousel",
    "slider",
    "product carousel"
  ],
  example: {
    attributes: {
      preview: true
    },
    viewportWidth: 800
  },
  supports: {
    html: false,
    anchor: false,
    customClassName: false,
    align: ["wide", "full"]
  },
  usesContext: ["postId", "postType"],
  textdomain: "gslider-blocks",
  editorScript: ["file:./index.js", "gslider-blocks-swiper-script"],
  editorStyle: ["file:./index.css", "gslider-blocks-swiper-style"],
  style: ["file:./style-index.css", "gslider-blocks-swiper-style"],
  viewScript: ["file:./view.js", "gslider-blocks-swiper-script"],
  render: "file:./render.php"
};

// ../../src/carousel/attributes/carouselAttributes.ts
var carouselAttributes = {
  /** Start Carousel Settings */
  carouselPerColumn: {
    type: "object",
    default: {
      Desktop: 3,
      Tablet: 2,
      Mobile: 1
    }
  },
  carouselPerColumnGap: {
    type: "object",
    default: {
      Desktop: 10,
      Tablet: 10,
      Mobile: 10
    }
  },
  /* Rows per device, 1 to 3, filled column by column (Swiper's grid). */
  carouselRows: {
    type: "object",
    default: {
      Desktop: 1,
      Tablet: 1,
      Mobile: 1
    }
  },
  /* The carousel follows the height of the slides in view (Swiper's autoHeight). */
  adaptiveHeight: {
    type: "boolean",
    default: false
  },
  /* Slides one arrow press moves per device; 0 moves a full page. */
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
  enableLazyLoad: {
    type: "boolean",
    default: false
  },
  autoplayDelay: {
    type: "object",
    default: {
      Desktop: 5e3,
      Tablet: 5e3,
      Mobile: 5e3
    }
  },
  infiniteLoop: {
    type: "boolean",
    default: true
  },
  allowTouchMove: {
    type: "boolean",
    default: true
  },
  pauseOnHover: {
    type: "boolean",
    default: true
  },
  stopOnLastSlide: {
    type: "boolean",
    default: false
  },
  reverseDirection: {
    type: "boolean",
    default: false
  },
  /** Keep the active slide in the middle of the view. */
  centeredSlides: {
    type: "boolean",
    default: false
  },
  /** Scroll freely instead of snapping to a slide. */
  freeMode: {
    type: "boolean",
    default: false
  },
  carouselEffect: {
    type: "string",
    default: "slide"
  },
  carouselDirection: {
    type: "string",
    default: "horizontal"
  },
  carouselVerticalHeight: {
    type: "object",
    default: {
      Desktop: "",
      Tablet: "",
      Mobile: ""
    }
  },
  mousewheelControl: {
    type: "boolean",
    default: false
  },
  keyboardNavigation: {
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
  carouselMode: {
    type: "string",
    default: "carousel"
  },
  marqueeSpeed: {
    type: "number",
    default: 6e3
  },
  marqueePauseOnHover: {
    type: "boolean",
    default: true
  },
  showAutoplayProgress: {
    type: "boolean",
    default: false
  },
  showPlayPause: {
    type: "boolean",
    default: true
  },
  showThumbsNav: {
    type: "boolean",
    default: false
  },
  thumbStripSize: {
    type: "string",
    default: "small"
  },
  autoplayProgressPosition: {
    type: "string",
    default: "top"
  },
  autoplayProgressColor: {
    type: "string",
    default: "#007cba"
  },
  autoplayProgressHeight: {
    type: "number",
    default: 4
  },
  desktopGridColumns: {
    type: "number",
    default: 3
  },
  desktopGridGap: {
    type: "number",
    default: 24
  },
  /** End Carousel Settings */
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
  navigationArrowsIconLeftHtml: {
    type: "string",
    default: ""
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
  navigationArrowsIconRightHtml: {
    type: "string",
    default: ""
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
    default: "50px 50px 50px 50px"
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
    default: "50px 50px 50px 50px"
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
    default: "50px 50px 50px 50px"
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
    default: "outside"
  },
  /** `always`, or `hover`: the arrows show on hover and keyboard focus. */
  navigationArrowVisibility: {
    type: "string",
    default: "always"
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
  // Arrow width plus a gap, so outside arrows never sit on the cards.
  navigationArrowPositionOutsidePadding: {
    type: "object",
    default: {
      Desktop: "56",
      Tablet: "56",
      Mobile: "40"
    }
  },
  navigationArrowPositionOutsidePaddingUnits: {
    type: "object",
    default: {
      Desktop: "px",
      Tablet: "px",
      Mobile: "px"
    }
  },
  /** End Navigation Arrow Position */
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
      Desktop: "",
      Tablet: "",
      Mobile: ""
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
      Desktop: "",
      Tablet: "",
      Mobile: ""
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
    default: "50px 50px 50px 50px"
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
    default: "50px 50px 50px 50px"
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
    default: "50px 50px 50px 50px"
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
var carouselAttributes_default = carouselAttributes;

// ../../src/carousel/attributes/globalAttributes.ts
var globalAttributes = {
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
  },
  /** End Global Border */
  /** Start Global Custom CSS */
  globalCustomCSS: {
    type: "string",
    default: ""
  },
  /** End Global Custom CSS */
  /** Start SEO & Structured Data */
  enableSchemaMarkup: {
    type: "boolean",
    default: true
  }
  /** End SEO & Structured Data */
};
var globalAttributes_default = globalAttributes;

// ../../src/blocks/product-carousel/attributes/queryAttributes.ts
var queryAttributes = {
  /** latest, featured, on_sale, best_selling, top_rated, related, upsells, cross_sells, category, tag, brand, taxonomy, picked, sku or recently_viewed. */
  productSource: {
    type: "string",
    default: "latest"
  },
  productsPerPage: {
    type: "object",
    default: {
      Desktop: 6,
      Tablet: 6,
      Mobile: 6
    }
  },
  offset: {
    type: "object",
    default: {
      Desktop: 0,
      Tablet: 0,
      Mobile: 0
    }
  },
  /** date, title, rand, price, popularity, rating, comment_count, modified, slug, menu_order, id or meta_value_num. */
  orderBy: {
    type: "string",
    default: "date"
  },
  /** Numeric custom field of the meta_value_num order; a protected key is not read. */
  orderMetaKey: {
    type: "string",
    default: ""
  },
  /** Featured products first, then the chosen order. */
  featuredFirst: {
    type: "boolean",
    default: false
  },
  order: {
    type: "string",
    default: "desc"
  },
  productCategories: {
    type: "array",
    default: []
  },
  productTags: {
    type: "array",
    default: []
  },
  /** Comma-separated product IDs, shown in this order. */
  includeProducts: {
    type: "string",
    default: ""
  },
  /** Comma-separated SKUs of the sku source, shown in this order. */
  productSkus: {
    type: "string",
    default: ""
  },
  hideOutOfStock: {
    type: "boolean",
    default: false
  },
  /** all, only (featured only) or exclude (not featured); not for the featured source or picks. */
  featuredFilter: {
    type: "string",
    default: "all"
  },
  /** all (every term filter must match) or any (one of them is enough). */
  filterRelation: {
    type: "string",
    default: "all"
  },
  /** Lowest and highest price in the store currency; empty for no limit. */
  priceMin: {
    type: "string",
    default: ""
  },
  priceMax: {
    type: "string",
    default: ""
  },
  /** include, only (free products only) or exclude (no free products). */
  freeProducts: {
    type: "string",
    default: "include"
  },
  /** Stock statuses to show: instock, outofstock, onbackorder; empty shows every status. */
  stockStatuses: {
    type: "array",
    default: []
  },
  /** Only products with low stock, at or under the store's threshold. */
  lowStockOnly: {
    type: "boolean",
    default: false
  },
  /** Only products with an image; picked products stay as picked. */
  onlyWithImage: {
    type: "boolean",
    default: false
  },
  /** Products whose name, description or SKU has this text; picks stay as picked. */
  productKeyword: {
    type: "string",
    default: ""
  },
  /** any, dates (publishedAfter to publishedBefore) or last_days (publishedLastDays). */
  publishedRange: {
    type: "string",
    default: "any"
  },
  /** Y-m-d, in the site's timezone; empty for no start. */
  publishedAfter: {
    type: "string",
    default: ""
  },
  /** Y-m-d, in the site's timezone; empty for no end. */
  publishedBefore: {
    type: "string",
    default: ""
  },
  publishedLastDays: {
    type: "number",
    default: 30
  },
  /** Category IDs left out of every source; exclusions win over inclusions. */
  excludeCategories: {
    type: "array",
    default: []
  },
  /** Tag IDs left out of every source. */
  excludeTags: {
    type: "array",
    default: []
  },
  /** Comma-separated product IDs that never show, in any source. */
  excludeProducts: {
    type: "string",
    default: ""
  },
  /** Product type slugs left out (unchecked); other plugins' types stay unless listed. Picks stay as picked. */
  hiddenProductTypes: {
    type: "array",
    default: []
  },
  /** all, only or exclude downloadable products (the product's own setting). */
  downloadableFilter: {
    type: "string",
    default: "all"
  },
  /** all, only or exclude virtual products (the product's own setting). */
  virtualFilter: {
    type: "string",
    default: "all"
  },
  /** User IDs; products created by them, or all but theirs. Picks stay as picked. */
  productAuthors: {
    type: "array",
    default: []
  },
  /** include or exclude the chosen authors. */
  productAuthorFilter: {
    type: "string",
    default: "include"
  },
  /** Custom field key; a protected key (starting with _) is not read. */
  productMetaKey: {
    type: "string",
    default: ""
  },
  productMetaValue: {
    type: "string",
    default: ""
  },
  /** =, !=, >, >=, <, <=, LIKE, NOT LIKE, EXISTS or NOT EXISTS; numbers compare as numbers. */
  productMetaCompare: {
    type: "string",
    default: "="
  },
  /** all, on_sale (on sale only) or not_on_sale; narrows every source but On Sale. */
  saleFilter: {
    type: "string",
    default: "all"
  },
  /** off, variations (a card per variation) or both (the product, then its variations). */
  variationCards: {
    type: "string",
    default: "off"
  },
  /** Product whose related products, upsells or cross-sells show; 0 is the product of the page. */
  relatedProduct: {
    type: "number",
    default: 0
  },
  /** What those sources show without a product: none or a source that needs no choice. */
  relatedFallback: {
    type: "string",
    default: "none"
  },
  /** Global product attribute taxonomy that narrows the products, such as pa_color; empty for none. */
  productAttribute: {
    type: "string",
    default: ""
  },
  /** Term IDs of that attribute; with none chosen the attribute does not filter. */
  productAttributeTerms: {
    type: "array",
    default: []
  },
  /** any or all of the chosen terms. */
  productAttributeMatch: {
    type: "string",
    default: "any"
  },
  /** product_brand term IDs: the brand source, or a filter on any source. */
  productBrands: {
    type: "array",
    default: []
  },
  /** Another public product taxonomy, registered by a plugin or the theme; empty for none. */
  productTaxonomy: {
    type: "string",
    default: ""
  },
  /** Term IDs of that taxonomy: the taxonomy source, or a filter on any source. */
  productTaxonomyTerms: {
    type: "array",
    default: []
  }
};
var queryAttributes_default = queryAttributes;

// ../../src/blocks/product-carousel/attributes/carouselLayoutAttributes.ts
var carouselLayoutAttributes = {
  // Phones swipe and use the bullets, so arrows are off there by default.
  showNavigation: {
    type: "object",
    default: {
      Desktop: true,
      Tablet: true,
      Mobile: false
    }
  },
  showPagination: {
    type: "object",
    default: {
      Desktop: true,
      Tablet: true,
      Mobile: true
    }
  },
  paginationPositionType: {
    type: "string",
    default: "outside"
  },
  /** Name of the carousel region for screen readers; empty: named by the source. */
  carouselLabel: {
    type: "string",
    default: ""
  },
  /**
   * Transition time in ms, per device. Declared here, after the shared
   * carousel attributes, so the Product Carousel has its own default.
   */
  speed: {
    type: "object",
    default: {
      Desktop: 500,
      Tablet: 500,
      Mobile: 500
    }
  },
  /** Show a quarter of the next product, per device. Off: whole cards show. On phones by default, so the row reads as a row. */
  peekNextProduct: {
    type: "object",
    default: {
      Desktop: false,
      Tablet: false,
      Mobile: true
    }
  },
  /** In the desktop grid of the Mosaic preset, the first product takes two columns and two rows. */
  largeFirstProduct: {
    type: "boolean",
    default: false
  },
  /**
   * The block is in the first screen of the page: the images of its first
   * view load at once with a high priority. Off: they load lazily.
   */
  aboveTheFold: {
    type: "boolean",
    default: false
  },
  /** Printed when no product matches. Empty: nothing prints. */
  noProductsMessage: {
    type: "string",
    default: ""
  }
};
var carouselLayoutAttributes_default = carouselLayoutAttributes;

// ../../src/blocks/product-carousel/content-order.ts
var DEFAULT_PRODUCT_ELEMENT_ORDER = [
  "terms",
  "name",
  "description",
  "rating",
  "price",
  "meta",
  "stock",
  "button"
];

// ../../src/blocks/product-carousel/attributes/elementAttributes.ts
var elementAttributes = {
  /** Show / hide per device */
  showProductImage: {
    type: "object",
    default: { Desktop: true, Tablet: true, Mobile: true }
  },
  showProductName: {
    type: "object",
    default: { Desktop: true, Tablet: true, Mobile: true }
  },
  showProductPrice: {
    type: "object",
    default: { Desktop: true, Tablet: true, Mobile: true }
  },
  showSaleBadge: {
    type: "object",
    default: { Desktop: true, Tablet: true, Mobile: true }
  },
  showAddToCart: {
    type: "object",
    default: { Desktop: true, Tablet: true, Mobile: true }
  },
  showProductRating: {
    type: "object",
    default: { Desktop: true, Tablet: true, Mobile: true }
  },
  showStockLabel: {
    type: "object",
    default: { Desktop: false, Tablet: false, Mobile: false }
  },
  showStockBar: {
    type: "object",
    default: { Desktop: false, Tablet: false, Mobile: false }
  },
  showOutOfStockBadge: {
    type: "object",
    default: { Desktop: true, Tablet: true, Mobile: true }
  },
  showCategoryLabel: {
    type: "object",
    default: { Desktop: false, Tablet: false, Mobile: false }
  },
  showTagLabel: {
    type: "object",
    default: { Desktop: false, Tablet: false, Mobile: false }
  },
  showProductDescription: {
    type: "object",
    default: { Desktop: false, Tablet: false, Mobile: false }
  },
  showProductSku: {
    type: "object",
    default: { Desktop: false, Tablet: false, Mobile: false }
  },
  showProductBrand: {
    type: "object",
    default: { Desktop: false, Tablet: false, Mobile: false }
  },
  showProductWeight: {
    type: "object",
    default: { Desktop: false, Tablet: false, Mobile: false }
  },
  showProductDimensions: {
    type: "object",
    default: { Desktop: false, Tablet: false, Mobile: false }
  },
  showCustomField: {
    type: "object",
    default: { Desktop: false, Tablet: false, Mobile: false }
  },
  showShareButton: {
    type: "object",
    default: { Desktop: false, Tablet: false, Mobile: false }
  },
  showQuantity: {
    type: "object",
    default: { Desktop: false, Tablet: false, Mobile: false }
  },
  showVariations: {
    type: "object",
    default: { Desktop: false, Tablet: false, Mobile: false }
  },
  showBuyNow: {
    type: "object",
    default: { Desktop: false, Tablet: false, Mobile: false }
  },
  showQuickView: {
    type: "object",
    default: { Desktop: false, Tablet: false, Mobile: false }
  },
  showSaleCountdown: {
    type: "object",
    default: { Desktop: false, Tablet: false, Mobile: false }
  },
  /**
   * Image: a registered size, an aspect ratio with cover or contain (and a
   * background behind contained images), a height, radius and border per
   * device, and a placeholder for products without an image.
   */
  productImageSize: { type: "string", default: "woocommerce_thumbnail" },
  productImageRatio: { type: "string", default: "original" },
  productImageFit: { type: "string", default: "cover" },
  productImageBackground: { type: "string", default: "" },
  productImageHeight: {
    type: "object",
    default: { Desktop: "", Tablet: "", Mobile: "" }
  },
  productImageBorder: { type: "string", default: "none" },
  productImageBorderColorSwitcher: { type: "string", default: "normal" },
  productImageBorderColor: { type: "string", default: "" },
  productImageBorderHoverColor: { type: "string", default: "" },
  productImageBorderUnits: {
    type: "object",
    default: { Desktop: "px", Tablet: "px", Mobile: "px" }
  },
  productImageBorderDesktop: {
    type: "object",
    default: { top: "", right: "", bottom: "", left: "" }
  },
  productImageBorderDesktopCssStyle: { type: "string", default: "" },
  productImageBorderTablet: {
    type: "object",
    default: { top: "", right: "", bottom: "", left: "" }
  },
  productImageBorderTabletCssStyle: { type: "string", default: "" },
  productImageBorderMobile: {
    type: "object",
    default: { top: "", right: "", bottom: "", left: "" }
  },
  productImageBorderMobileCssStyle: { type: "string", default: "" },
  productImageBorderLink: { type: "boolean", default: true },
  productImageBorderRadiusUnits: {
    type: "object",
    default: { Desktop: "px", Tablet: "px", Mobile: "px" }
  },
  productImageBorderRadiusDesktop: {
    type: "object",
    default: { top: "", right: "", bottom: "", left: "" }
  },
  productImageBorderRadiusDesktopCssStyle: { type: "string", default: "" },
  productImageBorderRadiusTablet: {
    type: "object",
    default: { top: "", right: "", bottom: "", left: "" }
  },
  productImageBorderRadiusTabletCssStyle: { type: "string", default: "" },
  productImageBorderRadiusMobile: {
    type: "object",
    default: { top: "", right: "", bottom: "", left: "" }
  },
  productImageBorderRadiusMobileCssStyle: { type: "string", default: "" },
  productImageBorderRadiusLink: { type: "boolean", default: true },
  productPlaceholderId: { type: "number", default: 0 },
  productPlaceholderUrl: { type: "string", default: "" },
  /**
   * Image hover effect (none, zoom in, zoom out, fade) and colour mode
   * (normal, grayscale, grayscale until hover, colour until hover, tint).
   */
  imageHoverZoom: { type: "string", default: "none" },
  /* The image opens the product image and its gallery in a lightbox. */
  imageLightbox: { type: "boolean", default: false },
  /* Product custom field with a YouTube or Vimeo link or a media library
     video (its ID or URL); a play button over the image loads it on click. */
  productVideoKey: { type: "string", default: "" },
  imageColorMode: { type: "string", default: "normal" },
  imageTintColor: { type: "string", default: "rgba(0, 0, 0, 0.3)" },
  /** The first gallery image on hover and keyboard focus: none, fade, slide, zoom or flip */
  imageHoverEffect: { type: "string", default: "none" },
  /** Card: the block's own card, or the theme's shop card (WooCommerce's loop template) */
  cardSource: { type: "string", default: "gslider" },
  /** Card layout */
  equalHeight: { type: "boolean", default: true },
  /** A click anywhere on the card opens the product; the button stays its own control */
  wholeCardLink: { type: "boolean", default: false },
  /** Devices the whole block is hidden on, with CSS at the plugin breakpoints */
  hideOnDevice: {
    type: "object",
    default: { Desktop: false, Tablet: false, Mobile: false }
  },
  productTextAlign: {
    type: "object",
    default: { Desktop: "", Tablet: "", Mobile: "" }
  },
  /* The cards take these four background colours in turn; an empty one keeps
     the card's own background. */
  cardColors: { type: "boolean", default: false },
  cardColorOne: { type: "string", default: "" },
  cardColorTwo: { type: "string", default: "" },
  cardColorThree: { type: "string", default: "" },
  cardColorFour: { type: "string", default: "" },
  /* Where the name, price and button sit: below, above, left of, right of
     or over the image. */
  contentPosition: {
    type: "object",
    default: { Desktop: "below", Tablet: "below", Mobile: "below" }
  },
  /* What the content sits on over the image: `caption`, a rounded panel, or
     `fade`, the card colour fading into the photo. */
  contentOverStyle: { type: "string", default: "caption" },
  /* The buttons sit over the bottom of the image and show on hover and
     keyboard focus (always on touch screens); content below the image only. */
  actionsOverImage: {
    type: "object",
    default: { Desktop: false, Tablet: false, Mobile: false }
  },
  /* How the buttons over the image appear: `fade` in, or `slide` up from
     the bottom of the image. */
  actionsOverImageMotion: { type: "string", default: "fade" },
  /* What the buttons over the image sit on: a `panel` in the card colour,
     or `floating` on the photo itself, with a margin around them. */
  actionsOverImageStyle: { type: "string", default: "panel" },
  /* Full-width buttons, per device: in the card each part of the buttons
     row takes a line across the card; over the image the buttons fill its
     bottom edge as one bar. On phones by default, for the thumb. */
  actionsFullWidth: {
    type: "object",
    default: { Desktop: false, Tablet: false, Mobile: true }
  },
  /* Order of the parts of the card body (content-order.ts). */
  cardElementOrder: {
    type: "array",
    default: [...DEFAULT_PRODUCT_ELEMENT_ORDER]
  },
  /** Card */
  productCardPaddingUnits: {
    type: "object",
    default: { Desktop: "px", Tablet: "px", Mobile: "px" }
  },
  productCardPaddingDesktop: {
    type: "object",
    default: { top: "", right: "", bottom: "", left: "" }
  },
  productCardPaddingDesktopCssStyle: { type: "string", default: "" },
  productCardPaddingTablet: {
    type: "object",
    default: { top: "", right: "", bottom: "", left: "" }
  },
  productCardPaddingTabletCssStyle: { type: "string", default: "" },
  productCardPaddingMobile: {
    type: "object",
    default: { top: "", right: "", bottom: "", left: "" }
  },
  productCardPaddingMobileCssStyle: { type: "string", default: "" },
  productCardPaddingLink: { type: "boolean", default: true },
  productCardNormalBackgroundType: { type: "string", default: "classic" },
  productCardNormalClassicColor: { type: "string", default: "" },
  productCardNormalGradientColor: { type: "string", default: "" },
  productCardNormalCustomGradientSwitcher: {
    type: "boolean",
    default: false
  },
  productCardNormalCustomGradientInputValue: { type: "string", default: "" },
  productCardHoverBackgroundType: { type: "string", default: "classic" },
  productCardHoverClassicColor: { type: "string", default: "" },
  productCardHoverGradientColor: { type: "string", default: "" },
  productCardHoverCustomGradientSwitcher: { type: "boolean", default: false },
  productCardHoverCustomGradientInputValue: { type: "string", default: "" },
  productCardBorder: { type: "string", default: "none" },
  productCardBorderColorSwitcher: { type: "string", default: "normal" },
  productCardBorderColor: { type: "string", default: "" },
  productCardBorderHoverColor: { type: "string", default: "" },
  productCardBorderUnits: {
    type: "object",
    default: { Desktop: "px", Tablet: "px", Mobile: "px" }
  },
  productCardBorderDesktop: {
    type: "object",
    default: { top: "", right: "", bottom: "", left: "" }
  },
  productCardBorderDesktopCssStyle: { type: "string", default: "" },
  productCardBorderTablet: {
    type: "object",
    default: { top: "", right: "", bottom: "", left: "" }
  },
  productCardBorderTabletCssStyle: { type: "string", default: "" },
  productCardBorderMobile: {
    type: "object",
    default: { top: "", right: "", bottom: "", left: "" }
  },
  productCardBorderMobileCssStyle: { type: "string", default: "" },
  productCardBorderLink: { type: "boolean", default: true },
  productCardBorderRadiusUnits: {
    type: "object",
    default: { Desktop: "px", Tablet: "px", Mobile: "px" }
  },
  productCardBorderRadiusDesktop: {
    type: "object",
    default: { top: "", right: "", bottom: "", left: "" }
  },
  productCardBorderRadiusDesktopCssStyle: { type: "string", default: "" },
  productCardBorderRadiusTablet: {
    type: "object",
    default: { top: "", right: "", bottom: "", left: "" }
  },
  productCardBorderRadiusTabletCssStyle: { type: "string", default: "" },
  productCardBorderRadiusMobile: {
    type: "object",
    default: { top: "", right: "", bottom: "", left: "" }
  },
  productCardBorderRadiusMobileCssStyle: { type: "string", default: "" },
  productCardBorderRadiusLink: { type: "boolean", default: true },
  productCardBoxShadowValuesSwitcher: { type: "string", default: "normal" },
  productCardBoxShadowValues: { type: "array", default: [] },
  productCardBoxShadowCssValue: { type: "string", default: "" },
  productCardBoxShadowHoverValues: { type: "array", default: [] },
  productCardBoxShadowHoverCssValue: { type: "string", default: "" },
  /** Category and tag labels above the name */
  categoryLabelMax: {
    type: "object",
    default: { Desktop: 2, Tablet: 2, Mobile: 2 }
  },
  tagLabelMax: {
    type: "object",
    default: { Desktop: 2, Tablet: 2, Mobile: 2 }
  },
  termLabelLink: { type: "boolean", default: true },
  termLabelFontFamily: { type: "string", default: "" },
  termLabelFontSize: {
    type: "object",
    default: { Desktop: "", Tablet: "", Mobile: "" }
  },
  termLabelFontSizeUnits: {
    type: "object",
    default: { Desktop: "px", Tablet: "px", Mobile: "px" }
  },
  termLabelFontWeight: { type: "string", default: "" },
  termLabelFontStyle: { type: "string", default: "" },
  termLabelTextTransform: { type: "string", default: "" },
  termLabelTextDecoration: { type: "string", default: "" },
  termLabelLineHeight: {
    type: "object",
    default: { Desktop: "", Tablet: "", Mobile: "" }
  },
  termLabelLineHeightUnits: {
    type: "object",
    default: { Desktop: "px", Tablet: "px", Mobile: "px" }
  },
  termLabelLetterSpacing: {
    type: "object",
    default: { Desktop: "", Tablet: "", Mobile: "" }
  },
  termLabelLetterSpacingUnits: {
    type: "object",
    default: { Desktop: "px", Tablet: "px", Mobile: "px" }
  },
  termLabelWordSpacing: {
    type: "object",
    default: { Desktop: "", Tablet: "", Mobile: "" }
  },
  termLabelWordSpacingUnits: {
    type: "object",
    default: { Desktop: "px", Tablet: "px", Mobile: "px" }
  },
  termLabelColorSwitcher: { type: "string", default: "normal" },
  termLabelColor: { type: "string", default: "" },
  termLabelColorHover: { type: "string", default: "" },
  /** Name: its tag, and a limit by lines (clamped), words or characters */
  productNameTag: { type: "string", default: "h3" },
  productNameLimitType: { type: "string", default: "lines" },
  productNameLimit: {
    type: "object",
    default: { Desktop: 2, Tablet: 2, Mobile: 2 }
  },
  /** Name */
  productNameFontFamily: { type: "string", default: "" },
  productNameFontSize: {
    type: "object",
    default: { Desktop: "", Tablet: "", Mobile: "" }
  },
  productNameFontSizeUnits: {
    type: "object",
    default: { Desktop: "px", Tablet: "px", Mobile: "px" }
  },
  productNameFontWeight: { type: "string", default: "" },
  productNameFontStyle: { type: "string", default: "" },
  productNameTextTransform: { type: "string", default: "" },
  productNameTextDecoration: { type: "string", default: "" },
  productNameLineHeight: {
    type: "object",
    default: { Desktop: "", Tablet: "", Mobile: "" }
  },
  productNameLineHeightUnits: {
    type: "object",
    default: { Desktop: "px", Tablet: "px", Mobile: "px" }
  },
  productNameLetterSpacing: {
    type: "object",
    default: { Desktop: "", Tablet: "", Mobile: "" }
  },
  productNameLetterSpacingUnits: {
    type: "object",
    default: { Desktop: "px", Tablet: "px", Mobile: "px" }
  },
  productNameWordSpacing: {
    type: "object",
    default: { Desktop: "", Tablet: "", Mobile: "" }
  },
  productNameWordSpacingUnits: {
    type: "object",
    default: { Desktop: "px", Tablet: "px", Mobile: "px" }
  },
  productNameColorSwitcher: { type: "string", default: "normal" },
  productNameColor: { type: "string", default: "" },
  productNameColorHover: { type: "string", default: "" },
  /**
   * Description under the name: the short description (or the start of the
   * full one) or the full description, cut to words or characters on the
   * server, or clamped to lines by the styles. "Read more" links the product.
   */
  productDescriptionSource: { type: "string", default: "short" },
  productDescriptionLimitType: { type: "string", default: "words" },
  productDescriptionLimit: {
    type: "object",
    default: { Desktop: 20, Tablet: 20, Mobile: 20 }
  },
  productDescriptionFontFamily: { type: "string", default: "" },
  productDescriptionFontSize: {
    type: "object",
    default: { Desktop: "", Tablet: "", Mobile: "" }
  },
  productDescriptionFontSizeUnits: {
    type: "object",
    default: { Desktop: "px", Tablet: "px", Mobile: "px" }
  },
  productDescriptionFontWeight: { type: "string", default: "" },
  productDescriptionFontStyle: { type: "string", default: "" },
  productDescriptionTextTransform: { type: "string", default: "" },
  productDescriptionTextDecoration: { type: "string", default: "" },
  productDescriptionLineHeight: {
    type: "object",
    default: { Desktop: "", Tablet: "", Mobile: "" }
  },
  productDescriptionLineHeightUnits: {
    type: "object",
    default: { Desktop: "px", Tablet: "px", Mobile: "px" }
  },
  productDescriptionLetterSpacing: {
    type: "object",
    default: { Desktop: "", Tablet: "", Mobile: "" }
  },
  productDescriptionLetterSpacingUnits: {
    type: "object",
    default: { Desktop: "px", Tablet: "px", Mobile: "px" }
  },
  productDescriptionWordSpacing: {
    type: "object",
    default: { Desktop: "", Tablet: "", Mobile: "" }
  },
  productDescriptionWordSpacingUnits: {
    type: "object",
    default: { Desktop: "px", Tablet: "px", Mobile: "px" }
  },
  productDescriptionColor: { type: "string", default: "" },
  showReadMore: { type: "boolean", default: false },
  readMoreText: { type: "string", default: "" },
  readMoreFontFamily: { type: "string", default: "" },
  readMoreFontSize: {
    type: "object",
    default: { Desktop: "", Tablet: "", Mobile: "" }
  },
  readMoreFontSizeUnits: {
    type: "object",
    default: { Desktop: "px", Tablet: "px", Mobile: "px" }
  },
  readMoreFontWeight: { type: "string", default: "" },
  readMoreFontStyle: { type: "string", default: "" },
  readMoreTextTransform: { type: "string", default: "" },
  readMoreTextDecoration: { type: "string", default: "" },
  readMoreLineHeight: {
    type: "object",
    default: { Desktop: "", Tablet: "", Mobile: "" }
  },
  readMoreLineHeightUnits: {
    type: "object",
    default: { Desktop: "px", Tablet: "px", Mobile: "px" }
  },
  readMoreLetterSpacing: {
    type: "object",
    default: { Desktop: "", Tablet: "", Mobile: "" }
  },
  readMoreLetterSpacingUnits: {
    type: "object",
    default: { Desktop: "px", Tablet: "px", Mobile: "px" }
  },
  readMoreWordSpacing: {
    type: "object",
    default: { Desktop: "", Tablet: "", Mobile: "" }
  },
  readMoreWordSpacingUnits: {
    type: "object",
    default: { Desktop: "px", Tablet: "px", Mobile: "px" }
  },
  readMoreColorSwitcher: { type: "string", default: "normal" },
  readMoreColor: { type: "string", default: "" },
  readMoreColorHover: { type: "string", default: "" },
  /** Details under the price: an empty label keeps "SKU:", "Brand:" and so on */
  skuLabel: { type: "string", default: "" },
  brandLabel: { type: "string", default: "" },
  weightLabel: { type: "string", default: "" },
  dimensionsLabel: { type: "string", default: "" },
  /** One public custom field (no key that starts with "_"), with an optional label */
  customFieldKey: { type: "string", default: "" },
  customFieldLabel: { type: "string", default: "" },
  /* `inline`: "Label: value"; `table`: rows with the value at the end. */
  productMetaStyle: { type: "string", default: "inline" },
  productMetaFontFamily: { type: "string", default: "" },
  productMetaFontSize: {
    type: "object",
    default: { Desktop: "", Tablet: "", Mobile: "" }
  },
  productMetaFontSizeUnits: {
    type: "object",
    default: { Desktop: "px", Tablet: "px", Mobile: "px" }
  },
  productMetaFontWeight: { type: "string", default: "" },
  productMetaFontStyle: { type: "string", default: "" },
  productMetaTextTransform: { type: "string", default: "" },
  productMetaTextDecoration: { type: "string", default: "" },
  productMetaLineHeight: {
    type: "object",
    default: { Desktop: "", Tablet: "", Mobile: "" }
  },
  productMetaLineHeightUnits: {
    type: "object",
    default: { Desktop: "px", Tablet: "px", Mobile: "px" }
  },
  productMetaLetterSpacing: {
    type: "object",
    default: { Desktop: "", Tablet: "", Mobile: "" }
  },
  productMetaLetterSpacingUnits: {
    type: "object",
    default: { Desktop: "px", Tablet: "px", Mobile: "px" }
  },
  productMetaWordSpacing: {
    type: "object",
    default: { Desktop: "", Tablet: "", Mobile: "" }
  },
  productMetaWordSpacingUnits: {
    type: "object",
    default: { Desktop: "px", Tablet: "px", Mobile: "px" }
  },
  productMetaColor: { type: "string", default: "" },
  productMetaLabelColor: { type: "string", default: "" },
  /** Share: the browser's share sheet or a copied link, and plain network links */
  shareButtonText: { type: "string", default: "" },
  shareNetworks: { type: "array", default: [] },
  /** Sale countdown: inline text or boxed days, hours, minutes and seconds */
  saleCountdownStyle: { type: "string", default: "inline" },
  saleCountdownFontFamily: { type: "string", default: "" },
  saleCountdownFontSize: {
    type: "object",
    default: { Desktop: "", Tablet: "", Mobile: "" }
  },
  saleCountdownFontSizeUnits: {
    type: "object",
    default: { Desktop: "px", Tablet: "px", Mobile: "px" }
  },
  saleCountdownFontWeight: { type: "string", default: "" },
  saleCountdownFontStyle: { type: "string", default: "" },
  saleCountdownTextTransform: { type: "string", default: "" },
  saleCountdownTextDecoration: { type: "string", default: "" },
  saleCountdownLineHeight: {
    type: "object",
    default: { Desktop: "", Tablet: "", Mobile: "" }
  },
  saleCountdownLineHeightUnits: {
    type: "object",
    default: { Desktop: "px", Tablet: "px", Mobile: "px" }
  },
  saleCountdownLetterSpacing: {
    type: "object",
    default: { Desktop: "", Tablet: "", Mobile: "" }
  },
  saleCountdownLetterSpacingUnits: {
    type: "object",
    default: { Desktop: "px", Tablet: "px", Mobile: "px" }
  },
  saleCountdownWordSpacing: {
    type: "object",
    default: { Desktop: "", Tablet: "", Mobile: "" }
  },
  saleCountdownWordSpacingUnits: {
    type: "object",
    default: { Desktop: "px", Tablet: "px", Mobile: "px" }
  },
  saleCountdownColor: { type: "string", default: "" },
  saleCountdownBoxColor: { type: "string", default: "" },
  /* Empty keeps the countdown's colour in the boxes. */
  saleCountdownBoxTextColor: { type: "string", default: "" },
  /** "Buy now": adds and opens the checkout; empty keeps "Buy now" */
  buyNowText: { type: "string", default: "" },
  quickViewText: { type: "string", default: "" },
  /* `text`: a button with the add to cart button; `icon`: a round button
     in the top corner of the image. */
  quickViewStyle: { type: "string", default: "text" },
  /** Price */
  productPriceFontFamily: { type: "string", default: "" },
  productPriceFontSize: {
    type: "object",
    default: { Desktop: "", Tablet: "", Mobile: "" }
  },
  productPriceFontSizeUnits: {
    type: "object",
    default: { Desktop: "px", Tablet: "px", Mobile: "px" }
  },
  productPriceFontWeight: { type: "string", default: "" },
  productPriceFontStyle: { type: "string", default: "" },
  productPriceTextTransform: { type: "string", default: "" },
  productPriceTextDecoration: { type: "string", default: "" },
  productPriceLineHeight: {
    type: "object",
    default: { Desktop: "", Tablet: "", Mobile: "" }
  },
  productPriceLineHeightUnits: {
    type: "object",
    default: { Desktop: "px", Tablet: "px", Mobile: "px" }
  },
  productPriceLetterSpacing: {
    type: "object",
    default: { Desktop: "", Tablet: "", Mobile: "" }
  },
  productPriceLetterSpacingUnits: {
    type: "object",
    default: { Desktop: "px", Tablet: "px", Mobile: "px" }
  },
  productPriceWordSpacing: {
    type: "object",
    default: { Desktop: "", Tablet: "", Mobile: "" }
  },
  productPriceWordSpacingUnits: {
    type: "object",
    default: { Desktop: "px", Tablet: "px", Mobile: "px" }
  },
  productPriceColor: { type: "string", default: "" },
  productRegularPriceColor: { type: "string", default: "" },
  /* The price now, on sale; empty keeps the price colour. */
  productSalePriceColor: { type: "string", default: "" },
  /* The price now comes before the crossed-out price. */
  salePriceFirst: { type: "boolean", default: false },
  /* The price at the end of the name's line. */
  priceBesideName: { type: "boolean", default: false },
  /* The price before the buttons, on their line. */
  priceBesideButton: { type: "boolean", default: false },
  /** Add to cart button: WooCommerce's loop button. An empty text keeps WooCommerce's. */
  addToCartText: { type: "string", default: "" },
  /* `text`, or `icon`: a small button with a plus, or an arrow when the
     button opens the product. */
  addToCartStyle: { type: "string", default: "text" },
  productButtonFontFamily: { type: "string", default: "" },
  productButtonFontSize: {
    type: "object",
    default: { Desktop: "", Tablet: "", Mobile: "" }
  },
  productButtonFontSizeUnits: {
    type: "object",
    default: { Desktop: "px", Tablet: "px", Mobile: "px" }
  },
  productButtonFontWeight: { type: "string", default: "" },
  productButtonFontStyle: { type: "string", default: "" },
  productButtonTextTransform: { type: "string", default: "" },
  productButtonTextDecoration: { type: "string", default: "" },
  productButtonLineHeight: {
    type: "object",
    default: { Desktop: "", Tablet: "", Mobile: "" }
  },
  productButtonLineHeightUnits: {
    type: "object",
    default: { Desktop: "px", Tablet: "px", Mobile: "px" }
  },
  productButtonLetterSpacing: {
    type: "object",
    default: { Desktop: "", Tablet: "", Mobile: "" }
  },
  productButtonLetterSpacingUnits: {
    type: "object",
    default: { Desktop: "px", Tablet: "px", Mobile: "px" }
  },
  productButtonWordSpacing: {
    type: "object",
    default: { Desktop: "", Tablet: "", Mobile: "" }
  },
  productButtonWordSpacingUnits: {
    type: "object",
    default: { Desktop: "px", Tablet: "px", Mobile: "px" }
  },
  productButtonColorSwitcher: { type: "string", default: "normal" },
  productButtonColor: { type: "string", default: "" },
  productButtonColorHover: { type: "string", default: "" },
  productButtonBackgroundColorSwitcher: { type: "string", default: "normal" },
  productButtonBackgroundColor: { type: "string", default: "" },
  productButtonBackgroundColorHover: { type: "string", default: "" },
  productButtonPaddingUnits: {
    type: "object",
    default: { Desktop: "px", Tablet: "px", Mobile: "px" }
  },
  productButtonPaddingDesktop: {
    type: "object",
    default: { top: "", right: "", bottom: "", left: "" }
  },
  productButtonPaddingDesktopCssStyle: { type: "string", default: "" },
  productButtonPaddingTablet: {
    type: "object",
    default: { top: "", right: "", bottom: "", left: "" }
  },
  productButtonPaddingTabletCssStyle: { type: "string", default: "" },
  productButtonPaddingMobile: {
    type: "object",
    default: { top: "", right: "", bottom: "", left: "" }
  },
  productButtonPaddingMobileCssStyle: { type: "string", default: "" },
  productButtonPaddingLink: { type: "boolean", default: true },
  productButtonBorder: { type: "string", default: "none" },
  productButtonBorderColorSwitcher: { type: "string", default: "normal" },
  productButtonBorderColor: { type: "string", default: "" },
  productButtonBorderHoverColor: { type: "string", default: "" },
  productButtonBorderUnits: {
    type: "object",
    default: { Desktop: "px", Tablet: "px", Mobile: "px" }
  },
  productButtonBorderDesktop: {
    type: "object",
    default: { top: "", right: "", bottom: "", left: "" }
  },
  productButtonBorderDesktopCssStyle: { type: "string", default: "" },
  productButtonBorderTablet: {
    type: "object",
    default: { top: "", right: "", bottom: "", left: "" }
  },
  productButtonBorderTabletCssStyle: { type: "string", default: "" },
  productButtonBorderMobile: {
    type: "object",
    default: { top: "", right: "", bottom: "", left: "" }
  },
  productButtonBorderMobileCssStyle: { type: "string", default: "" },
  productButtonBorderLink: { type: "boolean", default: true },
  productButtonBorderRadiusUnits: {
    type: "object",
    default: { Desktop: "px", Tablet: "px", Mobile: "px" }
  },
  productButtonBorderRadiusDesktop: {
    type: "object",
    default: { top: "", right: "", bottom: "", left: "" }
  },
  productButtonBorderRadiusDesktopCssStyle: { type: "string", default: "" },
  productButtonBorderRadiusTablet: {
    type: "object",
    default: { top: "", right: "", bottom: "", left: "" }
  },
  productButtonBorderRadiusTabletCssStyle: { type: "string", default: "" },
  productButtonBorderRadiusMobile: {
    type: "object",
    default: { top: "", right: "", bottom: "", left: "" }
  },
  productButtonBorderRadiusMobileCssStyle: { type: "string", default: "" },
  productButtonBorderRadiusLink: { type: "boolean", default: true },
  /** Rating: WooCommerce's stars, shown when the store has ratings on */
  showReviewCount: { type: "boolean", default: false },
  showEmptyRating: { type: "boolean", default: false },
  /* On hover and keyboard focus the rating takes the place of the price;
     products without a rating keep their price. */
  swapPriceWithRating: { type: "boolean", default: false },
  /* `stars`: WooCommerce's five stars; `compact`: one star and the number. */
  ratingStyle: { type: "string", default: "stars" },
  /* The rating shares the line of the category and tag labels. */
  ratingBesideLabels: { type: "boolean", default: false },
  ratingStarColor: { type: "string", default: "" },
  ratingStarSize: {
    type: "object",
    default: { Desktop: "", Tablet: "", Mobile: "" }
  },
  /** Stock: WooCommerce's stock text and a sold / left bar */
  productStockFontFamily: { type: "string", default: "" },
  productStockFontSize: {
    type: "object",
    default: { Desktop: "", Tablet: "", Mobile: "" }
  },
  productStockFontSizeUnits: {
    type: "object",
    default: { Desktop: "px", Tablet: "px", Mobile: "px" }
  },
  productStockFontWeight: { type: "string", default: "" },
  productStockFontStyle: { type: "string", default: "" },
  productStockTextTransform: { type: "string", default: "" },
  productStockTextDecoration: { type: "string", default: "" },
  productStockLineHeight: {
    type: "object",
    default: { Desktop: "", Tablet: "", Mobile: "" }
  },
  productStockLineHeightUnits: {
    type: "object",
    default: { Desktop: "px", Tablet: "px", Mobile: "px" }
  },
  productStockLetterSpacing: {
    type: "object",
    default: { Desktop: "", Tablet: "", Mobile: "" }
  },
  productStockLetterSpacingUnits: {
    type: "object",
    default: { Desktop: "px", Tablet: "px", Mobile: "px" }
  },
  productStockWordSpacing: {
    type: "object",
    default: { Desktop: "", Tablet: "", Mobile: "" }
  },
  productStockWordSpacingUnits: {
    type: "object",
    default: { Desktop: "px", Tablet: "px", Mobile: "px" }
  },
  productStockColor: { type: "string", default: "" },
  stockBarColor: { type: "string", default: "#b32d2e" },
  stockBarTrackColor: { type: "string", default: "#dcdcde" },
  stockBarHeight: {
    type: "object",
    default: { Desktop: "", Tablet: "", Mobile: "" }
  },
  /** Sale badge: "Sale!", the discount ("-25%") or both */
  saleBadgeContent: { type: "string", default: "text" },
  /** Empty keeps "Sale!"; position and shape empty keep the theme's badge. */
  saleBadgeText: { type: "string", default: "" },
  saleBadgePosition: { type: "string", default: "" },
  saleBadgeShape: { type: "string", default: "" },
  saleBadgeFontFamily: { type: "string", default: "" },
  saleBadgeFontSize: {
    type: "object",
    default: { Desktop: "", Tablet: "", Mobile: "" }
  },
  saleBadgeFontSizeUnits: {
    type: "object",
    default: { Desktop: "px", Tablet: "px", Mobile: "px" }
  },
  saleBadgeFontWeight: { type: "string", default: "" },
  saleBadgeFontStyle: { type: "string", default: "" },
  saleBadgeTextTransform: { type: "string", default: "" },
  saleBadgeTextDecoration: { type: "string", default: "" },
  saleBadgeLineHeight: {
    type: "object",
    default: { Desktop: "", Tablet: "", Mobile: "" }
  },
  saleBadgeLineHeightUnits: {
    type: "object",
    default: { Desktop: "px", Tablet: "px", Mobile: "px" }
  },
  saleBadgeLetterSpacing: {
    type: "object",
    default: { Desktop: "", Tablet: "", Mobile: "" }
  },
  saleBadgeLetterSpacingUnits: {
    type: "object",
    default: { Desktop: "px", Tablet: "px", Mobile: "px" }
  },
  saleBadgeWordSpacing: {
    type: "object",
    default: { Desktop: "", Tablet: "", Mobile: "" }
  },
  saleBadgeWordSpacingUnits: {
    type: "object",
    default: { Desktop: "px", Tablet: "px", Mobile: "px" }
  },
  saleBadgeColor: { type: "string", default: "#ffffff" },
  saleBadgeBackgroundColor: { type: "string", default: "#b32d2e" },
  saleBadgeBorderRadiusUnits: {
    type: "object",
    default: { Desktop: "px", Tablet: "px", Mobile: "px" }
  },
  saleBadgeBorderRadiusDesktop: {
    type: "object",
    default: { top: "", right: "", bottom: "", left: "" }
  },
  saleBadgeBorderRadiusDesktopCssStyle: { type: "string", default: "" },
  saleBadgeBorderRadiusTablet: {
    type: "object",
    default: { top: "", right: "", bottom: "", left: "" }
  },
  saleBadgeBorderRadiusTabletCssStyle: { type: "string", default: "" },
  saleBadgeBorderRadiusMobile: {
    type: "object",
    default: { top: "", right: "", bottom: "", left: "" }
  },
  saleBadgeBorderRadiusMobileCssStyle: { type: "string", default: "" },
  saleBadgeBorderRadiusLink: { type: "boolean", default: true },
  /** Out-of-stock badge: shown instead of the sale badge on sold-out products */
  outOfStockBadgeText: { type: "string", default: "" },
  outOfStockBadgePosition: { type: "string", default: "top-left" },
  dimOutOfStockImage: { type: "boolean", default: false },
  outOfStockBadgeFontFamily: { type: "string", default: "" },
  outOfStockBadgeFontSize: {
    type: "object",
    default: { Desktop: "", Tablet: "", Mobile: "" }
  },
  outOfStockBadgeFontSizeUnits: {
    type: "object",
    default: { Desktop: "px", Tablet: "px", Mobile: "px" }
  },
  outOfStockBadgeFontWeight: { type: "string", default: "" },
  outOfStockBadgeFontStyle: { type: "string", default: "" },
  outOfStockBadgeTextTransform: { type: "string", default: "" },
  outOfStockBadgeTextDecoration: { type: "string", default: "" },
  outOfStockBadgeLineHeight: {
    type: "object",
    default: { Desktop: "", Tablet: "", Mobile: "" }
  },
  outOfStockBadgeLineHeightUnits: {
    type: "object",
    default: { Desktop: "px", Tablet: "px", Mobile: "px" }
  },
  outOfStockBadgeLetterSpacing: {
    type: "object",
    default: { Desktop: "", Tablet: "", Mobile: "" }
  },
  outOfStockBadgeLetterSpacingUnits: {
    type: "object",
    default: { Desktop: "px", Tablet: "px", Mobile: "px" }
  },
  outOfStockBadgeWordSpacing: {
    type: "object",
    default: { Desktop: "", Tablet: "", Mobile: "" }
  },
  outOfStockBadgeWordSpacingUnits: {
    type: "object",
    default: { Desktop: "px", Tablet: "px", Mobile: "px" }
  },
  outOfStockBadgeColor: { type: "string", default: "#ffffff" },
  outOfStockBadgeBackgroundColor: { type: "string", default: "#1e1e1e" },
  /**
   * More badges, off by default: New (published in the last N days),
   * Featured, Best seller (top N by sales), Top rated (average rating at or
   * above a minimum) and a custom text on chosen categories or tags.
   */
  showNewBadge: {
    type: "object",
    default: { Desktop: false, Tablet: false, Mobile: false }
  },
  newBadgeText: { type: "string", default: "" },
  newBadgePosition: { type: "string", default: "top-right" },
  newBadgeColor: { type: "string", default: "#ffffff" },
  newBadgeBackgroundColor: { type: "string", default: "#00703c" },
  showFeaturedBadge: {
    type: "object",
    default: { Desktop: false, Tablet: false, Mobile: false }
  },
  featuredBadgeText: { type: "string", default: "" },
  featuredBadgePosition: { type: "string", default: "top-right" },
  featuredBadgeColor: { type: "string", default: "#ffffff" },
  featuredBadgeBackgroundColor: { type: "string", default: "#5b2a86" },
  showBestSellerBadge: {
    type: "object",
    default: { Desktop: false, Tablet: false, Mobile: false }
  },
  bestSellerBadgeText: { type: "string", default: "" },
  bestSellerBadgePosition: { type: "string", default: "top-right" },
  bestSellerBadgeColor: { type: "string", default: "#ffffff" },
  bestSellerBadgeBackgroundColor: { type: "string", default: "#a04000" },
  showTopRatedBadge: {
    type: "object",
    default: { Desktop: false, Tablet: false, Mobile: false }
  },
  topRatedBadgeText: { type: "string", default: "" },
  topRatedBadgePosition: { type: "string", default: "top-right" },
  topRatedBadgeColor: { type: "string", default: "#ffffff" },
  topRatedBadgeBackgroundColor: { type: "string", default: "#005a9c" },
  showCustomBadge: {
    type: "object",
    default: { Desktop: false, Tablet: false, Mobile: false }
  },
  customBadgeText: { type: "string", default: "" },
  customBadgePosition: { type: "string", default: "top-right" },
  customBadgeColor: { type: "string", default: "#ffffff" },
  customBadgeBackgroundColor: { type: "string", default: "#1e1e1e" },
  newBadgeDays: {
    type: "object",
    default: { Desktop: 30, Tablet: 30, Mobile: 30 }
  },
  bestSellerBadgeCount: {
    type: "object",
    default: { Desktop: 10, Tablet: 10, Mobile: 10 }
  },
  topRatedBadgeMin: {
    type: "object",
    default: { Desktop: 4, Tablet: 4, Mobile: 4 }
  },
  customBadgeCategories: { type: "array", default: [] },
  customBadgeTags: { type: "array", default: [] }
};
var elementAttributes_default = elementAttributes;

// ../../src/blocks/product-carousel/attributes/presetAttributes.ts
var presetAttributes = {
  presetStyle: {
    type: "string",
    default: "studio"
  }
};
var presetAttributes_default = presetAttributes;

// ../../src/components/animation-control/animation-attributes.js
var animationAttributes = {
  /** Entrance Animation */
  cardEntranceAnimation: {
    type: "string",
    default: "none"
  },
  cardEntranceAnimationDuration: {
    type: "object",
    default: {
      Desktop: "600",
      Tablet: "600",
      Mobile: "600"
    }
  },
  cardEntranceAnimationDelay: {
    type: "object",
    default: {
      Desktop: "0",
      Tablet: "0",
      Mobile: "0"
    }
  },
  cardEntranceAnimationOffset: {
    type: "object",
    default: {
      Desktop: "15",
      Tablet: "15",
      Mobile: "15"
    }
  },
  cardEntranceAnimationEasing: {
    type: "string",
    default: "ease-out"
  },
  /** Stagger Animation */
  enableStaggerAnimation: {
    type: "boolean",
    default: false
  },
  cardStaggerDelay: {
    type: "object",
    default: {
      Desktop: "100",
      Tablet: "100",
      Mobile: "100"
    }
  },
  /** Card Hover Animation */
  cardHoverAnimation: {
    type: "string",
    default: "none"
  },
  cardHoverAnimationDuration: {
    type: "object",
    default: {
      Desktop: "300",
      Tablet: "300",
      Mobile: "300"
    }
  },
  cardHoverLift: {
    type: "object",
    default: {
      Desktop: "8",
      Tablet: "8",
      Mobile: "8"
    }
  },
  cardHoverScale: {
    type: "object",
    default: {
      Desktop: "1.03",
      Tablet: "1.03",
      Mobile: "1.03"
    }
  },
  cardHoverPopScale: {
    type: "object",
    default: {
      Desktop: "1.06",
      Tablet: "1.06",
      Mobile: "1.06"
    }
  },
  cardHoverShadowColor: {
    type: "string",
    default: "rgba(0, 0, 0, 0.25)"
  },
  cardHoverGlowColor: {
    type: "string",
    default: "rgba(0, 122, 255, 0.5)"
  },
  cardHoverGlowSize: {
    type: "object",
    default: {
      Desktop: "15",
      Tablet: "15",
      Mobile: "15"
    }
  },
  /** 3D Tilt Effect */
  enableCardTilt: {
    type: "boolean",
    default: false
  },
  cardTiltMaxAngle: {
    type: "object",
    default: {
      Desktop: "12",
      Tablet: "12",
      Mobile: "12"
    }
  },
  cardTiltPerspective: {
    type: "object",
    default: {
      Desktop: "800",
      Tablet: "800",
      Mobile: "800"
    }
  },
  cardTiltHoverScale: {
    type: "object",
    default: {
      Desktop: "1.02",
      Tablet: "1.02",
      Mobile: "1.02"
    }
  },
  cardTiltTransitionSpeed: {
    type: "object",
    default: {
      Desktop: "400",
      Tablet: "400",
      Mobile: "400"
    }
  }
};

// ../../src/blocks/product-carousel/attributes.ts
var { enableSchemaMarkup, ...globalAttributes2 } = globalAttributes_default;
var attributes = {
  blockId: { type: "string", default: "" },
  deviceType: { type: "string", default: "Desktop" },
  blockStyle: { type: "string", default: "" },
  preview: { type: "boolean", default: false },
  ...queryAttributes_default,
  ...carouselAttributes_default,
  ...carouselLayoutAttributes_default,
  ...elementAttributes_default,
  ...presetAttributes_default,
  ...animationAttributes,
  ...globalAttributes2,
  /** Optional ItemList of the product URLs (JSON-LD). */
  enableSchemaMarkup: { type: "boolean", default: false }
};
var attributes_default = attributes;

// ../../src/blocks/product-carousel/save.js
function save() {
  return null;
}

// ../../src/carousel/styling/styleHelpers.ts
var buildGradientOrClassicBackground = (attributes2, prefix, state = "Normal") => {
  const bgType = attributes2[`${prefix}${state}BackgroundType`];
  const bgColor = attributes2[`${prefix}${state}ClassicColor`];
  const bgGradient = attributes2[`${prefix}${state}GradientColor`];
  const customGradient = attributes2[`${prefix}${state}CustomGradientInputValue`];
  const customGradientEnabled = attributes2[`${prefix}${state}CustomGradientSwitcher`];
  if (bgType === "gradient") {
    let resolved = bgColor;
    if (customGradientEnabled && customGradient) {
      resolved = customGradient;
    } else if (bgGradient) {
      resolved = bgGradient;
    }
    return `background: ${resolved};`;
  }
  return bgColor ? `background: ${bgColor};` : "";
};
var buildTypographyCss = (attributes2, prefix, device = "Desktop", textDecorationImportant = false) => {
  const fontFamily = attributes2[`${prefix}FontFamily`];
  const fontSize = attributes2[`${prefix}FontSize`]?.[device];
  const fontSizeUnit = attributes2[`${prefix}FontSizeUnits`]?.[device];
  const fontWeight = attributes2[`${prefix}FontWeight`];
  const fontStyle = attributes2[`${prefix}FontStyle`];
  const textTransform = attributes2[`${prefix}TextTransform`];
  const textDecoration = attributes2[`${prefix}TextDecoration`];
  const lineHeight = attributes2[`${prefix}LineHeight`]?.[device];
  const lineHeightUnit = attributes2[`${prefix}LineHeightUnits`]?.[device];
  const letterSpacing = attributes2[`${prefix}LetterSpacing`]?.[device];
  const letterSpacingUnit = attributes2[`${prefix}LetterSpacingUnits`]?.[device];
  const wordSpacing = attributes2[`${prefix}WordSpacing`]?.[device];
  const wordSpacingUnit = attributes2[`${prefix}WordSpacingUnits`]?.[device];
  if (device !== "Desktop") {
    return `
			${fontSize && fontSizeUnit ? `font-size: ${fontSize}${fontSizeUnit};` : ""}
			${lineHeight && lineHeightUnit ? `line-height: ${lineHeight}${lineHeightUnit};` : ""}
			${letterSpacing && letterSpacingUnit ? `letter-spacing: ${letterSpacing}${letterSpacingUnit};` : ""}
			${wordSpacing && wordSpacingUnit ? `word-spacing: ${wordSpacing}${wordSpacingUnit};` : ""}
		`;
  }
  const textDecorationSuffix = textDecorationImportant ? " !important" : "";
  return `
		${fontFamily ? `font-family: ${fontFamily};` : ""}
		${fontSize && fontSizeUnit ? `font-size: ${fontSize}${fontSizeUnit};` : ""}
		${fontWeight ? `font-weight: ${fontWeight};` : ""}
		${fontStyle ? `font-style: ${fontStyle};` : ""}
		${textTransform ? `text-transform: ${textTransform};` : ""}
		${textDecoration ? `text-decoration: ${textDecoration}${textDecorationSuffix};` : ""}
		${lineHeight && lineHeightUnit ? `line-height: ${lineHeight}${lineHeightUnit};` : ""}
		${letterSpacing && letterSpacingUnit ? `letter-spacing: ${letterSpacing}${letterSpacingUnit};` : ""}
		${wordSpacing && wordSpacingUnit ? `word-spacing: ${wordSpacing}${wordSpacingUnit};` : ""}
	`;
};
var buildNavArrowBorderRadius = (attributes2, device) => {
  const cssStyle = attributes2[`navigationArrow${device}BorderRadiusCssStyle`];
  if (cssStyle) {
    return `border-radius: ${cssStyle};`;
  }
  const obj = attributes2[`navigationArrow${device}BorderRadius`];
  if (obj) {
    return `border-radius: ${obj.top}px ${obj.right}px ${obj.bottom}px ${obj.left}px;`;
  }
  return "border-radius: 50px 50px 50px 50px;";
};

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

// ../../src/carousel/styling/buildNavPaginationStyles.ts
var DEVICES = ["Desktop", "Tablet", "Mobile"];
var DEVICE_MEDIA = {
  Desktop: "(min-width: 1025px)",
  Tablet: "(min-width: 768px) and (max-width: 1024px)",
  Mobile: "(max-width: 767px)"
};
var rendersControl = (attributes2, toggle, device) => attributes2.carouselMode !== "marquee" && !(attributes2.carouselMode === "mobile-only" && device === "Desktop") && Boolean(toggle?.[device]);
var scopeToDevice = (device, rule3) => `
    @media only screen and ${DEVICE_MEDIA[device]} {
        ${rule3}
    }
`;
var buildOutsideWrapperPaddingRule = (attributes2, device, wrapperClass, layout) => {
  const {
    blockId,
    navigationArrowPosition,
    navigationArrowPositionOutsidePadding,
    navigationArrowPositionOutsidePaddingUnits
  } = attributes2;
  const offsetVal = `${navigationArrowPositionOutsidePadding[device]}${navigationArrowPositionOutsidePaddingUnits[device]}`;
  let paddingRule = "";
  if (navigationArrowPosition === "top-left" || navigationArrowPosition === "top-center" || navigationArrowPosition === "top-right") {
    paddingRule = `padding: ${offsetVal} 0 0;`;
  } else if (navigationArrowPosition === "bottom-left" || navigationArrowPosition === "bottom-center" || navigationArrowPosition === "bottom-right") {
    paddingRule = `padding: 0 0 ${offsetVal};`;
  } else if (navigationArrowPosition === "center") {
    paddingRule = resolveCarouselDirection(attributes2, layout) === "vertical" ? `padding: ${offsetVal} 0;` : `padding: 0 ${offsetVal};`;
  }
  return `
        .${blockId}.${wrapperClass}.outside {
            ${paddingRule}
        }
	`;
};
var buildOutsideWrapperPadding = (attributes2, wrapperClass, layout) => DEVICES.filter(
  (device) => rendersControl(attributes2, attributes2.showNavigation, device)
).map(
  (device) => scopeToDevice(
    device,
    buildOutsideWrapperPaddingRule(
      attributes2,
      device,
      wrapperClass,
      layout
    )
  )
).join("");
var buildNavigationOffsets = (attributes2, device) => {
  const {
    navigationArrowPosition,
    navigationArrowPositionTopOffset,
    navigationArrowPositionTopOffsetUnits,
    navigationArrowPositionLeftOffset,
    navigationArrowPositionLeftOffsetUnits,
    navigationArrowPositionRightOffset,
    navigationArrowPositionRightOffsetUnits,
    navigationArrowPositionBottomOffset,
    navigationArrowPositionBottomOffsetUnits
  } = attributes2;
  const topVal = navigationArrowPositionTopOffset[device] ? `${navigationArrowPositionTopOffset[device]}${navigationArrowPositionTopOffsetUnits[device]}` : "0";
  const leftVal = navigationArrowPositionLeftOffset[device] ? `${navigationArrowPositionLeftOffset[device]}${navigationArrowPositionLeftOffsetUnits[device]}` : "0";
  const leftCenterVal = navigationArrowPositionLeftOffset[device] ? `${navigationArrowPositionLeftOffset[device]}${navigationArrowPositionLeftOffsetUnits[device]}` : "50%";
  const rightVal = navigationArrowPositionRightOffset[device] ? `${navigationArrowPositionRightOffset[device]}${navigationArrowPositionRightOffsetUnits[device]}` : "0";
  const bottomVal = navigationArrowPositionBottomOffset[device] ? `${navigationArrowPositionBottomOffset[device]}${navigationArrowPositionBottomOffsetUnits[device]}` : "0";
  switch (navigationArrowPosition) {
    case "top-left":
      return `top: ${topVal}; inset-inline-start: ${leftVal};`;
    case "top-center":
      return `top: ${topVal}; left: ${leftCenterVal}; transform: translateX(-50%);`;
    case "top-right":
      return `top: ${topVal}; inset-inline-end: ${rightVal};`;
    case "bottom-left":
      return `bottom: ${bottomVal}; inset-inline-start: ${leftVal};`;
    case "bottom-center":
      return `bottom: ${bottomVal}; left: ${leftCenterVal}; transform: translateX(-50%);`;
    case "bottom-right":
      return `bottom: ${bottomVal}; inset-inline-end: ${rightVal};`;
    default:
      return "";
  }
};
var buildNavigationStyles = (attributes2, device, wrapperClass, layout = {}) => {
  const {
    blockId,
    navigationArrowPositionType,
    navigationArrowPosition,
    navigationArrowDirection,
    navigationArrowGap,
    navigationArrowGapUnits,
    navigationArrowColor,
    navigationArrowColorHover,
    navigationArrowBorder,
    navigationArrowBorderColor,
    navigationArrowBorderHoverColor,
    navigationArrowBoxShadowCssValue,
    navigationArrowBoxShadowHoverCssValue,
    navigationArrowWidth,
    navigationArrowWidthUnits,
    navigationArrowHeight,
    navigationArrowHeightUnits,
    navigationArrowSize,
    navigationArrowSizeUnits
  } = attributes2;
  const isDesktop = device === "Desktop";
  const wrapperSelector = `.${blockId} .gslider-navigation-default-icon-wrapper.${navigationArrowPositionType}.${navigationArrowPosition}, .${blockId} .gslider-navigation-custom-icon-wrapper.${navigationArrowPositionType}.${navigationArrowPosition}`;
  const borderWidth = attributes2[`navigationArrow${device}BorderCssStyle`];
  const borderRadiusRule = buildNavArrowBorderRadius(attributes2, device);
  const gapVal = navigationArrowGap[device] ? `${navigationArrowGap[device]}${navigationArrowGapUnits[device]}` : "10px";
  const arrowWidth = navigationArrowWidth[device] ? `width: ${navigationArrowWidth[device]}${navigationArrowWidthUnits[device]};` : "";
  const arrowHeight = navigationArrowHeight[device] ? `height: ${navigationArrowHeight[device]}${navigationArrowHeightUnits[device]};` : "";
  const iconWidth = navigationArrowSize[device] ? `width: ${navigationArrowSize[device]}${navigationArrowSizeUnits[device]};` : "";
  const iconHeight = navigationArrowSize[device] ? `height: ${navigationArrowSize[device]}${navigationArrowSizeUnits[device]};` : "";
  const iconFontSize = navigationArrowSize[device] ? `font-size: ${navigationArrowSize[device]}${navigationArrowSizeUnits[device]};` : "";
  if (!isDesktop) {
    return `
            ${navigationArrowPosition && navigationArrowPosition !== "center" ? `
                ${wrapperSelector} {
                    gap: ${gapVal};
                    ${buildNavigationOffsets(attributes2, device)}
                }
            ` : ""}

            .${blockId} .swiper-button-prev,
            .${blockId} .swiper-button-next {
                ${borderWidth ? `border-width: ${borderWidth};` : ""}
                ${borderRadiusRule}
                ${arrowWidth}
                ${arrowHeight}
            }

            .${blockId} .gslider-navigation-custom-icon-wrapper .swiper-button-prev svg,
            .${blockId} .gslider-navigation-custom-icon-wrapper .swiper-button-next svg {
                ${iconWidth}
                ${iconHeight}
            }

            .${blockId} .gslider-navigation-custom-icon-wrapper .swiper-button-prev img,
            .${blockId} .gslider-navigation-custom-icon-wrapper .swiper-button-next img {
                ${iconWidth}
                ${iconHeight}
            }

            .${blockId} .swiper-button-prev:after,
            .${blockId} .swiper-button-next:after {
                ${iconFontSize}
            }
		`;
  }
  const bgNormal = buildGradientOrClassicBackground(
    attributes2,
    "navigationArrow",
    "Normal"
  );
  const bgHover = buildGradientOrClassicBackground(
    attributes2,
    "navigationArrow",
    "Hover"
  );
  return `
        ${buildOutsideWrapperPadding(attributes2, wrapperClass, layout)}

        ${wrapperSelector} {
            z-index: 100 !important;
        }

        ${navigationArrowPosition && navigationArrowPosition !== "center" ? `
            ${wrapperSelector} {
                display: flex;
                align-items: center;
                justify-content: center;
                flex-direction: ${navigationArrowDirection};
                gap: ${gapVal};
                position: absolute;
                z-index: 100;
                ${buildNavigationOffsets(attributes2, "Desktop")}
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
            ${bgNormal}
            ${navigationArrowBorder ? `border: ${navigationArrowBorder};` : ""}
            ${borderWidth ? `border-width: ${borderWidth};` : ""}
            ${borderRadiusRule}
            ${navigationArrowBorderColor ? `border-color: ${navigationArrowBorderColor};` : ""}
            ${navigationArrowBoxShadowCssValue ? `box-shadow: ${navigationArrowBoxShadowCssValue};` : ""}
            ${arrowWidth}
            ${arrowHeight}
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 0;
            line-height: 1;
            cursor: pointer;
            appearance: none;
            -webkit-appearance: none;
            transition: all .3s ease-in-out;
        }
        .${blockId} .swiper-button-prev:focus-visible,
        .${blockId} .swiper-button-next:focus-visible {
            outline: 2px solid currentColor;
            outline-offset: 2px;
        }
        .${blockId} .swiper-button-prev.swiper-button-disabled,
        .${blockId} .swiper-button-next.swiper-button-disabled {
            cursor: default;
            opacity: 0.45;
        }
        .${blockId} .swiper-button-prev:hover,
        .${blockId} .swiper-button-next:hover {
            ${navigationArrowColorHover ? `color: ${navigationArrowColorHover};` : ""}
            ${bgHover}
            ${navigationArrowBorderHoverColor ? `border-color: ${navigationArrowBorderHoverColor};` : ""}
            ${navigationArrowBoxShadowHoverCssValue ? `box-shadow: ${navigationArrowBoxShadowHoverCssValue};` : ""}
        }

        .${blockId} .gslider-navigation-custom-icon-wrapper .swiper-button-prev svg,
        .${blockId} .gslider-navigation-custom-icon-wrapper .swiper-button-next svg {
            ${navigationArrowColor ? `fill: ${navigationArrowColor};` : ""}
            ${iconWidth}
            ${iconHeight}
        }

        .${blockId} .gslider-navigation-custom-icon-wrapper .swiper-button-prev img,
        .${blockId} .gslider-navigation-custom-icon-wrapper .swiper-button-next img {
            ${iconWidth}
            ${iconHeight}
        }

        .${blockId} .gslider-navigation-custom-icon-wrapper .swiper-button-prev:hover svg,
        .${blockId} .gslider-navigation-custom-icon-wrapper .swiper-button-next:hover svg {
            ${navigationArrowColorHover ? `fill: ${navigationArrowColorHover};` : ""}
        }

        .${blockId} .swiper-button-prev:after,
        .${blockId} .swiper-button-next:after {
            ${iconFontSize}
        }
	`;
};
var buildPaginationPositionRule = (attributes2, device) => {
  const {
    paginationType,
    paginationProgressbarPosition,
    paginationProgressbarPositionUnits,
    paginationDotsPosition,
    paginationDotsPositionUnits
  } = attributes2;
  if (paginationType === "progressbar") {
    return paginationProgressbarPosition[device] ? `top: ${paginationProgressbarPosition[device]}${paginationProgressbarPositionUnits[device]} !important;` : "";
  }
  return paginationDotsPosition[device] ? `bottom: ${paginationDotsPosition[device]}${paginationDotsPositionUnits[device]} !important;` : "";
};
var buildPaginationStyles = (attributes2, device, wrapperClass) => {
  const {
    blockId,
    paginationPositionType,
    paginationOutsideOffset,
    paginationOutsideOffsetUnits,
    paginationNormalDotsBgColor,
    paginationNormalDotsBorder,
    paginationNormalDotsBorderColor,
    paginationNormalDotsWidth,
    paginationNormalDotsWidthUnits,
    paginationNormalDotsHeight,
    paginationNormalDotsHeightUnits,
    paginationActiveDotsBgColor,
    paginationActiveDotsBorder,
    paginationActiveDotsBorderColor,
    paginationActiveDotsWidth,
    paginationActiveDotsWidthUnits,
    paginationActiveDotsHeight,
    paginationActiveDotsHeightUnits,
    paginationFractionColor,
    paginationFractionColorHover,
    paginationProgressbarBGColor,
    paginationProgressbarBGActiveColor,
    paginationProgressbarHeight,
    paginationProgressbarHeightUnits
  } = attributes2;
  const isDesktop = device === "Desktop";
  const dotsMargin = attributes2[`paginationDots${device}MarginCssStyle`];
  const normalBorderWidth = attributes2[`paginationNormalDots${device}BorderCssStyle`];
  const normalBorderRadius = attributes2[`paginationNormalDots${device}BorderRadiusCssStyle`];
  const activeBorderWidth = attributes2[`paginationActiveDots${device}BorderCssStyle`];
  const activeBorderRadius = attributes2[`paginationActiveDots${device}BorderRadiusCssStyle`];
  const outsideOffset = paginationOutsideOffset[device] ? `${paginationOutsideOffset[device]}${paginationOutsideOffsetUnits[device]}` : "30px";
  const outsideBulletsRule = `
        .${blockId}.${wrapperClass} .swiper-horizontal>.swiper-pagination-bullets,
        .${blockId}.${wrapperClass} .swiper-pagination-bullets.swiper-pagination-horizontal,
        .${blockId}.${wrapperClass}.is-direction-vertical .swiper-pagination-bullets.swiper-pagination-vertical,
        .${blockId}.${wrapperClass} .swiper-pagination-custom,
        .${blockId}.${wrapperClass} .swiper-pagination-fraction {
            bottom: -${outsideOffset} !important;
        }
	`;
  const hasPaginationRule = paginationPositionType === "outside" ? DEVICES.filter(
    (target) => rendersControl(
      attributes2,
      attributes2.showPagination,
      target
    )
  ).map(
    (target) => scopeToDevice(
      target,
      `.${blockId}.${wrapperClass}.has-pagination {
                                margin-bottom: ${paginationOutsideOffset[target] ? `${paginationOutsideOffset[target]}${paginationOutsideOffsetUnits[target]}` : "30px"};
                            }`
    )
  ).join("") : "";
  if (!isDesktop) {
    return `
            .${blockId} .swiper-pagination {
                ${buildPaginationPositionRule(attributes2, device)}
                ${dotsMargin ? `margin: ${dotsMargin};` : ""}
            }

            .${blockId} .swiper-pagination-bullet {
                ${normalBorderWidth ? `border-width: ${normalBorderWidth};` : ""}
                ${normalBorderRadius ? `border-radius: ${normalBorderRadius};` : ""}
                ${paginationNormalDotsWidth[device] ? `width: ${paginationNormalDotsWidth[device]}${paginationNormalDotsWidthUnits[device]};` : ""}
                ${paginationNormalDotsHeight[device] ? `height: ${paginationNormalDotsHeight[device]}${paginationNormalDotsHeightUnits[device]};` : ""}
            }

            .${blockId} .swiper-pagination-bullet-active {
                ${activeBorderWidth ? `border-width: ${activeBorderWidth};` : ""}
                ${activeBorderRadius ? `border-radius: ${activeBorderRadius};` : ""}
                ${paginationActiveDotsWidth[device] ? `width: ${paginationActiveDotsWidth[device]}${paginationActiveDotsWidthUnits[device]};` : ""}
                ${paginationActiveDotsHeight[device] ? `height: ${paginationActiveDotsHeight[device]}${paginationActiveDotsHeightUnits[device]};` : ""}
            }

            .${blockId} .swiper-pagination-fraction {
                ${buildTypographyCss(
      attributes2,
      "paginationFraction",
      device
    )}
            }

            .${blockId} .swiper-pagination-progressbar {
                ${paginationProgressbarHeight[device] ? `height: ${paginationProgressbarHeight[device]}${paginationProgressbarHeightUnits[device]};` : ""}
            }

            ${paginationPositionType === "outside" ? outsideBulletsRule : ""}
		`;
  }
  return `
        .${blockId} .swiper-pagination {
            ${buildPaginationPositionRule(attributes2, "Desktop")}
            ${dotsMargin ? `margin: ${dotsMargin};` : ""}
        }

        .${blockId} .swiper-pagination-bullet {
            ${paginationNormalDotsBgColor ? `background-color: ${paginationNormalDotsBgColor};` : ""}
            ${paginationNormalDotsBorder ? `border: ${paginationNormalDotsBorder};` : ""}
            ${normalBorderWidth ? `border-width: ${normalBorderWidth};` : ""}
            ${normalBorderRadius ? `border-radius: ${normalBorderRadius};` : ""}
            ${paginationNormalDotsBorderColor ? `border-color: ${paginationNormalDotsBorderColor};` : ""}
            ${paginationNormalDotsWidth.Desktop ? `width: ${paginationNormalDotsWidth.Desktop}${paginationNormalDotsWidthUnits.Desktop};` : ""}
            ${paginationNormalDotsHeight.Desktop ? `height: ${paginationNormalDotsHeight.Desktop}${paginationNormalDotsHeightUnits.Desktop};` : ""}
        }

        .${blockId} .swiper-pagination-bullet-active {
            ${paginationActiveDotsBgColor ? `background-color: ${paginationActiveDotsBgColor};` : ""}
            ${paginationActiveDotsBorder ? `border: ${paginationActiveDotsBorder};` : ""}
            ${activeBorderWidth ? `border-width: ${activeBorderWidth};` : ""}
            ${activeBorderRadius ? `border-radius: ${activeBorderRadius};` : ""}
            ${paginationActiveDotsBorderColor ? `border-color: ${paginationActiveDotsBorderColor};` : ""}
            ${paginationActiveDotsWidth.Desktop ? `width: ${paginationActiveDotsWidth.Desktop}${paginationActiveDotsWidthUnits.Desktop};` : ""}
            ${paginationActiveDotsHeight.Desktop ? `height: ${paginationActiveDotsHeight.Desktop}${paginationActiveDotsHeightUnits.Desktop};` : ""}
        }

        .${blockId} .swiper-pagination-fraction {
            ${buildTypographyCss(
    attributes2,
    "paginationFraction",
    "Desktop"
  )}
            ${paginationFractionColor ? `color: ${paginationFractionColor};` : ""}
            transition: all .3s ease-in-out;
        }

        .${blockId} .swiper-pagination-fraction:hover {
            ${paginationFractionColorHover ? `color: ${paginationFractionColorHover};` : ""}
        }

        .${blockId} .swiper-pagination-progressbar {
            ${paginationProgressbarBGColor ? `background-color: ${paginationProgressbarBGColor};` : ""}
            ${paginationProgressbarHeight.Desktop ? `height: ${paginationProgressbarHeight.Desktop}${paginationProgressbarHeightUnits.Desktop};` : ""}
        }

        .${blockId} .swiper-pagination-progressbar .swiper-pagination-progressbar-fill {
            ${paginationProgressbarBGActiveColor ? `background-color: ${paginationProgressbarBGActiveColor};` : ""}
        }

        ${paginationPositionType === "outside" ? outsideBulletsRule : ""}

        ${hasPaginationRule}

        ${buildPaginationStyleColors(attributes2)}
	`;
};
var buildPaginationStyleColors = (attributes2) => {
  const {
    blockId,
    paginationType,
    paginationNormalDotsBgColor,
    paginationActiveDotsBgColor
  } = attributes2;
  const normal = paginationNormalDotsBgColor || "#333333";
  if (paginationType === "numbers") {
    return `
        .${blockId} .swiper-pagination.is-numbers .swiper-pagination-bullet {
            background-color: transparent;
            color: ${normal};
            box-shadow: inset 0 0 0 1px ${normal};
        }

        .${blockId} .swiper-pagination.is-numbers .swiper-pagination-bullet-active {
            background-color: ${paginationActiveDotsBgColor || "#1e1e1e"};
            color: #ffffff;
            box-shadow: none;
        }
		`;
  }
  if (paginationType === "scrollbar") {
    return `
        .${blockId} .gslider-carousel-scrollbar {
            background-color: color-mix(in srgb, ${normal} 20%, transparent);
        }

        .${blockId} .gslider-carousel-scrollbar .swiper-scrollbar-drag {
            background-color: ${paginationActiveDotsBgColor || normal};
        }
		`;
  }
  return "";
};

// ../../src/carousel/styling/verticalHeight.ts
var verticalHeightProperty = (attributes2, device, layout = {}) => {
  const height = parseInt(
    attributes2.carouselVerticalHeight?.[device],
    10
  );
  return resolveCarouselDirection(attributes2, layout) === "vertical" && height > 0 ? `--gslider-vertical-height: ${height}px;` : "";
};
var verticalHeight_default = verticalHeightProperty;

// ../../src/blocks/product-carousel/styling/buildContentPositionStyles.ts
var rule = (selector, declarations) => declarations.trim() ? `${selector} { ${declarations.trim()} }` : "";
var CONTENT_DIRECTIONS = {
  below: "column",
  above: "column-reverse",
  left: "row-reverse",
  right: "row",
  over: "column"
};
var showsPlayPause = (attributes2) => (attributes2.carouselMode === "marquee" || Boolean(attributes2.autoplay)) && attributes2.showPlayPause !== false;
var UNDER_PLAY_PAUSE = ["right", "above"];
var THEME_BASE = "var(--wp--preset--color--base, #ffffff)";
var contentPanelColor = (attributes2) => (attributes2.productCardNormalBackgroundType || "classic") === "classic" && attributes2.productCardNormalClassicColor ? attributes2.productCardNormalClassicColor : THEME_BASE;
var buildContentPositionStyles = (attributes2, device, wrapper) => {
  const positionOf = (each) => CONTENT_DIRECTIONS[attributes2.contentPosition?.[each]] ? attributes2.contentPosition[each] : "below";
  const actionsOverOn = (each) => attributes2.actionsOverImage?.[each] === true && positionOf(each) === "below" && attributes2.showProductImage?.[each] !== false;
  const fullWidthOn = (each) => attributes2.actionsFullWidth?.[each] === true;
  const fullBelowOn = (each) => fullWidthOn(each) && !actionsOverOn(each);
  const devices = ["Desktop", "Tablet", "Mobile"];
  const layoutChanged = devices.some(
    (each) => positionOf(each) !== "below" || actionsOverOn(each)
  );
  if (!layoutChanged && !devices.some(fullBelowOn)) {
    return "";
  }
  const position = positionOf(device);
  const isSide = position === "left" || position === "right";
  const isOver = position === "over" && attributes2.showProductImage?.[device] !== false;
  const actionsOver = actionsOverOn(device);
  const isGrid = isOver || actionsOver;
  const card = `${wrapper} .gslider-product-carousel-card`;
  const image = `${card} > .gslider-product-carousel-image`;
  const body = `${card} > .gslider-product-carousel-body`;
  const actions = `${body} > .gslider-product-carousel-actions`;
  const panel = contentPanelColor(attributes2);
  const panelText = panel === THEME_BASE ? " color: var(--wp--preset--color--contrast, #1e1e1e);" : "";
  const slide = attributes2.actionsOverImageMotion === "slide";
  const floating = attributes2.actionsOverImageStyle === "floating";
  const keepClear = (each) => showsPlayPause(attributes2) && UNDER_PLAY_PAUSE.includes(positionOf(each));
  const fade = (height) => `background: ${panel}; background: linear-gradient(to bottom, color-mix(in srgb, ${panel} 0%, transparent) 0, color-mix(in srgb, ${panel} 92%, transparent) ${height});`;
  const overFade = attributes2.contentOverStyle === "fade";
  let gridTemplate = "none";
  if (isOver) {
    gridTemplate = "1fr / minmax(0, 1fr)";
  } else if (actionsOver) {
    gridTemplate = "none / minmax(0, 1fr)";
  }
  return [
    ...layoutChanged ? buildLayoutRules() : [],
    buildActionsRules(),
    /* The play/pause button sits in the top inline-end corner: keep the
       name clear of it where the content starts there. */
    devices.some(keepClear) ? rule(
      `${card} .gslider-product-carousel-name`,
      `padding-inline-end: ${keepClear(device) ? "40px" : "0"};`
    ) : ""
  ].join(" ");
  function buildLayoutRules() {
    return [
      /* Names the slide as a container beside the image only: in a very
         narrow card the stylesheet puts the content below the image. */
      rule(
        `${wrapper} .swiper-slide`,
        isSide ? "container: gslider-pc-side / inline-size;" : "container: none;"
      ),
      rule(
        card,
        [
          `display: ${isGrid ? "grid" : "flex"};`,
          `grid-template: ${gridTemplate};`,
          `flex-direction: ${CONTENT_DIRECTIONS[position]};`,
          `column-gap: ${isSide ? "clamp(16px, 4%, 40px)" : "normal"};`,
          `overflow: ${isOver ? "hidden" : "visible"};`
        ].join(" ")
      ),
      /* In a row of equally tall cards the spare height stays below the
         text: stretched, the image's row would grow and the buttons at
         its end slip off the photo. */
      ...devices.some(actionsOverOn) ? [
        rule(
          card,
          `align-content: ${actionsOver ? "start" : "normal"};`
        )
      ] : [],
      rule(
        image,
        [
          `grid-area: ${isGrid ? "1 / 1" : "auto"};`,
          isSide ? "align-self: center; flex: 0 0 40%; width: 40%;" : "align-self: auto; flex: 0 1 auto; width: auto;"
        ].join(" ")
      ),
      rule(
        body,
        isOver ? [
          "display: flex;",
          "grid-area: 1 / 1;",
          "align-self: end;",
          "position: relative;",
          "z-index: 1;",
          ...overFade ? overFadeSurface() : [
            /* Room above for the badges on the image, where
               the content is taller than the image. */
            "margin: 44px 10px 10px;",
            "padding: 12px 14px;",
            "border-radius: 12px;",
            `background: ${panel}; background: color-mix(in srgb, ${panel} 88%, transparent);`,
            "-webkit-backdrop-filter: blur(12px) saturate(1.4); backdrop-filter: blur(12px) saturate(1.4);",
            "box-shadow: 0 1px 2px rgba(15, 23, 42, 0.08);"
          ],
          "--gslider-pc-body-start: 0;"
        ].join(" ") : `display: ${actionsOver ? "contents" : "flex"}; justify-content: ${isSide ? "center" : "normal"}; grid-area: auto; align-self: auto; position: static; z-index: auto; margin: 0; padding: 0; border-radius: 0; background: none; -webkit-backdrop-filter: none; backdrop-filter: none; box-shadow: none; --gslider-pc-body-start: initial;`
      ),
      /* The fade covers much of the photo: a click between the texts
         still reaches the image's link. */
      ...overFade && devices.some((each) => positionOf(each) === "over") ? [
        rule(
          body,
          `pointer-events: ${isOver ? "none" : "auto"};`
        ),
        rule(`${body} > *`, "pointer-events: auto;")
      ] : [],
      /* Beside the image the content is one group in the middle of its
         height: a button at the bottom of the card would leave a hole
         between the price and itself. Elsewhere only a button that comes
         last goes to the bottom, as in the stylesheet. */
      isSide ? rule(actions, "margin-top: 0;") : rule(`${actions}:last-child`, "margin-top: auto;")
    ];
  }
  function overFadeSurface() {
    const mix = (opacity) => `color-mix(in srgb, ${panel} ${opacity}%, transparent)`;
    return [
      "margin: 0;",
      "padding: 100px clamp(14px, 6%, 24px) clamp(14px, 6%, 24px);",
      "border-radius: 0;",
      /* Slow at first, so the fade has no edge on the photo. */
      `background: ${panel}; background: linear-gradient(to bottom, ${mix(
        0
      )} 0, ${mix(14)} 28px, ${mix(48)} 62px, ${mix(
        80
      )} 96px, ${mix(96)} 100%);`,
      "-webkit-backdrop-filter: none; backdrop-filter: none;",
      "box-shadow: none;"
    ];
  }
  function overSurface(fullWidth) {
    if (floating) {
      return "gap: 8px; padding: 12px; background: none;";
    }
    return fullWidth ? `gap: 0; padding: 0; background: ${panel};` : `gap: 8px; padding: 28px 12px 12px; ${fade("24px")}`;
  }
  function buildActionsRules() {
    const fullWidth = fullWidthOn(device);
    const fullBelow = fullBelowOn(device);
    const stretch = rule(
      `${actions} > *`,
      actionsOver && fullWidth || fullBelow ? "flex: 1 1 100%; text-align: center;" : "flex: 0 1 auto; text-align: inherit;"
    );
    const gapOnly = fullBelow || floating && actionsOver;
    const margins = devices.some(fullBelowOn) || floating && devices.some(actionsOverOn) ? [
      rule(
        `${actions} > .gslider-product-carousel-buy-now, ${actions} > .gslider-product-carousel-quick-view-button, ${actions} > .added_to_cart`,
        `margin-inline-start: ${gapOnly ? "0" : "8px"};`
      ),
      rule(
        `${actions} > .gslider-product-carousel-quick-view-button:first-child`,
        "margin-inline-start: 0;"
      )
    ].join(" ") : "";
    if (!devices.some(actionsOverOn)) {
      return margins ? [
        rule(
          actions,
          fullBelow ? "display: flex; flex-wrap: wrap; gap: 8px; padding: 12px 0 0;" : "display: block; flex-wrap: nowrap; gap: normal; padding: 12px 0 0;"
        ),
        stretch,
        margins
      ].join(" ") : "";
    }
    const over = [
      rule(
        actions,
        actionsOver ? [
          "grid-area: 1 / 1;",
          "align-self: end;",
          "position: relative;",
          "z-index: 2;",
          "display: flex;",
          "flex-wrap: wrap;",
          "justify-content: center;",
          overSurface(fullWidth),
          // The panel's text; floating parts set their own below.
          floating ? "" : panelText,
          slide ? "opacity: 1; transform: translateY(100%); clip-path: inset(0 0 100% 0); transition: transform 0.25s ease, clip-path 0.25s ease;" : "opacity: 0; transition: opacity 0.2s ease;"
        ].join(" ") : [
          fullBelow ? "grid-area: auto; align-self: auto; position: static; z-index: auto; display: flex; flex-wrap: wrap; justify-content: normal; gap: 8px; padding: 12px 0 0; background: none; opacity: 1; transition: none;" : "grid-area: auto; align-self: auto; position: static; z-index: auto; display: block; flex-wrap: nowrap; justify-content: normal; gap: normal; padding: 12px 0 0; background: none; opacity: 1; transition: none;",
          slide ? "transform: none; clip-path: none;" : "",
          !floating && panelText ? "color: inherit;" : ""
        ].join(" ")
      ),
      rule(
        `${card}:hover > .gslider-product-carousel-body > .gslider-product-carousel-actions, ${card}:focus-within > .gslider-product-carousel-body > .gslider-product-carousel-actions`,
        slide ? "opacity: 1; transform: none; clip-path: inset(0);" : "opacity: 1;"
      ),
      devices.some(fullWidthOn) ? stretch : "",
      /* Floating, what has no colour of its own (the View cart link
         and the message after an added product) gets the card colour,
         so it stays readable over the photo. */
      floating ? rule(
        `${actions} > .added_to_cart, ${actions} > .gslider-product-carousel-cart-message, ${actions} > .gslider-product-carousel-quantity, ${actions} > .gslider-product-carousel-variations, ${actions} > .gslider-product-carousel-quick-view-button, ${actions} > .gslider-product-carousel-share`,
        actionsOver ? `background-color: ${panel}; border-radius: 8px;${panelText}` : `background-color: transparent;${panelText && " color: inherit;"}`
      ) : "",
      floating ? rule(
        `${actions} > .added_to_cart, ${actions} > .gslider-product-carousel-cart-message, ${actions} > .gslider-product-carousel-variations, ${actions} > .gslider-product-carousel-share`,
        actionsOver ? "padding: 6px 10px;" : "padding: 0;"
      ) : "",
      /* The rules above outweigh the stylesheet's colour of an error. */
      floating && panelText ? rule(
        `${actions} > .gslider-product-carousel-cart-message.is-error`,
        "color: #b32d2e;"
      ) : ""
    ].join(" ");
    return margins ? `${over} ${margins}` : over;
  }
};

// ../../src/blocks/product-carousel/styling/buildCardStyles.ts
var TOGGLED_PARTS = [
  ["showProductImage", ".gslider-product-carousel-image"],
  ["showProductName", ".gslider-product-carousel-name"],
  ["showProductPrice", ".gslider-product-carousel-price"],
  ["showSaleBadge", ".gslider-product-carousel-image .onsale"],
  ["showAddToCart", ".gslider-product-carousel-actions"],
  ["showProductRating", ".gslider-product-carousel-rating"],
  ["showStockLabel", ".gslider-product-carousel-stock .stock"],
  ["showStockBar", ".gslider-product-carousel-stock-bar"],
  ["showCategoryLabel", ".gslider-product-carousel-categories"],
  ["showTagLabel", ".gslider-product-carousel-tags"],
  ["showProductSku", ".gslider-product-carousel-meta-item.is-sku"],
  ["showProductBrand", ".gslider-product-carousel-meta-item.is-brand"],
  ["showProductWeight", ".gslider-product-carousel-meta-item.is-weight"],
  [
    "showProductDimensions",
    ".gslider-product-carousel-meta-item.is-dimensions"
  ],
  [
    "showCustomField",
    ".gslider-product-carousel-meta-item.is-custom-field"
  ],
  ["showShareButton", ".gslider-product-carousel-share"],
  ["showQuantity", ".gslider-product-carousel-quantity"],
  ["showVariations", ".gslider-product-carousel-variations"],
  ["showBuyNow", ".gslider-product-carousel-buy-now"],
  ["showQuickView", ".gslider-product-carousel-quick-view-button"],
  ["showSaleCountdown", ".gslider-product-carousel-countdown"],
  ["showProductDescription", ".gslider-product-carousel-description"],
  [
    "showOutOfStockBadge",
    ".gslider-product-carousel-image .gslider-product-carousel-out-of-stock"
  ],
  ["showNewBadge", ".gslider-product-carousel-badge.is-new"],
  ["showFeaturedBadge", ".gslider-product-carousel-badge.is-featured"],
  ["showBestSellerBadge", ".gslider-product-carousel-badge.is-best-seller"],
  ["showTopRatedBadge", ".gslider-product-carousel-badge.is-top-rated"],
  ["showCustomBadge", ".gslider-product-carousel-badge.is-custom"]
];
var DEVICE_MEDIA2 = {
  Desktop: "(min-width: 1025px)",
  Tablet: "(min-width: 768px) and (max-width: 1024px)",
  Mobile: "(max-width: 767px)"
};
var IMAGE_RATIOS = {
  "1/1": "1 / 1",
  "5/4": "5 / 4",
  "4/5": "4 / 5",
  "3/4": "3 / 4",
  "2/3": "2 / 3",
  "4/3": "4 / 3",
  "16/9": "16 / 9"
};
var lineClamp = (type, lines) => type === "lines" && lines ? `-webkit-line-clamp: ${Math.min(
  10,
  Math.max(1, parseInt(lines, 10) || 2)
)};` : "";
var declare = (property, value) => value !== void 0 && value !== null && value !== "" ? `${property}: ${value};` : "";
var rule2 = (selector, declarations) => declarations.trim() ? `${selector} { ${declarations.trim()} }` : "";
var isShown = (attributes2, key, device) => attributes2[key]?.[device] !== false;
var buildHiddenPartsRule = (attributes2, device, wrapper) => {
  const card = `${wrapper} .gslider-product-carousel-card`;
  const hidden = TOGGLED_PARTS.filter(
    ([key]) => !isShown(attributes2, key, device)
  ).map(([, selector]) => `${card} ${selector}`);
  if (attributes2.quickViewStyle === "icon" && isShown(attributes2, "showProductImage", device) && Object.keys(DEVICE_MEDIA2).some(
    (each) => !isShown(attributes2, "showProductImage", each)
  )) {
    hidden.push(
      `${card} .gslider-product-carousel-actions > .gslider-product-carousel-quick-view-button`
    );
  }
  const noButton = isShown(attributes2, "showAddToCart", device) ? "" : `${card} { --gslider-pc-no-button: block; }`;
  return hidden.length ? `@media only screen and ${DEVICE_MEDIA2[device]} { ${hidden.join(
    ", "
  )} { display: none !important; } ${noButton} }` : "";
};
var buildCardStyles = (attributes2, wrapper) => {
  const card = `${wrapper} .gslider-product-carousel-card`;
  const border = attributes2.productCardBorder;
  const nameLink = `${wrapper} .gslider-product-carousel-name-link`;
  const button = `${wrapper} .gslider-product-carousel-actions .button`;
  const buttonBorder = attributes2.productButtonBorder;
  const imageBorder = attributes2.productImageBorder;
  const ratio = IMAGE_RATIOS[attributes2.productImageRatio];
  const fit = attributes2.productImageFit === "contain" ? "contain" : "cover";
  const getProductCardBackgroundNormalStyles = () => {
    const bgType = attributes2.productCardNormalBackgroundType;
    const bgColor = attributes2.productCardNormalClassicColor;
    const bgGradient = attributes2.productCardNormalGradientColor;
    const customGradient = attributes2.productCardNormalCustomGradientInputValue;
    const customGradientEnabled = attributes2.productCardNormalCustomGradientSwitcher;
    if (bgType === "gradient") {
      if (customGradientEnabled && customGradient) {
        return `background: ${customGradient};`;
      } else if (bgGradient) {
        return `background: ${bgGradient};`;
      } else if (bgColor) {
        return `background: ${bgColor};`;
      }
      return "";
    }
    return bgColor ? `background: ${bgColor};` : "";
  };
  const getProductCardBackgroundHoverStyles = () => {
    const bgType = attributes2.productCardHoverBackgroundType;
    const bgColor = attributes2.productCardHoverClassicColor;
    const bgGradient = attributes2.productCardHoverGradientColor;
    const customGradient = attributes2.productCardHoverCustomGradientInputValue;
    const customGradientEnabled = attributes2.productCardHoverCustomGradientSwitcher;
    if (bgType === "gradient") {
      if (customGradientEnabled && customGradient) {
        return `background: ${customGradient};`;
      } else if (bgGradient) {
        return `background: ${bgGradient};`;
      } else if (bgColor) {
        return `background: ${bgColor};`;
      }
      return "";
    }
    return bgColor ? `background: ${bgColor};` : "";
  };
  const cardColorRules = attributes2.cardColors ? [
    attributes2.cardColorOne,
    attributes2.cardColorTwo,
    attributes2.cardColorThree,
    attributes2.cardColorFour
  ].map(
    (color, index) => rule2(
      `${card}.is-color-${index + 1}`,
      declare("background", color)
    )
  ) : [];
  return [
    rule2(
      `${wrapper} .gslider-product-carousel-image img`,
      // A ratio crops (cover) or fits (contain) every image to one shape.
      ratio ? `aspect-ratio: ${ratio}; object-fit: ${fit};` : ""
    ),
    rule2(
      `${wrapper} .gslider-product-carousel-image::after`,
      attributes2.imageColorMode === "tint" ? declare("background-color", attributes2.imageTintColor) : ""
    ),
    rule2(
      `${wrapper} .gslider-product-carousel-image-link`,
      fit === "contain" ? declare(
        "background-color",
        attributes2.productImageBackground
      ) : ""
    ),
    rule2(
      `${wrapper} .gslider-product-carousel-image`,
      [
        imageBorder && imageBorder !== "none" ? `border-style: ${imageBorder};` : "",
        declare("border-color", attributes2.productImageBorderColor)
      ].join(" ")
    ),
    rule2(
      `${wrapper} .gslider-product-carousel-card:hover .gslider-product-carousel-image`,
      declare("border-color", attributes2.productImageBorderHoverColor)
    ),
    rule2(
      card,
      [
        getProductCardBackgroundNormalStyles(),
        border && border !== "none" ? `border-style: ${border};` : "",
        declare("border-color", attributes2.productCardBorderColor),
        declare(
          "box-shadow",
          attributes2.productCardBoxShadowCssValue
        )
      ].join(" ")
    ),
    ...cardColorRules,
    rule2(
      `${card}:hover`,
      [
        getProductCardBackgroundHoverStyles(),
        declare(
          "border-color",
          attributes2.productCardBorderHoverColor
        ),
        declare(
          "box-shadow",
          attributes2.productCardBoxShadowHoverCssValue
        )
      ].join(" ")
    ),
    rule2(
      `${wrapper} .gslider-product-carousel-terms, ${wrapper} .gslider-product-carousel-terms a`,
      declare("color", attributes2.termLabelColor)
    ),
    rule2(
      `${wrapper} .gslider-product-carousel-terms a:hover, ${wrapper} .gslider-product-carousel-terms a:focus-visible`,
      declare("color", attributes2.termLabelColorHover)
    ),
    rule2(
      `${wrapper} .gslider-product-carousel-description-text`,
      declare("color", attributes2.productDescriptionColor)
    ),
    rule2(
      `${wrapper} .gslider-product-carousel-read-more`,
      declare("color", attributes2.readMoreColor)
    ),
    rule2(
      `${wrapper} .gslider-product-carousel-read-more:hover, ${wrapper} .gslider-product-carousel-read-more:focus-visible`,
      declare("color", attributes2.readMoreColorHover)
    ),
    rule2(
      `${wrapper} .gslider-product-carousel-meta dd`,
      declare("color", attributes2.productMetaColor)
    ),
    rule2(
      `${wrapper} .gslider-product-carousel-meta dt`,
      declare("color", attributes2.productMetaLabelColor)
    ),
    /* The parts of the buttons row without a colour of their own (the
       View cart link, the "Added to cart" message and the quick view
       outline button) take the colour of the card's small text, or else of
       the product name, so they follow the card's colours. Cards only: the quick view dialog keeps
       its own colours. */
    rule2(
      `${wrapper} .gslider-product-carousel-card .gslider-product-carousel-actions`,
      declare(
        "color",
        attributes2.productMetaColor || attributes2.productNameColor
      )
    ),
    rule2(
      `${wrapper} .gslider-product-carousel-countdown`,
      declare("color", attributes2.saleCountdownColor)
    ),
    rule2(
      `${wrapper} .gslider-product-carousel-countdown.is-boxed .gslider-product-carousel-countdown-part`,
      [
        declare("color", attributes2.saleCountdownBoxTextColor),
        declare("background-color", attributes2.saleCountdownBoxColor)
      ].join(" ")
    ),
    rule2(nameLink, declare("color", attributes2.productNameColor)),
    /* The dots of a shortened name take the colour of the name's element.
       With `inherit` that is the theme's heading colour, as the link's. */
    rule2(
      `${wrapper} .gslider-product-carousel-name.is-clamped`,
      attributes2.productNameColor === "inherit" ? "" : declare("color", attributes2.productNameColor)
    ),
    rule2(
      `${nameLink}:hover, ${nameLink}:focus-visible`,
      declare("color", attributes2.productNameColorHover)
    ),
    rule2(
      `${wrapper} .gslider-product-carousel-price .price`,
      declare("color", attributes2.productPriceColor)
    ),
    rule2(
      `${wrapper} .gslider-product-carousel-price del`,
      declare("color", attributes2.productRegularPriceColor)
    ),
    rule2(
      `${wrapper} .gslider-product-carousel-price ins`,
      declare("color", attributes2.productSalePriceColor)
    ),
    rule2(
      button,
      [
        declare("color", attributes2.productButtonColor),
        declare(
          "background-color",
          attributes2.productButtonBackgroundColor
        ),
        buttonBorder && buttonBorder !== "none" ? `border-style: ${buttonBorder};` : "",
        declare("border-color", attributes2.productButtonBorderColor)
      ].join(" ")
    ),
    rule2(
      `${button}:hover, ${button}:focus-visible`,
      [
        declare("color", attributes2.productButtonColorHover),
        declare(
          "background-color",
          attributes2.productButtonBackgroundColorHover
        ),
        declare(
          "border-color",
          attributes2.productButtonBorderHoverColor
        )
      ].join(" ")
    ),
    rule2(
      `${wrapper} .gslider-product-carousel-stock .stock`,
      declare("color", attributes2.productStockColor)
    ),
    rule2(
      `${wrapper} .gslider-product-carousel-stock-bar`,
      declare("background-color", attributes2.stockBarTrackColor)
    ),
    rule2(
      `${wrapper} .gslider-product-carousel-stock-bar-fill`,
      declare("background-color", attributes2.stockBarColor)
    ),
    rule2(
      `${wrapper} .gslider-product-carousel-rating .star-rating span::before`,
      declare("color", attributes2.ratingStarColor)
    ),
    /* The compact rating is small text of the card, as the details are. */
    ...attributes2.ratingStyle === "compact" ? [
      rule2(
        `${wrapper} .gslider-product-carousel-rating-star`,
        declare("color", attributes2.ratingStarColor)
      ),
      rule2(
        `${wrapper} .gslider-product-carousel-rating.is-compact`,
        declare("color", attributes2.productMetaColor)
      )
    ] : [],
    rule2(
      `${wrapper} .gslider-product-carousel-image .onsale`,
      [
        declare("color", attributes2.saleBadgeColor),
        declare(
          "background-color",
          attributes2.saleBadgeBackgroundColor
        )
      ].join(" ")
    ),
    rule2(
      `${wrapper} .gslider-product-carousel-badge.is-new`,
      [
        declare("color", attributes2.newBadgeColor),
        declare(
          "background-color",
          attributes2.newBadgeBackgroundColor
        )
      ].join(" ")
    ),
    rule2(
      `${wrapper} .gslider-product-carousel-badge.is-featured`,
      [
        declare("color", attributes2.featuredBadgeColor),
        declare(
          "background-color",
          attributes2.featuredBadgeBackgroundColor
        )
      ].join(" ")
    ),
    rule2(
      `${wrapper} .gslider-product-carousel-badge.is-best-seller`,
      [
        declare("color", attributes2.bestSellerBadgeColor),
        declare(
          "background-color",
          attributes2.bestSellerBadgeBackgroundColor
        )
      ].join(" ")
    ),
    rule2(
      `${wrapper} .gslider-product-carousel-badge.is-top-rated`,
      [
        declare("color", attributes2.topRatedBadgeColor),
        declare(
          "background-color",
          attributes2.topRatedBadgeBackgroundColor
        )
      ].join(" ")
    ),
    rule2(
      `${wrapper} .gslider-product-carousel-badge.is-custom`,
      [
        declare("color", attributes2.customBadgeColor),
        declare(
          "background-color",
          attributes2.customBadgeBackgroundColor
        )
      ].join(" ")
    ),
    rule2(
      `${wrapper} .gslider-product-carousel-out-of-stock`,
      [
        declare("color", attributes2.outOfStockBadgeColor),
        declare(
          "background-color",
          attributes2.outOfStockBadgeBackgroundColor
        )
      ].join(" ")
    ),
    ...Object.keys(DEVICE_MEDIA2).map(
      (device) => buildHiddenPartsRule(attributes2, device, wrapper)
    )
  ].filter(Boolean).join(" ");
};
var buildCardDeviceStyles = (attributes2, device, wrapper) => {
  const isDesktop = device === "Desktop";
  const productCardPaddingCssStyle = {
    Desktop: attributes2.productCardPaddingDesktopCssStyle,
    Tablet: attributes2.productCardPaddingTabletCssStyle,
    Mobile: attributes2.productCardPaddingMobileCssStyle
  }[device];
  const productCardBorderCssStyle = {
    Desktop: attributes2.productCardBorderDesktopCssStyle,
    Tablet: attributes2.productCardBorderTabletCssStyle,
    Mobile: attributes2.productCardBorderMobileCssStyle
  }[device];
  const productCardBorderRadiusCssStyle = {
    Desktop: attributes2.productCardBorderRadiusDesktopCssStyle,
    Tablet: attributes2.productCardBorderRadiusTabletCssStyle,
    Mobile: attributes2.productCardBorderRadiusMobileCssStyle
  }[device];
  const productImageBorderCssStyle = {
    Desktop: attributes2.productImageBorderDesktopCssStyle,
    Tablet: attributes2.productImageBorderTabletCssStyle,
    Mobile: attributes2.productImageBorderMobileCssStyle
  }[device];
  const productImageBorderRadiusCssStyle = {
    Desktop: attributes2.productImageBorderRadiusDesktopCssStyle,
    Tablet: attributes2.productImageBorderRadiusTabletCssStyle,
    Mobile: attributes2.productImageBorderRadiusMobileCssStyle
  }[device];
  const saleBadgeBorderRadiusCssStyle = {
    Desktop: attributes2.saleBadgeBorderRadiusDesktopCssStyle,
    Tablet: attributes2.saleBadgeBorderRadiusTabletCssStyle,
    Mobile: attributes2.saleBadgeBorderRadiusMobileCssStyle
  }[device];
  const productButtonPaddingCssStyle = {
    Desktop: attributes2.productButtonPaddingDesktopCssStyle,
    Tablet: attributes2.productButtonPaddingTabletCssStyle,
    Mobile: attributes2.productButtonPaddingMobileCssStyle
  }[device];
  const productButtonBorderCssStyle = {
    Desktop: attributes2.productButtonBorderDesktopCssStyle,
    Tablet: attributes2.productButtonBorderTabletCssStyle,
    Mobile: attributes2.productButtonBorderMobileCssStyle
  }[device];
  const productButtonBorderRadiusCssStyle = {
    Desktop: attributes2.productButtonBorderRadiusDesktopCssStyle,
    Tablet: attributes2.productButtonBorderRadiusTabletCssStyle,
    Mobile: attributes2.productButtonBorderRadiusMobileCssStyle
  }[device];
  const productNameTypography = `
		${isDesktop && attributes2.productNameFontFamily ? `font-family: ${attributes2.productNameFontFamily};` : ""}
		${attributes2.productNameFontSize?.[device] && attributes2.productNameFontSizeUnits?.[device] ? `font-size: ${attributes2.productNameFontSize[device]}${attributes2.productNameFontSizeUnits[device]};` : ""}
		${isDesktop && attributes2.productNameFontWeight ? `font-weight: ${attributes2.productNameFontWeight};` : ""}
		${isDesktop && attributes2.productNameFontStyle ? `font-style: ${attributes2.productNameFontStyle};` : ""}
		${isDesktop && attributes2.productNameTextTransform ? `text-transform: ${attributes2.productNameTextTransform};` : ""}
		${isDesktop && attributes2.productNameTextDecoration ? `text-decoration: ${attributes2.productNameTextDecoration};` : ""}
		${attributes2.productNameLineHeight?.[device] && attributes2.productNameLineHeightUnits?.[device] ? `line-height: ${attributes2.productNameLineHeight[device]}${attributes2.productNameLineHeightUnits[device]};` : ""}
		${attributes2.productNameLetterSpacing?.[device] && attributes2.productNameLetterSpacingUnits?.[device] ? `letter-spacing: ${attributes2.productNameLetterSpacing[device]}${attributes2.productNameLetterSpacingUnits[device]};` : ""}
		${attributes2.productNameWordSpacing?.[device] && attributes2.productNameWordSpacingUnits?.[device] ? `word-spacing: ${attributes2.productNameWordSpacing[device]}${attributes2.productNameWordSpacingUnits[device]};` : ""}
	`;
  const termLabelTypography = `
		${isDesktop && attributes2.termLabelFontFamily ? `font-family: ${attributes2.termLabelFontFamily};` : ""}
		${attributes2.termLabelFontSize?.[device] && attributes2.termLabelFontSizeUnits?.[device] ? `font-size: ${attributes2.termLabelFontSize[device]}${attributes2.termLabelFontSizeUnits[device]};` : ""}
		${isDesktop && attributes2.termLabelFontWeight ? `font-weight: ${attributes2.termLabelFontWeight};` : ""}
		${isDesktop && attributes2.termLabelFontStyle ? `font-style: ${attributes2.termLabelFontStyle};` : ""}
		${isDesktop && attributes2.termLabelTextTransform ? `text-transform: ${attributes2.termLabelTextTransform};` : ""}
		${isDesktop && attributes2.termLabelTextDecoration ? `text-decoration: ${attributes2.termLabelTextDecoration};` : ""}
		${attributes2.termLabelLineHeight?.[device] && attributes2.termLabelLineHeightUnits?.[device] ? `line-height: ${attributes2.termLabelLineHeight[device]}${attributes2.termLabelLineHeightUnits[device]};` : ""}
		${attributes2.termLabelLetterSpacing?.[device] && attributes2.termLabelLetterSpacingUnits?.[device] ? `letter-spacing: ${attributes2.termLabelLetterSpacing[device]}${attributes2.termLabelLetterSpacingUnits[device]};` : ""}
		${attributes2.termLabelWordSpacing?.[device] && attributes2.termLabelWordSpacingUnits?.[device] ? `word-spacing: ${attributes2.termLabelWordSpacing[device]}${attributes2.termLabelWordSpacingUnits[device]};` : ""}
	`;
  const saleCountdownTypography = `
		${isDesktop && attributes2.saleCountdownFontFamily ? `font-family: ${attributes2.saleCountdownFontFamily};` : ""}
		${attributes2.saleCountdownFontSize?.[device] && attributes2.saleCountdownFontSizeUnits?.[device] ? `font-size: ${attributes2.saleCountdownFontSize[device]}${attributes2.saleCountdownFontSizeUnits[device]};` : ""}
		${isDesktop && attributes2.saleCountdownFontWeight ? `font-weight: ${attributes2.saleCountdownFontWeight};` : ""}
		${isDesktop && attributes2.saleCountdownFontStyle ? `font-style: ${attributes2.saleCountdownFontStyle};` : ""}
		${isDesktop && attributes2.saleCountdownTextTransform ? `text-transform: ${attributes2.saleCountdownTextTransform};` : ""}
		${isDesktop && attributes2.saleCountdownTextDecoration ? `text-decoration: ${attributes2.saleCountdownTextDecoration};` : ""}
		${attributes2.saleCountdownLineHeight?.[device] && attributes2.saleCountdownLineHeightUnits?.[device] ? `line-height: ${attributes2.saleCountdownLineHeight[device]}${attributes2.saleCountdownLineHeightUnits[device]};` : ""}
		${attributes2.saleCountdownLetterSpacing?.[device] && attributes2.saleCountdownLetterSpacingUnits?.[device] ? `letter-spacing: ${attributes2.saleCountdownLetterSpacing[device]}${attributes2.saleCountdownLetterSpacingUnits[device]};` : ""}
		${attributes2.saleCountdownWordSpacing?.[device] && attributes2.saleCountdownWordSpacingUnits?.[device] ? `word-spacing: ${attributes2.saleCountdownWordSpacing[device]}${attributes2.saleCountdownWordSpacingUnits[device]};` : ""}
	`;
  const productMetaTypography = `
		${isDesktop && attributes2.productMetaFontFamily ? `font-family: ${attributes2.productMetaFontFamily};` : ""}
		${attributes2.productMetaFontSize?.[device] && attributes2.productMetaFontSizeUnits?.[device] ? `font-size: ${attributes2.productMetaFontSize[device]}${attributes2.productMetaFontSizeUnits[device]};` : ""}
		${isDesktop && attributes2.productMetaFontWeight ? `font-weight: ${attributes2.productMetaFontWeight};` : ""}
		${isDesktop && attributes2.productMetaFontStyle ? `font-style: ${attributes2.productMetaFontStyle};` : ""}
		${isDesktop && attributes2.productMetaTextTransform ? `text-transform: ${attributes2.productMetaTextTransform};` : ""}
		${isDesktop && attributes2.productMetaTextDecoration ? `text-decoration: ${attributes2.productMetaTextDecoration};` : ""}
		${attributes2.productMetaLineHeight?.[device] && attributes2.productMetaLineHeightUnits?.[device] ? `line-height: ${attributes2.productMetaLineHeight[device]}${attributes2.productMetaLineHeightUnits[device]};` : ""}
		${attributes2.productMetaLetterSpacing?.[device] && attributes2.productMetaLetterSpacingUnits?.[device] ? `letter-spacing: ${attributes2.productMetaLetterSpacing[device]}${attributes2.productMetaLetterSpacingUnits[device]};` : ""}
		${attributes2.productMetaWordSpacing?.[device] && attributes2.productMetaWordSpacingUnits?.[device] ? `word-spacing: ${attributes2.productMetaWordSpacing[device]}${attributes2.productMetaWordSpacingUnits[device]};` : ""}
	`;
  const productDescriptionTypography = `
		${isDesktop && attributes2.productDescriptionFontFamily ? `font-family: ${attributes2.productDescriptionFontFamily};` : ""}
		${attributes2.productDescriptionFontSize?.[device] && attributes2.productDescriptionFontSizeUnits?.[device] ? `font-size: ${attributes2.productDescriptionFontSize[device]}${attributes2.productDescriptionFontSizeUnits[device]};` : ""}
		${isDesktop && attributes2.productDescriptionFontWeight ? `font-weight: ${attributes2.productDescriptionFontWeight};` : ""}
		${isDesktop && attributes2.productDescriptionFontStyle ? `font-style: ${attributes2.productDescriptionFontStyle};` : ""}
		${isDesktop && attributes2.productDescriptionTextTransform ? `text-transform: ${attributes2.productDescriptionTextTransform};` : ""}
		${isDesktop && attributes2.productDescriptionTextDecoration ? `text-decoration: ${attributes2.productDescriptionTextDecoration};` : ""}
		${attributes2.productDescriptionLineHeight?.[device] && attributes2.productDescriptionLineHeightUnits?.[device] ? `line-height: ${attributes2.productDescriptionLineHeight[device]}${attributes2.productDescriptionLineHeightUnits[device]};` : ""}
		${attributes2.productDescriptionLetterSpacing?.[device] && attributes2.productDescriptionLetterSpacingUnits?.[device] ? `letter-spacing: ${attributes2.productDescriptionLetterSpacing[device]}${attributes2.productDescriptionLetterSpacingUnits[device]};` : ""}
		${attributes2.productDescriptionWordSpacing?.[device] && attributes2.productDescriptionWordSpacingUnits?.[device] ? `word-spacing: ${attributes2.productDescriptionWordSpacing[device]}${attributes2.productDescriptionWordSpacingUnits[device]};` : ""}
	`;
  const readMoreTypography = `
		${isDesktop && attributes2.readMoreFontFamily ? `font-family: ${attributes2.readMoreFontFamily};` : ""}
		${attributes2.readMoreFontSize?.[device] && attributes2.readMoreFontSizeUnits?.[device] ? `font-size: ${attributes2.readMoreFontSize[device]}${attributes2.readMoreFontSizeUnits[device]};` : ""}
		${isDesktop && attributes2.readMoreFontWeight ? `font-weight: ${attributes2.readMoreFontWeight};` : ""}
		${isDesktop && attributes2.readMoreFontStyle ? `font-style: ${attributes2.readMoreFontStyle};` : ""}
		${isDesktop && attributes2.readMoreTextTransform ? `text-transform: ${attributes2.readMoreTextTransform};` : ""}
		${isDesktop && attributes2.readMoreTextDecoration ? `text-decoration: ${attributes2.readMoreTextDecoration};` : ""}
		${attributes2.readMoreLineHeight?.[device] && attributes2.readMoreLineHeightUnits?.[device] ? `line-height: ${attributes2.readMoreLineHeight[device]}${attributes2.readMoreLineHeightUnits[device]};` : ""}
		${attributes2.readMoreLetterSpacing?.[device] && attributes2.readMoreLetterSpacingUnits?.[device] ? `letter-spacing: ${attributes2.readMoreLetterSpacing[device]}${attributes2.readMoreLetterSpacingUnits[device]};` : ""}
		${attributes2.readMoreWordSpacing?.[device] && attributes2.readMoreWordSpacingUnits?.[device] ? `word-spacing: ${attributes2.readMoreWordSpacing[device]}${attributes2.readMoreWordSpacingUnits[device]};` : ""}
	`;
  const productPriceTypography = `
		${isDesktop && attributes2.productPriceFontFamily ? `font-family: ${attributes2.productPriceFontFamily};` : ""}
		${attributes2.productPriceFontSize?.[device] && attributes2.productPriceFontSizeUnits?.[device] ? `font-size: ${attributes2.productPriceFontSize[device]}${attributes2.productPriceFontSizeUnits[device]};` : ""}
		${isDesktop && attributes2.productPriceFontWeight ? `font-weight: ${attributes2.productPriceFontWeight};` : ""}
		${isDesktop && attributes2.productPriceFontStyle ? `font-style: ${attributes2.productPriceFontStyle};` : ""}
		${isDesktop && attributes2.productPriceTextTransform ? `text-transform: ${attributes2.productPriceTextTransform};` : ""}
		${isDesktop && attributes2.productPriceTextDecoration ? `text-decoration: ${attributes2.productPriceTextDecoration};` : ""}
		${attributes2.productPriceLineHeight?.[device] && attributes2.productPriceLineHeightUnits?.[device] ? `line-height: ${attributes2.productPriceLineHeight[device]}${attributes2.productPriceLineHeightUnits[device]};` : ""}
		${attributes2.productPriceLetterSpacing?.[device] && attributes2.productPriceLetterSpacingUnits?.[device] ? `letter-spacing: ${attributes2.productPriceLetterSpacing[device]}${attributes2.productPriceLetterSpacingUnits[device]};` : ""}
		${attributes2.productPriceWordSpacing?.[device] && attributes2.productPriceWordSpacingUnits?.[device] ? `word-spacing: ${attributes2.productPriceWordSpacing[device]}${attributes2.productPriceWordSpacingUnits[device]};` : ""}
	`;
  const saleBadgeTypography = `
		${isDesktop && attributes2.saleBadgeFontFamily ? `font-family: ${attributes2.saleBadgeFontFamily};` : ""}
		${attributes2.saleBadgeFontSize?.[device] && attributes2.saleBadgeFontSizeUnits?.[device] ? `font-size: ${attributes2.saleBadgeFontSize[device]}${attributes2.saleBadgeFontSizeUnits[device]};` : ""}
		${isDesktop && attributes2.saleBadgeFontWeight ? `font-weight: ${attributes2.saleBadgeFontWeight};` : ""}
		${isDesktop && attributes2.saleBadgeFontStyle ? `font-style: ${attributes2.saleBadgeFontStyle};` : ""}
		${isDesktop && attributes2.saleBadgeTextTransform ? `text-transform: ${attributes2.saleBadgeTextTransform};` : ""}
		${isDesktop && attributes2.saleBadgeTextDecoration ? `text-decoration: ${attributes2.saleBadgeTextDecoration};` : ""}
		${attributes2.saleBadgeLineHeight?.[device] && attributes2.saleBadgeLineHeightUnits?.[device] ? `line-height: ${attributes2.saleBadgeLineHeight[device]}${attributes2.saleBadgeLineHeightUnits[device]};` : ""}
		${attributes2.saleBadgeLetterSpacing?.[device] && attributes2.saleBadgeLetterSpacingUnits?.[device] ? `letter-spacing: ${attributes2.saleBadgeLetterSpacing[device]}${attributes2.saleBadgeLetterSpacingUnits[device]};` : ""}
		${attributes2.saleBadgeWordSpacing?.[device] && attributes2.saleBadgeWordSpacingUnits?.[device] ? `word-spacing: ${attributes2.saleBadgeWordSpacing[device]}${attributes2.saleBadgeWordSpacingUnits[device]};` : ""}
	`;
  const outOfStockBadgeTypography = `
		${isDesktop && attributes2.outOfStockBadgeFontFamily ? `font-family: ${attributes2.outOfStockBadgeFontFamily};` : ""}
		${attributes2.outOfStockBadgeFontSize?.[device] && attributes2.outOfStockBadgeFontSizeUnits?.[device] ? `font-size: ${attributes2.outOfStockBadgeFontSize[device]}${attributes2.outOfStockBadgeFontSizeUnits[device]};` : ""}
		${isDesktop && attributes2.outOfStockBadgeFontWeight ? `font-weight: ${attributes2.outOfStockBadgeFontWeight};` : ""}
		${isDesktop && attributes2.outOfStockBadgeFontStyle ? `font-style: ${attributes2.outOfStockBadgeFontStyle};` : ""}
		${isDesktop && attributes2.outOfStockBadgeTextTransform ? `text-transform: ${attributes2.outOfStockBadgeTextTransform};` : ""}
		${isDesktop && attributes2.outOfStockBadgeTextDecoration ? `text-decoration: ${attributes2.outOfStockBadgeTextDecoration};` : ""}
		${attributes2.outOfStockBadgeLineHeight?.[device] && attributes2.outOfStockBadgeLineHeightUnits?.[device] ? `line-height: ${attributes2.outOfStockBadgeLineHeight[device]}${attributes2.outOfStockBadgeLineHeightUnits[device]};` : ""}
		${attributes2.outOfStockBadgeLetterSpacing?.[device] && attributes2.outOfStockBadgeLetterSpacingUnits?.[device] ? `letter-spacing: ${attributes2.outOfStockBadgeLetterSpacing[device]}${attributes2.outOfStockBadgeLetterSpacingUnits[device]};` : ""}
		${attributes2.outOfStockBadgeWordSpacing?.[device] && attributes2.outOfStockBadgeWordSpacingUnits?.[device] ? `word-spacing: ${attributes2.outOfStockBadgeWordSpacing[device]}${attributes2.outOfStockBadgeWordSpacingUnits[device]};` : ""}
	`;
  const productStockTypography = `
		${isDesktop && attributes2.productStockFontFamily ? `font-family: ${attributes2.productStockFontFamily};` : ""}
		${attributes2.productStockFontSize?.[device] && attributes2.productStockFontSizeUnits?.[device] ? `font-size: ${attributes2.productStockFontSize[device]}${attributes2.productStockFontSizeUnits[device]};` : ""}
		${isDesktop && attributes2.productStockFontWeight ? `font-weight: ${attributes2.productStockFontWeight};` : ""}
		${isDesktop && attributes2.productStockFontStyle ? `font-style: ${attributes2.productStockFontStyle};` : ""}
		${isDesktop && attributes2.productStockTextTransform ? `text-transform: ${attributes2.productStockTextTransform};` : ""}
		${isDesktop && attributes2.productStockTextDecoration ? `text-decoration: ${attributes2.productStockTextDecoration};` : ""}
		${attributes2.productStockLineHeight?.[device] && attributes2.productStockLineHeightUnits?.[device] ? `line-height: ${attributes2.productStockLineHeight[device]}${attributes2.productStockLineHeightUnits[device]};` : ""}
		${attributes2.productStockLetterSpacing?.[device] && attributes2.productStockLetterSpacingUnits?.[device] ? `letter-spacing: ${attributes2.productStockLetterSpacing[device]}${attributes2.productStockLetterSpacingUnits[device]};` : ""}
		${attributes2.productStockWordSpacing?.[device] && attributes2.productStockWordSpacingUnits?.[device] ? `word-spacing: ${attributes2.productStockWordSpacing[device]}${attributes2.productStockWordSpacingUnits[device]};` : ""}
	`;
  const productButtonTypography = `
		${isDesktop && attributes2.productButtonFontFamily ? `font-family: ${attributes2.productButtonFontFamily};` : ""}
		${attributes2.productButtonFontSize?.[device] && attributes2.productButtonFontSizeUnits?.[device] ? `font-size: ${attributes2.productButtonFontSize[device]}${attributes2.productButtonFontSizeUnits[device]};` : ""}
		${isDesktop && attributes2.productButtonFontWeight ? `font-weight: ${attributes2.productButtonFontWeight};` : ""}
		${isDesktop && attributes2.productButtonFontStyle ? `font-style: ${attributes2.productButtonFontStyle};` : ""}
		${isDesktop && attributes2.productButtonTextTransform ? `text-transform: ${attributes2.productButtonTextTransform};` : ""}
		${isDesktop && attributes2.productButtonTextDecoration ? `text-decoration: ${attributes2.productButtonTextDecoration};` : ""}
		${attributes2.productButtonLineHeight?.[device] && attributes2.productButtonLineHeightUnits?.[device] ? `line-height: ${attributes2.productButtonLineHeight[device]}${attributes2.productButtonLineHeightUnits[device]};` : ""}
		${attributes2.productButtonLetterSpacing?.[device] && attributes2.productButtonLetterSpacingUnits?.[device] ? `letter-spacing: ${attributes2.productButtonLetterSpacing[device]}${attributes2.productButtonLetterSpacingUnits[device]};` : ""}
		${attributes2.productButtonWordSpacing?.[device] && attributes2.productButtonWordSpacingUnits?.[device] ? `word-spacing: ${attributes2.productButtonWordSpacing[device]}${attributes2.productButtonWordSpacingUnits[device]};` : ""}
	`;
  return [
    buildContentPositionStyles(attributes2, device, wrapper),
    /* Where the quantity is off, Market's button has room for its text
       (style.scss reads these two). */
    attributes2.addToCartStyle === "icon" && ["Desktop", "Tablet", "Mobile"].some(
      (each) => isShown(attributes2, "showQuantity", each)
    ) && ["Desktop", "Tablet", "Mobile"].some(
      (each) => !isShown(attributes2, "showQuantity", each)
    ) ? rule2(
      `${wrapper} .gslider-product-carousel-actions`,
      isShown(attributes2, "showQuantity", device) ? "--gslider-pc-lone-text: initial; --gslider-pc-lone-icon: initial;" : "--gslider-pc-lone-text: 14px; --gslider-pc-lone-icon: none;"
    ) : "",
    rule2(
      `${wrapper} .gslider-product-carousel-card`,
      [
        declare(
          "text-align",
          attributes2.productTextAlign?.[device]
        ),
        declare("padding", productCardPaddingCssStyle),
        declare("border-width", productCardBorderCssStyle),
        declare("border-radius", productCardBorderRadiusCssStyle)
      ].join(" ")
    ),
    rule2(
      `${wrapper} .gslider-product-carousel-image`,
      [
        declare("border-width", productImageBorderCssStyle),
        productImageBorderRadiusCssStyle ? `border-radius: ${productImageBorderRadiusCssStyle}; overflow: hidden;` : ""
      ].join(" ")
    ),
    rule2(
      `${wrapper} .gslider-product-carousel-image img`,
      attributes2.productImageHeight?.[device] ? `height: ${parseFloat(
        attributes2.productImageHeight[device]
      )}px; object-fit: ${attributes2.productImageFit === "contain" ? "contain" : "cover"};` : ""
    ),
    rule2(
      `${wrapper} .gslider-product-carousel-name`,
      productNameTypography
    ),
    rule2(
      `${wrapper} .gslider-product-carousel-terms`,
      termLabelTypography
    ),
    rule2(
      `${wrapper} .gslider-product-carousel-countdown`,
      saleCountdownTypography
    ),
    rule2(
      `${wrapper} .gslider-product-carousel-meta`,
      productMetaTypography
    ),
    rule2(
      `${wrapper} .gslider-product-carousel-name.is-clamped`,
      lineClamp(
        attributes2.productNameLimitType,
        attributes2.productNameLimit?.[device]
      )
    ),
    rule2(
      `${wrapper} .gslider-product-carousel-description-text`,
      [
        productDescriptionTypography,
        lineClamp(
          attributes2.productDescriptionLimitType,
          attributes2.productDescriptionLimit?.[device]
        )
      ].join(" ")
    ),
    rule2(
      `${wrapper} .gslider-product-carousel-read-more`,
      readMoreTypography
    ),
    rule2(
      `${wrapper} .gslider-product-carousel-price .price`,
      productPriceTypography
    ),
    rule2(
      `${wrapper} .gslider-product-carousel-image .onsale`,
      [
        declare("border-radius", saleBadgeBorderRadiusCssStyle),
        saleBadgeTypography
      ].join(" ")
    ),
    rule2(
      `${wrapper} .gslider-product-carousel-out-of-stock`,
      outOfStockBadgeTypography
    ),
    rule2(
      `${wrapper} .gslider-product-carousel-rating .star-rating`,
      attributes2.ratingStarSize?.[device] ? `font-size: ${attributes2.ratingStarSize[device]}px;` : ""
    ),
    rule2(
      `${wrapper} .gslider-product-carousel-rating-star`,
      attributes2.ratingStyle === "compact" && attributes2.ratingStarSize?.[device] ? `font-size: ${attributes2.ratingStarSize[device]}px;` : ""
    ),
    rule2(
      `${wrapper} .gslider-product-carousel-stock .stock`,
      productStockTypography
    ),
    rule2(
      `${wrapper} .gslider-product-carousel-stock-bar`,
      attributes2.stockBarHeight?.[device] ? `height: ${attributes2.stockBarHeight[device]}px;` : ""
    ),
    rule2(
      `${wrapper} .gslider-product-carousel-actions .button`,
      [
        productButtonTypography,
        declare("padding", productButtonPaddingCssStyle),
        declare("border-width", productButtonBorderCssStyle),
        declare("border-radius", productButtonBorderRadiusCssStyle)
      ].join(" ")
    )
  ].filter(Boolean).join(" ");
};

// ../../src/blocks/product-carousel/styling/buildStartStyles.ts
var MIN_CARD_WIDTH = 200;
var PEEK = 0.25;
var DEFAULT_COLUMNS2 = { Desktop: 3, Tablet: 2, Mobile: 1 };
var DEFAULT_GAP = 10;
var startColumns = (attributes2, device) => {
  const raw = parseFloat(
    attributes2.carouselPerColumn?.[device]
  );
  let columns = Number.isFinite(raw) ? Math.max(1, raw) : DEFAULT_COLUMNS2[device];
  if (attributes2.peekNextProduct?.[device]) {
    columns += PEEK;
  }
  return Math.round(columns * 100) / 100;
};
var startGap = (attributes2, device) => {
  const raw = parseInt(
    attributes2.carouselPerColumnGap?.[device],
    10
  );
  return Number.isFinite(raw) ? raw : DEFAULT_GAP;
};
var startPagination = (attributes2, device) => {
  const mode = attributes2.carouselMode || "carousel";
  if (mode === "marquee" || mode === "mobile-only" && device === "Desktop" || attributes2.paginationType === "progressbar") {
    return 0;
  }
  const shown = attributes2.showPagination?.[device];
  return shown === void 0 || shown ? 1 : 0;
};
var buildStartStyles = (attributes2, device, wrapper) => `
        ${wrapper} {
            --gslider-start-pagination: ${startPagination(
  attributes2,
  device
)};
        }
        ${wrapper} > .swiper {
            --gslider-start-columns: ${startColumns(attributes2, device)};
            --gslider-start-gap: ${startGap(attributes2, device)}px;
            --gslider-start-min-card: ${device === "Mobile" ? 0 : MIN_CARD_WIDTH}px;
        }
	`;
var buildStartStyles_default = buildStartStyles;

// ../../src/carousel/styling/buildCardHoverStyles.ts
var CARD_HOVER_ANIMATIONS = [
  "lift",
  "zoom",
  "lift-zoom",
  "pop",
  "shadow-depth",
  "border-glow"
];
var SHADOW = "box-shadow: 0 20px 40px rgba(0,0,0,0.12), 0 8px 16px rgba(0,0,0,0.08);";
var activeDeclarations = (animation, duration) => {
  switch (animation) {
    case "lift":
      return `transform: translateY(var(--card-hover-lift)); ${SHADOW}`;
    case "zoom":
      return "transform: scale(var(--card-hover-scale));";
    case "lift-zoom":
      return `transform: translateY(var(--card-hover-lift)) scale(var(--card-hover-scale)); ${SHADOW}`;
    case "pop":
      return `animation: gsliderPop ${duration}ms ease-in-out;`;
    case "shadow-depth":
      return "transform: translateY(var(--card-hover-lift)); box-shadow: 0 20px 25px -5px var(--card-hover-shadow-color), 0 10px 10px -5px var(--card-hover-shadow-color);";
    case "border-glow":
      return "border-color: var(--card-hover-glow-color); box-shadow: 0 0 var(--card-hover-glow-size) var(--card-hover-glow-color);";
  }
  return "";
};
var buildCardHoverStyles = (attributes2, card) => {
  const animation = attributes2.cardHoverAnimation;
  if (!CARD_HOVER_ANIMATIONS.includes(animation)) {
    return "";
  }
  const duration = parseInt(
    attributes2.cardHoverAnimationDuration?.Desktop,
    10
  ) || 300;
  const active = activeDeclarations(animation, duration);
  return `
		${card} {
			--card-hover-lift: -${parseFloat(
    attributes2.cardHoverLift?.Desktop ?? 8
  ) || 0}px;
			--card-hover-scale: ${parseFloat(
    attributes2.cardHoverScale?.Desktop ?? 1.03
  ) || 1};
			--card-hover-pop-scale: ${parseFloat(
    attributes2.cardHoverPopScale?.Desktop ?? 1.06
  ) || 1};
			--card-hover-shadow-color: ${attributes2.cardHoverShadowColor || "rgba(0, 0, 0, 0.25)"};
			--card-hover-glow-color: ${attributes2.cardHoverGlowColor || "rgba(0, 122, 255, 0.5)"};
			--card-hover-glow-size: ${parseFloat(
    attributes2.cardHoverGlowSize?.Desktop ?? 15
  ) || 0}px;
		}
		@media (prefers-reduced-motion: no-preference) {
			${card} {
				transition: transform ${duration}ms ease-out, box-shadow ${duration}ms ease-out, border-color ${duration}ms ease-out;
			}
			${card}:focus-within { ${active} }
		}
		@media (prefers-reduced-motion: no-preference) and (hover: hover) {
			${card}:hover { ${active} }
		}
	`;
};
var buildCardHoverStyles_default = buildCardHoverStyles;

// ../../src/blocks/product-carousel/styling.ts
var DEFAULT_GAP2 = { Desktop: 20, Tablet: 20, Mobile: 0 };
var WRAPPER_CLASS = "gslider-product-carousel-wrapper";
var DEVICES2 = {
  Tablet: "1024px",
  Mobile: "767px"
};
var declare2 = (property, value) => value !== void 0 && value !== null && value !== "" ? `${property}: ${value};` : "";
var getGlobalBackgroundNormalStyles = (attributes2, device) => {
  const bgType = attributes2.globalNormalBackgroundType;
  const bgColor = attributes2.globalNormalClassicColor;
  const bgGradient = attributes2.globalNormalGradientColor;
  const customGradient = attributes2.globalNormalCustomGradientInputValue;
  const customGradientEnabled = attributes2.globalNormalCustomGradientSwitcher;
  const bgImageUrl = attributes2.globalNormalBackgroundImageUrl?.[device];
  const largerImageUrl = device === "Mobile" && attributes2.globalNormalBackgroundImageUrl?.Tablet || device !== "Desktop" && attributes2.globalNormalBackgroundImageUrl?.Desktop;
  const bgImagePosition = attributes2.globalNormalBackgroundImagePosition?.[device];
  const bgAttachment = attributes2.globalNormalBackgroundImageAttachment?.[device];
  const bgRepeat = attributes2.globalNormalBackgroundImageRepeat?.[device];
  const bgSize = attributes2.globalNormalBackgroundImageSize?.[device];
  if (bgType === "gradient") {
    if (customGradientEnabled && customGradient) {
      return `background: ${customGradient};`;
    } else if (bgGradient) {
      return `background: ${bgGradient};`;
    } else if (bgColor) {
      return `background: ${bgColor};`;
    }
    return "";
  }
  const colorProperty = !bgImageUrl && largerImageUrl ? "background-color" : "background";
  let styles = bgColor ? { [colorProperty]: bgColor } : {};
  if (bgImageUrl) {
    styles = {
      ...styles,
      "background-image": `url(${bgImageUrl})`,
      "background-position": bgImagePosition ? `${bgImagePosition.x * 100}% ${bgImagePosition.y * 100}%` : "50% 50%",
      "background-attachment": bgAttachment || void 0,
      "background-repeat": bgRepeat || void 0,
      "background-size": bgSize || void 0
    };
  }
  return Object.entries(styles).map(([key, value]) => `${key}: ${value};`).join(" ");
};
var getGlobalBackgroundHoverStyles = (attributes2, device) => {
  const bgType = attributes2.globalHoverBackgroundType;
  const bgColor = attributes2.globalHoverClassicColor;
  const bgGradient = attributes2.globalHoverGradientColor;
  const customGradient = attributes2.globalHoverCustomGradientInputValue;
  const customGradientEnabled = attributes2.globalHoverCustomGradientSwitcher;
  const bgImageUrl = attributes2.globalHoverBackgroundImageUrl?.[device];
  const bgImagePosition = attributes2.globalHoverBackgroundImagePosition?.[device];
  const bgAttachment = attributes2.globalHoverBackgroundImageAttachment?.[device];
  const bgRepeat = attributes2.globalHoverBackgroundImageRepeat?.[device];
  const bgSize = attributes2.globalHoverBackgroundImageSize?.[device];
  if (bgType === "gradient") {
    if (customGradientEnabled && customGradient) {
      return `background: ${customGradient};`;
    } else if (bgGradient) {
      return `background: ${bgGradient};`;
    } else if (bgColor) {
      return `background: ${bgColor};`;
    }
    return "";
  }
  let styles = bgColor ? { background: bgColor } : {};
  if (bgImageUrl) {
    styles = {
      ...styles,
      "background-image": `url(${bgImageUrl})`,
      "background-position": bgImagePosition ? `${bgImagePosition.x * 100}% ${bgImagePosition.y * 100}%` : "50% 50%",
      "background-attachment": bgAttachment || void 0,
      "background-repeat": bgRepeat || void 0,
      "background-size": bgSize || void 0
    };
  }
  return Object.entries(styles).map(([key, value]) => `${key}: ${value};`).join(" ");
};
var deviceRules = (attributes2, device, wrapper) => {
  const globalMarginCssStyle = {
    Desktop: attributes2.globalMarginDesktopCssStyle,
    Tablet: attributes2.globalMarginTabletCssStyle,
    Mobile: attributes2.globalMarginMobileCssStyle
  }[device];
  const globalPaddingCssStyle = {
    Desktop: attributes2.globalPaddingDesktopCssStyle,
    Tablet: attributes2.globalPaddingTabletCssStyle,
    Mobile: attributes2.globalPaddingMobileCssStyle
  }[device];
  const globalBorderCssStyle = {
    Desktop: attributes2.globalBorderDesktopCssStyle,
    Tablet: attributes2.globalBorderTabletCssStyle,
    Mobile: attributes2.globalBorderMobileCssStyle
  }[device];
  const globalBorderRadiusCssStyle = {
    Desktop: attributes2.globalBorderRadiusDesktopCssStyle,
    Tablet: attributes2.globalBorderRadiusTabletCssStyle,
    Mobile: attributes2.globalBorderRadiusMobileCssStyle
  }[device];
  return `
        ${wrapper} {
            ${verticalHeight_default(attributes2, device)}
            ${device === "Desktop" ? "" : getGlobalBackgroundNormalStyles(attributes2, device)}
            ${declare2("margin", globalMarginCssStyle)}
            ${declare2("padding", globalPaddingCssStyle)}
            ${declare2("border-width", globalBorderCssStyle)}
            ${declare2("border-radius", globalBorderRadiusCssStyle)}
            ${declare2("z-index", attributes2.globalZIndex?.[device])}
            --gslider-hover-room-x: ${Math.min(
    8,
    Math.max(
      0,
      parseFloat(
        attributes2.carouselPerColumnGap?.[device] ?? DEFAULT_GAP2[device]
      ) / 2 || 0
    )
  )}px;
        }
	`;
};
var generateProductCarouselStyle = (attributes2) => {
  const {
    blockId,
    globalBorder,
    globalBorderColor,
    globalBorderHoverColor,
    globalBoxShadowCssValue,
    globalBoxShadowHoverCssValue
  } = attributes2;
  const wrapper = `.${blockId}.${WRAPPER_CLASS}`;
  const css = `
        ${wrapper} {
            --gslider-desktop-grid-columns: ${attributes2.desktopGridColumns ?? 3};
            --gslider-desktop-grid-gap: ${attributes2.desktopGridGap ?? 24}px;
            ${getGlobalBackgroundNormalStyles(attributes2, "Desktop")}
            ${globalBorder && globalBorder !== "none" ? `border-style: ${globalBorder};` : ""}
            ${declare2("border-color", globalBorderColor)}
            ${declare2("box-shadow", globalBoxShadowCssValue)}
        }
        ${wrapper}:hover {
            ${getGlobalBackgroundHoverStyles(attributes2, "Desktop")}
            ${declare2("border-color", globalBorderHoverColor)}
            ${declare2("box-shadow", globalBoxShadowHoverCssValue)}
        }
        ${buildCardStyles(attributes2, wrapper)}
        ${buildCardHoverStyles_default(
    attributes2,
    `${wrapper} .gslider-product-carousel-card`
  )}
        ${deviceRules(attributes2, "Desktop", wrapper)}
        ${buildStartStyles_default(attributes2, "Desktop", wrapper)}
        ${buildCardDeviceStyles(attributes2, "Desktop", wrapper)}
        ${buildNavigationStyles(attributes2, "Desktop", WRAPPER_CLASS)}
        ${buildPaginationStyles(attributes2, "Desktop", WRAPPER_CLASS)}
        ${Object.entries(DEVICES2).map(
    ([device, maxWidth]) => `@media only screen and (max-width: ${maxWidth}) { ${deviceRules(
      attributes2,
      device,
      wrapper
    )} ${buildStartStyles_default(
      attributes2,
      device,
      wrapper
    )} ${buildCardDeviceStyles(
      attributes2,
      device,
      wrapper
    )} ${buildNavigationStyles(
      attributes2,
      device,
      WRAPPER_CLASS
    )} ${buildPaginationStyles(
      attributes2,
      device,
      WRAPPER_CLASS
    )} }`
  ).join("")}
	`;
  return css.replace(/\s+/g, " ").trim();
};
var styling_default = generateProductCarouselStyle;

// ../../src/blocks/product-carousel/deprecated.js
var deprecated = [];
var deprecated_default = deprecated;

// ../../src/blocks/product-carousel/presets/presetStudio.tsx
var import_i18n = require("@wordpress/i18n");

// ../../src/blocks/product-carousel/presets/baseStyles.ts
var allDevices = (value) => ({
  Desktop: value,
  Tablet: value,
  Mobile: value
});
var box = (value) => ({
  top: value,
  right: value,
  bottom: value,
  left: value
});
var emptyBox = box("");
var baseStyles = {
  /* Carousel */
  carouselMode: "carousel",
  carouselEffect: "slide",
  carouselDirection: "horizontal",
  carouselPerColumn: { Desktop: 3, Tablet: 2, Mobile: 1 },
  carouselPerColumnGap: { Desktop: 24, Tablet: 20, Mobile: 16 },
  centeredSlides: false,
  peekNextProduct: { Desktop: false, Tablet: false, Mobile: true },
  showThumbsNav: false,
  navigationArrowPositionType: "outside",
  navigationArrowColor: "#333333",
  navigationArrowColorHover: "",
  navigationArrowNormalClassicColor: "#d2d2d2c7",
  navigationArrowHoverClassicColor: "#787878b8",
  navigationArrowDesktopBorderRadius: box("50"),
  navigationArrowTabletBorderRadius: box("50"),
  navigationArrowMobileBorderRadius: box("50"),
  showNavigation: { Desktop: true, Tablet: true, Mobile: false },
  showPagination: allDevices(true),
  paginationType: "bullets",
  paginationProgressbarBGColor: "",
  paginationProgressbarBGActiveColor: "",
  paginationProgressbarHeight: allDevices(""),
  desktopGridColumns: 3,
  desktopGridGap: 24,
  largeFirstProduct: false,
  marqueeSpeed: 6e3,
  /* Card parts per device. The shop's own texts and behaviour choices
     (button text, badge texts, dimmed sold-out images) are not part of a
     preset; what the sale badge shows (text or discount) is,
     so the Deal Countdown preset can show the discount. */
  showProductImage: allDevices(true),
  showProductName: allDevices(true),
  showProductPrice: allDevices(true),
  showSaleBadge: allDevices(true),
  showAddToCart: allDevices(true),
  showProductRating: allDevices(true),
  showStockLabel: allDevices(false),
  showStockBar: allDevices(false),
  showOutOfStockBadge: allDevices(true),
  showProductDescription: allDevices(false),
  showSaleCountdown: allDevices(false),
  showQuickView: allDevices(false),
  quickViewStyle: "text",
  showQuantity: allDevices(false),
  showCategoryLabel: allDevices(false),
  showProductSku: allDevices(false),
  showProductBrand: allDevices(false),
  showProductWeight: allDevices(false),
  /* Card */
  equalHeight: true,
  productTextAlign: allDevices(""),
  contentPosition: allDevices("below"),
  contentOverStyle: "caption",
  actionsOverImage: allDevices(false),
  actionsOverImageMotion: "fade",
  actionsOverImageStyle: "panel",
  actionsFullWidth: { Desktop: false, Tablet: false, Mobile: true },
  swapPriceWithRating: false,
  cardElementOrder: [...DEFAULT_PRODUCT_ELEMENT_ORDER],
  imageHoverEffect: "none",
  imageHoverZoom: "none",
  productImageSize: "woocommerce_thumbnail",
  productImageRatio: "original",
  productImageBorderRadiusDesktop: emptyBox,
  productImageBorderRadiusTablet: emptyBox,
  productImageBorderRadiusMobile: emptyBox,
  productCardNormalBackgroundType: "classic",
  productCardNormalClassicColor: "#ffffff",
  productCardHoverBackgroundType: "classic",
  productCardHoverClassicColor: "",
  cardColors: false,
  cardColorOne: "",
  cardColorTwo: "",
  cardColorThree: "",
  cardColorFour: "",
  productCardPaddingDesktop: box("16"),
  productCardPaddingTablet: emptyBox,
  productCardPaddingMobile: box("12"),
  productCardBorder: "solid",
  productCardBorderColor: "#e2e8f0",
  productCardBorderHoverColor: "#cbd5e1",
  productCardBorderDesktop: box("1"),
  productCardBorderTablet: emptyBox,
  productCardBorderMobile: emptyBox,
  productCardBorderRadiusDesktop: box("12"),
  productCardBorderRadiusTablet: emptyBox,
  productCardBorderRadiusMobile: emptyBox,
  productCardBoxShadowCssValue: "",
  productCardBoxShadowHoverCssValue: "0 8px 24px rgba(15, 23, 42, 0.08)",
  /* Name: #111c2d on white is 17:1, the hover #0a4b78 is 8.6:1. */
  productNameFontSize: allDevices("16"),
  productNameFontWeight: "600",
  productNameTextTransform: "",
  productNameLineHeight: allDevices(""),
  productNameColor: "#111c2d",
  productNameColorHover: "#0a4b78",
  /* Price: the crossed-out price #50575e is 7.4:1. */
  productPriceFontSize: allDevices("15"),
  productPriceFontWeight: "600",
  productPriceTextTransform: "",
  productPriceLineHeight: allDevices(""),
  productPriceColor: "#111c2d",
  productRegularPriceColor: "#50575e",
  productSalePriceColor: "",
  salePriceFirst: false,
  priceBesideName: false,
  priceBesideButton: false,
  /* Short description (shown when the shop or a preset turns it on). */
  productDescriptionFontSize: allDevices(""),
  productDescriptionLineHeight: allDevices(""),
  productDescriptionColor: "#50575e",
  /* Category and tag labels, "Read more" and product details (shown when
     the shop turns them on): #50575e is 7.4:1, #0a4b78 8.6:1 on white. */
  termLabelColor: "#50575e",
  termLabelColorHover: "#0a4b78",
  readMoreColor: "#0a4b78",
  readMoreColorHover: "#0a4b78",
  productMetaStyle: "inline",
  productMetaColor: "#111c2d",
  productMetaLabelColor: "#50575e",
  /* Add to cart: white on #111c2d is 17:1, on the hover #0a4b78 8.6:1. */
  addToCartStyle: "text",
  productButtonFontSize: allDevices("14"),
  productButtonFontWeight: "600",
  productButtonTextTransform: "",
  productButtonLineHeight: allDevices(""),
  productButtonColor: "#ffffff",
  productButtonColorHover: "#ffffff",
  productButtonBackgroundColor: "#111c2d",
  productButtonBackgroundColorHover: "#0a4b78",
  productButtonPaddingDesktop: {
    top: "10",
    right: "16",
    bottom: "10",
    left: "16"
  },
  productButtonPaddingTablet: emptyBox,
  productButtonPaddingMobile: emptyBox,
  productButtonBorder: "none",
  productButtonBorderColor: "",
  productButtonBorderHoverColor: "",
  productButtonBorderDesktop: emptyBox,
  productButtonBorderTablet: emptyBox,
  productButtonBorderMobile: emptyBox,
  productButtonBorderRadiusDesktop: box("8"),
  productButtonBorderRadiusTablet: emptyBox,
  productButtonBorderRadiusMobile: emptyBox,
  /* Rating: the amber stars #b45309 are 5:1 on white. */
  ratingStarColor: "#b45309",
  ratingStyle: "stars",
  ratingBesideLabels: false,
  showReviewCount: false,
  ratingStarSize: allDevices(""),
  /* Sale badge on the image: white on #b32d2e is 6.1:1. */
  saleBadgeColor: "#ffffff",
  saleBadgeBackgroundColor: "#b32d2e",
  saleBadgeBorderRadiusDesktop: box("4"),
  saleBadgeBorderRadiusTablet: emptyBox,
  saleBadgeBorderRadiusMobile: emptyBox,
  saleBadgePosition: "",
  saleBadgeShape: "",
  saleBadgeFontSize: allDevices(""),
  saleBadgeFontWeight: "",
  saleBadgeTextTransform: "",
  saleBadgeLineHeight: allDevices(""),
  saleBadgeContent: "text",
  /* Sale countdown (shown when the shop or a preset turns it on): #b32d2e
     is 6.3:1 on white and 5.7:1 on its #fdf2f2 boxes. */
  saleCountdownStyle: "inline",
  saleCountdownFontSize: allDevices(""),
  saleCountdownFontWeight: "",
  saleCountdownTextTransform: "",
  saleCountdownLineHeight: allDevices(""),
  saleCountdownColor: "#b32d2e",
  saleCountdownBoxColor: "#fdf2f2",
  saleCountdownBoxTextColor: "",
  /* Stock label and bar (shown when the shop turns them on). */
  productStockFontSize: allDevices(""),
  productStockFontWeight: "",
  productStockTextTransform: "",
  productStockLineHeight: allDevices(""),
  productStockColor: "#50575e",
  stockBarColor: "#b32d2e",
  stockBarTrackColor: "#dcdcde",
  stockBarHeight: allDevices(""),
  /* Out-of-stock badge: white on #1e1e1e is 16:1. */
  outOfStockBadgePosition: "top-left",
  outOfStockBadgeFontSize: allDevices(""),
  outOfStockBadgeFontWeight: "",
  outOfStockBadgeTextTransform: "",
  outOfStockBadgeLineHeight: allDevices(""),
  outOfStockBadgeColor: "#ffffff",
  outOfStockBadgeBackgroundColor: "#1e1e1e"
};

// ../../src/blocks/product-carousel/presets/presetStudio.tsx
var import_jsx_runtime = require("react/jsx-runtime");
var studioStyles = {
  ...baseStyles,
  presetStyle: "studio",
  /* Carousel: four photos per row, part of the next one on small screens. */
  carouselPerColumn: { Desktop: 4, Tablet: 2, Mobile: 1 },
  carouselPerColumnGap: { Desktop: 20, Tablet: 16, Mobile: 12 },
  peekNextProduct: { Desktop: false, Tablet: true, Mobile: true },
  /* White arrows on the photos, so the row is as wide as the page's text. */
  navigationArrowPositionType: "inside",
  navigationArrowColor: "#15171a",
  navigationArrowColorHover: "#ffffff",
  navigationArrowNormalClassicColor: "#ffffff",
  navigationArrowHoverClassicColor: "#15171a",
  /* Photo: 3:4, from a size large enough for it, so it is not blurred. */
  productImageSize: "woocommerce_single",
  productImageRatio: "3/4",
  productImageBorderRadiusDesktop: box("14"),
  productImageBorderRadiusTablet: emptyBox,
  productImageBorderRadiusMobile: emptyBox,
  imageHoverEffect: "fade",
  /* Buttons on the photo. */
  actionsOverImage: allDevices(true),
  actionsOverImageStyle: "floating",
  actionsFullWidth: allDevices(true),
  showQuickView: allDevices(true),
  quickViewStyle: "icon",
  /* The category and the rating share the first line of text. */
  showCategoryLabel: allDevices(true),
  ratingStyle: "compact",
  ratingBesideLabels: true,
  showReviewCount: true,
  /* 3.5:1 on white and 6.1:1 on black. */
  ratingStarColor: "#c77700",
  /* No card: no surface, border, padding or shadow. */
  productCardNormalClassicColor: "",
  productCardPaddingDesktop: emptyBox,
  productCardPaddingMobile: emptyBox,
  productCardBorder: "none",
  productCardBorderColor: "",
  productCardBorderHoverColor: "",
  productCardBorderDesktop: emptyBox,
  productCardBorderRadiusDesktop: emptyBox,
  productCardBoxShadowHoverCssValue: "",
  /* Text in the colour of the page. */
  productNameColor: "inherit",
  productNameColorHover: "inherit",
  /* Lighter than the name, which is read first. */
  productPriceFontWeight: "500",
  productPriceColor: "inherit",
  productRegularPriceColor: "color-mix(in srgb, currentcolor 75%, transparent)",
  productSalePriceColor: "color-mix(in srgb, #d92b26 70%, currentcolor)",
  salePriceFirst: true,
  productDescriptionColor: "inherit",
  termLabelColor: "inherit",
  termLabelColorHover: "inherit",
  readMoreColor: "inherit",
  readMoreColorHover: "inherit",
  productMetaColor: "inherit",
  productMetaLabelColor: "inherit",
  productStockColor: "inherit",
  /* Add to cart, on the photo. */
  productButtonFontSize: allDevices("15"),
  productButtonBackgroundColor: "#15171a",
  productButtonBackgroundColorHover: "#3a3f45",
  productButtonPaddingDesktop: {
    top: "13",
    right: "16",
    bottom: "13",
    left: "16"
  },
  /* On touch screens at least 44px high. */
  productButtonPaddingTablet: {
    top: "15",
    right: "16",
    bottom: "15",
    left: "16"
  },
  productButtonBorderRadiusDesktop: box("10"),
  /* Sale badge: the discount in a pill. */
  saleBadgeContent: "percentage",
  saleBadgeBackgroundColor: "#c92420",
  saleBadgePosition: "top-left",
  saleBadgeShape: "pill",
  saleBadgeBorderRadiusDesktop: emptyBox,
  saleBadgeFontSize: allDevices("13"),
  saleBadgeFontWeight: "600",
  outOfStockBadgeFontSize: allDevices("13")
};
var StudioPreview = () => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
  "svg",
  {
    viewBox: "0 0 120 90",
    width: "120",
    height: "90",
    fill: "none",
    "aria-hidden": "true",
    children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", { x: "12", y: "4", width: "45", height: "60", rx: "6", fill: "#dfe4ea" }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", { x: "16", y: "8", width: "14", height: "6", rx: "3", fill: "#c92420" }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", { cx: "49", cy: "12", r: "4.5", fill: "#ffffff" }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", { x: "16", y: "51", width: "37", height: "9", rx: "3", fill: "#15171a" }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", { x: "12", y: "69", width: "30", height: "5", rx: "2.5", fill: "#15171a" }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", { x: "12", y: "78", width: "13", height: "4", rx: "2", fill: "#c92420" }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", { x: "28", y: "78", width: "11", height: "4", rx: "2", fill: "#a3a9b1" }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", { x: "63", y: "4", width: "45", height: "60", rx: "6", fill: "#ebeff3" }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", { x: "63", y: "69", width: "34", height: "5", rx: "2.5", fill: "#15171a" }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", { x: "63", y: "78", width: "16", height: "4", rx: "2", fill: "#5c626b" })
    ]
  }
);
var presetStudio = {
  value: "studio",
  label: (0, import_i18n.__)("Studio", "gslider-blocks"),
  description: (0, import_i18n.__)(
    "Tall photos with no card around them. On hover the second photo shows with the add to cart and quick view buttons on it; touch screens always show the buttons.",
    "gslider-blocks"
  ),
  isDefault: true,
  preview: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StudioPreview, {}),
  styles: studioStyles,
  attributes: Object.entries(studioStyles).map(([label, value]) => ({
    label,
    value
  }))
};
var presetStudio_default = presetStudio;

// ../../src/blocks/product-carousel/presets/presetRunway.tsx
var import_i18n2 = require("@wordpress/i18n");
var import_jsx_runtime2 = require("react/jsx-runtime");
var runwayStyles = {
  ...studioStyles,
  presetStyle: "runway",
  /* Carousel: edge to edge, arrows on the photos, bullets only on phones. */
  carouselPerColumnGap: allDevices(2),
  navigationArrowPositionType: "inside",
  navigationArrowColor: "#15171a",
  navigationArrowColorHover: "#ffffff",
  navigationArrowNormalClassicColor: "#ffffff",
  navigationArrowHoverClassicColor: "#15171a",
  navigationArrowDesktopBorderRadius: box("0"),
  navigationArrowTabletBorderRadius: box("0"),
  navigationArrowMobileBorderRadius: box("0"),
  showPagination: { Desktop: false, Tablet: false, Mobile: true },
  /* Photo */
  productImageRatio: "2/3",
  productImageBorderRadiusDesktop: emptyBox,
  imageHoverZoom: "zoom-in",
  /* The bar over the bottom of the photo: dark, so it does not look like the
     photo ends early on a white page. */
  actionsOverImageStyle: "panel",
  actionsOverImageMotion: "slide",
  showQuickView: allDevices(false),
  quickViewStyle: "text",
  productButtonFontWeight: "500",
  productButtonColor: "#ffffff",
  productButtonColorHover: "#ffffff",
  productButtonBackgroundColor: "#15171a",
  productButtonBackgroundColorHover: "#3a3f45",
  productButtonPaddingDesktop: {
    top: "16",
    right: "14",
    bottom: "16",
    left: "14"
  },
  productButtonBorderRadiusDesktop: box("0"),
  /* Text: the name and the price on one line. */
  showCategoryLabel: allDevices(false),
  showProductRating: allDevices(false),
  ratingBesideLabels: false,
  priceBesideName: true,
  productNameFontWeight: "500",
  productPriceFontWeight: "400",
  /* Sale badge: a plain white label. */
  saleBadgeColor: "#15171a",
  saleBadgeBackgroundColor: "#ffffff",
  saleBadgeShape: "square",
  saleBadgeFontWeight: "500"
};
var RunwayPreview = () => /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(
  "svg",
  {
    viewBox: "0 0 120 90",
    width: "120",
    height: "90",
    fill: "none",
    "aria-hidden": "true",
    children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("rect", { x: "0", y: "4", width: "39", height: "68", fill: "#d9d3cb" }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("rect", { x: "40.5", y: "4", width: "39", height: "68", fill: "#bfc9d4" }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("rect", { x: "81", y: "4", width: "39", height: "68", fill: "#e4e1dc" }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("rect", { x: "84", y: "8", width: "12", height: "6", fill: "#ffffff" }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("rect", { x: "40.5", y: "61", width: "39", height: "11", fill: "#15171a" }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("rect", { x: "44", y: "65", width: "18", height: "3", rx: "1.5", fill: "#ffffff" }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
        "path",
        {
          d: "M70 66.5h6M74 64.5l2 2-2 2",
          stroke: "#ffffff",
          strokeLinecap: "round",
          strokeLinejoin: "round"
        }
      ),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("rect", { x: "3", y: "78", width: "16", height: "4", rx: "2", fill: "#15171a" }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("rect", { x: "28", y: "78", width: "8", height: "4", rx: "2", fill: "#5c626b" }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("rect", { x: "44", y: "78", width: "18", height: "4", rx: "2", fill: "#15171a" }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("rect", { x: "68", y: "78", width: "8", height: "4", rx: "2", fill: "#5c626b" }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("rect", { x: "84", y: "78", width: "14", height: "4", rx: "2", fill: "#15171a" }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("rect", { x: "108", y: "78", width: "8", height: "4", rx: "2", fill: "#5c626b" })
    ]
  }
);
var presetRunway = {
  value: "runway",
  label: (0, import_i18n2.__)("Runway", "gslider-blocks"),
  description: (0, import_i18n2.__)(
    "For fashion: tall photos side by side with the name and the price on one line. On hover a bar with the add to cart text slides up; touch screens always show it. Made for full width.",
    "gslider-blocks"
  ),
  preview: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(RunwayPreview, {}),
  styles: runwayStyles,
  attributes: Object.entries(runwayStyles).map(([label, value]) => ({
    label,
    value
  }))
};
var presetRunway_default = presetRunway;

// ../../src/blocks/product-carousel/presets/presetLookbook.tsx
var import_i18n3 = require("@wordpress/i18n");
var import_jsx_runtime3 = require("react/jsx-runtime");
var lookbookStyles = {
  ...baseStyles,
  presetStyle: "lookbook",
  /* Carousel: three photos, close together. */
  carouselPerColumn: { Desktop: 3, Tablet: 2, Mobile: 1 },
  carouselPerColumnGap: { Desktop: 16, Tablet: 14, Mobile: 12 },
  peekNextProduct: { Desktop: false, Tablet: true, Mobile: true },
  navigationArrowPositionType: "inside",
  navigationArrowColor: "#15171a",
  navigationArrowColorHover: "#ffffff",
  navigationArrowNormalClassicColor: "#ffffff",
  navigationArrowHoverClassicColor: "#15171a",
  /* Card: the photo to every edge. */
  productCardPaddingDesktop: box("0"),
  productCardPaddingMobile: emptyBox,
  productCardBorder: "none",
  productCardBorderColor: "",
  productCardBorderHoverColor: "",
  productCardBorderDesktop: emptyBox,
  productCardBorderRadiusDesktop: box("22"),
  productCardBorderRadiusMobile: box("18"),
  productCardBoxShadowHoverCssValue: "",
  /* Photo: tall, from a size large enough for it. */
  productImageSize: "woocommerce_single",
  productImageRatio: "3/4",
  imageHoverZoom: "zoom-in",
  /* Text on the caption. */
  contentPosition: allDevices("over"),
  contentOverStyle: "caption",
  showProductRating: allDevices(false),
  productNameFontSize: { Desktop: "18", Tablet: "17", Mobile: "17" },
  productNameColor: "#15171a",
  productNameColorHover: "#15171a",
  productPriceFontWeight: "500",
  productPriceColor: "#15171a",
  salePriceFirst: true,
  termLabelColorHover: "#15171a",
  readMoreColor: "#15171a",
  readMoreColorHover: "#15171a",
  productMetaColor: "#15171a",
  /* The round button. */
  addToCartStyle: "icon",
  actionsFullWidth: allDevices(false),
  productButtonBackgroundColor: "#15171a",
  productButtonBackgroundColorHover: "#3a3f45",
  productButtonBorderRadiusDesktop: box("26"),
  /* Sale badge: the discount, dark on white. */
  saleBadgeContent: "percentage",
  saleBadgePosition: "top-left",
  saleBadgeShape: "pill",
  saleBadgeColor: "#15171a",
  saleBadgeBackgroundColor: "#ffffff",
  saleBadgeBorderRadiusDesktop: emptyBox,
  saleBadgeFontSize: allDevices("13"),
  saleBadgeFontWeight: "600",
  outOfStockBadgeFontSize: allDevices("13"),
  outOfStockBadgeBackgroundColor: "#15171a"
};
var LookbookPreview = () => /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(
  "svg",
  {
    viewBox: "0 0 120 90",
    width: "120",
    height: "90",
    fill: "none",
    "aria-hidden": "true",
    children: [
      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("rect", { x: "6", y: "5", width: "52", height: "80", rx: "8", fill: "#b7c3cf" }),
      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("circle", { cx: "32", cy: "27", r: "8.5", fill: "#f1e2d6" }),
      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("path", { d: "M13 85V64c0-17 7-26 19-26s19 9 19 26v21z", fill: "#5f7d9c" }),
      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("rect", { x: "10", y: "62", width: "44", height: "19", rx: "5", fill: "#ffffff" }),
      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("rect", { x: "14", y: "67", width: "23", height: "4", rx: "2", fill: "#15171a" }),
      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("rect", { x: "14", y: "74", width: "12", height: "3", rx: "1.5", fill: "#6b727b" }),
      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("circle", { cx: "47", cy: "71.5", r: "5", fill: "#15171a" }),
      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
        "path",
        {
          d: "M47 69.3v4.4M44.8 71.5h4.4",
          stroke: "#ffffff",
          strokeWidth: "1.2",
          strokeLinecap: "round"
        }
      ),
      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("rect", { x: "62", y: "5", width: "52", height: "80", rx: "8", fill: "#d8c8b8" }),
      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("circle", { cx: "88", cy: "27", r: "8.5", fill: "#8a5a3c" }),
      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("path", { d: "M69 85V64c0-17 7-26 19-26s19 9 19 26v21z", fill: "#f4efe8" }),
      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("rect", { x: "66", y: "62", width: "44", height: "19", rx: "5", fill: "#ffffff" }),
      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("rect", { x: "70", y: "67", width: "18", height: "4", rx: "2", fill: "#15171a" }),
      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("rect", { x: "70", y: "74", width: "12", height: "3", rx: "1.5", fill: "#6b727b" }),
      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("circle", { cx: "103", cy: "71.5", r: "5", fill: "#15171a" }),
      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
        "path",
        {
          d: "M103 69.3v4.4M100.8 71.5h4.4",
          stroke: "#ffffff",
          strokeWidth: "1.2",
          strokeLinecap: "round"
        }
      )
    ]
  }
);
var presetLookbook = {
  value: "lookbook",
  label: (0, import_i18n3.__)("Lookbook", "gslider-blocks"),
  description: (0, import_i18n3.__)(
    "The photo is the whole card: the name and the price stand on a white caption that floats on it, with a round button to add the product. For fashion, jewelry and other shops with strong photos.",
    "gslider-blocks"
  ),
  preview: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(LookbookPreview, {}),
  styles: lookbookStyles,
  attributes: Object.entries(lookbookStyles).map(
    ([label, value]) => ({
      label,
      value
    })
  )
};
var presetLookbook_default = presetLookbook;

// ../../src/blocks/product-carousel/presets/presetBigSale.tsx
var import_i18n4 = require("@wordpress/i18n");
var import_jsx_runtime4 = require("react/jsx-runtime");
var bigSaleStyles = {
  ...baseStyles,
  presetStyle: "big-sale",
  /* Carousel: many deals at once, part of the next one on small screens. */
  carouselPerColumn: { Desktop: 4, Tablet: 2, Mobile: 1 },
  carouselPerColumnGap: { Desktop: 14, Tablet: 14, Mobile: 12 },
  peekNextProduct: { Desktop: false, Tablet: true, Mobile: true },
  navigationArrowColor: "#ffffff",
  navigationArrowColorHover: "#ffffff",
  navigationArrowNormalClassicColor: "#15171a",
  navigationArrowHoverClassicColor: "#d8131b",
  navigationArrowDesktopBorderRadius: box("6"),
  navigationArrowTabletBorderRadius: box("6"),
  navigationArrowMobileBorderRadius: box("6"),
  /* Card: the photo and the button reach its edges. */
  productCardPaddingDesktop: box("0"),
  productCardPaddingMobile: emptyBox,
  productCardBorderColor: "#15171a1f",
  productCardBorderHoverColor: "#15171a1f",
  productCardBorderRadiusDesktop: box("6"),
  productCardBoxShadowHoverCssValue: "",
  actionsFullWidth: allDevices(true),
  /* Photo: square, from a size large enough for it. */
  productImageSize: "woocommerce_single",
  productImageRatio: "1/1",
  productImageBorderRadiusDesktop: {
    top: "5",
    right: "5",
    bottom: "0",
    left: "0"
  },
  imageHoverZoom: "zoom-in",
  /* The discount: a red corner at the bottom of the photo. */
  saleBadgeContent: "percentage",
  saleBadgePosition: "bottom-left",
  saleBadgeColor: "#ffffff",
  saleBadgeBackgroundColor: "#d8131b",
  saleBadgeFontSize: allDevices("26"),
  saleBadgeFontWeight: "800",
  saleBadgeLineHeight: allDevices(""),
  saleBadgeBorderRadiusDesktop: {
    top: "0",
    right: "6",
    bottom: "0",
    left: "0"
  },
  /* Name and price: the price now is large, red and first. */
  showProductRating: allDevices(false),
  productNameColor: "#15171a",
  productNameColorHover: "#d8131b",
  productPriceFontSize: { Desktop: "26", Tablet: "26", Mobile: "24" },
  productPriceFontWeight: "800",
  productPriceColor: "#15171a",
  productRegularPriceColor: "#5a5a5a",
  productSalePriceColor: "#d8131b",
  salePriceFirst: true,
  /* Countdown: white on #15171a is 18:1. */
  showSaleCountdown: allDevices(true),
  saleCountdownStyle: "boxed",
  saleCountdownFontSize: allDevices("14"),
  saleCountdownFontWeight: "600",
  saleCountdownColor: "#15171a",
  saleCountdownBoxColor: "#15171a",
  saleCountdownBoxTextColor: "#ffffff",
  /* Stock left: the text and an 8px bar. */
  showStockLabel: allDevices(true),
  showStockBar: allDevices(true),
  productStockFontSize: allDevices("14"),
  productStockFontWeight: "600",
  productStockColor: "#15171a",
  stockBarColor: "#d8131b",
  stockBarTrackColor: "#ececec",
  stockBarHeight: allDevices("8"),
  /* The button: the bottom edge of the card. */
  productButtonFontSize: allDevices("16"),
  productButtonFontWeight: "700",
  productButtonBackgroundColor: "#15171a",
  productButtonBackgroundColorHover: "#d8131b",
  productButtonPaddingDesktop: box("15"),
  productButtonBorderRadiusDesktop: {
    top: "0",
    right: "0",
    bottom: "5",
    left: "5"
  }
};
var BigSalePreview = () => /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(
  "svg",
  {
    viewBox: "0 0 120 90",
    width: "120",
    height: "90",
    fill: "none",
    "aria-hidden": "true",
    children: [
      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("rect", { width: "120", height: "90", rx: "4", fill: "#ffd21f" }),
      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("rect", { x: "28", y: "4", width: "64", height: "82", rx: "3", fill: "#ffffff" }),
      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("path", { d: "M28 7a3 3 0 0 1 3-3h58a3 3 0 0 1 3 3v31H28z", fill: "#dde3ea" }),
      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("path", { d: "M28 23h30a3 3 0 0 1 3 3v12H28z", fill: "#d8131b" }),
      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
        "path",
        {
          d: "M33 30.5h5M42 34l8-8",
          stroke: "#ffffff",
          strokeWidth: "2.5",
          strokeLinecap: "round"
        }
      ),
      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("circle", { cx: "43", cy: "27.5", r: "2", fill: "#ffffff" }),
      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("circle", { cx: "50", cy: "33", r: "2", fill: "#ffffff" }),
      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("rect", { x: "33", y: "42", width: "36", height: "4", rx: "2", fill: "#15171a" }),
      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("rect", { x: "33", y: "49", width: "22", height: "5", rx: "2.5", fill: "#d8131b" }),
      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("rect", { x: "58", y: "50", width: "14", height: "3", rx: "1.5", fill: "#a3a3a3" }),
      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("rect", { x: "33", y: "57", width: "12", height: "8", rx: "1.5", fill: "#15171a" }),
      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("rect", { x: "47", y: "57", width: "12", height: "8", rx: "1.5", fill: "#15171a" }),
      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("rect", { x: "61", y: "57", width: "12", height: "8", rx: "1.5", fill: "#15171a" }),
      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("rect", { x: "75", y: "57", width: "12", height: "8", rx: "1.5", fill: "#15171a" }),
      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("rect", { x: "33", y: "68", width: "54", height: "3", rx: "1.5", fill: "#ececec" }),
      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("rect", { x: "33", y: "68", width: "34", height: "3", rx: "1.5", fill: "#d8131b" }),
      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("path", { d: "M28 75h64v8a3 3 0 0 1-3 3H31a3 3 0 0 1-3-3z", fill: "#15171a" }),
      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("rect", { x: "48", y: "79", width: "24", height: "3", rx: "1.5", fill: "#ffffff" })
    ]
  }
);
var presetBigSale = {
  value: "big-sale",
  label: (0, import_i18n4.__)("Big Sale", "gslider-blocks"),
  description: (0, import_i18n4.__)(
    'For campaigns: the discount is the largest thing on the card, with a large price, a countdown to the end of the sale, the stock left and a button that is always there. Choose "On sale" products to show only deals.',
    "gslider-blocks"
  ),
  preview: /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(BigSalePreview, {}),
  styles: bigSaleStyles,
  attributes: Object.entries(bigSaleStyles).map(([label, value]) => ({
    label,
    value
  }))
};
var presetBigSale_default = presetBigSale;

// ../../src/blocks/product-carousel/presets/presetSpec.tsx
var import_i18n5 = require("@wordpress/i18n");
var import_jsx_runtime5 = require("react/jsx-runtime");
var specStyles = {
  ...baseStyles,
  presetStyle: "spec",
  /* Carousel: four cards to compare, part of the next on small screens. */
  carouselPerColumn: { Desktop: 4, Tablet: 2, Mobile: 1 },
  carouselPerColumnGap: { Desktop: 16, Tablet: 14, Mobile: 12 },
  peekNextProduct: { Desktop: false, Tablet: true, Mobile: true },
  navigationArrowColor: "#15171a",
  navigationArrowColorHover: "#ffffff",
  navigationArrowNormalClassicColor: "#e3e6ea",
  navigationArrowHoverClassicColor: "#0c6b4a",
  navigationArrowDesktopBorderRadius: box("8"),
  navigationArrowTabletBorderRadius: box("8"),
  navigationArrowMobileBorderRadius: box("8"),
  /* Card */
  productCardPaddingDesktop: box("14"),
  productCardPaddingMobile: emptyBox,
  productCardBorderColor: "#e3e6ea",
  productCardBorderHoverColor: "#c9ced5",
  productCardBorderRadiusDesktop: box("10"),
  productCardBoxShadowHoverCssValue: "0 10px 30px -14px rgba(15, 25, 35, 0.35)",
  cardElementOrder: [
    "terms",
    "name",
    "stock",
    "description",
    "rating",
    "meta",
    "price",
    "button"
  ],
  /* Photo: a little wider than tall, from a size large enough for it. */
  productImageSize: "woocommerce_single",
  productImageRatio: "5/4",
  productImageBorderRadiusDesktop: box("6"),
  /* The category and the rating on one line, then the stock status. */
  showCategoryLabel: allDevices(true),
  termLabelColor: "#5a616a",
  termLabelColorHover: "#0c6b4a",
  ratingStyle: "compact",
  ratingBesideLabels: true,
  showReviewCount: true,
  /* 3.5:1 on the white card. */
  ratingStarColor: "#c77700",
  showStockLabel: allDevices(true),
  productStockFontSize: allDevices("14"),
  productStockFontWeight: "600",
  productStockColor: "#0c6b4a",
  /* Name */
  productNameColor: "#15171a",
  productNameColorHover: "#0c6b4a",
  /* The table */
  showProductSku: allDevices(true),
  showProductBrand: allDevices(true),
  showProductWeight: allDevices(true),
  productMetaStyle: "table",
  productMetaColor: "#15171a",
  productMetaLabelColor: "#5a616a",
  productDescriptionColor: "#5a616a",
  readMoreColor: "#0c6b4a",
  readMoreColorHover: "#084b34",
  /* The price now over the old one, beside the button. */
  priceBesideButton: true,
  salePriceFirst: true,
  productPriceFontSize: allDevices("18"),
  productPriceFontWeight: "700",
  productPriceColor: "#15171a",
  productRegularPriceColor: "#5a616a",
  /* The button: white on #0c6b4a is 6.5:1, on the hover #084b34 10:1. */
  actionsFullWidth: allDevices(false),
  productButtonBackgroundColor: "#0c6b4a",
  productButtonBackgroundColorHover: "#084b34",
  productButtonPaddingDesktop: {
    top: "12",
    right: "14",
    bottom: "12",
    left: "14"
  },
  /* On touch screens at least 44px high. */
  productButtonPaddingTablet: {
    top: "15",
    right: "14",
    bottom: "15",
    left: "14"
  },
  /* Sale badge: the discount, white on #c92420 is 5.6:1. */
  saleBadgeContent: "percentage",
  saleBadgePosition: "top-left",
  saleBadgeShape: "pill",
  saleBadgeColor: "#ffffff",
  saleBadgeBackgroundColor: "#c92420",
  saleBadgeBorderRadiusDesktop: emptyBox,
  saleBadgeFontSize: allDevices("13"),
  saleBadgeFontWeight: "600"
};
var SpecPreview = () => /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)(
  "svg",
  {
    viewBox: "0 0 120 90",
    width: "120",
    height: "90",
    fill: "none",
    "aria-hidden": "true",
    children: [
      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("rect", { width: "120", height: "90", rx: "4", fill: "#eef0f2" }),
      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("rect", { x: "26", y: "4", width: "68", height: "82", rx: "5", fill: "#ffffff" }),
      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("rect", { x: "30", y: "8", width: "60", height: "26", rx: "3", fill: "#dfe5eb" }),
      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("rect", { x: "30", y: "38", width: "34", height: "4", rx: "2", fill: "#15171a" }),
      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("rect", { x: "30", y: "45", width: "16", height: "3", rx: "1.5", fill: "#0c6b4a" }),
      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("path", { d: "M30 51.5h60M30 58h60M30 64.5h60M30 71h60", stroke: "#d5dae0" }),
      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
        "rect",
        {
          x: "30",
          y: "53.5",
          width: "14",
          height: "2.5",
          rx: "1.25",
          fill: "#9aa1aa"
        }
      ),
      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
        "rect",
        {
          x: "74",
          y: "53.5",
          width: "16",
          height: "2.5",
          rx: "1.25",
          fill: "#15171a"
        }
      ),
      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("rect", { x: "30", y: "60", width: "16", height: "2.5", rx: "1.25", fill: "#9aa1aa" }),
      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("rect", { x: "78", y: "60", width: "12", height: "2.5", rx: "1.25", fill: "#15171a" }),
      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
        "rect",
        {
          x: "30",
          y: "66.5",
          width: "10",
          height: "2.5",
          rx: "1.25",
          fill: "#9aa1aa"
        }
      ),
      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
        "rect",
        {
          x: "70",
          y: "66.5",
          width: "20",
          height: "2.5",
          rx: "1.25",
          fill: "#15171a"
        }
      ),
      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("rect", { x: "30", y: "76", width: "18", height: "5", rx: "2.5", fill: "#15171a" }),
      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("rect", { x: "62", y: "74", width: "28", height: "9", rx: "3", fill: "#0c6b4a" })
    ]
  }
);
var presetSpec = {
  value: "spec",
  label: (0, import_i18n5.__)("Spec", "gslider-blocks"),
  description: (0, import_i18n5.__)(
    "For electronics, tools and parts: the rating, the stock status, a table of brand, weight and SKU, and the price beside a button that is always there, so products can be compared.",
    "gslider-blocks"
  ),
  preview: /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(SpecPreview, {}),
  styles: specStyles,
  attributes: Object.entries(specStyles).map(([label, value]) => ({
    label,
    value
  }))
};
var presetSpec_default = presetSpec;

// ../../src/blocks/product-carousel/presets/presetMarket.tsx
var import_i18n6 = require("@wordpress/i18n");
var import_jsx_runtime6 = require("react/jsx-runtime");
var marketStyles = {
  ...baseStyles,
  presetStyle: "market",
  /* Carousel: many small cards, two whole ones on phones. */
  carouselPerColumn: { Desktop: 5, Tablet: 3, Mobile: 2 },
  carouselPerColumnGap: { Desktop: 14, Tablet: 12, Mobile: 10 },
  peekNextProduct: { Desktop: false, Tablet: true, Mobile: false },
  navigationArrowColor: "#1d1c17",
  navigationArrowColorHover: "#1d1c17",
  navigationArrowNormalClassicColor: "#efeee8",
  navigationArrowHoverClassicColor: "#ffd12e",
  /* Card */
  productCardPaddingDesktop: box("12"),
  productCardPaddingMobile: box("10"),
  productCardBorderColor: "#e6e4da",
  productCardBorderHoverColor: "#c9c6b8",
  productCardBorderRadiusDesktop: box("18"),
  productCardBorderRadiusMobile: box("16"),
  productCardBoxShadowHoverCssValue: "0 10px 24px -8px rgba(29, 28, 23, 0.18)",
  /* Square photos fill the tile; tall ones are cut to it. A shop with tall
     pictures of bottles or boxes sets the image fit to Contain. */
  productImageSize: "woocommerce_single",
  productImageRatio: "1/1",
  productImageBorderRadiusDesktop: box("10"),
  /* Text: the price first. */
  cardElementOrder: [
    "price",
    "name",
    "terms",
    "rating",
    "description",
    "meta",
    "stock",
    "button"
  ],
  showProductRating: allDevices(false),
  showProductWeight: allDevices(true),
  productNameFontSize: { Desktop: "15", Tablet: "15", Mobile: "14" },
  productNameFontWeight: "500",
  productNameColor: "#1d1c17",
  productNameColorHover: "#1d1c17",
  productPriceFontSize: { Desktop: "20", Tablet: "20", Mobile: "18" },
  productPriceFontWeight: "700",
  productPriceColor: "#1d1c17",
  productRegularPriceColor: "#5f5d52",
  productSalePriceColor: "#c4231c",
  salePriceFirst: true,
  productDescriptionColor: "#5f5d52",
  termLabelColor: "#5f5d52",
  termLabelColorHover: "#1d1c17",
  readMoreColor: "#1d1c17",
  readMoreColorHover: "#1d1c17",
  productMetaColor: "#5f5d52",
  productMetaLabelColor: "#5f5d52",
  productStockColor: "#5f5d52",
  /* Quantity and basket button on one line. */
  showQuantity: allDevices(true),
  addToCartStyle: "icon",
  actionsFullWidth: allDevices(false),
  productButtonColor: "#1d1c17",
  productButtonColorHover: "#1d1c17",
  productButtonBackgroundColor: "#ffd12e",
  productButtonBackgroundColorHover: "#f5bd00",
  productButtonBorderRadiusDesktop: box("12"),
  /* Sale badge: the discount. */
  saleBadgeContent: "percentage",
  saleBadgePosition: "top-left",
  saleBadgeShape: "pill",
  saleBadgeBackgroundColor: "#c4231c",
  saleBadgeBorderRadiusDesktop: emptyBox,
  saleBadgeFontSize: allDevices("12"),
  saleBadgeFontWeight: "700",
  outOfStockBadgeFontSize: allDevices("12"),
  outOfStockBadgeBackgroundColor: "#1d1c17"
};
var MarketPreview = () => /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
  "svg",
  {
    viewBox: "0 0 120 90",
    width: "120",
    height: "90",
    fill: "none",
    "aria-hidden": "true",
    children: [4, 42, 80].map((x, index) => /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("g", { transform: `translate(${x} 8)`, children: [
      /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
        "rect",
        {
          x: "0.5",
          y: "0.5",
          width: "35",
          height: "73",
          rx: "6",
          fill: "#ffffff",
          stroke: "#dcd9cc"
        }
      ),
      /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
        "rect",
        {
          x: "4",
          y: "4",
          width: "28",
          height: "28",
          rx: "4",
          fill: "#f4f3ee"
        }
      ),
      index === 0 && /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("path", { d: "M14 14h8v3l2 3v9H12v-9l2-3z", fill: "#5fa35a" }),
      index === 1 && /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("circle", { cx: "18", cy: "19", r: "8", fill: "#e8743b" }),
      index === 2 && /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
        "rect",
        {
          x: "12",
          y: "9",
          width: "12",
          height: "19",
          rx: "3",
          fill: "#5b8bd0"
        }
      ),
      /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
        "rect",
        {
          x: "4",
          y: "37",
          width: "14",
          height: "5",
          rx: "2",
          fill: "#1d1c17"
        }
      ),
      /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
        "rect",
        {
          x: "4",
          y: "46",
          width: "24",
          height: "3",
          rx: "1.5",
          fill: "#8d8a7c"
        }
      ),
      /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
        "rect",
        {
          x: "4",
          y: "60",
          width: "16",
          height: "9",
          rx: "3",
          fill: "#efeee8"
        }
      ),
      /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
        "path",
        {
          d: "M6.5 64.5h3M14.5 64.5h3M16 63v3",
          stroke: "#1d1c17",
          strokeLinecap: "round"
        }
      ),
      /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
        "rect",
        {
          x: "22",
          y: "60",
          width: "10",
          height: "9",
          rx: "3",
          fill: "#ffd12e"
        }
      )
    ] }, x))
  }
);
var presetMarket = {
  value: "market",
  label: (0, import_i18n6.__)("Market", "gslider-blocks"),
  description: (0, import_i18n6.__)(
    "For groceries, pharmacies and food: small cards, many in a row, with the price first and a quantity field beside the basket button.",
    "gslider-blocks"
  ),
  preview: /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(MarketPreview, {}),
  styles: marketStyles,
  attributes: Object.entries(marketStyles).map(([label, value]) => ({
    label,
    value
  }))
};
var presetMarket_default = presetMarket;

// ../../src/blocks/product-carousel/presets/presetNoir.tsx
var import_i18n7 = require("@wordpress/i18n");
var import_jsx_runtime7 = require("react/jsx-runtime");
var noirStyles = {
  ...baseStyles,
  presetStyle: "noir",
  /* Carousel: three large photos, part of the next on small screens. The
     bar and the arrows show on dark and light sections. */
  carouselPerColumn: { Desktop: 3, Tablet: 2, Mobile: 1 },
  carouselPerColumnGap: { Desktop: 20, Tablet: 16, Mobile: 12 },
  peekNextProduct: { Desktop: false, Tablet: true, Mobile: true },
  paginationType: "progressbar",
  paginationProgressbarBGColor: "#8a8a7a59",
  paginationProgressbarBGActiveColor: "#a88c4f",
  paginationProgressbarHeight: allDevices("2"),
  navigationArrowColor: "#f1ece0",
  navigationArrowColorHover: "#0e1b18",
  navigationArrowNormalClassicColor: "#1f332d",
  navigationArrowHoverClassicColor: "#d9c9a3",
  /* Card: near black, with square corners; the photo reaches its edges. */
  productCardNormalClassicColor: "#0e1b18",
  productCardPaddingDesktop: box("0"),
  productCardPaddingMobile: emptyBox,
  productCardBorder: "none",
  productCardBorderColor: "",
  productCardBorderHoverColor: "",
  productCardBorderDesktop: emptyBox,
  productCardBorderRadiusDesktop: emptyBox,
  productCardBoxShadowHoverCssValue: "",
  /* Photo: 4:5, from a size large enough for it. */
  productImageSize: "woocommerce_single",
  productImageRatio: "4/5",
  imageHoverZoom: "zoom-in",
  /* Text on the panel under the photo. */
  showCategoryLabel: allDevices(true),
  showProductRating: allDevices(false),
  termLabelColor: "#d9c9a3",
  termLabelColorHover: "#f1ece0",
  productNameFontSize: { Desktop: "21", Tablet: "20", Mobile: "20" },
  productNameFontWeight: "400",
  productNameColor: "#f1ece0",
  productNameColorHover: "#d9c9a3",
  priceBesideButton: true,
  productPriceFontSize: allDevices("17"),
  productPriceFontWeight: "500",
  productPriceColor: "#f1ece0",
  productRegularPriceColor: "#b3ad9f",
  salePriceFirst: true,
  productDescriptionColor: "#d8d3c7",
  readMoreColor: "#d9c9a3",
  readMoreColorHover: "#f1ece0",
  productMetaColor: "#f1ece0",
  productMetaLabelColor: "#b3ad9f",
  ratingStarColor: "#d9c9a3",
  productStockColor: "#d8d3c7",
  stockBarColor: "#d9c9a3",
  stockBarTrackColor: "#46564f",
  saleCountdownColor: "#d9c9a3",
  saleCountdownBoxColor: "#1f332d",
  /* The button: gold, light on hover. */
  actionsFullWidth: allDevices(false),
  productButtonFontSize: allDevices("14"),
  productButtonFontWeight: "600",
  productButtonColor: "#0e1b18",
  productButtonColorHover: "#0e1b18",
  productButtonBackgroundColor: "#d9c9a3",
  productButtonBackgroundColorHover: "#f1ece0",
  productButtonPaddingDesktop: {
    top: "11",
    right: "18",
    bottom: "11",
    left: "18"
  },
  /* On touch screens at least 44px high. */
  productButtonPaddingTablet: {
    top: "15",
    right: "18",
    bottom: "15",
    left: "18"
  },
  productButtonBorderRadiusDesktop: box("0"),
  /* Badges: gold on the photo, dark when sold out. */
  saleBadgeContent: "percentage",
  saleBadgePosition: "top-left",
  saleBadgeShape: "square",
  saleBadgeColor: "#0e1b18",
  saleBadgeBackgroundColor: "#d9c9a3",
  saleBadgeBorderRadiusDesktop: emptyBox,
  saleBadgeFontSize: allDevices("13"),
  saleBadgeFontWeight: "600",
  outOfStockBadgeColor: "#f1ece0",
  outOfStockBadgeBackgroundColor: "#0e1b18"
};
var NoirPreview = () => /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)(
  "svg",
  {
    viewBox: "0 0 120 90",
    width: "120",
    height: "90",
    fill: "none",
    "aria-hidden": "true",
    children: [
      /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("rect", { width: "120", height: "90", rx: "4", fill: "#eceae4" }),
      /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("rect", { x: "8", y: "6", width: "50", height: "40", fill: "#b9b4ab" }),
      /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("rect", { x: "8", y: "46", width: "50", height: "32", fill: "#0e1b18" }),
      /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("rect", { x: "13", y: "51", width: "13", height: "2", rx: "1", fill: "#d9c9a3" }),
      /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("rect", { x: "13", y: "56", width: "30", height: "4", rx: "2", fill: "#f1ece0" }),
      /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
        "rect",
        {
          x: "13",
          y: "64",
          width: "40",
          height: "0.75",
          fill: "#d9c9a3",
          fillOpacity: "0.4"
        }
      ),
      /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("rect", { x: "13", y: "69", width: "11", height: "3.5", rx: "1.75", fill: "#f1ece0" }),
      /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("rect", { x: "33", y: "67.5", width: "20", height: "6.5", fill: "#d9c9a3" }),
      /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("rect", { x: "62", y: "6", width: "50", height: "40", fill: "#a3875f" }),
      /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("rect", { x: "62", y: "46", width: "50", height: "32", fill: "#0e1b18" }),
      /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("rect", { x: "67", y: "51", width: "13", height: "2", rx: "1", fill: "#d9c9a3" }),
      /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("rect", { x: "67", y: "56", width: "24", height: "4", rx: "2", fill: "#f1ece0" }),
      /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
        "rect",
        {
          x: "67",
          y: "64",
          width: "40",
          height: "0.75",
          fill: "#d9c9a3",
          fillOpacity: "0.4"
        }
      ),
      /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("rect", { x: "67", y: "69", width: "11", height: "3.5", rx: "1.75", fill: "#f1ece0" }),
      /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("rect", { x: "87", y: "67.5", width: "20", height: "6.5", fill: "#d9c9a3" }),
      /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("rect", { x: "8", y: "83", width: "104", height: "1.5", fill: "#cfcabd" }),
      /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("rect", { x: "8", y: "83", width: "34", height: "1.5", fill: "#a88c4f" })
    ]
  }
);
var presetNoir = {
  value: "noir",
  label: (0, import_i18n7.__)("Noir", "gslider-blocks"),
  description: (0, import_i18n7.__)(
    "For premium shops: the whole photo over a near-black panel, with the category in small gold capitals, a light name, and the price beside a gold button.",
    "gslider-blocks"
  ),
  preview: /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(NoirPreview, {}),
  styles: noirStyles,
  attributes: Object.entries(noirStyles).map(([label, value]) => ({
    label,
    value
  }))
};
var presetNoir_default = presetNoir;

// ../../src/blocks/product-carousel/presets/presetCandy.tsx
var import_i18n8 = require("@wordpress/i18n");
var import_jsx_runtime8 = require("react/jsx-runtime");
var candyStyles = {
  ...baseStyles,
  presetStyle: "candy",
  /* Carousel: four cards, part of the next on small screens. */
  carouselPerColumn: { Desktop: 4, Tablet: 2, Mobile: 1 },
  carouselPerColumnGap: { Desktop: 18, Tablet: 16, Mobile: 12 },
  peekNextProduct: { Desktop: false, Tablet: true, Mobile: true },
  navigationArrowColor: "#15171a",
  navigationArrowColorHover: "#ffffff",
  navigationArrowNormalClassicColor: "#e9e9ec",
  navigationArrowHoverClassicColor: "#15171a",
  /* Card: four colours in turn, no border. */
  productCardNormalClassicColor: "#ffd9d2",
  cardColors: true,
  cardColorOne: "#ffd9d2",
  cardColorTwo: "#cfeee0",
  cardColorThree: "#ffe9a8",
  cardColorFour: "#d3e4ff",
  productCardPaddingDesktop: box("18"),
  productCardPaddingMobile: emptyBox,
  productCardBorder: "none",
  productCardBorderColor: "",
  productCardBorderHoverColor: "",
  productCardBorderDesktop: emptyBox,
  productCardBorderRadiusDesktop: box("32"),
  productCardBoxShadowHoverCssValue: "",
  /* Photo */
  productImageSize: "woocommerce_single",
  productImageRatio: "1/1",
  productImageBorderRadiusDesktop: box("18"),
  imageHoverZoom: "zoom-in",
  /* Name and price */
  showProductRating: allDevices(false),
  productNameFontSize: { Desktop: "19", Tablet: "18", Mobile: "18" },
  productNameFontWeight: "700",
  productNameColor: "#15171a",
  productNameColorHover: "#15171a",
  priceBesideButton: true,
  salePriceFirst: true,
  productPriceFontSize: allDevices("16"),
  productPriceFontWeight: "500",
  productPriceColor: "#15171a",
  productRegularPriceColor: "#4d535b",
  productDescriptionColor: "#4d535b",
  termLabelColor: "#4d535b",
  termLabelColorHover: "#15171a",
  readMoreColor: "#15171a",
  readMoreColorHover: "#15171a",
  productMetaColor: "#15171a",
  productMetaLabelColor: "#4d535b",
  productStockColor: "#4d535b",
  ratingStarColor: "#8a4b00",
  /* The round button */
  addToCartStyle: "icon",
  actionsFullWidth: allDevices(false),
  productButtonBackgroundColor: "#15171a",
  productButtonBackgroundColorHover: "#3a3f47",
  productButtonBorderRadiusDesktop: box("26"),
  /* Sale badge: the discount, dark on white. */
  saleBadgeContent: "percentage",
  saleBadgePosition: "top-left",
  saleBadgeShape: "pill",
  saleBadgeColor: "#15171a",
  saleBadgeBackgroundColor: "#ffffff",
  saleBadgeBorderRadiusDesktop: emptyBox,
  saleBadgeFontSize: allDevices("13"),
  saleBadgeFontWeight: "700"
};
var CandyPreview = () => /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)(
  "svg",
  {
    viewBox: "0 0 120 90",
    width: "120",
    height: "90",
    fill: "none",
    "aria-hidden": "true",
    children: [
      /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("rect", { width: "120", height: "90", rx: "4", fill: "#ffffff" }),
      /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("rect", { x: "8", y: "9", width: "50", height: "72", rx: "10", fill: "#ffd9d2" }),
      /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("rect", { x: "62", y: "9", width: "50", height: "72", rx: "10", fill: "#cfeee0" }),
      /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("circle", { cx: "33", cy: "35", r: "14", fill: "#f2a093" }),
      /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("rect", { x: "74", y: "22", width: "26", height: "26", rx: "6", fill: "#7fcfae" }),
      /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("rect", { x: "14", y: "60", width: "22", height: "4.5", rx: "2.25", fill: "#15171a" }),
      /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("rect", { x: "14", y: "68", width: "14", height: "3.5", rx: "1.75", fill: "#4d535b" }),
      /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("circle", { cx: "47", cy: "67", r: "6.5", fill: "#15171a" }),
      /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(
        "path",
        {
          d: "M47 64v6M44 67h6",
          stroke: "#ffffff",
          strokeWidth: "1.4",
          strokeLinecap: "round"
        }
      ),
      /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("rect", { x: "68", y: "60", width: "20", height: "4.5", rx: "2.25", fill: "#15171a" }),
      /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("rect", { x: "68", y: "68", width: "14", height: "3.5", rx: "1.75", fill: "#4d535b" }),
      /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("circle", { cx: "101", cy: "67", r: "6.5", fill: "#15171a" }),
      /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(
        "path",
        {
          d: "M101 64v6M98 67h6",
          stroke: "#ffffff",
          strokeWidth: "1.4",
          strokeLinecap: "round"
        }
      )
    ]
  }
);
var presetCandy = {
  value: "candy",
  label: (0, import_i18n8.__)("Candy", "gslider-blocks"),
  description: (0, import_i18n8.__)(
    "For gifts, kids and accessories: every card has its own soft color, the product stands straight on it, and a round button adds it to the cart.",
    "gslider-blocks"
  ),
  preview: /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(CandyPreview, {}),
  styles: candyStyles,
  attributes: Object.entries(candyStyles).map(([label, value]) => ({
    label,
    value
  }))
};
var presetCandy_default = presetCandy;

// ../../src/blocks/product-carousel/presets/presetLaunch.tsx
var import_i18n9 = require("@wordpress/i18n");
var import_jsx_runtime9 = require("react/jsx-runtime");
var launchStyles = {
  ...baseStyles,
  presetStyle: "launch",
  /* Carousel: one product, with its number under it. */
  carouselEffect: "fade",
  carouselPerColumn: allDevices(1),
  carouselPerColumnGap: allDevices(24),
  peekNextProduct: allDevices(false),
  paginationType: "fraction",
  navigationArrowColor: "#ffffff",
  navigationArrowColorHover: "#ffffff",
  navigationArrowNormalClassicColor: "#10233c",
  navigationArrowHoverClassicColor: "#234a7d",
  /* Card: the photo reaches its edges. */
  productCardNormalClassicColor: "#dde7f1",
  productCardPaddingDesktop: box("0"),
  productCardPaddingMobile: emptyBox,
  productCardBorder: "none",
  productCardBorderColor: "",
  productCardBorderHoverColor: "",
  productCardBorderDesktop: emptyBox,
  productCardBorderRadiusDesktop: box("28"),
  productCardBorderRadiusMobile: box("20"),
  productCardBoxShadowHoverCssValue: "",
  /* Photo: from a size large enough for it. */
  productImageSize: "large",
  productImageRatio: "5/4",
  /* Text: the rating, the name, the description, the price and the button. */
  contentPosition: { Desktop: "right", Tablet: "right", Mobile: "below" },
  cardElementOrder: [
    "terms",
    "rating",
    "name",
    "description",
    "meta",
    "stock",
    "price",
    "button"
  ],
  ratingStyle: "compact",
  showReviewCount: true,
  ratingStarColor: "#a85400",
  termLabelColor: "#3a4d66",
  termLabelColorHover: "#10233c",
  productNameFontSize: { Desktop: "52", Tablet: "36", Mobile: "32" },
  productNameFontWeight: "700",
  productNameColor: "#10233c",
  productNameColorHover: "#234a7d",
  showProductDescription: allDevices(true),
  productDescriptionFontSize: { Desktop: "17", Tablet: "16", Mobile: "16" },
  productDescriptionLineHeight: { Desktop: "26", Tablet: "24", Mobile: "24" },
  productDescriptionColor: "#3a4d66",
  readMoreColor: "#10233c",
  readMoreColorHover: "#234a7d",
  productMetaColor: "#10233c",
  productMetaLabelColor: "#3a4d66",
  productStockColor: "#3a4d66",
  /* The price and the button on one line. */
  priceBesideButton: true,
  salePriceFirst: true,
  productPriceFontSize: { Desktop: "26", Tablet: "22", Mobile: "22" },
  productPriceColor: "#10233c",
  productRegularPriceColor: "#3a4d66",
  actionsFullWidth: allDevices(false),
  productButtonFontSize: { Desktop: "17", Tablet: "16", Mobile: "16" },
  productButtonBackgroundColor: "#10233c",
  productButtonBackgroundColorHover: "#234a7d",
  productButtonPaddingDesktop: {
    top: "16",
    right: "32",
    bottom: "16",
    left: "32"
  },
  productButtonPaddingTablet: {
    top: "14",
    right: "26",
    bottom: "14",
    left: "26"
  },
  productButtonBorderRadiusDesktop: box("40"),
  /* Sale badge: the discount in a pill. */
  saleBadgeContent: "percentage",
  saleBadgePosition: "top-left",
  saleBadgeShape: "pill",
  saleBadgeBackgroundColor: "#c92420",
  saleBadgeBorderRadiusDesktop: emptyBox,
  saleBadgeFontSize: allDevices("15"),
  saleBadgeFontWeight: "700"
};
var LaunchPreview = () => /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)(
  "svg",
  {
    viewBox: "0 0 120 90",
    width: "120",
    height: "90",
    fill: "none",
    "aria-hidden": "true",
    children: [
      /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("rect", { x: "4", y: "10", width: "112", height: "62", rx: "9", fill: "#dde7f1" }),
      /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(
        "path",
        {
          d: "M13 10h50v62H13a9 9 0 0 1-9-9V19a9 9 0 0 1 9-9z",
          fill: "#9fb4cb"
        }
      ),
      /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("circle", { cx: "33", cy: "33", r: "8", fill: "#dde7f1" }),
      /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("path", { d: "M17 72c0-14 7-24 16-24s16 10 16 24z", fill: "#10233c" }),
      /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("rect", { x: "70", y: "22", width: "38", height: "8", rx: "3", fill: "#10233c" }),
      /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("rect", { x: "70", y: "36", width: "38", height: "3", rx: "1.5", fill: "#7389a3" }),
      /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("rect", { x: "70", y: "42", width: "28", height: "3", rx: "1.5", fill: "#7389a3" }),
      /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("rect", { x: "70", y: "55", width: "12", height: "4", rx: "2", fill: "#10233c" }),
      /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("rect", { x: "86", y: "51.5", width: "24", height: "11", rx: "5.5", fill: "#10233c" }),
      /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("rect", { x: "54", y: "79", width: "12", height: "4", rx: "2", fill: "#10233c" })
    ]
  }
);
var presetLaunch = {
  value: "launch",
  label: (0, import_i18n9.__)("Launch", "gslider-blocks"),
  description: (0, import_i18n9.__)(
    "For a new arrival or a campaign: one product at a time, with a large photo beside a very large name, the short description, the price and the button. Autoplay is ready to switch on.",
    "gslider-blocks"
  ),
  preview: /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(LaunchPreview, {}),
  styles: launchStyles,
  attributes: Object.entries(launchStyles).map(([label, value]) => ({
    label,
    value
  }))
};
var presetLaunch_default = presetLaunch;

// ../../src/blocks/product-carousel/presets/presetStage.tsx
var import_i18n10 = require("@wordpress/i18n");
var import_jsx_runtime10 = require("react/jsx-runtime");
var stageStyles = {
  ...baseStyles,
  presetStyle: "stage",
  /* Carousel: the middle product and a part of its neighbours. */
  centeredSlides: true,
  carouselPerColumn: { Desktop: 3, Tablet: 2, Mobile: 1 },
  carouselPerColumnGap: allDevices(0),
  peekNextProduct: { Desktop: false, Tablet: true, Mobile: true },
  navigationArrowColor: "#1f3fd6",
  navigationArrowColorHover: "#ffffff",
  navigationArrowNormalClassicColor: "#e6eafb",
  navigationArrowHoverClassicColor: "#1f3fd6",
  /* No card: no surface, border, padding or shadow. */
  productCardNormalClassicColor: "",
  productCardPaddingDesktop: emptyBox,
  productCardPaddingMobile: emptyBox,
  productCardBorder: "none",
  productCardBorderColor: "",
  productCardBorderHoverColor: "",
  productCardBorderDesktop: emptyBox,
  productCardBorderRadiusDesktop: emptyBox,
  productCardBoxShadowHoverCssValue: "",
  /* Photo: 4:5, from a size large enough for it. */
  productImageSize: "woocommerce_single",
  productImageRatio: "4/5",
  productImageBorderRadiusDesktop: box("24"),
  /* Text: centred, in the colour of the page. */
  productTextAlign: allDevices("center"),
  showProductRating: allDevices(false),
  productNameFontSize: { Desktop: "28", Tablet: "26", Mobile: "24" },
  productNameColor: "inherit",
  productNameColorHover: "inherit",
  productPriceFontSize: allDevices("18"),
  productPriceFontWeight: "500",
  productPriceColor: "inherit",
  productRegularPriceColor: "color-mix(in srgb, currentcolor 75%, transparent)",
  salePriceFirst: true,
  productDescriptionColor: "inherit",
  termLabelColor: "inherit",
  termLabelColorHover: "inherit",
  readMoreColor: "inherit",
  readMoreColorHover: "inherit",
  productMetaColor: "inherit",
  productMetaLabelColor: "inherit",
  productStockColor: "inherit",
  ratingStarColor: "#c77700",
  /* The button */
  actionsFullWidth: allDevices(false),
  productButtonFontSize: allDevices("16"),
  productButtonBackgroundColor: "#1f3fd6",
  productButtonBackgroundColorHover: "#162d9c",
  productButtonPaddingDesktop: {
    top: "14",
    right: "30",
    bottom: "14",
    left: "30"
  },
  productButtonBorderRadiusDesktop: box("40"),
  /* Sale badge: the discount in a pill. */
  saleBadgeContent: "percentage",
  saleBadgePosition: "top-left",
  saleBadgeShape: "pill",
  saleBadgeBackgroundColor: "#c92420",
  saleBadgeBorderRadiusDesktop: emptyBox,
  saleBadgeFontSize: allDevices("14"),
  saleBadgeFontWeight: "700"
};
var StagePreview = () => /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)(
  "svg",
  {
    viewBox: "0 0 120 90",
    width: "120",
    height: "90",
    fill: "none",
    "aria-hidden": "true",
    children: [
      /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("rect", { x: "0", y: "13", width: "34", height: "42", rx: "6", fill: "#dfe4f4" }),
      /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("rect", { x: "86", y: "13", width: "34", height: "42", rx: "6", fill: "#dfe4f4" }),
      /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("rect", { x: "39", y: "4", width: "42", height: "56", rx: "7", fill: "#8fa0e6" }),
      /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("circle", { cx: "60", cy: "26", r: "8", fill: "#e6eafb" }),
      /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(
        "path",
        {
          d: "M44 60c0-14 7-23 16-23s16 9 16 23z",
          fill: "#1f3fd6",
          fillOpacity: "0.75"
        }
      ),
      /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("rect", { x: "43", y: "65", width: "34", height: "5", rx: "2.5", fill: "#15171a" }),
      /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("rect", { x: "46", y: "75", width: "28", height: "10", rx: "5", fill: "#1f3fd6" })
    ]
  }
);
var presetStage = {
  value: "stage",
  label: (0, import_i18n10.__)("Stage", "gslider-blocks"),
  description: (0, import_i18n10.__)(
    "One product in the middle with a tall photo, a large name and a button centered under it, between smaller, faded photos of the next ones.",
    "gslider-blocks"
  ),
  preview: /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(StagePreview, {}),
  styles: stageStyles,
  attributes: Object.entries(stageStyles).map(([label, value]) => ({
    label,
    value
  }))
};
var presetStage_default = presetStage;

// ../../src/blocks/product-carousel/presets/presetMosaic.tsx
var import_i18n11 = require("@wordpress/i18n");
var import_jsx_runtime11 = require("react/jsx-runtime");
var mosaicStyles = {
  ...baseStyles,
  presetStyle: "mosaic",
  /* Layout: four columns, the first product two wide and two high. */
  carouselMode: "mobile-only",
  desktopGridColumns: 4,
  desktopGridGap: 16,
  largeFirstProduct: true,
  carouselPerColumn: { Desktop: 4, Tablet: 2, Mobile: 1 },
  carouselPerColumnGap: { Desktop: 16, Tablet: 16, Mobile: 12 },
  peekNextProduct: { Desktop: false, Tablet: true, Mobile: true },
  navigationArrowColor: "#2f4a2c",
  navigationArrowColorHover: "#ffffff",
  navigationArrowNormalClassicColor: "#eaeff3",
  navigationArrowHoverClassicColor: "#2f4a2c",
  /* Card: a quiet surface without a border, a shadow or padding. */
  productCardNormalClassicColor: "#eaeff3",
  productCardPaddingDesktop: emptyBox,
  productCardPaddingMobile: emptyBox,
  productCardBorder: "none",
  productCardBorderColor: "",
  productCardBorderHoverColor: "",
  productCardBorderDesktop: emptyBox,
  productCardBorderRadiusDesktop: box("20"),
  productCardBoxShadowHoverCssValue: "",
  /* Photo: from a size large enough for the first product. */
  productImageSize: "large",
  productImageRatio: "5/4",
  productImageBorderRadiusDesktop: emptyBox,
  /* Text */
  showProductRating: allDevices(false),
  productNameFontSize: allDevices("16"),
  productNameFontWeight: "500",
  productNameColor: "#16211a",
  productNameColorHover: "#16211a",
  productPriceFontSize: allDevices("15"),
  productPriceFontWeight: "500",
  productPriceColor: "#16211a",
  productRegularPriceColor: "#4b5560",
  salePriceFirst: true,
  productDescriptionColor: "#4b5560",
  termLabelColor: "#4b5560",
  termLabelColorHover: "#16211a",
  readMoreColor: "#16211a",
  readMoreColorHover: "#2f4a2c",
  productMetaColor: "#4b5560",
  productMetaLabelColor: "#16211a",
  productStockColor: "#4b5560",
  ratingStarColor: "#9a5800",
  /* The button */
  actionsFullWidth: allDevices(false),
  productButtonFontSize: allDevices("15"),
  productButtonBackgroundColor: "#2f4a2c",
  productButtonBackgroundColorHover: "#1c2f1a",
  productButtonPaddingDesktop: {
    top: "13",
    right: "20",
    bottom: "13",
    left: "20"
  },
  /* On touch screens at least 44px high. */
  productButtonPaddingTablet: {
    top: "15",
    right: "20",
    bottom: "15",
    left: "20"
  },
  productButtonBorderRadiusDesktop: box("10"),
  /* Sale badge: the discount in a pill. */
  saleBadgeContent: "percentage",
  saleBadgePosition: "top-left",
  saleBadgeShape: "pill",
  saleBadgeBackgroundColor: "#c92420",
  saleBadgeBorderRadiusDesktop: emptyBox,
  saleBadgeFontSize: allDevices("13"),
  saleBadgeFontWeight: "700"
};
var MosaicPreview = () => /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)(
  "svg",
  {
    viewBox: "0 0 120 90",
    width: "120",
    height: "90",
    fill: "none",
    "aria-hidden": "true",
    children: [
      /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("rect", { x: "4", y: "9", width: "54", height: "72", rx: "6", fill: "#a9bfa4" }),
      /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("circle", { cx: "31", cy: "33", r: "13", fill: "#2f4a2c", fillOpacity: "0.7" }),
      /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("rect", { x: "8", y: "62", width: "46", height: "15", rx: "4", fill: "#ffffff" }),
      /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("rect", { x: "12", y: "66", width: "17", height: "3", rx: "1.5", fill: "#16211a" }),
      /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("rect", { x: "12", y: "71", width: "10", height: "2.5", rx: "1.25", fill: "#4b5560" }),
      /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("rect", { x: "36", y: "65.5", width: "15", height: "8", rx: "2.5", fill: "#2f4a2c" }),
      [
        [62, 9],
        [91, 9],
        [62, 47],
        [91, 47]
      ].map(([x, y]) => /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)("g", { children: [
        /* @__PURE__ */ (0, import_jsx_runtime11.jsx)(
          "rect",
          {
            x,
            y,
            width: "25",
            height: "34",
            rx: "4",
            fill: "#e2e9ee"
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("circle", { cx: x + 12.5, cy: y + 12, r: "6", fill: "#a9b8c2" }),
        /* @__PURE__ */ (0, import_jsx_runtime11.jsx)(
          "rect",
          {
            x: x + 4,
            y: y + 23,
            width: "14",
            height: "2.5",
            rx: "1.25",
            fill: "#16211a"
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime11.jsx)(
          "rect",
          {
            x: x + 4,
            y: y + 28,
            width: "8",
            height: "2",
            rx: "1",
            fill: "#4b5560"
          }
        )
      ] }, `${x}-${y}`))
    ]
  }
);
var presetMosaic = {
  value: "mosaic",
  label: (0, import_i18n11.__)("Mosaic", "gslider-blocks"),
  description: (0, import_i18n11.__)(
    "A desktop grid that leads with one large product and its button, and shows the others as small cards beside it. A row to swipe on tablets and phones.",
    "gslider-blocks"
  ),
  preview: /* @__PURE__ */ (0, import_jsx_runtime11.jsx)(MosaicPreview, {}),
  styles: mosaicStyles,
  attributes: Object.entries(mosaicStyles).map(([label, value]) => ({
    label,
    value
  }))
};
var presetMosaic_default = presetMosaic;

// ../../src/blocks/product-carousel/presets/presetJournal.tsx
var import_i18n12 = require("@wordpress/i18n");
var import_jsx_runtime12 = require("react/jsx-runtime");
var journalStyles = {
  ...baseStyles,
  presetStyle: "journal",
  /* Carousel: two pages. */
  carouselPerColumn: { Desktop: 2, Tablet: 1, Mobile: 1 },
  carouselPerColumnGap: { Desktop: 24, Tablet: 20, Mobile: 14 },
  peekNextProduct: { Desktop: false, Tablet: true, Mobile: true },
  navigationArrowColor: "#fffaf2",
  navigationArrowColorHover: "#fffaf2",
  navigationArrowNormalClassicColor: "#2b2019",
  navigationArrowHoverClassicColor: "#99391a",
  /* Card: warm paper with square corners; the photo reaches its edges. */
  productCardNormalClassicColor: "#fffaf2",
  productCardPaddingDesktop: box("0"),
  productCardPaddingMobile: emptyBox,
  productCardBorder: "none",
  productCardBorderColor: "",
  productCardBorderHoverColor: "",
  productCardBorderDesktop: emptyBox,
  productCardBorderRadiusDesktop: emptyBox,
  productCardBoxShadowHoverCssValue: "",
  /* Photo: tall, from a size large enough for it. */
  productImageSize: "woocommerce_single",
  productImageRatio: "3/4",
  productImageBorderRadiusDesktop: emptyBox,
  /* Text: the price stands with the link at the bottom. */
  contentPosition: { Desktop: "right", Tablet: "right", Mobile: "below" },
  cardElementOrder: [
    "terms",
    "name",
    "rating",
    "description",
    "meta",
    "stock",
    "price",
    "button"
  ],
  showCategoryLabel: allDevices(true),
  showProductRating: allDevices(false),
  termLabelColor: "#7a5a45",
  termLabelColorHover: "#2b2019",
  productNameFontSize: { Desktop: "30", Tablet: "30", Mobile: "26" },
  productNameFontWeight: "400",
  productNameColor: "#2b2019",
  productNameColorHover: "#99391a",
  showProductDescription: allDevices(true),
  productDescriptionFontSize: allDevices("15"),
  productDescriptionLineHeight: allDevices("24"),
  productDescriptionColor: "#5d4c41",
  readMoreColor: "#2b2019",
  readMoreColorHover: "#99391a",
  productMetaColor: "#5d4c41",
  productMetaLabelColor: "#2b2019",
  productStockColor: "#5d4c41",
  ratingStarColor: "#a85400",
  productPriceFontSize: allDevices("18"),
  productPriceFontWeight: "500",
  productPriceColor: "#2b2019",
  productRegularPriceColor: "#7a5a45",
  salePriceFirst: true,
  /* The button: a link with a line under it. */
  actionsFullWidth: allDevices(false),
  productButtonFontSize: allDevices("16"),
  productButtonColor: "#99391a",
  productButtonColorHover: "#6f2610",
  productButtonBackgroundColor: "transparent",
  productButtonBackgroundColorHover: "transparent",
  productButtonPaddingDesktop: {
    top: "10",
    right: "0",
    bottom: "10",
    left: "0"
  },
  /* On touch screens 44px high, with the line as close to the text. */
  productButtonPaddingTablet: {
    top: "18",
    right: "0",
    bottom: "10",
    left: "0"
  },
  productButtonBorderRadiusDesktop: box("0"),
  /* Sale badge: the discount on a dark label. */
  saleBadgeContent: "percentage",
  saleBadgePosition: "top-left",
  saleBadgeShape: "square",
  saleBadgeBackgroundColor: "#99391a",
  saleBadgeBorderRadiusDesktop: emptyBox,
  saleBadgeFontSize: allDevices("14"),
  saleBadgeFontWeight: "600"
};
var JournalPreview = () => /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)(
  "svg",
  {
    viewBox: "0 0 120 90",
    width: "120",
    height: "90",
    fill: "none",
    "aria-hidden": "true",
    children: [
      /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("rect", { x: "4", y: "8", width: "112", height: "74", fill: "#f8eddc" }),
      /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("rect", { x: "4", y: "8", width: "52", height: "74", fill: "#c9ab8f" }),
      /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("circle", { cx: "30", cy: "36", r: "9", fill: "#f8eddc" }),
      /* @__PURE__ */ (0, import_jsx_runtime12.jsx)(
        "path",
        {
          d: "M12 82c0-19 7-32 18-32s18 13 18 32z",
          fill: "#7a5a45",
          fillOpacity: "0.8"
        }
      ),
      /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("rect", { x: "63", y: "16", width: "16", height: "3", rx: "1.5", fill: "#a98a73" }),
      /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("rect", { x: "63", y: "23", width: "44", height: "6", rx: "3", fill: "#2b2019" }),
      /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("rect", { x: "63", y: "32", width: "30", height: "6", rx: "3", fill: "#2b2019" }),
      /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("rect", { x: "63", y: "44", width: "46", height: "2.5", rx: "1.25", fill: "#b9a596" }),
      /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("rect", { x: "63", y: "49", width: "38", height: "2.5", rx: "1.25", fill: "#b9a596" }),
      /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("rect", { x: "63", y: "60", width: "15", height: "4", rx: "2", fill: "#2b2019" }),
      /* @__PURE__ */ (0, import_jsx_runtime12.jsx)(
        "path",
        {
          d: "M63 74h30m-5-4l5 4-5 4",
          stroke: "#99391a",
          strokeWidth: "1.75",
          strokeLinecap: "round",
          strokeLinejoin: "round"
        }
      )
    ]
  }
);
var presetJournal = {
  value: "journal",
  label: (0, import_i18n12.__)("Journal", "gslider-blocks"),
  description: (0, import_i18n12.__)(
    "Reads like a magazine page: a tall photo beside a large light name and a few lines about the product, with a link to buy at the bottom.",
    "gslider-blocks"
  ),
  preview: /* @__PURE__ */ (0, import_jsx_runtime12.jsx)(JournalPreview, {}),
  styles: journalStyles,
  attributes: Object.entries(journalStyles).map(([label, value]) => ({
    label,
    value
  }))
};
var presetJournal_default = presetJournal;

// ../../src/blocks/product-carousel/presets/presetTicker.tsx
var import_i18n13 = require("@wordpress/i18n");
var import_jsx_runtime13 = require("react/jsx-runtime");
var tickerStyles = {
  ...baseStyles,
  presetStyle: "ticker",
  /* Carousel: a slow, endless line without gaps. */
  carouselMode: "marquee",
  marqueeSpeed: 9e3,
  carouselPerColumn: { Desktop: 4, Tablet: 2, Mobile: 1 },
  carouselPerColumnGap: allDevices(0),
  peekNextProduct: allDevices(false),
  /* Card: no surface until the pointer is on it, then a tint of the text. */
  productCardNormalClassicColor: "",
  productCardHoverClassicColor: "color-mix(in srgb, currentcolor 7%, transparent)",
  productCardPaddingDesktop: box("14"),
  productCardPaddingMobile: box("12"),
  productCardBorder: "none",
  productCardBorderColor: "",
  productCardBorderHoverColor: "",
  productCardBorderDesktop: emptyBox,
  productCardBorderRadiusDesktop: emptyBox,
  productCardBoxShadowHoverCssValue: "",
  /* Photo: small and square, beside the text. */
  contentPosition: allDevices("right"),
  productImageSize: "woocommerce_thumbnail",
  productImageRatio: "1/1",
  productImageBorderRadiusDesktop: emptyBox,
  /* Text: the name and the price in the colour of the page. */
  showProductRating: allDevices(false),
  showAddToCart: allDevices(false),
  productNameFontSize: { Desktop: "18", Tablet: "18", Mobile: "17" },
  productNameFontWeight: "500",
  productNameColor: "inherit",
  productNameColorHover: "inherit",
  productPriceFontSize: allDevices("15"),
  productPriceFontWeight: "400",
  productPriceColor: "inherit",
  productRegularPriceColor: "color-mix(in srgb, currentcolor 75%, transparent)",
  salePriceFirst: true,
  productDescriptionColor: "inherit",
  termLabelColor: "inherit",
  termLabelColorHover: "inherit",
  readMoreColor: "inherit",
  readMoreColorHover: "inherit",
  productMetaColor: "inherit",
  productMetaLabelColor: "inherit",
  productStockColor: "inherit",
  /* Badges: a label along the bottom of the small photo. */
  saleBadgeContent: "percentage",
  saleBadgePosition: "bottom-left",
  saleBadgeShape: "square",
  saleBadgeBackgroundColor: "#c92420",
  saleBadgeBorderRadiusDesktop: emptyBox,
  saleBadgeFontSize: allDevices("12"),
  saleBadgeFontWeight: "600",
  outOfStockBadgePosition: "bottom-left",
  outOfStockBadgeFontSize: allDevices("12")
};
var TickerPreview = () => /* @__PURE__ */ (0, import_jsx_runtime13.jsxs)(
  "svg",
  {
    viewBox: "0 0 120 90",
    width: "120",
    height: "90",
    fill: "none",
    "aria-hidden": "true",
    children: [
      /* @__PURE__ */ (0, import_jsx_runtime13.jsx)("path", { d: "M0 28.5h120M0 61.5h120", stroke: "#15171a" }),
      /* @__PURE__ */ (0, import_jsx_runtime13.jsx)("path", { d: "M44.5 29v32M101.5 29v32", stroke: "#15171a" }),
      /* @__PURE__ */ (0, import_jsx_runtime13.jsx)("rect", { x: "0", y: "34", width: "8", height: "22", fill: "#d5dce3" }),
      /* @__PURE__ */ (0, import_jsx_runtime13.jsx)("rect", { x: "13", y: "39", width: "25", height: "4", rx: "2", fill: "#15171a" }),
      /* @__PURE__ */ (0, import_jsx_runtime13.jsx)("rect", { x: "13", y: "47", width: "15", height: "3.5", rx: "1.75", fill: "#6b7280" }),
      /* @__PURE__ */ (0, import_jsx_runtime13.jsx)("rect", { x: "49", y: "34", width: "22", height: "22", fill: "#d5dce3" }),
      /* @__PURE__ */ (0, import_jsx_runtime13.jsx)("circle", { cx: "60", cy: "45", r: "6", fill: "#8b98a5" }),
      /* @__PURE__ */ (0, import_jsx_runtime13.jsx)("rect", { x: "75", y: "39", width: "21", height: "4", rx: "2", fill: "#15171a" }),
      /* @__PURE__ */ (0, import_jsx_runtime13.jsx)("rect", { x: "75", y: "47", width: "12", height: "3.5", rx: "1.75", fill: "#c92420" }),
      /* @__PURE__ */ (0, import_jsx_runtime13.jsx)("rect", { x: "106", y: "29", width: "14", height: "32", fill: "#15171a" }),
      /* @__PURE__ */ (0, import_jsx_runtime13.jsx)("rect", { x: "110", y: "41", width: "2", height: "8", rx: "1", fill: "#ffffff" }),
      /* @__PURE__ */ (0, import_jsx_runtime13.jsx)("rect", { x: "114", y: "41", width: "2", height: "8", rx: "1", fill: "#ffffff" })
    ]
  }
);
var presetTicker = {
  value: "ticker",
  label: (0, import_i18n13.__)("Ticker", "gslider-blocks"),
  description: (0, import_i18n13.__)(
    "One slim moving line of small photos with a name and a price, for the top of a shop or between two sections. It has a pause button.",
    "gslider-blocks"
  ),
  preview: /* @__PURE__ */ (0, import_jsx_runtime13.jsx)(TickerPreview, {}),
  styles: tickerStyles,
  attributes: Object.entries(tickerStyles).map(([label, value]) => ({
    label,
    value
  }))
};
var presetTicker_default = presetTicker;

// ../../src/blocks/product-carousel/preset.ts
var PRODUCT_CAROUSEL_PRESETS = [
  presetStudio_default,
  presetRunway_default,
  presetLookbook_default,
  presetBigSale_default,
  presetSpec_default,
  presetMarket_default,
  presetNoir_default,
  presetCandy_default,
  presetLaunch_default,
  presetStage_default,
  presetMosaic_default,
  presetJournal_default,
  presetTicker_default
];
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  attributes,
  deprecated,
  meta,
  presets,
  save,
  styling
});
