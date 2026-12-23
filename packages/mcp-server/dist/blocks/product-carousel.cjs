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
  version: "1.2.4",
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

// ../../src/carousel/attributes/carouselAttributes.js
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

// ../../src/carousel/attributes/globalAttributes.js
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

// ../../src/blocks/product-carousel/attributes/queryAttributes.js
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

// ../../src/blocks/product-carousel/attributes/carouselLayoutAttributes.js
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

// ../../src/blocks/product-carousel/content-order.js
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

// ../../src/blocks/product-carousel/attributes/elementAttributes.js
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
  /* Where the name, price and button sit: below, above, left of, right of
     or over the image. */
  contentPosition: {
    type: "object",
    default: { Desktop: "below", Tablet: "below", Mobile: "below" }
  },
  /* The buttons sit over the bottom of the image and show on hover and
     keyboard focus (always on touch screens); content below the image only. */
  actionsOverImage: {
    type: "object",
    default: { Desktop: false, Tablet: false, Mobile: false }
  },
  /* How the buttons over the image appear: `fade` in, or `slide` up from
     the bottom of the image. */
  actionsOverImageMotion: { type: "string", default: "fade" },
  /* Full-width buttons, per device: in the card each part of the buttons
     row takes a line across the card; over the image the buttons fill its
     bottom edge as one bar. On phones by default, for the thumb. */
  actionsFullWidth: {
    type: "object",
    default: { Desktop: false, Tablet: false, Mobile: true }
  },
  /* Order of the parts of the card body (content-order.js). */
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
  /** "Buy now": adds and opens the checkout; empty keeps "Buy now" */
  buyNowText: { type: "string", default: "" },
  quickViewText: { type: "string", default: "" },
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
  /** Add to cart button: WooCommerce's loop button. An empty text keeps WooCommerce's. */
  addToCartText: { type: "string", default: "" },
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

// ../../src/blocks/product-carousel/attributes/presetAttributes.js
var presetAttributes = {
  presetStyle: {
    type: "string",
    default: "classic-card"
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

// ../../src/blocks/product-carousel/attributes.js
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

// ../../src/carousel/styling/styleHelpers.js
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

// ../../src/carousel/carouselEffect.js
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

// ../../src/carousel/styling/buildNavPaginationStyles.js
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

// ../../src/carousel/styling/verticalHeight.js
var verticalHeightProperty = (attributes2, device, layout = {}) => {
  const height = parseInt(
    attributes2.carouselVerticalHeight?.[device],
    10
  );
  return resolveCarouselDirection(attributes2, layout) === "vertical" && height > 0 ? `--gslider-vertical-height: ${height}px;` : "";
};
var verticalHeight_default = verticalHeightProperty;

// ../../src/blocks/product-carousel/styling/buildContentPositionStyles.js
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
var contentPanelColor = (attributes2) => (attributes2.productCardNormalBackgroundType || "classic") === "classic" && attributes2.productCardNormalClassicColor ? attributes2.productCardNormalClassicColor : "var(--wp--preset--color--base, #ffffff)";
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
  const slide = attributes2.actionsOverImageMotion === "slide";
  const keepClear = (each) => showsPlayPause(attributes2) && UNDER_PLAY_PAUSE.includes(positionOf(each));
  const fade = (height) => `background: ${panel}; background: linear-gradient(to bottom, color-mix(in srgb, ${panel} 0%, transparent) 0, color-mix(in srgb, ${panel} 92%, transparent) ${height});`;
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
      rule(
        card,
        [
          `display: ${isGrid ? "grid" : "flex"};`,
          `grid-template: ${gridTemplate};`,
          `flex-direction: ${CONTENT_DIRECTIONS[position]};`,
          `column-gap: ${isSide ? "16px" : "normal"};`,
          `overflow: ${isOver ? "hidden" : "visible"};`
        ].join(" ")
      ),
      rule(
        image,
        [
          `grid-area: ${isGrid ? "1 / 1" : "auto"};`,
          isSide ? "flex: 0 0 40%; width: 40%;" : "flex: 0 1 auto; width: auto;"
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
          /* Room above for the badges on the image, where the
             content is taller than the image. */
          "margin: 44px 10px 10px;",
          "padding: 12px 14px;",
          "border-radius: 12px;",
          `background: ${panel}; background: color-mix(in srgb, ${panel} 88%, transparent);`,
          "-webkit-backdrop-filter: blur(12px) saturate(1.4); backdrop-filter: blur(12px) saturate(1.4);",
          "box-shadow: 0 1px 2px rgba(15, 23, 42, 0.08);",
          "--gslider-pc-body-start: 0;"
        ].join(" ") : `display: ${actionsOver ? "contents" : "flex"}; grid-area: auto; align-self: auto; position: static; z-index: auto; margin: 0; padding: 0; border-radius: 0; background: none; -webkit-backdrop-filter: none; backdrop-filter: none; box-shadow: none; --gslider-pc-body-start: initial;`
      )
    ];
  }
  function buildActionsRules() {
    const fullWidth = fullWidthOn(device);
    const fullBelow = fullBelowOn(device);
    const stretch = rule(
      `${actions} > *`,
      actionsOver && fullWidth || fullBelow ? "flex: 1 1 100%; text-align: center;" : "flex: 0 1 auto; text-align: inherit;"
    );
    const margins = devices.some(fullBelowOn) ? [
      rule(
        `${actions} > .gslider-product-carousel-buy-now, ${actions} > .gslider-product-carousel-quick-view-button, ${actions} > .added_to_cart`,
        `margin-inline-start: ${fullBelow ? "0" : "8px"};`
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
          fullWidth ? "gap: 0;" : "gap: 8px;",
          fullWidth ? `padding: 0; background: ${panel};` : [
            "padding: 28px 12px 12px;",
            fade("24px")
          ].join(" "),
          slide ? "opacity: 1; transform: translateY(100%); clip-path: inset(0 0 100% 0); transition: transform 0.25s ease, clip-path 0.25s ease;" : "opacity: 0; transition: opacity 0.2s ease;"
        ].join(" ") : [
          fullBelow ? "grid-area: auto; align-self: auto; position: static; z-index: auto; display: flex; flex-wrap: wrap; justify-content: normal; gap: 8px; padding: 12px 0 0; background: none; opacity: 1; transition: none;" : "grid-area: auto; align-self: auto; position: static; z-index: auto; display: block; flex-wrap: nowrap; justify-content: normal; gap: normal; padding: 12px 0 0; background: none; opacity: 1; transition: none;",
          slide ? "transform: none; clip-path: none;" : ""
        ].join(" ")
      ),
      rule(
        `${card}:hover > .gslider-product-carousel-body > .gslider-product-carousel-actions, ${card}:focus-within > .gslider-product-carousel-body > .gslider-product-carousel-actions`,
        slide ? "opacity: 1; transform: none; clip-path: inset(0);" : "opacity: 1;"
      ),
      devices.some(fullWidthOn) ? stretch : ""
    ].join(" ");
    return margins ? `${over} ${margins}` : over;
  }
};

// ../../src/blocks/product-carousel/styling/buildCardStyles.js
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
  [
    "showQuickView",
    ".gslider-product-carousel-quick-view-button",
    "inline-block"
  ],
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
var IMAGE_RATIOS = {
  "1/1": "1 / 1",
  "4/5": "4 / 5",
  "3/4": "3 / 4",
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
       outline button) take the colour of the card's small text, so they
       follow the colour scheme. Cards only: the quick view dialog keeps
       its own colours. */
    rule2(
      `${wrapper} .gslider-product-carousel-card .gslider-product-carousel-actions`,
      declare("color", attributes2.productMetaColor)
    ),
    rule2(
      `${wrapper} .gslider-product-carousel-countdown`,
      declare("color", attributes2.saleCountdownColor)
    ),
    rule2(
      `${wrapper} .gslider-product-carousel-countdown.is-boxed .gslider-product-carousel-countdown-part`,
      declare("background-color", attributes2.saleCountdownBoxColor)
    ),
    rule2(nameLink, declare("color", attributes2.productNameColor)),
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
    ...TOGGLED_PARTS.filter(
      ([key]) => ["Desktop", "Tablet", "Mobile"].some(
        (each) => !isShown(attributes2, key, each)
      )
    ).map(
      ([key, selector, display = "block"]) => rule2(
        `${wrapper} ${selector}`,
        `display: ${isShown(attributes2, key, device) ? display : "none"};`
      )
    ),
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

// ../../src/blocks/product-carousel/styling/buildStartStyles.js
var MIN_CARD_WIDTH = 200;
var PEEK = 0.25;
var DEFAULT_COLUMNS2 = { Desktop: 3, Tablet: 2, Mobile: 1 };
var DEFAULT_GAP = 10;
var startColumns = (attributes2, device) => {
  const raw = parseFloat(attributes2.carouselPerColumn?.[device]);
  let columns = Number.isFinite(raw) ? Math.max(1, raw) : DEFAULT_COLUMNS2[device];
  if (attributes2.peekNextProduct?.[device]) {
    columns += PEEK;
  }
  return Math.round(columns * 100) / 100;
};
var startGap = (attributes2, device) => {
  const raw = parseInt(attributes2.carouselPerColumnGap?.[device], 10);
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

// ../../src/carousel/styling/buildCardHoverStyles.js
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
  const duration = parseInt(attributes2.cardHoverAnimationDuration?.Desktop, 10) || 300;
  const active = activeDeclarations(animation, duration);
  return `
		${card} {
			--card-hover-lift: -${parseFloat(attributes2.cardHoverLift?.Desktop ?? 8) || 0}px;
			--card-hover-scale: ${parseFloat(attributes2.cardHoverScale?.Desktop ?? 1.03) || 1};
			--card-hover-pop-scale: ${parseFloat(attributes2.cardHoverPopScale?.Desktop ?? 1.06) || 1};
			--card-hover-shadow-color: ${attributes2.cardHoverShadowColor || "rgba(0, 0, 0, 0.25)"};
			--card-hover-glow-color: ${attributes2.cardHoverGlowColor || "rgba(0, 122, 255, 0.5)"};
			--card-hover-glow-size: ${parseFloat(attributes2.cardHoverGlowSize?.Desktop ?? 15) || 0}px;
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

// ../../src/blocks/product-carousel/styling.js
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

// ../../src/blocks/product-carousel/presets/presetClassicCard.js
var import_i18n = require("@wordpress/i18n");
var import_jsx_runtime = require("react/jsx-runtime");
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
var classicCardStyles = {
  presetStyle: "classic-card",
  /* Carousel */
  carouselMode: "carousel",
  carouselEffect: "slide",
  carouselDirection: "horizontal",
  carouselPerColumn: { Desktop: 3, Tablet: 2, Mobile: 1 },
  carouselPerColumnGap: { Desktop: 24, Tablet: 20, Mobile: 16 },
  centeredSlides: false,
  peekNextProduct: { Desktop: false, Tablet: false, Mobile: true },
  showThumbsNav: false,
  showNavigation: { Desktop: true, Tablet: true, Mobile: false },
  showPagination: allDevices(true),
  desktopGridColumns: 3,
  desktopGridGap: 24,
  marqueeSpeed: 6e3,
  /* Card parts per device. The shop's own texts and behaviour choices
     (button text, badge texts, review count, dimmed sold-out images) are
     not part of a preset; what the sale badge shows (text or discount) is,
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
  /* Card */
  equalHeight: true,
  productTextAlign: allDevices(""),
  contentPosition: allDevices("below"),
  actionsOverImage: allDevices(false),
  actionsOverImageMotion: "fade",
  actionsFullWidth: { Desktop: false, Tablet: false, Mobile: true },
  swapPriceWithRating: false,
  cardElementOrder: [...DEFAULT_PRODUCT_ELEMENT_ORDER],
  imageHoverEffect: "none",
  productCardNormalBackgroundType: "classic",
  productCardNormalClassicColor: "#ffffff",
  productCardHoverBackgroundType: "classic",
  productCardHoverClassicColor: "",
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
  productMetaColor: "#111c2d",
  productMetaLabelColor: "#50575e",
  /* Add to cart: white on #111c2d is 17:1, on the hover #0a4b78 8.6:1. */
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
var ClassicCardPreview = () => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
  "svg",
  {
    viewBox: "0 0 120 90",
    width: "120",
    height: "90",
    fill: "none",
    "aria-hidden": "true",
    children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
        "rect",
        {
          x: "30",
          y: "3",
          width: "60",
          height: "84",
          rx: "5",
          fill: "#ffffff",
          stroke: "#cbd5e1",
          strokeWidth: "1.5"
        }
      ),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", { x: "35", y: "8", width: "50", height: "38", rx: "3", fill: "#e2e8f0" }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", { x: "38", y: "11", width: "14", height: "6", rx: "1.5", fill: "#b32d2e" }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", { x: "35", y: "51", width: "40", height: "5", rx: "2.5", fill: "#111c2d" }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", { x: "35", y: "59", width: "22", height: "4", rx: "2", fill: "#50575e" }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", { x: "35", y: "66", width: "24", height: "3", rx: "1.5", fill: "#b45309" }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", { x: "35", y: "73", width: "50", height: "9", rx: "3", fill: "#111c2d" })
    ]
  }
);
var presetClassicCard = {
  value: "classic-card",
  label: (0, import_i18n.__)("Classic Card", "gslider-blocks"),
  description: (0, import_i18n.__)(
    "A white card with a soft border: the image with the sale badge on it, then the name, the price, the stars and the add to cart button.",
    "gslider-blocks"
  ),
  isDefault: true,
  preview: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ClassicCardPreview, {}),
  styles: classicCardStyles,
  attributes: Object.entries(classicCardStyles).map(
    ([label, value]) => ({ label, value })
  )
};
var presetClassicCard_default = presetClassicCard;

// ../../src/blocks/product-carousel/presets/presetMinimal.js
var import_i18n2 = require("@wordpress/i18n");
var import_jsx_runtime2 = require("react/jsx-runtime");
var allDevices2 = (value) => ({
  Desktop: value,
  Tablet: value,
  Mobile: value
});
var box2 = (value) => ({
  top: value,
  right: value,
  bottom: value,
  left: value
});
var emptyBox2 = box2("");
var minimalStyles = {
  presetStyle: "minimal",
  /* Carousel: more, smaller products per row. */
  carouselMode: "carousel",
  carouselEffect: "slide",
  carouselDirection: "horizontal",
  carouselPerColumn: { Desktop: 4, Tablet: 3, Mobile: 2 },
  carouselPerColumnGap: { Desktop: 24, Tablet: 20, Mobile: 12 },
  centeredSlides: false,
  peekNextProduct: allDevices2(false),
  showThumbsNav: false,
  showNavigation: { Desktop: true, Tablet: true, Mobile: false },
  showPagination: allDevices2(true),
  desktopGridColumns: 3,
  desktopGridGap: 24,
  marqueeSpeed: 6e3,
  /* Card parts: image, name and price only. */
  showProductImage: allDevices2(true),
  showProductName: allDevices2(true),
  showProductPrice: allDevices2(true),
  showSaleBadge: allDevices2(false),
  showAddToCart: allDevices2(false),
  showProductRating: allDevices2(false),
  showStockLabel: allDevices2(false),
  showStockBar: allDevices2(false),
  showOutOfStockBadge: allDevices2(true),
  showProductDescription: allDevices2(false),
  showSaleCountdown: allDevices2(false),
  showQuickView: allDevices2(false),
  /* Card: no surface, border, padding or shadow. */
  equalHeight: true,
  productTextAlign: allDevices2(""),
  contentPosition: allDevices2("below"),
  actionsOverImage: allDevices2(false),
  actionsOverImageMotion: "fade",
  actionsFullWidth: { Desktop: false, Tablet: false, Mobile: true },
  swapPriceWithRating: false,
  cardElementOrder: [...DEFAULT_PRODUCT_ELEMENT_ORDER],
  imageHoverEffect: "none",
  productCardNormalBackgroundType: "classic",
  productCardNormalClassicColor: "",
  productCardHoverBackgroundType: "classic",
  productCardHoverClassicColor: "",
  productCardPaddingDesktop: emptyBox2,
  productCardPaddingTablet: emptyBox2,
  productCardPaddingMobile: emptyBox2,
  productCardBorder: "none",
  productCardBorderColor: "",
  productCardBorderHoverColor: "",
  productCardBorderDesktop: emptyBox2,
  productCardBorderTablet: emptyBox2,
  productCardBorderMobile: emptyBox2,
  productCardBorderRadiusDesktop: emptyBox2,
  productCardBorderRadiusTablet: emptyBox2,
  productCardBorderRadiusMobile: emptyBox2,
  productCardBoxShadowCssValue: "",
  productCardBoxShadowHoverCssValue: "",
  /* Name: the link, in the theme's text and link colours. */
  productNameFontSize: { Desktop: "15", Tablet: "15", Mobile: "14" },
  productNameFontWeight: "500",
  productNameTextTransform: "",
  productNameLineHeight: allDevices2(""),
  productNameColor: "",
  productNameColorHover: "",
  /* Price, in the theme's text colour. */
  productPriceFontSize: { Desktop: "14", Tablet: "14", Mobile: "13" },
  productPriceFontWeight: "400",
  productPriceTextTransform: "",
  productPriceLineHeight: allDevices2(""),
  productPriceColor: "",
  productRegularPriceColor: "",
  /* Short description (shown when the shop or a preset turns it on). */
  productDescriptionFontSize: allDevices2(""),
  productDescriptionLineHeight: allDevices2(""),
  productDescriptionColor: "",
  termLabelColor: "",
  termLabelColorHover: "",
  readMoreColor: "",
  readMoreColorHover: "",
  productMetaColor: "",
  productMetaLabelColor: "",
  /* Add to cart: hidden; WooCommerce's button look if it is turned on. */
  productButtonFontSize: allDevices2(""),
  productButtonFontWeight: "",
  productButtonTextTransform: "",
  productButtonLineHeight: allDevices2(""),
  productButtonColor: "",
  productButtonColorHover: "",
  productButtonBackgroundColor: "",
  productButtonBackgroundColorHover: "",
  productButtonPaddingDesktop: emptyBox2,
  productButtonPaddingTablet: emptyBox2,
  productButtonPaddingMobile: emptyBox2,
  productButtonBorder: "none",
  productButtonBorderColor: "",
  productButtonBorderHoverColor: "",
  productButtonBorderDesktop: emptyBox2,
  productButtonBorderTablet: emptyBox2,
  productButtonBorderMobile: emptyBox2,
  productButtonBorderRadiusDesktop: emptyBox2,
  productButtonBorderRadiusTablet: emptyBox2,
  productButtonBorderRadiusMobile: emptyBox2,
  /* Rating: hidden; WooCommerce's star colour if it is turned on. */
  ratingStarColor: "",
  ratingStarSize: allDevices2(""),
  /* Sale badge: hidden; the default colours (6.1:1) if it is turned on. */
  saleBadgeColor: "#ffffff",
  saleBadgeBackgroundColor: "#b32d2e",
  saleBadgeBorderRadiusDesktop: box2("4"),
  saleBadgeBorderRadiusTablet: emptyBox2,
  saleBadgeBorderRadiusMobile: emptyBox2,
  saleBadgePosition: "",
  saleBadgeShape: "",
  saleBadgeFontSize: allDevices2(""),
  saleBadgeFontWeight: "",
  saleBadgeTextTransform: "",
  saleBadgeLineHeight: allDevices2(""),
  saleBadgeContent: "text",
  saleCountdownStyle: "inline",
  saleCountdownFontSize: allDevices2(""),
  saleCountdownFontWeight: "",
  saleCountdownTextTransform: "",
  saleCountdownLineHeight: allDevices2(""),
  saleCountdownColor: "",
  saleCountdownBoxColor: "",
  /* Stock label and bar (shown when the shop turns them on). */
  productStockFontSize: allDevices2(""),
  productStockFontWeight: "",
  productStockTextTransform: "",
  productStockLineHeight: allDevices2(""),
  productStockColor: "",
  stockBarColor: "#b32d2e",
  stockBarTrackColor: "#dcdcde",
  stockBarHeight: allDevices2(""),
  /* Out-of-stock badge: hidden; white on #1e1e1e (16:1) if it is turned on. */
  outOfStockBadgePosition: "top-left",
  outOfStockBadgeFontSize: allDevices2(""),
  outOfStockBadgeFontWeight: "",
  outOfStockBadgeTextTransform: "",
  outOfStockBadgeLineHeight: allDevices2(""),
  outOfStockBadgeColor: "#ffffff",
  outOfStockBadgeBackgroundColor: "#1e1e1e"
};
var MinimalPreview = () => /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(
  "svg",
  {
    viewBox: "0 0 120 90",
    width: "120",
    height: "90",
    fill: "none",
    "aria-hidden": "true",
    children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("rect", { x: "6", y: "14", width: "32", height: "40", rx: "2", fill: "#e2e8f0" }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("rect", { x: "6", y: "60", width: "26", height: "4", rx: "2", fill: "#1e1e1e" }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("rect", { x: "6", y: "68", width: "14", height: "3", rx: "1.5", fill: "#757575" }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("rect", { x: "44", y: "14", width: "32", height: "40", rx: "2", fill: "#e2e8f0" }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("rect", { x: "44", y: "60", width: "22", height: "4", rx: "2", fill: "#1e1e1e" }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("rect", { x: "44", y: "68", width: "14", height: "3", rx: "1.5", fill: "#757575" }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("rect", { x: "82", y: "14", width: "32", height: "40", rx: "2", fill: "#e2e8f0" }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("rect", { x: "82", y: "60", width: "28", height: "4", rx: "2", fill: "#1e1e1e" }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("rect", { x: "82", y: "68", width: "14", height: "3", rx: "1.5", fill: "#757575" })
    ]
  }
);
var presetMinimal = {
  value: "minimal",
  label: (0, import_i18n2.__)("Minimal", "gslider-blocks"),
  description: (0, import_i18n2.__)(
    "Only the image, the name and the price, on the page itself: no card, badge, stars or button. The name links to the product.",
    "gslider-blocks"
  ),
  preview: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(MinimalPreview, {}),
  styles: minimalStyles,
  attributes: Object.entries(minimalStyles).map(([label, value]) => ({
    label,
    value
  }))
};
var presetMinimal_default = presetMinimal;

// ../../src/blocks/product-carousel/presets/presetResponsiveGrid.js
var import_i18n3 = require("@wordpress/i18n");
var import_jsx_runtime3 = require("react/jsx-runtime");
var responsiveGridStyles = {
  ...classicCardStyles,
  presetStyle: "responsive-grid",
  carouselMode: "mobile-only",
  desktopGridColumns: 4,
  desktopGridGap: 24,
  carouselPerColumn: { Desktop: 4, Tablet: 2, Mobile: 1 },
  carouselPerColumnGap: { Desktop: 24, Tablet: 20, Mobile: 16 },
  peekNextProduct: { Desktop: false, Tablet: false, Mobile: true },
  showNavigation: { Desktop: true, Tablet: true, Mobile: false },
  showPagination: { Desktop: true, Tablet: true, Mobile: true }
};
var ResponsiveGridPreview = () => /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(
  "svg",
  {
    viewBox: "0 0 120 90",
    width: "120",
    height: "90",
    fill: "none",
    "aria-hidden": "true",
    children: [
      [6, 34, 62, 90].map((x) => /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("g", { children: [
        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
          "rect",
          {
            x,
            y: "6",
            width: "24",
            height: "40",
            rx: "3",
            fill: "#ffffff",
            stroke: "#cbd5e1"
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
          "rect",
          {
            x: x + 3,
            y: "9",
            width: "18",
            height: "18",
            rx: "2",
            fill: "#e2e8f0"
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
          "rect",
          {
            x: x + 3,
            y: "31",
            width: "14",
            height: "3",
            rx: "1.5",
            fill: "#111c2d"
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
          "rect",
          {
            x: x + 3,
            y: "38",
            width: "18",
            height: "4",
            rx: "2",
            fill: "#111c2d"
          }
        )
      ] }, x)),
      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
        "rect",
        {
          x: "36",
          y: "52",
          width: "40",
          height: "30",
          rx: "3",
          fill: "#ffffff",
          stroke: "#cbd5e1"
        }
      ),
      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
        "rect",
        {
          x: "80",
          y: "52",
          width: "10",
          height: "30",
          rx: "3",
          fill: "#ffffff",
          stroke: "#cbd5e1"
        }
      ),
      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("circle", { cx: "52", cy: "86", r: "1.5", fill: "#111c2d" }),
      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("circle", { cx: "57", cy: "86", r: "1.5", fill: "#94a3b8" }),
      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("circle", { cx: "62", cy: "86", r: "1.5", fill: "#94a3b8" })
    ]
  }
);
var presetResponsiveGrid = {
  value: "responsive-grid",
  label: (0, import_i18n3.__)("Responsive Grid", "gslider-blocks"),
  description: (0, import_i18n3.__)(
    "Classic cards in a grid on desktops that becomes a swipeable carousel with bullets on tablets and phones, and arrows on tablets.",
    "gslider-blocks"
  ),
  preview: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(ResponsiveGridPreview, {}),
  styles: responsiveGridStyles,
  attributes: Object.entries(responsiveGridStyles).map(
    ([label, value]) => ({ label, value })
  )
};
var presetResponsiveGrid_default = presetResponsiveGrid;

// ../../src/blocks/product-carousel/presets/presetCenterSpotlight.js
var import_i18n4 = require("@wordpress/i18n");
var import_jsx_runtime4 = require("react/jsx-runtime");
var centerSpotlightStyles = {
  ...classicCardStyles,
  presetStyle: "center-spotlight",
  carouselEffect: "coverflow",
  centeredSlides: true,
  carouselPerColumn: { Desktop: 3, Tablet: 3, Mobile: 1 },
  peekNextProduct: allDevices(false),
  carouselPerColumnGap: { Desktop: 24, Tablet: 20, Mobile: 16 }
};
var CenterSpotlightPreview = () => /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(
  "svg",
  {
    viewBox: "0 0 120 90",
    width: "120",
    height: "90",
    fill: "none",
    "aria-hidden": "true",
    children: [
      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("path", { d: "M6 22 L30 16 L30 70 L6 64 Z", fill: "#ffffff", stroke: "#cbd5e1" }),
      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("path", { d: "M10 26 L26 22 L26 40 L10 42 Z", fill: "#e2e8f0" }),
      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
        "path",
        {
          d: "M114 22 L90 16 L90 70 L114 64 Z",
          fill: "#ffffff",
          stroke: "#cbd5e1"
        }
      ),
      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("path", { d: "M110 26 L94 22 L94 40 L110 42 Z", fill: "#e2e8f0" }),
      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
        "rect",
        {
          x: "36",
          y: "8",
          width: "48",
          height: "70",
          rx: "4",
          fill: "#ffffff",
          stroke: "#94a3b8"
        }
      ),
      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("rect", { x: "40", y: "12", width: "40", height: "34", rx: "2", fill: "#e2e8f0" }),
      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("rect", { x: "40", y: "50", width: "30", height: "4", rx: "2", fill: "#111c2d" }),
      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("rect", { x: "40", y: "58", width: "16", height: "3", rx: "1.5", fill: "#50575e" }),
      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("rect", { x: "40", y: "66", width: "24", height: "7", rx: "3", fill: "#111c2d" }),
      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("circle", { cx: "55", cy: "85", r: "1.5", fill: "#111c2d" }),
      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("circle", { cx: "60", cy: "85", r: "1.5", fill: "#94a3b8" }),
      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("circle", { cx: "65", cy: "85", r: "1.5", fill: "#94a3b8" })
    ]
  }
);
var presetCenterSpotlight = {
  value: "center-spotlight",
  label: (0, import_i18n4.__)("Center Spotlight", "gslider-blocks"),
  description: (0, import_i18n4.__)(
    "Classic cards in a centred coverflow: the product in the middle faces you at full size and the ones beside it turn away and step back.",
    "gslider-blocks"
  ),
  preview: /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(CenterSpotlightPreview, {}),
  styles: centerSpotlightStyles,
  attributes: Object.entries(centerSpotlightStyles).map(
    ([label, value]) => ({ label, value })
  )
};
var presetCenterSpotlight_default = presetCenterSpotlight;

// ../../src/blocks/product-carousel/presets/presetMarqueeRow.js
var import_i18n5 = require("@wordpress/i18n");
var import_jsx_runtime5 = require("react/jsx-runtime");
var marqueeRowStyles = {
  ...classicCardStyles,
  presetStyle: "marquee-row",
  carouselMode: "marquee",
  marqueeSpeed: 7e3,
  carouselPerColumn: { Desktop: 5, Tablet: 3, Mobile: 2 },
  peekNextProduct: allDevices(false),
  carouselPerColumnGap: { Desktop: 16, Tablet: 12, Mobile: 12 },
  showSaleBadge: allDevices(false),
  showAddToCart: allDevices(false),
  showProductRating: allDevices(false),
  productCardPaddingDesktop: box("10"),
  productCardPaddingTablet: emptyBox,
  productCardPaddingMobile: box("8"),
  productCardBorderRadiusDesktop: box("8"),
  productCardBoxShadowHoverCssValue: "",
  productNameFontSize: { Desktop: "14", Tablet: "14", Mobile: "13" },
  productPriceFontSize: { Desktop: "14", Tablet: "14", Mobile: "13" }
};
var MarqueeRowPreview = () => /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)(
  "svg",
  {
    viewBox: "0 0 120 90",
    width: "120",
    height: "90",
    fill: "none",
    "aria-hidden": "true",
    children: [
      [-10, 16, 42, 68, 94].map((x) => /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("g", { children: [
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
          "rect",
          {
            x,
            y: "18",
            width: "22",
            height: "40",
            rx: "3",
            fill: "#ffffff",
            stroke: "#cbd5e1"
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
          "rect",
          {
            x: x + 3,
            y: "21",
            width: "16",
            height: "20",
            rx: "2",
            fill: "#e2e8f0"
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
          "rect",
          {
            x: x + 3,
            y: "45",
            width: "14",
            height: "3",
            rx: "1.5",
            fill: "#111c2d"
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
          "rect",
          {
            x: x + 3,
            y: "51",
            width: "9",
            height: "3",
            rx: "1.5",
            fill: "#50575e"
          }
        )
      ] }, x)),
      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("circle", { cx: "60", cy: "72", r: "6", fill: "#111c2d" }),
      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("rect", { x: "57.5", y: "69", width: "1.8", height: "6", fill: "#ffffff" }),
      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("rect", { x: "60.7", y: "69", width: "1.8", height: "6", fill: "#ffffff" })
    ]
  }
);
var presetMarqueeRow = {
  value: "marquee-row",
  label: (0, import_i18n5.__)("Marquee Row", "gslider-blocks"),
  description: (0, import_i18n5.__)(
    "Compact cards with the image, the name and the price in a continuous moving row, with a pause button.",
    "gslider-blocks"
  ),
  preview: /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(MarqueeRowPreview, {}),
  styles: marqueeRowStyles,
  attributes: Object.entries(marqueeRowStyles).map(
    ([label, value]) => ({ label, value })
  )
};
var presetMarqueeRow_default = presetMarqueeRow;

// ../../src/blocks/product-carousel/presets/presetHorizontalSplit.js
var import_i18n6 = require("@wordpress/i18n");
var import_jsx_runtime6 = require("react/jsx-runtime");
var horizontalSplitStyles = {
  ...classicCardStyles,
  presetStyle: "horizontal-split",
  contentPosition: { Desktop: "right", Tablet: "right", Mobile: "below" },
  carouselPerColumn: allDevices(1),
  peekNextProduct: allDevices(false),
  carouselPerColumnGap: { Desktop: 24, Tablet: 20, Mobile: 16 },
  showProductDescription: allDevices(true),
  productDescriptionFontSize: allDevices("14"),
  productDescriptionLineHeight: allDevices("21"),
  productDescriptionColor: "#50575e"
};
var HorizontalSplitPreview = () => /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)(
  "svg",
  {
    viewBox: "0 0 120 90",
    width: "120",
    height: "90",
    fill: "none",
    "aria-hidden": "true",
    children: [
      /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
        "rect",
        {
          x: "6",
          y: "14",
          width: "108",
          height: "62",
          rx: "4",
          fill: "#ffffff",
          stroke: "#cbd5e1"
        }
      ),
      /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("rect", { x: "11", y: "19", width: "40", height: "52", rx: "2", fill: "#e2e8f0" }),
      /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("rect", { x: "57", y: "22", width: "44", height: "4", rx: "2", fill: "#111c2d" }),
      /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("rect", { x: "57", y: "30", width: "20", height: "3", rx: "1.5", fill: "#b45309" }),
      /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("rect", { x: "57", y: "37", width: "18", height: "3", rx: "1.5", fill: "#111c2d" }),
      /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("rect", { x: "57", y: "44", width: "50", height: "2", rx: "1", fill: "#50575e" }),
      /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("rect", { x: "57", y: "49", width: "42", height: "2", rx: "1", fill: "#50575e" }),
      /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("rect", { x: "57", y: "60", width: "26", height: "8", rx: "3", fill: "#111c2d" })
    ]
  }
);
var presetHorizontalSplit = {
  value: "horizontal-split",
  label: (0, import_i18n6.__)("Horizontal Split", "gslider-blocks"),
  description: (0, import_i18n6.__)(
    "Wide cards with the image on one side and the name, rating, price, short description and button on the other; on phones the text sits below the image.",
    "gslider-blocks"
  ),
  preview: /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(HorizontalSplitPreview, {}),
  styles: horizontalSplitStyles,
  attributes: Object.entries(horizontalSplitStyles).map(
    ([label, value]) => ({ label, value })
  )
};
var presetHorizontalSplit_default = presetHorizontalSplit;

// ../../src/blocks/product-carousel/presets/presetProductHero.js
var import_i18n7 = require("@wordpress/i18n");
var import_jsx_runtime7 = require("react/jsx-runtime");
var productHeroStyles = {
  ...classicCardStyles,
  presetStyle: "product-hero",
  carouselEffect: "fade",
  carouselPerColumn: allDevices(1),
  peekNextProduct: allDevices(false),
  carouselPerColumnGap: allDevices(24),
  contentPosition: { Desktop: "right", Tablet: "right", Mobile: "below" },
  showProductDescription: allDevices(true),
  productCardPaddingDesktop: box("24"),
  productCardPaddingTablet: box("20"),
  productCardPaddingMobile: box("16"),
  productNameFontSize: { Desktop: "28", Tablet: "24", Mobile: "20" },
  productNameFontWeight: "700",
  productNameLineHeight: { Desktop: "36", Tablet: "32", Mobile: "28" },
  productPriceFontSize: { Desktop: "20", Tablet: "20", Mobile: "18" },
  productDescriptionFontSize: { Desktop: "16", Tablet: "16", Mobile: "15" },
  productDescriptionLineHeight: { Desktop: "24", Tablet: "24", Mobile: "22" },
  productDescriptionColor: "#50575e",
  productButtonFontSize: allDevices("16"),
  productButtonPaddingDesktop: {
    top: "14",
    right: "28",
    bottom: "14",
    left: "28"
  }
};
var ProductHeroPreview = () => /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)(
  "svg",
  {
    viewBox: "0 0 120 90",
    width: "120",
    height: "90",
    fill: "none",
    "aria-hidden": "true",
    children: [
      /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
        "rect",
        {
          x: "4",
          y: "6",
          width: "112",
          height: "70",
          rx: "4",
          fill: "#ffffff",
          stroke: "#cbd5e1"
        }
      ),
      /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("rect", { x: "9", y: "11", width: "46", height: "60", rx: "2", fill: "#e2e8f0" }),
      /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("rect", { x: "61", y: "14", width: "48", height: "6", rx: "3", fill: "#111c2d" }),
      /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("rect", { x: "61", y: "25", width: "22", height: "4", rx: "2", fill: "#111c2d" }),
      /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("rect", { x: "61", y: "34", width: "48", height: "2.5", rx: "1.25", fill: "#50575e" }),
      /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("rect", { x: "61", y: "40", width: "40", height: "2.5", rx: "1.25", fill: "#50575e" }),
      /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("rect", { x: "61", y: "54", width: "36", height: "11", rx: "3", fill: "#111c2d" }),
      /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("circle", { cx: "55", cy: "84", r: "1.5", fill: "#111c2d" }),
      /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("circle", { cx: "60", cy: "84", r: "1.5", fill: "#94a3b8" }),
      /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("circle", { cx: "65", cy: "84", r: "1.5", fill: "#94a3b8" })
    ]
  }
);
var presetProductHero = {
  value: "product-hero",
  label: (0, import_i18n7.__)("Product Hero", "gslider-blocks"),
  description: (0, import_i18n7.__)(
    "One product per slide with a fade: a large image beside the name, price, short description and a large buy button. Autoplay is ready to switch on.",
    "gslider-blocks"
  ),
  preview: /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(ProductHeroPreview, {}),
  styles: productHeroStyles,
  attributes: Object.entries(productHeroStyles).map(
    ([label, value]) => ({ label, value })
  )
};
var presetProductHero_default = presetProductHero;

// ../../src/blocks/product-carousel/presets/presetDealCountdown.js
var import_i18n8 = require("@wordpress/i18n");
var import_jsx_runtime8 = require("react/jsx-runtime");
var dealCountdownStyles = {
  ...classicCardStyles,
  presetStyle: "deal-countdown",
  saleBadgeContent: "percentage",
  showSaleCountdown: allDevices(true),
  saleCountdownStyle: "boxed",
  /* 13px keeps the four boxes on one line in a three-column card. */
  saleCountdownFontSize: allDevices("13"),
  saleCountdownFontWeight: "600",
  showStockBar: allDevices(true)
};
var DealCountdownPreview = () => /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)(
  "svg",
  {
    viewBox: "0 0 120 90",
    width: "120",
    height: "90",
    fill: "none",
    "aria-hidden": "true",
    children: [
      /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(
        "rect",
        {
          x: "28",
          y: "4",
          width: "64",
          height: "82",
          rx: "4",
          fill: "#ffffff",
          stroke: "#cbd5e1"
        }
      ),
      /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("rect", { x: "32", y: "8", width: "56", height: "30", rx: "2", fill: "#e2e8f0" }),
      /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("rect", { x: "34", y: "10", width: "16", height: "7", rx: "2", fill: "#b32d2e" }),
      /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("rect", { x: "32", y: "42", width: "40", height: "4", rx: "2", fill: "#111c2d" }),
      /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("rect", { x: "32", y: "49", width: "22", height: "4", rx: "2", fill: "#b32d2e" }),
      [32, 46, 60, 74].map((x) => /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(
        "rect",
        {
          x,
          y: "57",
          width: "12",
          height: "10",
          rx: "2",
          fill: "#fdf2f2",
          stroke: "#b32d2e",
          strokeWidth: "0.5"
        },
        x
      )),
      /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("rect", { x: "32", y: "72", width: "56", height: "3", rx: "1.5", fill: "#dcdcde" }),
      /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("rect", { x: "32", y: "72", width: "20", height: "3", rx: "1.5", fill: "#b32d2e" }),
      /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("rect", { x: "32", y: "78", width: "24", height: "5", rx: "2", fill: "#111c2d" })
    ]
  }
);
var presetDealCountdown = {
  value: "deal-countdown",
  label: (0, import_i18n8.__)("Deal Countdown", "gslider-blocks"),
  description: (0, import_i18n8.__)(
    'Cards for deals: the discount in the badge, a countdown to the end of the sale and a bar of the stock left. Choose "On sale" products to show only deals.',
    "gslider-blocks"
  ),
  preview: /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(DealCountdownPreview, {}),
  styles: dealCountdownStyles,
  attributes: Object.entries(dealCountdownStyles).map(
    ([label, value]) => ({ label, value })
  )
};
var presetDealCountdown_default = presetDealCountdown;

// ../../src/blocks/product-carousel/presets/presetHoverActions.js
var import_i18n9 = require("@wordpress/i18n");
var import_jsx_runtime9 = require("react/jsx-runtime");
var hoverActionsStyles = {
  ...classicCardStyles,
  presetStyle: "hover-actions",
  actionsOverImage: allDevices(true),
  actionsFullWidth: allDevices(false),
  imageHoverEffect: "fade",
  showQuickView: allDevices(true)
};
var HoverActionsPreview = () => /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)(
  "svg",
  {
    viewBox: "0 0 120 90",
    width: "120",
    height: "90",
    fill: "none",
    "aria-hidden": "true",
    children: [
      [8, 64].map((x, index) => /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("g", { children: [
        /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(
          "rect",
          {
            x,
            y: "6",
            width: "48",
            height: "78",
            rx: "4",
            fill: "#ffffff",
            stroke: index ? "#cbd5e1" : "#94a3b8"
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(
          "rect",
          {
            x: x + 4,
            y: "10",
            width: "40",
            height: "44",
            rx: "2",
            fill: index ? "#e2e8f0" : "#cbd5e1"
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(
          "rect",
          {
            x: x + 4,
            y: "60",
            width: "32",
            height: "4",
            rx: "2",
            fill: "#111c2d"
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(
          "rect",
          {
            x: x + 4,
            y: "68",
            width: "18",
            height: "3",
            rx: "1.5",
            fill: "#50575e"
          }
        )
      ] }, x)),
      /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(
        "rect",
        {
          x: "12",
          y: "42",
          width: "40",
          height: "12",
          fill: "#ffffff",
          opacity: "0.92"
        }
      ),
      /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("rect", { x: "14", y: "44", width: "18", height: "8", rx: "2", fill: "#111c2d" }),
      /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(
        "rect",
        {
          x: "34",
          y: "44",
          width: "16",
          height: "8",
          rx: "2",
          fill: "#ffffff",
          stroke: "#111c2d",
          strokeWidth: "0.8"
        }
      )
    ]
  }
);
var presetHoverActions = {
  value: "hover-actions",
  label: (0, import_i18n9.__)("Hover Actions", "gslider-blocks"),
  description: (0, import_i18n9.__)(
    "On hover or keyboard focus the image swaps to the second gallery image and the add to cart and quick view buttons appear over it; touch screens always show them.",
    "gslider-blocks"
  ),
  preview: /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(HoverActionsPreview, {}),
  styles: hoverActionsStyles,
  attributes: Object.entries(hoverActionsStyles).map(
    ([label, value]) => ({ label, value })
  )
};
var presetHoverActions_default = presetHoverActions;

// ../../src/blocks/product-carousel/presets/presetCartBar.js
var import_i18n10 = require("@wordpress/i18n");
var import_jsx_runtime10 = require("react/jsx-runtime");
var cartBarStyles = {
  ...classicCardStyles,
  presetStyle: "cart-bar",
  actionsOverImage: allDevices(true),
  actionsOverImageMotion: "slide",
  actionsFullWidth: allDevices(true),
  swapPriceWithRating: true,
  /* A borderless card on a soft shadow. */
  productCardBorder: "none",
  productCardBorderDesktop: box(""),
  productCardBorderRadiusDesktop: box("16"),
  productCardPaddingDesktop: box("12"),
  productCardBoxShadowCssValue: "0 1px 2px rgba(15, 23, 42, 0.06), 0 12px 28px -18px rgba(15, 23, 42, 0.35)",
  productCardBoxShadowHoverCssValue: "0 1px 2px rgba(15, 23, 42, 0.06), 0 18px 36px -18px rgba(15, 23, 42, 0.45)",
  /* The bar: square, with room to tap. */
  productButtonPaddingDesktop: {
    top: "12",
    right: "16",
    bottom: "12",
    left: "16"
  },
  productButtonBorderRadiusDesktop: box("0")
};
var CartBarPreview = () => /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)(
  "svg",
  {
    viewBox: "0 0 120 90",
    width: "120",
    height: "90",
    fill: "none",
    "aria-hidden": "true",
    children: [
      [8, 64].map((x, index) => /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("g", { children: [
        /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(
          "rect",
          {
            x,
            y: "8",
            width: "48",
            height: "74",
            rx: "6",
            fill: "#ffffff",
            stroke: "#e2e8f0"
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(
          "rect",
          {
            x: x + 4,
            y: "12",
            width: "40",
            height: "44",
            rx: "2",
            fill: "#e2e8f0"
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(
          "rect",
          {
            x: x + 4,
            y: "61",
            width: "30",
            height: "4",
            rx: "2",
            fill: "#111c2d"
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(
          "rect",
          {
            x: x + 4,
            y: "70",
            width: index ? 16 : 22,
            height: "4",
            rx: "2",
            fill: index ? "#111c2d" : "#b45309"
          }
        )
      ] }, x)),
      /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("rect", { x: "12", y: "46", width: "40", height: "10", fill: "#111c2d" }),
      /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("rect", { x: "24", y: "50", width: "16", height: "2", rx: "1", fill: "#ffffff" })
    ]
  }
);
var presetCartBar = {
  value: "cart-bar",
  label: (0, import_i18n10.__)("Cart Bar", "gslider-blocks"),
  description: (0, import_i18n10.__)(
    "Clean cards with the image, the name and the price. On hover or keyboard focus a full-width add to cart bar slides up over the image and the stars take the place of the price; touch screens always show the bar, the price and the stars.",
    "gslider-blocks"
  ),
  preview: /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(CartBarPreview, {}),
  styles: cartBarStyles,
  attributes: Object.entries(cartBarStyles).map(([label, value]) => ({
    label,
    value
  }))
};
var presetCartBar_default = presetCartBar;

// ../../src/blocks/product-carousel/preset.js
var PRODUCT_CAROUSEL_PRESETS = [
  presetClassicCard_default,
  presetMinimal_default,
  presetResponsiveGrid_default,
  presetCenterSpotlight_default,
  presetMarqueeRow_default,
  presetHorizontalSplit_default,
  presetProductHero_default,
  presetDealCountdown_default,
  presetHoverActions_default,
  presetCartBar_default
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
