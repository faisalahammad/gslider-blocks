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

// ../../src/blocks/before-after/before-after-entry.js
var before_after_entry_exports = {};
__export(before_after_entry_exports, {
  attributes: () => attributes_default,
  cleanCaption: () => captionHtml_default,
  deprecated: () => deprecated_default,
  meta: () => block_default,
  presets: () => BEFORE_AFTER_PRESETS,
  save: () => save,
  styling: () => styling_default
});
module.exports = __toCommonJS(before_after_entry_exports);

// ../../src/blocks/before-after/block.json
var block_default = {
  $schema: "https://schemas.wp.org/trunk/block.json",
  apiVersion: 3,
  name: "gslider-blocks/before-after",
  version: "1.2.5",
  title: "Before/After",
  category: "gslider-blocks",
  description: "Compare two pictures of the same thing, before and after, with a divider the visitor moves.",
  keywords: [
    "before after",
    "before",
    "after",
    "compare",
    "comparison",
    "image comparison",
    "divider"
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
  textdomain: "gslider-blocks",
  editorScript: ["file:./index.js", "gslider-blocks-swiper-script"],
  editorStyle: ["file:./index.css", "gslider-blocks-swiper-style"],
  style: "file:./style-index.css",
  viewScript: "file:./view.js",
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

// ../../src/blocks/before-after/attributes/comparisonAttributes.ts
var comparisonAttributes = {
  /**
   * `wipe`, `fade`, `switch`, `diagonal`, `curve`, `three`,
   * `sideBySide`, `spotlight` or `filter`. Any other value counts as `wipe`.
   */
  compareType: { type: "string", default: "wipe" },
  /** `buttons` or `hold`, for `switch` only. Any other value counts as `buttons`. */
  switchMode: { type: "string", default: "buttons" },
  /**
   * How far the seam leans, from -45 to 45, for `diagonal` only. An empty tablet
   * or phone value takes the one of the next larger device.
   */
  diagonalAngle: {
    type: "object",
    default: { Desktop: 15, Tablet: 15, Mobile: 15 }
  },
  /** `wave` or `arc`, for `curve` only. Any other value counts as `wave`. */
  curveShape: { type: "string", default: "wave" },
  /** The after image stands at the start: on the left, or on top */
  swapSides: { type: "boolean", default: false },
  /**
   * Way of the divider: `horizontal` for left/right, `vertical` for up/down.
   * An empty tablet or phone value takes the one of the next larger device.
   */
  orientation: {
    type: "object",
    default: { Desktop: "horizontal", Tablet: "", Mobile: "" }
  },
  /**
   * Share of the before image at first, 0 to 100. An empty tablet or phone
   * value takes the one of the next larger device.
   */
  startPosition: {
    type: "object",
    default: { Desktop: 50, Tablet: "", Mobile: "" }
  },
  /** `drag`, `hover` or `click`. Any other value counts as `drag`, and so does `hover` with two dividers. */
  moveOn: { type: "string", default: "drag" },
  /** Counts for `hover` only. */
  hoverReturn: { type: "boolean", default: false },
  /** Between the images of `sideBySide`, in px. */
  sideGap: {
    type: "object",
    default: { Desktop: 16, Tablet: 12, Mobile: 8 }
  },
  /** On a phone the images of `sideBySide` stand one above the other. */
  sideStack: { type: "boolean", default: true },
  /** Diameter of the lens in px. Counts for `spotlight` only. */
  spotlightSize: {
    type: "object",
    default: { Desktop: 220, Tablet: 180, Mobile: 140 }
  },
  /** What `filter` does to the before side: a key of FILTERS in filterType.ts. */
  filterEffect: { type: "string", default: "grayscale" },
  /** How much of it, 0 to 100. */
  filterAmount: {
    type: "object",
    default: { Desktop: 100, Tablet: 100, Mobile: 100 }
  },
  /** A button in the corner of the frame opens the comparison large */
  showExpandButton: { type: "boolean", default: false }
};
var comparisonAttributes_default = comparisonAttributes;

// ../../src/blocks/before-after/attributes/handleAttributes.ts
var handleAttributes = {
  /** `circle`, `pill`, `bar`, `arrows` or `none` */
  handleShape: { type: "string", default: "circle" },
  /** Slug in the icon library. Empty shows the two built-in arrows */
  handleIcon: { type: "string", default: "" },
  handleIconHtml: { type: "string", default: "" },
  handleSize: {
    type: "object",
    default: { Desktop: "", Tablet: "", Mobile: "" }
  },
  handleColor: { type: "string", default: "" },
  handleBackgroundColor: { type: "string", default: "" },
  handleBorderColor: { type: "string", default: "" },
  showDivider: { type: "boolean", default: true },
  dividerWidth: {
    type: "object",
    default: { Desktop: "", Tablet: "", Mobile: "" }
  },
  dividerColor: { type: "string", default: "" }
};
var handleAttributes_default = handleAttributes;

// ../../src/blocks/before-after/attributes/imageAttributes.ts
var imageAttributes = {
  imageSize: { type: "string", default: "full" },
  /** Such as `16/9`. Empty has the ratio of the next larger device; without any, that of the image */
  aspectRatio: {
    type: "object",
    default: { Desktop: "", Tablet: "", Mobile: "" }
  },
  /** `cover` or `contain` */
  imageFit: { type: "string", default: "cover" }
};
var imageAttributes_default = imageAttributes;

// ../../src/blocks/before-after/attributes/frameAttributes.ts
var frameAttributes = {
  /** Empty has no limit of its own */
  frameMaxWidth: {
    type: "object",
    default: { Desktop: "", Tablet: "", Mobile: "" }
  },
  frameMaxWidthUnits: {
    type: "object",
    default: { Desktop: "px", Tablet: "px", Mobile: "px" }
  },
  frameBorderRadiusUnits: {
    type: "object",
    default: { Desktop: "px", Tablet: "px", Mobile: "px" }
  },
  frameBorderRadiusDesktop: {
    type: "object",
    default: { top: "", right: "", bottom: "", left: "" }
  },
  frameBorderRadiusDesktopCssStyle: { type: "string", default: "" },
  frameBorderRadiusTablet: {
    type: "object",
    default: { top: "", right: "", bottom: "", left: "" }
  },
  frameBorderRadiusTabletCssStyle: { type: "string", default: "" },
  frameBorderRadiusMobile: {
    type: "object",
    default: { top: "", right: "", bottom: "", left: "" }
  },
  frameBorderRadiusMobileCssStyle: { type: "string", default: "" },
  frameBorderRadiusLink: { type: "boolean", default: true },
  frameBorder: { type: "string", default: "none" },
  frameBorderColor: { type: "string", default: "" },
  frameBorderUnits: {
    type: "object",
    default: { Desktop: "px", Tablet: "px", Mobile: "px" }
  },
  frameBorderDesktop: {
    type: "object",
    default: { top: "", right: "", bottom: "", left: "" }
  },
  frameBorderDesktopCssStyle: { type: "string", default: "" },
  frameBorderTablet: {
    type: "object",
    default: { top: "", right: "", bottom: "", left: "" }
  },
  frameBorderTabletCssStyle: { type: "string", default: "" },
  frameBorderMobile: {
    type: "object",
    default: { top: "", right: "", bottom: "", left: "" }
  },
  frameBorderMobileCssStyle: { type: "string", default: "" },
  frameBorderLink: { type: "boolean", default: true },
  frameBoxShadowValues: { type: "array", default: [] },
  frameBoxShadowCssValue: { type: "string", default: "" }
};
var frameAttributes_default = frameAttributes;

// ../../src/blocks/before-after/attributes/captionAttributes.ts
var captionAttributes = {
  captionColor: { type: "string", default: "" },
  creditColor: { type: "string", default: "" },
  /** `left`, `center` or `right`. Empty follows the page */
  captionAlign: {
    type: "object",
    default: { Desktop: "", Tablet: "", Mobile: "" }
  },
  captionFontFamily: { type: "string", default: "" },
  captionFontSize: {
    type: "object",
    default: { Desktop: "", Tablet: "", Mobile: "" }
  },
  captionFontSizeUnits: {
    type: "object",
    default: { Desktop: "px", Tablet: "px", Mobile: "px" }
  },
  captionFontWeight: { type: "string", default: "" },
  captionFontStyle: { type: "string", default: "" },
  captionTextTransform: { type: "string", default: "" },
  captionTextDecoration: { type: "string", default: "" },
  captionLineHeight: {
    type: "object",
    default: { Desktop: "", Tablet: "", Mobile: "" }
  },
  captionLineHeightUnits: {
    type: "object",
    default: { Desktop: "px", Tablet: "px", Mobile: "px" }
  },
  captionLetterSpacing: {
    type: "object",
    default: { Desktop: "", Tablet: "", Mobile: "" }
  },
  captionLetterSpacingUnits: {
    type: "object",
    default: { Desktop: "px", Tablet: "px", Mobile: "px" }
  },
  captionWordSpacing: {
    type: "object",
    default: { Desktop: "", Tablet: "", Mobile: "" }
  },
  captionWordSpacingUnits: {
    type: "object",
    default: { Desktop: "px", Tablet: "px", Mobile: "px" }
  }
};
var captionAttributes_default = captionAttributes;

// ../../src/blocks/before-after/attributes/caseAttributes.ts
var caseAttributes = {
  /** `plain`, `card`, `split` or `hero`. A value that is not known counts as `plain` */
  contentLayout: { type: "string", default: "plain" },
  caseTitleTag: { type: "string", default: "h3" },
  /** For `split`: the content comes first, also for a screen reader and the Tab key */
  splitReverse: { type: "boolean", default: false },
  /** Share of the comparison in percent. Empty has the one of the stylesheet */
  splitMediaWidth: {
    type: "object",
    default: { Desktop: "", Tablet: "", Mobile: "" }
  },
  /** Space between the two in px. Empty has the one of the stylesheet */
  splitGap: {
    type: "object",
    default: { Desktop: "", Tablet: "", Mobile: "" }
  },
  /** `top`, `center` or `bottom` */
  splitVerticalAlign: { type: "string", default: "center" },
  /** For `hero`: `bottom-start`, `bottom-end`, `top-start` or `top-end` */
  heroContentPosition: { type: "string", default: "bottom-start" },
  /** Width of the box in percent. Empty has the one of the stylesheet */
  heroContentWidth: {
    type: "object",
    default: { Desktop: "", Tablet: "", Mobile: "" }
  },
  /** What is behind the text: `gradient`, `panel` or `none` */
  heroOverlay: { type: "string", default: "gradient" },
  heroOverlayColor: { type: "string", default: "" },
  heroContentPaddingUnits: {
    type: "object",
    default: { Desktop: "px", Tablet: "px", Mobile: "px" }
  },
  heroContentPaddingDesktop: {
    type: "object",
    default: { top: "", right: "", bottom: "", left: "" }
  },
  heroContentPaddingDesktopCssStyle: { type: "string", default: "" },
  heroContentPaddingTablet: {
    type: "object",
    default: { top: "", right: "", bottom: "", left: "" }
  },
  heroContentPaddingTabletCssStyle: { type: "string", default: "" },
  heroContentPaddingMobile: {
    type: "object",
    default: { top: "", right: "", bottom: "", left: "" }
  },
  heroContentPaddingMobileCssStyle: { type: "string", default: "" },
  heroContentPaddingLink: { type: "boolean", default: true },
  /** How several cases stand: `stack`, `grid` or `carousel`. A value that is not known counts as `stack` */
  collectionLayout: { type: "string", default: "stack" },
  /** For `grid`, from 1 to 6. Empty has the one of the stylesheet, or fewer below a device with fewer */
  gridColumns: {
    type: "object",
    default: { Desktop: "", Tablet: "", Mobile: "" }
  },
  /** For `grid`: one row that scrolls sideways where the block is narrow, as on a phone */
  gridPhoneRow: { type: "boolean", default: false },
  /** Space between the cases in px. Empty has the one of the stylesheet */
  casesGap: {
    type: "object",
    default: { Desktop: "", Tablet: "", Mobile: "" }
  }
};
var caseAttributes_default = caseAttributes;

// ../../src/blocks/before-after/attributes/caseCardAttributes.ts
var caseCardAttributes = {
  caseCardBackgroundColor: { type: "string", default: "" },
  caseCardPaddingUnits: {
    type: "object",
    default: { Desktop: "px", Tablet: "px", Mobile: "px" }
  },
  caseCardPaddingDesktop: {
    type: "object",
    default: { top: "", right: "", bottom: "", left: "" }
  },
  caseCardPaddingDesktopCssStyle: { type: "string", default: "" },
  caseCardPaddingTablet: {
    type: "object",
    default: { top: "", right: "", bottom: "", left: "" }
  },
  caseCardPaddingTabletCssStyle: { type: "string", default: "" },
  caseCardPaddingMobile: {
    type: "object",
    default: { top: "", right: "", bottom: "", left: "" }
  },
  caseCardPaddingMobileCssStyle: { type: "string", default: "" },
  caseCardPaddingLink: { type: "boolean", default: true }
};
var caseCardAttributes_default = caseCardAttributes;

// ../../src/blocks/before-after/attributes/caseTextAttributes.ts
var caseTextAttributes = {
  /** `left`, `center` or `right`. Empty follows the direction of the page */
  caseContentAlign: {
    type: "object",
    default: { Desktop: "", Tablet: "", Mobile: "" }
  },
  caseTitleColor: { type: "string", default: "" },
  caseTitleFontFamily: { type: "string", default: "" },
  caseTitleFontSize: {
    type: "object",
    default: { Desktop: "", Tablet: "", Mobile: "" }
  },
  caseTitleFontSizeUnits: {
    type: "object",
    default: { Desktop: "px", Tablet: "px", Mobile: "px" }
  },
  caseTitleFontWeight: { type: "string", default: "" },
  caseTitleFontStyle: { type: "string", default: "" },
  caseTitleTextTransform: { type: "string", default: "" },
  caseTitleTextDecoration: { type: "string", default: "" },
  caseTitleLineHeight: {
    type: "object",
    default: { Desktop: "", Tablet: "", Mobile: "" }
  },
  caseTitleLineHeightUnits: {
    type: "object",
    default: { Desktop: "px", Tablet: "px", Mobile: "px" }
  },
  caseTitleLetterSpacing: {
    type: "object",
    default: { Desktop: "", Tablet: "", Mobile: "" }
  },
  caseTitleLetterSpacingUnits: {
    type: "object",
    default: { Desktop: "px", Tablet: "px", Mobile: "px" }
  },
  caseTitleWordSpacing: {
    type: "object",
    default: { Desktop: "", Tablet: "", Mobile: "" }
  },
  caseTitleWordSpacingUnits: {
    type: "object",
    default: { Desktop: "px", Tablet: "px", Mobile: "px" }
  },
  caseTextColor: { type: "string", default: "" },
  caseTextFontFamily: { type: "string", default: "" },
  caseTextFontSize: {
    type: "object",
    default: { Desktop: "", Tablet: "", Mobile: "" }
  },
  caseTextFontSizeUnits: {
    type: "object",
    default: { Desktop: "px", Tablet: "px", Mobile: "px" }
  },
  caseTextFontWeight: { type: "string", default: "" },
  caseTextFontStyle: { type: "string", default: "" },
  caseTextTextTransform: { type: "string", default: "" },
  caseTextTextDecoration: { type: "string", default: "" },
  caseTextLineHeight: {
    type: "object",
    default: { Desktop: "", Tablet: "", Mobile: "" }
  },
  caseTextLineHeightUnits: {
    type: "object",
    default: { Desktop: "px", Tablet: "px", Mobile: "px" }
  },
  caseTextLetterSpacing: {
    type: "object",
    default: { Desktop: "", Tablet: "", Mobile: "" }
  },
  caseTextLetterSpacingUnits: {
    type: "object",
    default: { Desktop: "px", Tablet: "px", Mobile: "px" }
  },
  caseTextWordSpacing: {
    type: "object",
    default: { Desktop: "", Tablet: "", Mobile: "" }
  },
  caseTextWordSpacingUnits: {
    type: "object",
    default: { Desktop: "px", Tablet: "px", Mobile: "px" }
  },
  caseDetailsColor: { type: "string", default: "" },
  caseDetailsFontFamily: { type: "string", default: "" },
  caseDetailsFontSize: {
    type: "object",
    default: { Desktop: "", Tablet: "", Mobile: "" }
  },
  caseDetailsFontSizeUnits: {
    type: "object",
    default: { Desktop: "px", Tablet: "px", Mobile: "px" }
  },
  caseDetailsFontWeight: { type: "string", default: "" },
  caseDetailsFontStyle: { type: "string", default: "" },
  caseDetailsTextTransform: { type: "string", default: "" },
  caseDetailsTextDecoration: { type: "string", default: "" },
  caseDetailsLineHeight: {
    type: "object",
    default: { Desktop: "", Tablet: "", Mobile: "" }
  },
  caseDetailsLineHeightUnits: {
    type: "object",
    default: { Desktop: "px", Tablet: "px", Mobile: "px" }
  },
  caseDetailsLetterSpacing: {
    type: "object",
    default: { Desktop: "", Tablet: "", Mobile: "" }
  },
  caseDetailsLetterSpacingUnits: {
    type: "object",
    default: { Desktop: "px", Tablet: "px", Mobile: "px" }
  },
  caseDetailsWordSpacing: {
    type: "object",
    default: { Desktop: "", Tablet: "", Mobile: "" }
  },
  caseDetailsWordSpacingUnits: {
    type: "object",
    default: { Desktop: "px", Tablet: "px", Mobile: "px" }
  }
};
var caseTextAttributes_default = caseTextAttributes;

// ../../src/blocks/before-after/attributes/caseButtonAttributes.ts
var caseButtonAttributes = {
  /** Which colors the panel shows: `normal` or `hover` */
  caseButtonColorSwitcher: { type: "string", default: "normal" },
  caseButtonColor: { type: "string", default: "" },
  caseButtonColorHover: { type: "string", default: "" },
  caseButtonBackgroundColor: { type: "string", default: "" },
  caseButtonBackgroundColorHover: { type: "string", default: "" },
  caseButtonFontFamily: { type: "string", default: "" },
  caseButtonFontSize: {
    type: "object",
    default: { Desktop: "", Tablet: "", Mobile: "" }
  },
  caseButtonFontSizeUnits: {
    type: "object",
    default: { Desktop: "px", Tablet: "px", Mobile: "px" }
  },
  caseButtonFontWeight: { type: "string", default: "" },
  caseButtonFontStyle: { type: "string", default: "" },
  caseButtonTextTransform: { type: "string", default: "" },
  caseButtonTextDecoration: { type: "string", default: "" },
  caseButtonLineHeight: {
    type: "object",
    default: { Desktop: "", Tablet: "", Mobile: "" }
  },
  caseButtonLineHeightUnits: {
    type: "object",
    default: { Desktop: "px", Tablet: "px", Mobile: "px" }
  },
  caseButtonLetterSpacing: {
    type: "object",
    default: { Desktop: "", Tablet: "", Mobile: "" }
  },
  caseButtonLetterSpacingUnits: {
    type: "object",
    default: { Desktop: "px", Tablet: "px", Mobile: "px" }
  },
  caseButtonWordSpacing: {
    type: "object",
    default: { Desktop: "", Tablet: "", Mobile: "" }
  },
  caseButtonWordSpacingUnits: {
    type: "object",
    default: { Desktop: "px", Tablet: "px", Mobile: "px" }
  },
  caseButtonPaddingUnits: {
    type: "object",
    default: { Desktop: "px", Tablet: "px", Mobile: "px" }
  },
  caseButtonPaddingDesktop: {
    type: "object",
    default: { top: "", right: "", bottom: "", left: "" }
  },
  caseButtonPaddingDesktopCssStyle: { type: "string", default: "" },
  caseButtonPaddingTablet: {
    type: "object",
    default: { top: "", right: "", bottom: "", left: "" }
  },
  caseButtonPaddingTabletCssStyle: { type: "string", default: "" },
  caseButtonPaddingMobile: {
    type: "object",
    default: { top: "", right: "", bottom: "", left: "" }
  },
  caseButtonPaddingMobileCssStyle: { type: "string", default: "" },
  caseButtonPaddingLink: { type: "boolean", default: true }
};
var caseButtonAttributes_default = caseButtonAttributes;

// ../../src/blocks/before-after/attributes/casesCarouselAttributes.ts
var casesCarouselAttributes = {
  /** A comparison needs its width: one case in view. */
  carouselPerColumn: {
    type: "object",
    default: { Desktop: 1, Tablet: 1, Mobile: 1 }
  },
  carouselPerColumnGap: {
    type: "object",
    default: { Desktop: 24, Tablet: 24, Mobile: 16 }
  },
  infiniteLoop: { type: "boolean", default: false },
  /** On a phone the dots and a swipe are enough. */
  showNavigation: {
    type: "object",
    default: { Desktop: true, Tablet: true, Mobile: false }
  },
  /** PHP keeps it on a device where both are off, while another has one. */
  showPagination: {
    type: "object",
    default: { Desktop: true, Tablet: true, Mobile: true }
  },
  paginationPositionType: { type: "string", default: "outside" },
  /** "01 / 04" beside the arrows. */
  showCaseCount: { type: "boolean", default: false }
};
var casesCarouselAttributes_default = casesCarouselAttributes;

// ../../src/blocks/before-after/attributes/categoryFilterAttributes.ts
var categoryFilterAttributes = {
  showCategoryFilter: { type: "boolean", default: false },
  /** Empty prints a translated "All" */
  categoryAllLabel: { type: "string", default: "" },
  filterAlign: {
    type: "object",
    default: { Desktop: "", Tablet: "", Mobile: "" }
  },
  filterButtonColor: { type: "string", default: "" },
  filterButtonBackgroundColor: { type: "string", default: "" },
  filterButtonActiveColor: { type: "string", default: "" },
  filterButtonActiveBackgroundColor: { type: "string", default: "" },
  filterButtonFontFamily: { type: "string", default: "" },
  filterButtonFontSize: {
    type: "object",
    default: { Desktop: "", Tablet: "", Mobile: "" }
  },
  filterButtonFontSizeUnits: {
    type: "object",
    default: { Desktop: "px", Tablet: "px", Mobile: "px" }
  },
  filterButtonFontWeight: { type: "string", default: "" },
  filterButtonFontStyle: { type: "string", default: "" },
  filterButtonTextTransform: { type: "string", default: "" },
  filterButtonTextDecoration: { type: "string", default: "" },
  filterButtonLineHeight: {
    type: "object",
    default: { Desktop: "", Tablet: "", Mobile: "" }
  },
  filterButtonLineHeightUnits: {
    type: "object",
    default: { Desktop: "px", Tablet: "px", Mobile: "px" }
  },
  filterButtonLetterSpacing: {
    type: "object",
    default: { Desktop: "", Tablet: "", Mobile: "" }
  },
  filterButtonLetterSpacingUnits: {
    type: "object",
    default: { Desktop: "px", Tablet: "px", Mobile: "px" }
  },
  filterButtonWordSpacing: {
    type: "object",
    default: { Desktop: "", Tablet: "", Mobile: "" }
  },
  filterButtonWordSpacingUnits: {
    type: "object",
    default: { Desktop: "px", Tablet: "px", Mobile: "px" }
  }
};
var categoryFilterAttributes_default = categoryFilterAttributes;

// ../../src/blocks/before-after/attributes/itemsAttributes.ts
var itemsAttributes = {
  items: {
    type: "array",
    /** In a locked pattern the author can still change the images. */
    role: "content",
    default: [],
    items: {
      type: "object",
      properties: {
        /** A short random string that never changes */
        id: { type: "string" },
        /** 0 without an attachment */
        beforeId: { type: "number" },
        beforeUrl: { type: "string" },
        /** Empty shows the text of the media library */
        beforeAlt: { type: "string" },
        /** The part that stays in view: `{ x, y }` in percent of the image */
        beforeFocus: { type: "object" },
        /** Who made the image, or where it is from */
        beforeCredit: { type: "string" },
        /** A video file. Shows once both sides have one; the image is its poster */
        beforeVideoUrl: { type: "string" },
        /** The type `three` shows a third image between the two */
        middleId: { type: "number" },
        middleUrl: { type: "string" },
        middleAlt: { type: "string" },
        middleFocus: { type: "object" },
        middleCredit: { type: "string" },
        afterId: { type: "number" },
        afterUrl: { type: "string" },
        afterAlt: { type: "string" },
        afterFocus: { type: "object" },
        afterCredit: { type: "string" },
        afterVideoUrl: { type: "string" },
        /** Can hold a link, bold and italic text */
        captionHtml: { type: "string" },
        /** The short line above the title */
        eyebrow: { type: "string" },
        title: { type: "string" },
        /** Can hold the same tags as the caption */
        textHtml: { type: "string" },
        /** A list of `{ label, value }`, such as Duration and 2 weeks */
        details: { type: "array" },
        buttonText: { type: "string" },
        /** A site, `tel:`, `mailto:` or `#place`. Without an address there is no button */
        buttonUrl: { type: "string" },
        buttonNewTab: { type: "boolean" },
        buttonNofollow: { type: "boolean" },
        buttonSponsored: { type: "boolean" },
        /** Names, for the filter over a grid */
        categories: { type: "array" }
      }
    }
  }
};
var itemsAttributes_default = itemsAttributes;

// ../../src/blocks/before-after/attributes/labelAttributes.ts
var labelAttributes = {
  showLabels: { type: "boolean", default: true },
  /** Empty shows the translated word, which is never stored. */
  beforeLabel: { type: "string", default: "" },
  /** Of the type `three` */
  middleLabel: { type: "string", default: "" },
  afterLabel: { type: "string", default: "" },
  /** `always` or `hover` */
  labelVisibility: { type: "string", default: "always" },
  /** `start`, `center` or `end` */
  labelPosition: { type: "string", default: "end" },
  labelColor: { type: "string", default: "" },
  labelBackgroundColor: { type: "string", default: "" },
  labelFontFamily: { type: "string", default: "" },
  labelFontSize: {
    type: "object",
    default: { Desktop: "", Tablet: "", Mobile: "" }
  },
  labelFontSizeUnits: {
    type: "object",
    default: { Desktop: "px", Tablet: "px", Mobile: "px" }
  },
  labelFontWeight: { type: "string", default: "" },
  labelFontStyle: { type: "string", default: "" },
  labelTextTransform: { type: "string", default: "" },
  labelTextDecoration: { type: "string", default: "" },
  labelLineHeight: {
    type: "object",
    default: { Desktop: "", Tablet: "", Mobile: "" }
  },
  labelLineHeightUnits: {
    type: "object",
    default: { Desktop: "px", Tablet: "px", Mobile: "px" }
  },
  labelLetterSpacing: {
    type: "object",
    default: { Desktop: "", Tablet: "", Mobile: "" }
  },
  labelLetterSpacingUnits: {
    type: "object",
    default: { Desktop: "px", Tablet: "px", Mobile: "px" }
  },
  labelWordSpacing: {
    type: "object",
    default: { Desktop: "", Tablet: "", Mobile: "" }
  },
  labelWordSpacingUnits: {
    type: "object",
    default: { Desktop: "px", Tablet: "px", Mobile: "px" }
  }
};
var labelAttributes_default = labelAttributes;

// ../../src/blocks/before-after/attributes/motionAttributes.ts
var motionAttributes = {
  /** One short movement when the comparison comes into view */
  hintOnView: { type: "boolean", default: false },
  /** The page scroll moves the divider. It wins over the sweep and the hint */
  moveWithScroll: { type: "boolean", default: false },
  /** The divider travels there and back without end */
  autoSweep: { type: "boolean", default: false },
  /** The two ends of its path: the share of the before image, in percent */
  autoSweepFrom: { type: "number", default: 0 },
  autoSweepTo: { type: "number", default: 100 },
  /** Seconds from one end to the other */
  autoSweepSpeed: {
    type: "object",
    default: { Desktop: 4, Tablet: 4, Mobile: 4 }
  },
  showPauseButton: { type: "boolean", default: true },
  /** Two videos start when half of the frame is in view. Not for less motion */
  videoAutoplay: { type: "boolean", default: false },
  /** They start again together at the end of the first */
  videoLoop: { type: "boolean", default: false }
};
var motionAttributes_default = motionAttributes;

// ../../src/blocks/before-after/attributes/presetAttributes.ts
var presetAttributes = {
  /** Name of the preset. An empty or unsafe one counts as `slider`. */
  presetStyle: { type: "string", default: "slider" },
  /** Name of its layout. An empty or unsafe one counts as `classic`. */
  presetLayout: { type: "string", default: "classic" }
};
var presetAttributes_default = presetAttributes;

// ../../src/blocks/before-after/attributes/textSwitchAttributes.ts
var textSwitchAttributes = {
  showCaption: { type: "boolean", default: true },
  showCredits: { type: "boolean", default: true },
  showEyebrow: { type: "boolean", default: true },
  showTitle: { type: "boolean", default: true },
  showText: { type: "boolean", default: true },
  showDetails: { type: "boolean", default: true },
  showButton: { type: "boolean", default: true }
};
var textSwitchAttributes_default = textSwitchAttributes;

// ../../src/blocks/before-after/attributes/watermarkAttributes.ts
var watermarkAttributes = {
  /** `none`, `text` or `image` */
  watermarkType: { type: "string", default: "none" },
  watermarkText: { type: "string", default: "" },
  /** 0 without an attachment */
  watermarkImageId: { type: "number", default: 0 },
  watermarkImageUrl: { type: "string", default: "" },
  /** `top`, `center` or `bottom`, joined with `start`, `center` or `end` */
  watermarkPosition: { type: "string", default: "bottom-end" },
  /** To the edges of the frame, in px */
  watermarkOffset: {
    type: "object",
    default: { Desktop: "", Tablet: "", Mobile: "" }
  },
  /** Percent of the width of the frame */
  watermarkImageWidth: {
    type: "object",
    default: { Desktop: "", Tablet: "", Mobile: "" }
  },
  /** In px */
  watermarkTextSize: {
    type: "object",
    default: { Desktop: "", Tablet: "", Mobile: "" }
  },
  /** In percent */
  watermarkOpacity: {
    type: "object",
    default: { Desktop: "", Tablet: "", Mobile: "" }
  },
  watermarkColor: { type: "string", default: "" }
};
var watermarkAttributes_default = watermarkAttributes;

// ../../src/blocks/before-after/attributes.ts
var { enableSchemaMarkup, ...globalAttributes2 } = globalAttributes_default;
var attributes = {
  blockId: { type: "string", default: "" },
  deviceType: { type: "string", default: "Desktop" },
  blockStyle: { type: "string", default: "" },
  preview: { type: "boolean", default: false },
  ...itemsAttributes_default,
  ...textSwitchAttributes_default,
  ...presetAttributes_default,
  ...comparisonAttributes_default,
  ...labelAttributes_default,
  ...handleAttributes_default,
  ...imageAttributes_default,
  ...frameAttributes_default,
  ...captionAttributes_default,
  ...motionAttributes_default,
  ...watermarkAttributes_default,
  ...caseAttributes_default,
  ...caseCardAttributes_default,
  ...caseTextAttributes_default,
  ...caseButtonAttributes_default,
  ...carouselAttributes_default,
  ...casesCarouselAttributes_default,
  ...categoryFilterAttributes_default,
  ...globalAttributes2
};
var attributes_default = attributes;

// ../../src/blocks/before-after/save.ts
function save() {
  return null;
}

// ../../src/blocks/before-after/compareTypes/features.ts
var FEATURES = [
  "startPosition",
  "direction",
  "swapSides",
  "handle",
  "moveOn",
  "hover",
  "movement",
  "labelPlace",
  "expand",
  "hero",
  "video"
];
var USES = {
  wipe: FEATURES,
  fade: ["startPosition", "moveOn", "hover", "movement", "expand", "video"],
  switch: ["labelPlace", "expand"],
  diagonal: FEATURES,
  curve: FEATURES,
  three: [
    "direction",
    "swapSides",
    "handle",
    "moveOn",
    "labelPlace",
    "expand"
  ],
  sideBySide: ["swapSides", "expand"],
  spotlight: ["expand"],
  // The before side is made from the after image.
  filter: FEATURES.filter((feature) => feature !== "video")
};
var COMPARE_TYPES = Object.keys(USES);
var compareTypeOf = (stored) => COMPARE_TYPES.find((type) => type === stored) ?? "wipe";
var usesFeature = (stored, feature) => USES[compareTypeOf(stored)].includes(feature);
var hasLabels = (stored) => compareTypeOf(stored) !== "spotlight";

// ../../src/blocks/before-after/caseLayout.ts
var contentLayout = ({
  contentLayout: stored,
  compareType
}) => {
  if (stored === "hero") {
    return usesFeature(compareType, "hero") ? stored : "plain";
  }
  return stored === "card" || stored === "split" ? stored : "plain";
};

// ../../src/blocks/before-after/styling/buildGlobalStyles.ts
var declare = (property, value) => value !== void 0 && value !== null && value !== "" ? `${property}: ${value};` : "";
var rule = (selector, declarations) => {
  const body = declarations.filter(Boolean).join(" ");
  return body ? `${selector} { ${body} }` : "";
};
var backgroundStyles = (background, device) => {
  const { color } = background;
  if (background.type === "gradient") {
    return declare(
      "background",
      background.customGradientEnabled && background.customGradient || background.gradient || color
    );
  }
  const url = background.imageUrl?.[device];
  if (!url) {
    const largerUrl = device === "Mobile" && background.imageUrl?.Tablet || device !== "Desktop" && background.imageUrl?.Desktop;
    return declare(largerUrl ? "background-color" : "background", color);
  }
  const position = background.imagePosition?.[device];
  return [
    declare("background", color),
    declare("background-image", `url(${url})`),
    declare(
      "background-position",
      position ? `${position.x * 100}% ${position.y * 100}%` : "50% 50%"
    ),
    declare(
      "background-attachment",
      background.imageAttachment?.[device]
    ),
    declare("background-repeat", background.imageRepeat?.[device]),
    declare("background-size", background.imageSize?.[device])
  ].filter(Boolean).join(" ");
};
var shadow = (value) => /^\s*(?:-?0(?:px)?\s*){4}$/.test(value ?? "") ? "" : value;
var buildGlobalStyles = (attributes2, device) => {
  const wrapper = `.${attributes2.blockId}.gslider-before-after-wrapper`;
  const isDesktop = device === "Desktop";
  const margin = {
    Desktop: attributes2.globalMarginDesktopCssStyle,
    Tablet: attributes2.globalMarginTabletCssStyle,
    Mobile: attributes2.globalMarginMobileCssStyle
  }[device];
  const padding = {
    Desktop: attributes2.globalPaddingDesktopCssStyle,
    Tablet: attributes2.globalPaddingTabletCssStyle,
    Mobile: attributes2.globalPaddingMobileCssStyle
  }[device];
  const borderWidth = {
    Desktop: attributes2.globalBorderDesktopCssStyle,
    Tablet: attributes2.globalBorderTabletCssStyle,
    Mobile: attributes2.globalBorderMobileCssStyle
  }[device];
  const borderRadius = {
    Desktop: attributes2.globalBorderRadiusDesktopCssStyle,
    Tablet: attributes2.globalBorderRadiusTabletCssStyle,
    Mobile: attributes2.globalBorderRadiusMobileCssStyle
  }[device];
  const normalBackground = backgroundStyles(
    {
      type: attributes2.globalNormalBackgroundType,
      color: attributes2.globalNormalClassicColor,
      gradient: attributes2.globalNormalGradientColor,
      customGradientEnabled: attributes2.globalNormalCustomGradientSwitcher,
      customGradient: attributes2.globalNormalCustomGradientInputValue,
      imageUrl: attributes2.globalNormalBackgroundImageUrl,
      imagePosition: attributes2.globalNormalBackgroundImagePosition,
      imageAttachment: attributes2.globalNormalBackgroundImageAttachment,
      imageRepeat: attributes2.globalNormalBackgroundImageRepeat,
      imageSize: attributes2.globalNormalBackgroundImageSize
    },
    device
  );
  const hoverBackground = backgroundStyles(
    {
      type: attributes2.globalHoverBackgroundType,
      color: attributes2.globalHoverClassicColor,
      gradient: attributes2.globalHoverGradientColor,
      customGradientEnabled: attributes2.globalHoverCustomGradientSwitcher,
      customGradient: attributes2.globalHoverCustomGradientInputValue,
      imageUrl: attributes2.globalHoverBackgroundImageUrl,
      imagePosition: attributes2.globalHoverBackgroundImagePosition,
      imageAttachment: attributes2.globalHoverBackgroundImageAttachment,
      imageRepeat: attributes2.globalHoverBackgroundImageRepeat,
      imageSize: attributes2.globalHoverBackgroundImageSize
    },
    device
  );
  return [
    rule(wrapper, [
      normalBackground,
      declare("margin", margin),
      declare("padding", padding),
      isDesktop && attributes2.globalBorder !== "none" ? declare("border-style", attributes2.globalBorder) : "",
      declare("border-width", borderWidth),
      isDesktop ? declare("border-color", attributes2.globalBorderColor) : "",
      declare("border-radius", borderRadius),
      isDesktop ? declare(
        "box-shadow",
        shadow(attributes2.globalBoxShadowCssValue)
      ) : "",
      declare("z-index", attributes2.globalZIndex?.[device])
    ]),
    rule(`${wrapper}:hover`, [
      hoverBackground,
      isDesktop ? declare("border-color", attributes2.globalBorderHoverColor) : "",
      isDesktop ? declare(
        "box-shadow",
        shadow(attributes2.globalBoxShadowHoverCssValue)
      ) : ""
    ])
  ].join(" ");
};

// ../../src/carousel/styling/mediaFrame.ts
var resolveByDevice = (value) => {
  const Desktop = value.Desktop;
  const Tablet = value.Tablet || Desktop;
  return { Desktop, Tablet, Mobile: value.Mobile || Tablet };
};
var frameDeclarations = (ratio) => {
  const sides = /^([1-9]\d*)\/([1-9]\d*)$/.exec(ratio);
  return sides ? `aspect-ratio: ${sides[1]} / ${sides[2]}; height: auto;` : "";
};
var preInitProperties = (perView, gap) => {
  const columns = Math.max(1, parseFloat(String(perView)) || 1);
  const space = parseInt(String(gap), 10) || 0;
  return `--gslider-per-view: ${columns}; --gslider-gap: ${space}px;`;
};

// ../../src/blocks/before-after/styling/buildSideBySideStyles.ts
var pictureSelector = (attributes2) => {
  const frame = `.${attributes2.blockId}.gslider-before-after-wrapper .gslider-before-after-frame`;
  return compareTypeOf(attributes2.compareType) === "sideBySide" ? `${frame} .gslider-before-after-image` : frame;
};
var buildSideBySideStyles = (attributes2, device) => {
  if (compareTypeOf(attributes2.compareType) !== "sideBySide") {
    return "";
  }
  const wrapper = `.${attributes2.blockId}.gslider-before-after-wrapper`;
  const gap = parseFloat(String(attributes2.sideGap?.[device]));
  const ratio = resolveByDevice(attributes2.aspectRatio)[device];
  return [
    rule(wrapper, [
      declare(
        "--gslider-ba-side-gap",
        Number.isFinite(gap) ? `${gap}px` : ""
      ),
      // A smaller device has the ratio of the larger one.
      attributes2.aspectRatio[device] && frameDeclarations(ratio) ? declare(
        "--gslider-ba-side-ratio",
        ratio.replace("/", " / ")
      ) : ""
    ]),
    // A text without a background stands at the edge of its image.
    device === "Desktop" && attributes2.labelBackgroundColor ? rule(`${wrapper} .gslider-before-after-label`, [
      declare("padding", "4px 12px")
    ]) : ""
  ].filter(Boolean).join(" ");
};

// ../../src/blocks/before-after/styling/buildFrameStyles.ts
var upright = (borderWidth = "") => {
  const sides = borderWidth.trim().split(/\s+/).map((side) => side === "0" ? "0px" : side);
  return sides.length === 4 && !borderWidth.includes("%") ? `calc(${sides[0]} + ${sides[2]})` : "";
};
var largest = (width, unit = "px") => {
  if (width === void 0 || width === null || width === "") {
    return "";
  }
  return Number(width) === 0 ? "100%" : `min(100%, ${width}${unit || "px"})`;
};
var buildFrameStyles = (attributes2, device) => {
  const isDesktop = device === "Desktop";
  const hasBorder = !!attributes2.frameBorder && attributes2.frameBorder !== "none";
  const borderRadius = {
    Desktop: attributes2.frameBorderRadiusDesktopCssStyle,
    Tablet: attributes2.frameBorderRadiusTabletCssStyle,
    Mobile: attributes2.frameBorderRadiusMobileCssStyle
  }[device];
  const borderWidth = {
    Desktop: attributes2.frameBorderDesktopCssStyle,
    Tablet: attributes2.frameBorderTabletCssStyle,
    Mobile: attributes2.frameBorderMobileCssStyle
  }[device];
  const width = declare(
    "max-width",
    largest(
      attributes2.frameMaxWidth?.[device],
      attributes2.frameMaxWidthUnits?.[device]
    )
  );
  const wrapper = `.${attributes2.blockId}.gslider-before-after-wrapper`;
  const frame = `${wrapper} .gslider-before-after-frame`;
  const look = [
    declare("border-radius", borderRadius),
    isDesktop && hasBorder ? declare("border-style", attributes2.frameBorder) : "",
    declare("border-width", borderWidth),
    hasBorder ? declare("--gslider-ba-frame-border", upright(borderWidth)) : "",
    isDesktop ? declare("border-color", attributes2.frameBorderColor) : "",
    isDesktop ? declare(
      "box-shadow",
      shadow(attributes2.frameBoxShadowCssValue)
    ) : ""
  ];
  if (contentLayout(attributes2) === "hero") {
    const onPage = [
      `${wrapper} .gslider-before-after-stage`,
      `${wrapper} .gslider-before-after > .gslider-before-after-frame`
    ].join(", ");
    return [
      rule(onPage, [width]),
      rule(
        `${onPage}, ${wrapper} .gslider-before-after-dialog > .gslider-before-after-frame`,
        look
      )
    ].filter(Boolean).join(" ");
  }
  const picture = pictureSelector(attributes2);
  if (picture !== frame) {
    return [rule(frame, [width]), rule(picture, look)].filter(Boolean).join(" ");
  }
  const framed = rule(frame, [width, ...look]);
  return compareTypeOf(attributes2.compareType) === "fade" ? [
    framed,
    rule(
      `${wrapper} .gslider-before-after-ends, ${wrapper} .gslider-before-after-range`,
      [width]
    )
  ].join(" ") : framed;
};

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
var buildFlexJustify = (align) => {
  if (!align) {
    return "";
  }
  if (align === "left") {
    return "justify-content: flex-start;";
  }
  if (align === "right") {
    return "justify-content: flex-end;";
  }
  return "justify-content: center;";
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
var scopeToDevice = (device, rule2) => `
    @media only screen and ${DEVICE_MEDIA[device]} {
        ${rule2}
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

// ../../src/blocks/before-after/carouselSettings.ts
var import_i18n = require("@wordpress/i18n");
var PAGINATION_CLASS = "gslider-before-after-pagination";
var SCROLLBAR_CLASS = "gslider-carousel-scrollbar";
var MANY_CASES = 9;
var MAX_DOTS_WITH_COUNT = 5;
var cleanName = (name = "") => name.replace(/%[a-f0-9]{2}/gi, "").replace(/[^a-z0-9_-]/gi, "");
var isCarousel = ({
  collectionLayout
}) => collectionLayout === "carousel";
var isNumeric = (value) => (typeof value === "number" || typeof value === "string" && value.trim() !== "") && Number.isFinite(Number(value));
var isBoolean = (value) => typeof value === "boolean";
var toInt = (value) => Math.trunc(Number(value)) || 0;
var perDevice = (stored, defaults, isValid) => {
  const values = stored ?? {};
  const pick = (device, fallback) => isValid(values[device]) ? values[device] : fallback;
  return {
    Desktop: pick("Desktop", defaults[0]),
    Tablet: pick("Tablet", defaults[1]),
    Mobile: pick("Mobile", defaults[2])
  };
};
var isAnyOn = (values) => Object.values(values).some(Boolean);
var carouselControls = (attributes2, count) => {
  const arrows = perDevice(
    attributes2.showNavigation,
    [true, true, false],
    isBoolean
  );
  const wanted = perDevice(
    attributes2.showPagination,
    [true, true, true],
    isBoolean
  );
  const hasAny = isAnyOn(arrows) || isAnyOn(wanted);
  const hasCount = attributes2.showCaseCount === true;
  const hasThumbs = attributes2.showThumbsNav === true;
  const isCountEnough = hasCount && count > MAX_DOTS_WITH_COUNT;
  const keep = (device) => arrows[device] ? wanted[device] && !isCountEnough : wanted[device] || hasAny;
  const pagination = {
    Desktop: keep("Desktop"),
    Tablet: keep("Tablet"),
    Mobile: keep("Mobile")
  };
  const { navigationArrowPosition: position, paginationType: type } = attributes2;
  const sideOf = (stored) => stored === "inside" ? "inside" : "outside";
  return {
    arrows,
    pagination,
    hasArrows: isAnyOn(arrows),
    hasPagination: isAnyOn(pagination),
    hasCount,
    hasThumbs,
    isThumbsFill: hasThumbs && attributes2.thumbStripSize === "fill",
    arrowSide: sideOf(attributes2.navigationArrowPositionType),
    arrowPosition: typeof position === "string" ? cleanName(position) : "center",
    isOnHover: attributes2.navigationArrowVisibility === "hover",
    paginationSide: sideOf(attributes2.paginationPositionType),
    paginationType: typeof type === "string" ? type : "bullets"
  };
};
var stepOf = (stored, device, perView) => {
  const steps = perDevice(stored, [1, 1, 1], isNumeric);
  const numbers = Object.values(steps).map(toInt);
  if (numbers.every((step2) => step2 === 1 || step2 < 0)) {
    return void 0;
  }
  const step = toInt(steps[device]);
  const whole = Math.max(1, Math.floor(perView));
  if (step === 0) {
    return whole;
  }
  return Math.min(Math.max(1, step), whole);
};
var editorCarouselSettings = (attributes2, device, count) => {
  const controls = carouselControls(attributes2, count);
  const { paginationType: type } = controls;
  const blockId = cleanName(String(attributes2.blockId ?? ""));
  const scope = blockId ? `.${blockId} ` : "";
  const columns = perDevice(
    attributes2.carouselPerColumn,
    [1, 1, 1],
    isNumeric
  );
  const gaps = perDevice(
    attributes2.carouselPerColumnGap,
    [24, 24, 16],
    isNumeric
  );
  const speeds = attributes2.speed;
  const slidesPerView = Math.round(Math.max(1, Number(columns[device])) * 100) / 100;
  const isCentered = !!attributes2.centeredSlides;
  const step = isCentered ? void 0 : stepOf(attributes2.slidesPerStep, device, slidesPerView);
  const isStyled = type === "numbers" || type === "lines";
  const isScrollbar = type === "scrollbar";
  return {
    effect: "slide",
    slidesPerView,
    spaceBetween: toInt(gaps[device]),
    speed: toInt(speeds?.[device] ?? 800),
    ...step !== void 0 && { slidesPerGroup: step },
    ...isCentered && { centeredSlides: true },
    loop: false,
    autoplay: false,
    allowTouchMove: false,
    mousewheel: !!attributes2.mousewheelControl,
    keyboard: false,
    navigation: {
      enabled: controls.arrows[device],
      nextEl: `${scope}.swiper-button-next`,
      prevEl: `${scope}.swiper-button-prev`,
      addIcons: false
    },
    pagination: {
      enabled: !isScrollbar && controls.pagination[device],
      el: `${scope}.${PAGINATION_CLASS}`,
      type: isStyled ? "bullets" : type,
      dynamicBullets: type === "bullets" && (!!attributes2.dynamicBullets || count >= MANY_CASES),
      clickable: true,
      ...type === "numbers" && { renderNumbers: true }
    },
    ...isScrollbar && {
      scrollbar: {
        enabled: controls.pagination[device],
        el: `${scope}.${SCROLLBAR_CLASS}`,
        draggable: true,
        hide: false,
        snapOnRelease: true
      }
    },
    a11y: {
      prevSlideMessage: (0, import_i18n.__)("Previous case", "gslider-blocks"),
      nextSlideMessage: (0, import_i18n.__)("Next case", "gslider-blocks"),
      paginationBulletMessage: (0, import_i18n.sprintf)(
        /* translators: %s: the place of a comparison in a list. */
        (0, import_i18n.__)("Go to case %s", "gslider-blocks"),
        "{{index}}"
      )
    }
  };
};

// ../../src/blocks/before-after/styling/carouselStyles.ts
var NO_ROOM = { Desktop: "0", Tablet: "0", Mobile: "0" };
var WRAPPER_CLASS = "gslider-before-after-wrapper";
var CAROUSEL_CLASS = "is-cases-carousel";
var countRow = (attributes2, device, hasArrows) => {
  const {
    navigationArrowPositionOutsidePadding: room,
    navigationArrowPositionOutsidePaddingUnits: roomUnits,
    navigationArrowPositionBottomOffset: offset,
    navigationArrowPositionBottomOffsetUnits: offsetUnits,
    navigationArrowHeight: height,
    navigationArrowHeightUnits: heightUnits,
    paginationOutsideOffset: dotsRoom,
    paginationOutsideOffsetUnits: dotsRoomUnits
  } = attributes2;
  const length = (value, unit, fallback) => value === void 0 || value === "" ? fallback : `${value}${unit}`;
  const inLine = (value, unit, fallback) => unit === "%" ? fallback : length(value, unit, fallback);
  const row = hasArrows ? length(room[device], roomUnits[device], "56px") : length(dotsRoom[device], dotsRoomUnits[device], "30px");
  const middle = hasArrows ? `calc(${inLine(
    offset[device],
    offsetUnits[device],
    "0px"
  )} + ${inLine(
    height[device],
    heightUnits[device],
    "44px"
  )} / 2)` : `calc(${inLine(
    dotsRoom[device],
    dotsRoomUnits[device],
    "30px"
  )} / 2)`;
  return `--gslider-ba-count-row: ${row}; --gslider-ba-count-middle: ${middle};`;
};
var buildCarouselStyles = (attributes2, device) => {
  const count = attributes2.items.length;
  if (!isCarousel(attributes2) || count < 2) {
    return "";
  }
  const { arrows, pagination, hasCount, arrowSide, arrowPosition } = carouselControls(attributes2, count);
  const isArrowRow = hasCount && arrowSide === "outside" && arrowPosition.startsWith("bottom-");
  const { slidesPerView, spaceBetween } = editorCarouselSettings(
    attributes2,
    device,
    count
  );
  const shared = {
    ...attributes2,
    // The shared code writes one class. With two, the settings win over the
    // stylesheet also on a page that has it after them.
    blockId: `${attributes2.blockId}.${WRAPPER_CLASS}`,
    equalHeight: true,
    // The room for them is on the devices where the page has them.
    showNavigation: arrows,
    showPagination: pagination,
    // The row of the count is their room.
    ...isArrowRow && {
      navigationArrowPositionOutsidePadding: NO_ROOM
    },
    ...hasCount && { paginationOutsideOffset: NO_ROOM }
  };
  return `
		.${attributes2.blockId}.${WRAPPER_CLASS} {
			${preInitProperties(slidesPerView, spaceBetween)}
			${hasCount ? countRow(
    attributes2,
    device,
    isArrowRow && arrows[device]
  ) : ""}
		}
		${buildNavigationStyles(shared, device, CAROUSEL_CLASS)}
		${buildPaginationStyles(shared, device, CAROUSEL_CLASS)}
	`;
};

// ../../src/blocks/before-after/casesGrid.ts
var DEFAULT_COLUMNS2 = { Desktop: 3, Tablet: 2, Mobile: 1 };
var MAX_COLUMNS = 6;
var isGrid = ({
  collectionLayout
}) => collectionLayout === "grid";
var ownColumns = (value) => {
  const isSet = typeof value === "number" || typeof value === "string" && value.trim() !== "";
  const count = isSet ? Math.trunc(Number(value)) : NaN;
  return Number.isFinite(count) ? Math.min(MAX_COLUMNS, Math.max(1, count)) : 0;
};
var gridColumns = (stored) => {
  const desktop = ownColumns(stored?.Desktop) || DEFAULT_COLUMNS2.Desktop;
  const tablet = ownColumns(stored?.Tablet) || Math.min(desktop, DEFAULT_COLUMNS2.Tablet);
  const mobile = ownColumns(stored?.Mobile) || Math.min(tablet, DEFAULT_COLUMNS2.Mobile);
  return { Desktop: desktop, Tablet: tablet, Mobile: mobile };
};
var savedColumns = (stored, device) => {
  const devices = ["Desktop", "Tablet", "Mobile"];
  return devices.slice(0, devices.indexOf(device) + 1).some((name) => ownColumns(stored?.[name])) ? gridColumns(stored)[device] : "";
};

// ../../src/blocks/before-after/styling/buildCaseStyles.ts
var withUnit = (value, unit) => value === void 0 || value === "" ? "" : `${value}${unit}`;
var caseScope = (attributes2) => `.${attributes2.blockId}.gslider-before-after-wrapper${contentLayout(attributes2) === "hero" ? " .gslider-before-after-stage" : ""}`;
var buildCaseStyles = (attributes2, device) => {
  const layout = contentLayout(attributes2);
  const isSplit = layout === "split";
  const isHero = layout === "hero";
  const heroPadding = {
    Desktop: attributes2.heroContentPaddingDesktopCssStyle,
    Tablet: attributes2.heroContentPaddingTabletCssStyle,
    Mobile: attributes2.heroContentPaddingMobileCssStyle
  }[device];
  return rule(`.${attributes2.blockId}.gslider-before-after-wrapper`, [
    declare(
      "--gslider-ba-hero-width",
      isHero ? withUnit(attributes2.heroContentWidth?.[device], "%") : ""
    ),
    // The color is the same on every device.
    declare(
      "--gslider-ba-hero-overlay",
      isHero && device === "Desktop" ? attributes2.heroOverlayColor : ""
    ),
    declare("--gslider-ba-hero-padding", isHero ? heroPadding : ""),
    declare(
      "--gslider-ba-split-media",
      isSplit ? withUnit(attributes2.splitMediaWidth?.[device], "%") : ""
    ),
    declare(
      "--gslider-ba-split-gap",
      isSplit ? withUnit(attributes2.splitGap?.[device], "px") : ""
    ),
    declare(
      "--gslider-ba-columns",
      attributes2.items.length > 1 && isGrid(attributes2) ? savedColumns(attributes2.gridColumns, device) : ""
    ),
    declare(
      "--gslider-ba-cases-gap",
      attributes2.items.length > 1 ? withUnit(attributes2.casesGap?.[device], "px") : ""
    )
  ]);
};

// ../../src/blocks/before-after/styling/buildCaseCardStyles.ts
var buildCaseCardStyles = (attributes2, device) => {
  if (contentLayout(attributes2) !== "card") {
    return "";
  }
  const padding = {
    Desktop: attributes2.caseCardPaddingDesktopCssStyle,
    Tablet: attributes2.caseCardPaddingTabletCssStyle,
    Mobile: attributes2.caseCardPaddingMobileCssStyle
  }[device];
  return rule(
    `.${attributes2.blockId}.gslider-before-after-wrapper .gslider-before-after-case`,
    [
      device === "Desktop" ? declare(
        "background-color",
        attributes2.caseCardBackgroundColor
      ) : "",
      declare("padding", padding)
    ]
  );
};

// ../../src/blocks/before-after/styling/buildCaseTypography.ts
var buildCaseTypography = (attributes2, part, device) => {
  const weight = `${part}FontWeight`;
  return buildTypographyCss(
    attributes2[weight] === "inherit" ? { ...attributes2, [weight]: "" } : attributes2,
    part,
    device
  ).trim();
};

// ../../src/blocks/before-after/styling/buildCaseTextStyles.ts
var buildCaseTextStyles = (attributes2, device) => {
  const scope = caseScope(attributes2);
  const details = `${scope} .gslider-before-after-details`;
  const isDesktop = device === "Desktop";
  return [
    rule(`${scope} .gslider-before-after-content`, [
      declare("text-align", attributes2.caseContentAlign?.[device])
    ]),
    // A preset has the details in a row, which does not follow the text. Over
    // the picture there are none.
    rule(details, [
      declare(
        "justify-content",
        contentLayout(attributes2) === "hero" ? "" : attributes2.caseContentAlign?.[device]
      )
    ]),
    rule(`${scope} .gslider-before-after-title`, [
      isDesktop ? declare("color", attributes2.caseTitleColor) : "",
      buildCaseTypography(attributes2, "caseTitle", device)
    ]),
    rule(`${scope} .gslider-before-after-text`, [
      isDesktop ? declare("color", attributes2.caseTextColor) : "",
      buildCaseTypography(attributes2, "caseText", device)
    ]),
    // The label and the value have a size and a weight of their own in the
    // stylesheet, which they would keep if only the list had the setting.
    rule(`${details} dt, ${details} dd`, [
      isDesktop ? declare("color", attributes2.caseDetailsColor) : "",
      buildCaseTypography(attributes2, "caseDetails", device)
    ])
  ].filter(Boolean).join(" ");
};

// ../../src/blocks/before-after/styling/buildCaseButtonStyles.ts
var buildCaseButtonStyles = (attributes2, device) => {
  const isHero = contentLayout(attributes2) === "hero";
  const button = `${caseScope(attributes2)}${isHero ? "" : " .gslider-before-after-case"} .gslider-before-after-content .gslider-before-after-button`;
  const isDesktop = device === "Desktop";
  const padding = {
    Desktop: attributes2.caseButtonPaddingDesktopCssStyle,
    Tablet: attributes2.caseButtonPaddingTabletCssStyle,
    Mobile: attributes2.caseButtonPaddingMobileCssStyle
  }[device];
  const align = isHero || attributes2.items.length > 1 && isGrid(attributes2) ? attributes2.caseContentAlign?.[device] : "";
  return [
    rule(button, [
      isDesktop ? declare("color", attributes2.caseButtonColor) : "",
      isDesktop ? declare(
        "background-color",
        attributes2.caseButtonBackgroundColor
      ) : "",
      declare("padding", padding),
      declare(
        "margin-left",
        align && (align === "left" ? 0 : "auto")
      ),
      declare(
        "margin-right",
        align && (align === "right" ? 0 : "auto")
      ),
      buildCaseTypography(attributes2, "caseButton", device)
    ]),
    isDesktop ? rule(`${button}:hover, ${button}:focus-visible`, [
      declare("color", attributes2.caseButtonColorHover),
      declare(
        "background-color",
        attributes2.caseButtonBackgroundColorHover
      )
    ]) : ""
  ].filter(Boolean).join(" ");
};

// ../../src/carousel/savedText.ts
var import_html_entities = require("@wordpress/html-entities");

// ../../src/blocks/before-after/categories.ts
var hasCategoryFilter = (attributes2) => attributes2.showCategoryFilter === true && isGrid(attributes2) && (attributes2.items?.length ?? 0) > 1;

// ../../src/blocks/before-after/styling/buildCategoryFilterStyles.ts
var buildCategoryFilterStyles = (attributes2, device) => {
  if (!hasCategoryFilter(attributes2)) {
    return "";
  }
  const row = `.${attributes2.blockId}.gslider-before-after-wrapper .gslider-before-after-filter`;
  const button = `${row} .gslider-before-after-filter-button`;
  const isDesktop = device === "Desktop";
  return [
    rule(row, [buildFlexJustify(attributes2.filterAlign?.[device])]),
    rule(button, [
      isDesktop ? declare("color", attributes2.filterButtonColor) : "",
      isDesktop ? declare(
        "background-color",
        attributes2.filterButtonBackgroundColor
      ) : "",
      buildCaseTypography(attributes2, "filterButton", device)
    ]),
    isDesktop ? rule(`${button}[aria-pressed="true"]`, [
      declare("color", attributes2.filterButtonActiveColor),
      declare(
        "background-color",
        attributes2.filterButtonActiveBackgroundColor
      )
    ]) : ""
  ].filter(Boolean).join(" ");
};

// ../../src/blocks/before-after/styling/buildCaptionStyles.ts
var buildCaptionStyles = (attributes2, device) => {
  const wrapper = `.${attributes2.blockId}.gslider-before-after-wrapper`;
  const isDesktop = device === "Desktop";
  const align = attributes2.captionAlign?.[device];
  return [
    rule(`${wrapper} .gslider-before-after-caption`, [
      isDesktop ? declare("color", attributes2.captionColor) : "",
      declare("text-align", align),
      buildTypographyCss(attributes2, "caption", device).trim()
    ]),
    rule(`${wrapper} .gslider-before-after-credits`, [
      isDesktop ? declare("color", attributes2.creditColor) : "",
      declare("justify-content", align)
    ])
  ].filter(Boolean).join(" ");
};

// ../../src/blocks/before-after/styling/buildLabelStyles.ts
var buildLabelStyles = (attributes2, device) => {
  const { blockId, labelColor, labelBackgroundColor } = attributes2;
  if (!hasLabels(attributes2.compareType)) {
    return "";
  }
  const isDesktop = device === "Desktop";
  const body = [
    isDesktop && labelColor ? `color: ${labelColor};` : "",
    isDesktop && labelBackgroundColor ? `background: ${labelBackgroundColor};` : "",
    buildTypographyCss(attributes2, "label", device).trim()
  ].filter(Boolean).join(" ");
  const text = compareTypeOf(attributes2.compareType) === "fade" ? "readout" : "label";
  return body ? `.${blockId}.gslider-before-after-wrapper .gslider-before-after-${text} { ${body} }` : "";
};

// ../../src/blocks/before-after/styling/buildOpenFrameStyles.ts
var TYPES = ["wipe", "diagonal", "three"];
var four = (value) => {
  const all = String(value || "").trim().split(/\s+/).map((one) => one === "0" ? "0px" : one);
  return all.length === 4 ? all : [];
};
var innerCorners = (corners7, border) => {
  const radius = four(corners7);
  const width = four(border);
  if (!radius.length || !width.length) {
    return "";
  }
  const [top, right, bottom, left] = width;
  const less = (sides) => radius.map((one, at) => `max(0px, ${one} - ${sides[at]})`).join(" ");
  return `${less([left, right, right, left])} / ${less([
    top,
    top,
    bottom,
    bottom
  ])}`;
};
var borderOf = (attributes2, device) => !!attributes2.frameBorder && attributes2.frameBorder !== "none" ? resolveByDevice({
  Desktop: attributes2.frameBorderDesktopCssStyle,
  Tablet: attributes2.frameBorderTabletCssStyle,
  Mobile: attributes2.frameBorderMobileCssStyle
})[device] : "";
var buildOpenFrameStyles = (attributes2, device) => {
  const wrapper = `.${attributes2.blockId}.gslider-before-after-wrapper`;
  const border = borderOf(attributes2, device);
  const borderBelow = declare(
    "--gslider-ba-border-below",
    four(border)[2]
  );
  if (attributes2.presetStyle === "fade" && attributes2.presetLayout === "switch" && compareTypeOf(attributes2.compareType) === "switch") {
    return rule(wrapper, [
      borderBelow,
      declare(
        "--gslider-ba-frame-width",
        largest(
          attributes2.frameMaxWidth?.[device],
          attributes2.frameMaxWidthUnits?.[device]
        )
      )
    ]);
  }
  if (attributes2.presetStyle === "spotlight" && attributes2.presetLayout === "standard" && compareTypeOf(attributes2.compareType) === "spotlight") {
    return rule(wrapper, [
      borderBelow,
      declare("--gslider-ba-border-right", four(border)[1]),
      declare("--gslider-ba-border-left", four(border)[3]),
      declare(
        "--gslider-ba-frame-width",
        largest(
          attributes2.frameMaxWidth?.[device],
          attributes2.frameMaxWidthUnits?.[device]
        )
      )
    ]);
  }
  if (attributes2.presetStyle !== "slider" || attributes2.presetLayout !== "editorial" || !TYPES.includes(compareTypeOf(attributes2.compareType)) || ["start", "center"].includes(attributes2.labelPosition) || contentLayout(attributes2) === "hero") {
    return "";
  }
  const size = attributes2.labelFontSize?.[device];
  const line = attributes2.labelLineHeight?.[device];
  const lineUnit = attributes2.labelLineHeightUnits?.[device] || "px";
  const hasPad = device === "Desktop" && !!attributes2.labelBackgroundColor;
  const corners7 = resolveByDevice({
    Desktop: attributes2.frameBorderRadiusDesktopCssStyle,
    Tablet: attributes2.frameBorderRadiusTabletCssStyle,
    Mobile: attributes2.frameBorderRadiusMobileCssStyle
  })[device];
  return [
    rule(wrapper, [
      declare(
        "--gslider-ba-label-size",
        size ? `${size}${attributes2.labelFontSizeUnits?.[device] || "px"}` : ""
      ),
      declare(
        "--gslider-ba-label-line",
        line && lineUnit === "em" ? `calc(var(--gslider-ba-label-size, 12px) * ${line})` : line && `${line}${lineUnit}`
      ),
      hasPad ? declare("--gslider-ba-label-pad", "4px") : "",
      declare(
        "--gslider-ba-inner-corners",
        innerCorners(corners7, border)
      ),
      borderBelow
    ]),
    hasPad ? rule(`${wrapper} .gslider-before-after-label`, [
      declare("padding", "4px 12px")
    ]) : ""
  ].filter(Boolean).join(" ");
};

// ../../src/blocks/before-after/styling/buildHandleStyles.ts
var px = (value) => value === void 0 || value === null || value === "" ? "" : `${value}px`;
var buildHandleStyles = (attributes2, device) => {
  const {
    blockId,
    handleSize,
    handleColor,
    handleBackgroundColor,
    handleBorderColor,
    dividerWidth,
    dividerColor
  } = attributes2;
  if (!usesFeature(attributes2.compareType, "handle")) {
    return "";
  }
  const colors = device === "Desktop" ? [
    declare("--gslider-ba-line-color", dividerColor),
    declare("--gslider-ba-handle-color", handleColor),
    declare(
      "--gslider-ba-handle-background",
      handleBackgroundColor
    ),
    declare(
      "--gslider-ba-handle-border-color",
      handleBorderColor
    ),
    handleBorderColor ? declare("--gslider-ba-handle-border-width", "2px") : ""
  ] : [];
  return rule(`.${blockId}.gslider-before-after-wrapper`, [
    declare("--gslider-ba-line-width", px(dividerWidth?.[device])),
    declare("--gslider-ba-handle-size", px(handleSize?.[device])),
    ...colors
  ]);
};

// ../../src/blocks/before-after/styling/buildImageStyles.ts
var LARGER = {
  Desktop: null,
  Tablet: "Desktop",
  Mobile: "Tablet"
};
var buildImageStyles = ({ blockId, aspectRatio, compareType }, device) => {
  if (compareTypeOf(compareType) === "sideBySide") {
    return "";
  }
  const ratios = resolveByDevice(aspectRatio);
  const larger = LARGER[device];
  const ratio = frameDeclarations(ratios[device]);
  return ratio && (!larger || ratios[device] !== ratios[larger]) ? `.${blockId}.gslider-before-after-wrapper .gslider-before-after-frame { ${ratio} }` : "";
};

// ../../src/blocks/before-after/filterType.ts
var FILTERS = {
  grayscale: (amount) => `grayscale(${amount}%)`,
  sepia: (amount) => `sepia(${amount}%)`,
  blur: (amount) => `blur(${blurRadius(amount)}px)`,
  saturate: (amount) => `saturate(${100 + amount * 2}%)`,
  brightness: (amount) => `brightness(${100 + amount}%)`
};
var blurRadius = (amount) => Math.round(amount * 20) / 100;
var filterEffectOf = (stored) => Object.keys(FILTERS).find(
  (effect) => effect === stored
) ?? "grayscale";
var toAmount = (stored) => {
  const amount = parseFloat(String(stored));
  return Number.isFinite(amount) ? Math.min(100, Math.max(0, amount)) : null;
};
var filterValue = (effect, stored) => {
  const amount = toAmount(stored);
  if (amount === null) {
    return "";
  }
  return amount ? FILTERS[filterEffectOf(effect)](amount) : "none";
};
var filterReach = (effect, stored) => {
  const amount = toAmount(stored);
  return filterEffectOf(effect) === "blur" && amount !== null ? `${blurRadius(amount * 2)}px` : "";
};

// ../../src/blocks/before-after/styling/buildFilterStyles.ts
var buildFilterStyles = (attributes2, device) => {
  const { blockId, compareType, filterEffect, filterAmount } = attributes2;
  if (compareTypeOf(compareType) !== "filter") {
    return "";
  }
  const amount = filterAmount?.[device];
  return rule(`.${blockId}.gslider-before-after-wrapper`, [
    declare("--gslider-ba-filter", filterValue(filterEffect, amount)),
    declare(
      "--gslider-ba-filter-reach",
      filterReach(filterEffect, amount)
    )
  ]);
};

// ../../src/blocks/before-after/sweepPath.ts
var SHORTEST = 5;
var toEnd = (stored, fallback) => /^-?\d+(\.\d+)?$/.test(String(stored)) ? Math.round(Math.min(100, Math.max(0, Number(stored)))) : fallback;
var sweepPath = ({
  compareType,
  autoSweep,
  autoSweepFrom,
  autoSweepTo,
  moveWithScroll
}) => {
  const from = toEnd(autoSweepFrom, 0);
  const to = toEnd(autoSweepTo, 100);
  return usesFeature(compareType, "movement") && autoSweep === true && moveWithScroll !== true && Math.abs(to - from) >= SHORTEST ? { from: Math.min(from, to), to: Math.max(from, to) } : null;
};
var sweepPath_default = sweepPath;

// ../../src/blocks/before-after/styling/buildMotionStyles.ts
var SHORTEST2 = 1;
var LONGEST = 20;
var buildMotionStyles = (attributes2, device) => {
  const time = parseFloat(String(attributes2.autoSweepSpeed?.[device]));
  if (!sweepPath_default(attributes2) || Number.isNaN(time)) {
    return "";
  }
  const seconds = Math.min(LONGEST, Math.max(SHORTEST2, time));
  return `.${attributes2.blockId}.gslider-before-after-wrapper { --gslider-ba-sweep-time: ${seconds}s; }`;
};

// ../../src/blocks/before-after/styling/buildWatermarkStyles.ts
var withUnit2 = (value, unit) => value === void 0 || value === "" ? "" : `${value}${unit}`;
var buildWatermarkStyles = (attributes2, device) => {
  const isText = attributes2.watermarkType === "text";
  if (!isText && attributes2.watermarkType !== "image") {
    return "";
  }
  return rule(`.${attributes2.blockId}.gslider-before-after-wrapper`, [
    declare(
      "--gslider-ba-mark-offset",
      withUnit2(attributes2.watermarkOffset?.[device], "px")
    ),
    declare(
      "--gslider-ba-mark-opacity",
      withUnit2(attributes2.watermarkOpacity?.[device], "%")
    ),
    isText ? declare(
      "--gslider-ba-mark-size",
      withUnit2(attributes2.watermarkTextSize?.[device], "px")
    ) : (
      // Without the percent sign: the stylesheet calculates with it.
      declare(
        "--gslider-ba-mark-width",
        withUnit2(attributes2.watermarkImageWidth?.[device], "")
      )
    ),
    // The same on every device.
    isText && device === "Desktop" ? declare("--gslider-ba-mark-color", attributes2.watermarkColor) : ""
  ]);
};

// ../../src/blocks/before-after/slant.ts
var DEVICES2 = ["Desktop", "Tablet", "Mobile"];
var LARGEST = 45;
var DEFAULT = 15;
var slants = (angles) => {
  let angle = DEFAULT;
  const all = {};
  for (const device of DEVICES2) {
    const stored = String(angles?.[device] ?? "");
    if (/^-?\d+(\.\d+)?$/.test(stored)) {
      angle = Math.min(Math.max(Number(stored), -LARGEST), LARGEST);
    }
    const lean = Math.tan(angle * Math.PI / 180) * 50;
    all[device] = `${+lean.toFixed(2)}%`;
  }
  return all;
};

// ../../src/blocks/before-after/styling/buildSlantStyles.ts
var buildSlantStyles = (attributes2, device) => compareTypeOf(attributes2.compareType) === "diagonal" ? rule(`.${attributes2.blockId}.gslider-before-after-wrapper`, [
  declare(
    "--gslider-ba-slant",
    slants(attributes2.diagonalAngle)[device]
  )
]) : "";

// ../../src/blocks/before-after/styling/buildSpotlightStyles.ts
var buildSpotlightStyles = ({ blockId, compareType, spotlightSize }, device) => {
  const size = spotlightSize?.[device];
  return compareTypeOf(compareType) === "spotlight" && size ? rule(`.${blockId}.gslider-before-after-wrapper`, [
    declare("--gslider-ba-lens", `${size}px`)
  ]) : "";
};

// ../../src/blocks/before-after/styling.ts
var rulesFor = (attributes2, device) => [
  buildGlobalStyles(attributes2, device),
  buildLabelStyles(attributes2, device),
  buildOpenFrameStyles(attributes2, device),
  buildHandleStyles(attributes2, device),
  buildSlantStyles(attributes2, device),
  buildImageStyles(attributes2, device),
  buildFrameStyles(attributes2, device),
  buildCaptionStyles(attributes2, device),
  buildMotionStyles(attributes2, device),
  buildWatermarkStyles(attributes2, device),
  buildSideBySideStyles(attributes2, device),
  buildSpotlightStyles(attributes2, device),
  buildFilterStyles(attributes2, device),
  buildCaseStyles(attributes2, device),
  buildCaseCardStyles(attributes2, device),
  buildCaseTextStyles(attributes2, device),
  buildCaseButtonStyles(attributes2, device),
  buildCarouselStyles(attributes2, device),
  buildCategoryFilterStyles(attributes2, device)
].join(" ").trim();
var generateBeforeAfterStyle = (attributes2) => {
  const desktop = rulesFor(attributes2, "Desktop");
  const tablet = rulesFor(attributes2, "Tablet");
  const mobile = rulesFor(attributes2, "Mobile");
  return [
    desktop,
    tablet && `@media only screen and (max-width: 1024px) { ${tablet} }`,
    mobile && `@media only screen and (max-width: 767px) { ${mobile} }`
  ].join(" ").replace(/\s+/g, " ").trim();
};
var styling_default = generateBeforeAfterStyle;

// ../../src/blocks/before-after/deprecated.ts
var deprecated = [];
var deprecated_default = deprecated;

// ../../src/blocks/before-after/presets/presetCase.tsx
var import_i18n2 = require("@wordpress/i18n");

// ../../src/blocks/before-after/presets/baseStyles.ts
var allDevices = (value) => ({
  Desktop: value,
  Tablet: value,
  Mobile: value
});
var unset = allDevices("");
var box = (value) => ({
  top: value,
  right: value,
  bottom: value,
  left: value
});
var emptyBox = box("");
var baseStyles = {
  /* Comparison */
  compareType: "wipe",
  switchMode: "buttons",
  diagonalAngle: allDevices(15),
  curveShape: "wave",
  orientation: { Desktop: "horizontal", Tablet: "", Mobile: "" },
  startPosition: { Desktop: 50, Tablet: "", Mobile: "" },
  moveOn: "drag",
  hoverReturn: false,
  sideGap: { Desktop: 16, Tablet: 12, Mobile: 8 },
  sideStack: true,
  spotlightSize: { Desktop: 220, Tablet: 180, Mobile: 140 },
  filterEffect: "grayscale",
  filterAmount: allDevices(100),
  showExpandButton: false,
  /* Labels */
  showLabels: true,
  labelVisibility: "always",
  labelPosition: "end",
  labelColor: "",
  labelBackgroundColor: "",
  labelFontFamily: "",
  labelFontSize: unset,
  labelFontSizeUnits: allDevices("px"),
  labelFontWeight: "",
  labelFontStyle: "",
  labelTextTransform: "",
  labelTextDecoration: "",
  labelLineHeight: unset,
  labelLineHeightUnits: allDevices("px"),
  labelLetterSpacing: unset,
  labelLetterSpacingUnits: allDevices("px"),
  labelWordSpacing: unset,
  labelWordSpacingUnits: allDevices("px"),
  /* Handle and divider */
  handleShape: "circle",
  handleIcon: "",
  handleSize: unset,
  handleColor: "",
  handleBackgroundColor: "",
  handleBorderColor: "",
  showDivider: true,
  dividerWidth: unset,
  dividerColor: "",
  /* Images */
  aspectRatio: unset,
  imageFit: "cover",
  /* Frame */
  frameMaxWidth: unset,
  frameMaxWidthUnits: allDevices("px"),
  frameBorderRadiusUnits: allDevices("px"),
  frameBorderRadiusDesktop: emptyBox,
  frameBorderRadiusTablet: emptyBox,
  frameBorderRadiusMobile: emptyBox,
  frameBorder: "none",
  frameBorderColor: "",
  frameBorderUnits: allDevices("px"),
  frameBorderDesktop: emptyBox,
  frameBorderTablet: emptyBox,
  frameBorderMobile: emptyBox,
  frameBoxShadowValues: [],
  frameBoxShadowCssValue: "",
  /* Caption */
  captionColor: "",
  creditColor: "",
  captionAlign: unset,
  captionFontFamily: "",
  captionFontSize: unset,
  captionFontSizeUnits: allDevices("px"),
  captionFontWeight: "",
  captionFontStyle: "",
  captionTextTransform: "",
  captionTextDecoration: "",
  captionLineHeight: unset,
  captionLineHeightUnits: allDevices("px"),
  captionLetterSpacing: unset,
  captionLetterSpacingUnits: allDevices("px"),
  captionWordSpacing: unset,
  captionWordSpacingUnits: allDevices("px"),
  /* Motion */
  hintOnView: false,
  moveWithScroll: false,
  autoSweep: false,
  autoSweepFrom: 0,
  autoSweepTo: 100,
  autoSweepSpeed: allDevices(4),
  showPauseButton: true,
  /* Case */
  contentLayout: "plain",
  splitReverse: false,
  splitMediaWidth: unset,
  splitGap: unset,
  splitVerticalAlign: "center",
  heroContentPosition: "bottom-start",
  heroContentWidth: unset,
  heroOverlay: "gradient",
  heroOverlayColor: "",
  heroContentPaddingUnits: allDevices("px"),
  heroContentPaddingDesktop: emptyBox,
  heroContentPaddingTablet: emptyBox,
  heroContentPaddingMobile: emptyBox,
  /* Several cases */
  collectionLayout: "stack",
  gridColumns: unset,
  gridPhoneRow: false,
  casesGap: unset,
  /* Carousel of the cases, as far as a preset sets it */
  carouselPerColumn: allDevices(1),
  carouselPerColumnGap: { Desktop: 24, Tablet: 24, Mobile: 16 },
  infiniteLoop: false,
  speed: allDevices(800),
  showNavigation: { Desktop: true, Tablet: true, Mobile: false },
  showPagination: allDevices(true),
  showCaseCount: false,
  /* Its arrows */
  navigationArrowPositionType: "outside",
  navigationArrowPosition: "center",
  navigationArrowPositionOutsidePadding: {
    Desktop: "56",
    Tablet: "56",
    Mobile: "40"
  },
  navigationArrowPositionOutsidePaddingUnits: allDevices("px"),
  navigationArrowWidth: { Desktop: "46", Tablet: "46", Mobile: "32" },
  navigationArrowWidthUnits: allDevices("px"),
  navigationArrowHeight: { Desktop: "46", Tablet: "46", Mobile: "32" },
  navigationArrowHeightUnits: allDevices("px"),
  navigationArrowSize: { Desktop: "16", Tablet: "16", Mobile: "14" },
  navigationArrowSizeUnits: allDevices("px"),
  navigationArrowColor: "#333333",
  navigationArrowNormalClassicColor: "#d2d2d2c7",
  navigationArrowHoverClassicColor: "#787878b8",
  /* Its pagination */
  paginationType: "bullets",
  paginationPositionType: "outside",
  paginationNormalDotsBgColor: "#333333",
  paginationActiveDotsBgColor: "",
  paginationNormalDotsWidth: unset,
  paginationNormalDotsWidthUnits: allDevices("px"),
  paginationNormalDotsHeight: unset,
  paginationNormalDotsHeightUnits: allDevices("px"),
  paginationActiveDotsWidth: unset,
  paginationActiveDotsWidthUnits: allDevices("px"),
  paginationActiveDotsHeight: unset,
  paginationActiveDotsHeightUnits: allDevices("px"),
  /* Buttons of the categories */
  showCategoryFilter: false,
  filterAlign: unset,
  filterButtonColor: "",
  filterButtonBackgroundColor: "",
  filterButtonActiveColor: "",
  filterButtonActiveBackgroundColor: "",
  filterButtonFontFamily: "",
  filterButtonFontSize: unset,
  filterButtonFontSizeUnits: allDevices("px"),
  filterButtonFontWeight: "",
  filterButtonFontStyle: "",
  filterButtonTextTransform: "",
  filterButtonTextDecoration: "",
  filterButtonLineHeight: unset,
  filterButtonLineHeightUnits: allDevices("px"),
  filterButtonLetterSpacing: unset,
  filterButtonLetterSpacingUnits: allDevices("px"),
  filterButtonWordSpacing: unset,
  filterButtonWordSpacingUnits: allDevices("px"),
  /* Card of the case */
  caseCardBackgroundColor: "",
  caseCardPaddingUnits: allDevices("px"),
  caseCardPaddingDesktop: emptyBox,
  caseCardPaddingTablet: emptyBox,
  caseCardPaddingMobile: emptyBox,
  /* Texts of the case */
  caseContentAlign: unset,
  caseTitleColor: "",
  caseTitleFontFamily: "",
  caseTitleFontSize: unset,
  caseTitleFontSizeUnits: allDevices("px"),
  caseTitleFontWeight: "",
  caseTitleFontStyle: "",
  caseTitleTextTransform: "",
  caseTitleTextDecoration: "",
  caseTitleLineHeight: unset,
  caseTitleLineHeightUnits: allDevices("px"),
  caseTitleLetterSpacing: unset,
  caseTitleLetterSpacingUnits: allDevices("px"),
  caseTitleWordSpacing: unset,
  caseTitleWordSpacingUnits: allDevices("px"),
  caseTextColor: "",
  caseTextFontFamily: "",
  caseTextFontSize: unset,
  caseTextFontSizeUnits: allDevices("px"),
  caseTextFontWeight: "",
  caseTextFontStyle: "",
  caseTextTextTransform: "",
  caseTextTextDecoration: "",
  caseTextLineHeight: unset,
  caseTextLineHeightUnits: allDevices("px"),
  caseTextLetterSpacing: unset,
  caseTextLetterSpacingUnits: allDevices("px"),
  caseTextWordSpacing: unset,
  caseTextWordSpacingUnits: allDevices("px"),
  caseDetailsColor: "",
  caseDetailsFontFamily: "",
  caseDetailsFontSize: unset,
  caseDetailsFontSizeUnits: allDevices("px"),
  caseDetailsFontWeight: "",
  caseDetailsFontStyle: "",
  caseDetailsTextTransform: "",
  caseDetailsTextDecoration: "",
  caseDetailsLineHeight: unset,
  caseDetailsLineHeightUnits: allDevices("px"),
  caseDetailsLetterSpacing: unset,
  caseDetailsLetterSpacingUnits: allDevices("px"),
  caseDetailsWordSpacing: unset,
  caseDetailsWordSpacingUnits: allDevices("px"),
  /* Button of the case */
  caseButtonColor: "",
  caseButtonColorHover: "",
  caseButtonBackgroundColor: "",
  caseButtonBackgroundColorHover: "",
  caseButtonFontFamily: "",
  caseButtonFontSize: unset,
  caseButtonFontSizeUnits: allDevices("px"),
  caseButtonFontWeight: "",
  caseButtonFontStyle: "",
  caseButtonTextTransform: "",
  caseButtonTextDecoration: "",
  caseButtonLineHeight: unset,
  caseButtonLineHeightUnits: allDevices("px"),
  caseButtonLetterSpacing: unset,
  caseButtonLetterSpacingUnits: allDevices("px"),
  caseButtonWordSpacing: unset,
  caseButtonWordSpacingUnits: allDevices("px"),
  caseButtonPaddingUnits: allDevices("px"),
  caseButtonPaddingDesktop: emptyBox,
  caseButtonPaddingTablet: emptyBox,
  caseButtonPaddingMobile: emptyBox
};
var presetAttributes2 = (styles3) => Object.entries(styles3).map(([label, value]) => ({
  label,
  value
}));

// ../../src/blocks/before-after/presets/presetCase.tsx
var import_jsx_runtime = require("react/jsx-runtime");
var corners = box("16");
var buttonPadding = { top: "8", right: "22", bottom: "8", left: "22" };
var labels = {
  labelColor: "#ffffff",
  labelBackgroundColor: "#0e1216b3",
  labelFontSize: allDevices("13"),
  labelFontWeight: "600"
};
var splitStyles = {
  ...baseStyles,
  presetStyle: "case",
  presetLayout: "split",
  contentLayout: "split",
  splitMediaWidth: allDevices("51"),
  splitGap: { Desktop: "48", Tablet: "32", Mobile: "24" },
  hintOnView: true,
  aspectRatio: { Desktop: "4/3", Tablet: "3/2", Mobile: "4/3" },
  frameBorderRadiusDesktop: corners,
  frameBorderRadiusTablet: corners,
  frameBorderRadiusMobile: corners,
  handleSize: allDevices("44"),
  ...labels,
  caseTitleFontSize: { Desktop: "36", Tablet: "30", Mobile: "28" },
  caseTitleFontWeight: "700",
  caseTextFontSize: { Desktop: "17", Tablet: "16", Mobile: "16" },
  caseDetailsFontSize: allDevices("24"),
  caseDetailsFontWeight: "700",
  caseButtonColor: "#ffffff",
  caseButtonColorHover: "#ffffff",
  caseButtonBackgroundColor: "#2f5cf0",
  caseButtonBackgroundColorHover: "#2047c8",
  caseButtonPaddingDesktop: buttonPadding,
  caseButtonPaddingTablet: buttonPadding,
  caseButtonPaddingMobile: buttonPadding
};
var heroStyles = {
  ...baseStyles,
  presetStyle: "case",
  presetLayout: "hero",
  contentLayout: "hero",
  heroContentWidth: { Desktop: "40", Tablet: "60", Mobile: "100" },
  heroOverlayColor: "#06090cbd",
  heroContentPaddingDesktop: box("36"),
  heroContentPaddingTablet: box("28"),
  heroContentPaddingMobile: box("20"),
  startPosition: { Desktop: 73, Tablet: "", Mobile: "" },
  autoSweep: true,
  autoSweepFrom: 56,
  autoSweepTo: 90,
  autoSweepSpeed: allDevices(6),
  aspectRatio: { Desktop: "16/9", Tablet: "16/9", Mobile: "4/3" },
  handleSize: allDevices("44"),
  ...labels,
  caseTitleFontSize: { Desktop: "40", Tablet: "36", Mobile: "30" },
  caseTitleFontWeight: "700",
  caseTextFontSize: { Desktop: "17", Tablet: "16", Mobile: "16" },
  caseButtonColor: "#0e1216",
  caseButtonBackgroundColor: "#ffffff"
};
var CasePreview = () => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
  "svg",
  {
    viewBox: "0 0 120 90",
    width: "120",
    height: "90",
    fill: "none",
    "aria-hidden": "true",
    children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", { x: "6", y: "22", width: "56", height: "46", rx: "4", fill: "#dfe4ea" }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M6 58l18-16 10 9v17H10a4 4 0 0 1-4-4z", fill: "#b4bcc7" }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M34 22h24a4 4 0 0 1 4 4v38a4 4 0 0 1-4 4H34z", fill: "#a9c7e8" }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M34 54l12-14 16 16v8a4 4 0 0 1-4 4H34z", fill: "#5f8fc4" }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M34 22v46", stroke: "#ffffff", strokeWidth: "2" }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", { cx: "34", cy: "45", r: "6", fill: "#ffffff" }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", { x: "72", y: "26", width: "42", height: "6", rx: "3", fill: "#15171a" }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", { x: "72", y: "38", width: "38", height: "4", rx: "2", fill: "#b4bcc7" }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", { x: "72", y: "45", width: "30", height: "4", rx: "2", fill: "#b4bcc7" }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", { x: "72", y: "55", width: "28", height: "11", rx: "3", fill: "#2f5cf0" })
    ]
  }
);
var presetCase = {
  value: "case",
  label: (0, import_i18n2.__)("Case", "gslider-blocks"),
  description: (0, import_i18n2.__)(
    "One comparison with a title, a text and a button: for a landing page that tells the story of one result.",
    "gslider-blocks"
  ),
  preview: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CasePreview, {}),
  layouts: [
    {
      value: "split",
      label: (0, import_i18n2.__)("Split", "gslider-blocks"),
      styles: splitStyles
    },
    {
      value: "hero",
      label: (0, import_i18n2.__)("Hero", "gslider-blocks"),
      styles: heroStyles
    }
  ],
  styles: splitStyles,
  attributes: presetAttributes2(splitStyles)
};
var presetCase_default = presetCase;

// ../../src/blocks/before-after/presets/presetCollection.tsx
var import_i18n3 = require("@wordpress/i18n");
var import_jsx_runtime2 = require("react/jsx-runtime");
var corners2 = box("16");
var carouselStyles = {
  ...baseStyles,
  presetStyle: "collection",
  presetLayout: "carousel",
  collectionLayout: "carousel",
  carouselPerColumnGap: allDevices(12),
  infiniteLoop: true,
  speed: allDevices(550),
  showNavigation: allDevices(true),
  showCaseCount: true,
  navigationArrowPosition: "bottom-right",
  navigationArrowPositionOutsidePadding: allDevices("64"),
  navigationArrowWidth: allDevices("44"),
  navigationArrowHeight: allDevices("44"),
  navigationArrowSize: allDevices("18"),
  navigationArrowColor: "#0e1216",
  navigationArrowNormalClassicColor: "#ffffff",
  navigationArrowHoverClassicColor: "#eceef1",
  paginationNormalDotsBgColor: "#76808c",
  paginationActiveDotsBgColor: "#0e1216",
  paginationNormalDotsWidth: allDevices("10"),
  paginationNormalDotsHeight: allDevices("10"),
  paginationActiveDotsWidth: allDevices("24"),
  paginationActiveDotsHeight: allDevices("10"),
  aspectRatio: { Desktop: "16/9", Tablet: "16/9", Mobile: "1/1" },
  frameBorderRadiusDesktop: corners2,
  frameBorderRadiusTablet: corners2,
  frameBorderRadiusMobile: corners2,
  handleSize: allDevices("44"),
  labelColor: "#ffffff",
  labelBackgroundColor: "#0e1216b3",
  labelFontSize: allDevices("13"),
  labelFontWeight: "600",
  caseTitleFontSize: allDevices("18"),
  caseTitleFontWeight: "700"
};
var smallCorners = box("12");
var galleryStyles = {
  ...baseStyles,
  presetStyle: "collection",
  presetLayout: "gallery",
  collectionLayout: "grid",
  gridColumns: { Desktop: 3, Tablet: 2, Mobile: 1 },
  casesGap: { Desktop: 24, Tablet: 20, Mobile: 24 },
  showExpandButton: true,
  showCategoryFilter: true,
  filterAlign: allDevices("left"),
  filterButtonColor: "#30363d",
  filterButtonBackgroundColor: "#ffffff",
  filterButtonActiveColor: "#ffffff",
  filterButtonActiveBackgroundColor: "#0e1216",
  filterButtonFontSize: allDevices("14"),
  filterButtonFontWeight: "600",
  aspectRatio: allDevices("4/3"),
  frameBorderRadiusDesktop: smallCorners,
  frameBorderRadiusTablet: smallCorners,
  frameBorderRadiusMobile: smallCorners,
  handleSize: allDevices("32"),
  labelColor: "#ffffff",
  labelBackgroundColor: "#0e1216b3",
  labelFontSize: allDevices("11"),
  labelFontWeight: "600",
  caseTitleFontSize: allDevices("16"),
  caseTitleFontWeight: "700"
};
var flush = box("0");
var cardsStyles = {
  ...baseStyles,
  presetStyle: "collection",
  presetLayout: "cards",
  collectionLayout: "grid",
  contentLayout: "card",
  gridColumns: { Desktop: 3, Tablet: 2, Mobile: 1 },
  gridPhoneRow: true,
  casesGap: { Desktop: 20, Tablet: 20, Mobile: 12 },
  aspectRatio: allDevices("3/2"),
  handleSize: allDevices("36"),
  labelColor: "#ffffff",
  labelBackgroundColor: "#0e1216b3",
  labelFontSize: allDevices("11"),
  labelFontWeight: "600",
  caseCardBackgroundColor: "#ffffff",
  caseCardPaddingDesktop: flush,
  caseCardPaddingTablet: flush,
  caseCardPaddingMobile: flush,
  caseTitleColor: "#0e1216",
  caseTitleFontSize: allDevices("21"),
  caseTitleFontWeight: "700",
  caseTextColor: "#5c6570",
  caseTextFontSize: allDevices("15"),
  caseDetailsColor: "#0e1216",
  caseDetailsFontSize: allDevices("14"),
  caseButtonColor: "#0e1216",
  caseButtonColorHover: "#0e1216",
  caseButtonBackgroundColor: "transparent",
  caseButtonBackgroundColorHover: "transparent",
  caseButtonFontSize: allDevices("15"),
  caseButtonFontWeight: "600",
  caseButtonPaddingDesktop: flush,
  caseButtonPaddingTablet: flush,
  caseButtonPaddingMobile: flush
};
var CollectionPreview = () => /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(
  "svg",
  {
    viewBox: "0 0 120 90",
    width: "120",
    height: "90",
    fill: "none",
    "aria-hidden": "true",
    children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("rect", { x: "8", y: "10", width: "92", height: "54", rx: "3", fill: "#b4bcc7" }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("path", { d: "M54 10h43a3 3 0 0 1 3 3v48a3 3 0 0 1-3 3H54z", fill: "#5f8fc4" }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("path", { d: "M104 13a3 3 0 0 1 3-3h5v54h-5a3 3 0 0 1-3-3z", fill: "#dfe4ea" }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("path", { d: "M54 10v54", stroke: "#ffffff", strokeWidth: "2" }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("circle", { cx: "54", cy: "37", r: "8", fill: "#ffffff" }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
        "path",
        {
          d: "M51.5 34l-3 3 3 3M56.5 34l3 3-3 3",
          stroke: "#333333",
          strokeWidth: "1.5"
        }
      ),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("rect", { x: "8", y: "73", width: "12", height: "5", rx: "2.5", fill: "#15171a" }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("circle", { cx: "26.5", cy: "75.5", r: "2.5", fill: "#76808c" }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("circle", { cx: "34.5", cy: "75.5", r: "2.5", fill: "#76808c" }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("circle", { cx: "91", cy: "75.5", r: "6", stroke: "#76808c" }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("circle", { cx: "106", cy: "75.5", r: "6", stroke: "#76808c" }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
        "path",
        {
          d: "M92 73l-2.5 2.5L92 78M105 73l2.5 2.5L105 78",
          stroke: "#15171a"
        }
      )
    ]
  }
);
var presetCollection = {
  value: "collection",
  label: (0, import_i18n3.__)("Collection", "gslider-blocks"),
  description: (0, import_i18n3.__)(
    "For several cases in one block. The visitor moves from case to case, and the divider in each one.",
    "gslider-blocks"
  ),
  preview: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(CollectionPreview, {}),
  layouts: [
    {
      value: "carousel",
      label: (0, import_i18n3.__)("Carousel", "gslider-blocks"),
      styles: carouselStyles
    },
    {
      value: "gallery",
      label: (0, import_i18n3.__)("Gallery", "gslider-blocks"),
      styles: galleryStyles
    },
    {
      value: "cards",
      label: (0, import_i18n3.__)("Cards", "gslider-blocks"),
      styles: cardsStyles
    }
  ],
  styles: carouselStyles,
  attributes: presetAttributes2(carouselStyles)
};
var presetCollection_default = presetCollection;

// ../../src/blocks/before-after/presets/presetFade.tsx
var import_i18n4 = require("@wordpress/i18n");
var import_jsx_runtime3 = require("react/jsx-runtime");
var corners3 = box("16");
var trackStyles = {
  ...baseStyles,
  presetStyle: "fade",
  presetLayout: "track",
  compareType: "fade",
  startPosition: { Desktop: 0, Tablet: "", Mobile: "" },
  hintOnView: true,
  aspectRatio: { Desktop: "16/9", Tablet: "16/9", Mobile: "4/3" },
  frameBorderRadiusDesktop: corners3,
  frameBorderRadiusTablet: corners3,
  frameBorderRadiusMobile: corners3,
  labelColor: "#ffffff",
  labelBackgroundColor: "#0e1216b3",
  labelFontSize: allDevices("13"),
  labelFontWeight: "600"
};
var switchStyles = {
  ...baseStyles,
  presetStyle: "fade",
  presetLayout: "switch",
  compareType: "switch",
  aspectRatio: { Desktop: "16/9", Tablet: "16/9", Mobile: "4/3" },
  frameBorderRadiusDesktop: corners3,
  frameBorderRadiusTablet: corners3,
  frameBorderRadiusMobile: corners3,
  showLabels: false
};
var FadePreview = () => /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(
  "svg",
  {
    viewBox: "0 0 120 90",
    width: "120",
    height: "90",
    fill: "none",
    "aria-hidden": "true",
    children: [
      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("rect", { x: "8", y: "8", width: "104", height: "56", rx: "3", fill: "#a9c7e8" }),
      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
        "path",
        {
          d: "M8 54l30-24 24 18 20-20 30 26v7a3 3 0 0 1-3 3H8z",
          fill: "#5f8fc4"
        }
      ),
      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
        "path",
        {
          d: "M8 46l24-20 30 24 26-14 24 16v9a3 3 0 0 1-3 3H8z",
          fill: "#dfe4ea",
          fillOpacity: "0.55"
        }
      ),
      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("rect", { x: "13", y: "13", width: "22", height: "6", rx: "3", fill: "#15171a" }),
      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("rect", { x: "8", y: "75", width: "104", height: "4", rx: "2", fill: "#b4bcc7" }),
      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("rect", { x: "8", y: "75", width: "66", height: "4", rx: "2", fill: "#15171a" }),
      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("circle", { cx: "74", cy: "77", r: "6", fill: "#15171a" }),
      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
        "circle",
        {
          cx: "74",
          cy: "77",
          r: "4.75",
          fill: "none",
          stroke: "#ffffff",
          strokeWidth: "1.5"
        }
      )
    ]
  }
);
var presetFade = {
  value: "fade",
  label: (0, import_i18n4.__)("Fade", "gslider-blocks"),
  description: (0, import_i18n4.__)(
    "One image turns into the other, without a divider: for two images taken from the same spot.",
    "gslider-blocks"
  ),
  preview: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(FadePreview, {}),
  layouts: [
    {
      value: "track",
      label: (0, import_i18n4.__)("Track", "gslider-blocks"),
      styles: trackStyles
    },
    {
      value: "switch",
      label: (0, import_i18n4.__)("Switch", "gslider-blocks"),
      styles: switchStyles
    }
  ],
  styles: trackStyles,
  attributes: presetAttributes2(trackStyles)
};
var presetFade_default = presetFade;

// ../../src/blocks/before-after/presets/presetSideBySide.tsx
var import_i18n5 = require("@wordpress/i18n");
var import_jsx_runtime4 = require("react/jsx-runtime");
var corners4 = box("16");
var styles = {
  ...baseStyles,
  presetStyle: "side-by-side",
  presetLayout: "standard",
  compareType: "sideBySide",
  sideGap: { Desktop: 56, Tablet: 40, Mobile: 12 },
  sideStack: false,
  aspectRatio: { Desktop: "4/3", Tablet: "4/3", Mobile: "3/4" },
  showExpandButton: true,
  labelFontSize: allDevices("13"),
  labelFontWeight: "700",
  labelTextTransform: "uppercase",
  labelLetterSpacing: allDevices("1"),
  frameBorderRadiusDesktop: corners4,
  frameBorderRadiusTablet: corners4,
  frameBorderRadiusMobile: corners4
};
var SideBySidePreview = () => /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(
  "svg",
  {
    viewBox: "0 0 120 90",
    width: "120",
    height: "90",
    fill: "none",
    "aria-hidden": "true",
    children: [
      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("rect", { x: "6", y: "20", width: "22", height: "4", rx: "2", fill: "#15171a" }),
      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("rect", { x: "71", y: "20", width: "22", height: "4", rx: "2", fill: "#15171a" }),
      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("rect", { x: "6", y: "30", width: "43", height: "38", rx: "4", fill: "#dfe4ea" }),
      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
        "path",
        {
          d: "M6 57l13-13 10 9 9-9 11 12v8a4 4 0 0 1-4 4H10a4 4 0 0 1-4-4z",
          fill: "#b4bcc7"
        }
      ),
      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("rect", { x: "71", y: "30", width: "43", height: "38", rx: "4", fill: "#a9c7e8" }),
      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
        "path",
        {
          d: "M71 57l13-13 10 9 9-9 11 12v8a4 4 0 0 1-4 4H75a4 4 0 0 1-4-4z",
          fill: "#5f8fc4"
        }
      ),
      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
        "path",
        {
          d: "M54 49h12M61.5 44.5l4.5 4.5-4.5 4.5",
          stroke: "#15171a",
          strokeWidth: "1.75",
          strokeLinecap: "round",
          strokeLinejoin: "round"
        }
      )
    ]
  }
);
var presetSideBySide = {
  value: "side-by-side",
  label: (0, import_i18n5.__)("Side by Side", "gslider-blocks"),
  description: (0, import_i18n5.__)(
    "Both images stand whole next to each other: for medical and legal cases, where nothing may be hidden.",
    "gslider-blocks"
  ),
  preview: /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(SideBySidePreview, {}),
  layouts: [
    {
      value: "standard",
      label: (0, import_i18n5.__)("Standard", "gslider-blocks"),
      styles
    }
  ],
  styles,
  attributes: presetAttributes2(styles)
};
var presetSideBySide_default = presetSideBySide;

// ../../src/blocks/before-after/presets/presetSlider.tsx
var import_i18n6 = require("@wordpress/i18n");
var import_jsx_runtime5 = require("react/jsx-runtime");
var corners5 = box("16");
var classicStyles = {
  ...baseStyles,
  presetStyle: "slider",
  presetLayout: "classic",
  aspectRatio: { Desktop: "16/9", Tablet: "16/9", Mobile: "4/3" },
  frameBorderRadiusDesktop: corners5,
  frameBorderRadiusTablet: corners5,
  frameBorderRadiusMobile: corners5,
  handleSize: allDevices("44"),
  dividerWidth: allDevices("2"),
  hintOnView: true,
  labelColor: "#ffffff",
  labelBackgroundColor: "#0e1216b3",
  labelFontSize: allDevices("13"),
  labelFontWeight: "600"
};
var editorialStyles = {
  ...baseStyles,
  presetStyle: "slider",
  presetLayout: "editorial",
  moveOn: "hover",
  hoverReturn: true,
  startPosition: { Desktop: 54, Tablet: "", Mobile: "" },
  aspectRatio: { Desktop: "16/9", Tablet: "16/9", Mobile: "4/3" },
  handleShape: "bar",
  handleSize: allDevices("40"),
  dividerWidth: allDevices("1"),
  dividerColor: "#ffffff",
  labelFontSize: allDevices("12"),
  labelFontWeight: "700",
  labelTextTransform: "uppercase",
  labelLetterSpacing: allDevices("1.4"),
  captionFontSize: allDevices("15")
};
var SliderPreview = () => /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)(
  "svg",
  {
    viewBox: "0 0 120 90",
    width: "120",
    height: "90",
    fill: "none",
    "aria-hidden": "true",
    children: [
      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("rect", { x: "8", y: "12", width: "104", height: "66", rx: "3", fill: "#dfe4ea" }),
      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("path", { d: "M8 66l30-26 22 18v20H11a3 3 0 0 1-3-3z", fill: "#b4bcc7" }),
      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("path", { d: "M60 12h49a3 3 0 0 1 3 3v60a3 3 0 0 1-3 3H60z", fill: "#a9c7e8" }),
      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("path", { d: "M60 58l20-24 32 30v11a3 3 0 0 1-3 3H60z", fill: "#5f8fc4" }),
      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("path", { d: "M60 12v66", stroke: "#ffffff", strokeWidth: "2" }),
      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("circle", { cx: "60", cy: "45", r: "9", fill: "#ffffff" }),
      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
        "path",
        {
          d: "M57 41.5L53.5 45l3.5 3.5M63 41.5l3.5 3.5-3.5 3.5",
          stroke: "#333333",
          strokeWidth: "1.5"
        }
      ),
      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("rect", { x: "13", y: "67", width: "18", height: "6", rx: "3", fill: "#15171a" }),
      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("rect", { x: "89", y: "67", width: "18", height: "6", rx: "3", fill: "#15171a" })
    ]
  }
);
var presetSlider = {
  value: "slider",
  label: (0, import_i18n6.__)("Slider", "gslider-blocks"),
  description: (0, import_i18n6.__)(
    "The two images on top of each other, with a divider the visitor moves: the look of a new block.",
    "gslider-blocks"
  ),
  preview: /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(SliderPreview, {}),
  isDefault: true,
  layouts: [
    {
      value: "classic",
      label: (0, import_i18n6.__)("Classic", "gslider-blocks"),
      styles: classicStyles
    },
    {
      value: "editorial",
      label: (0, import_i18n6.__)("Editorial", "gslider-blocks"),
      styles: editorialStyles
    }
  ],
  styles: classicStyles,
  attributes: presetAttributes2(classicStyles)
};
var presetSlider_default = presetSlider;

// ../../src/blocks/before-after/presets/presetSpotlight.tsx
var import_i18n7 = require("@wordpress/i18n");
var import_jsx_runtime6 = require("react/jsx-runtime");
var corners6 = box("16");
var styles2 = {
  ...baseStyles,
  presetStyle: "spotlight",
  presetLayout: "standard",
  compareType: "spotlight",
  spotlightSize: { Desktop: 240, Tablet: 200, Mobile: 130 },
  aspectRatio: { Desktop: "16/9", Tablet: "16/9", Mobile: "4/3" },
  frameBorderRadiusDesktop: corners6,
  frameBorderRadiusTablet: corners6,
  frameBorderRadiusMobile: corners6
};
var SpotlightPreview = () => /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)(
  "svg",
  {
    viewBox: "0 0 120 90",
    width: "120",
    height: "90",
    fill: "none",
    "aria-hidden": "true",
    children: [
      /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("rect", { x: "8", y: "10", width: "104", height: "70", rx: "3", fill: "#dfe4ea" }),
      /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
        "path",
        {
          d: "M8 62l30-28 24 21 20-22 30 28v16a3 3 0 0 1-3 3H11a3 3 0 0 1-3-3z",
          fill: "#b4bcc7"
        }
      ),
      /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("circle", { cx: "52", cy: "45", r: "21", fill: "#a9c7e8" }),
      /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
        "path",
        {
          d: "M31.5 40L38 34l24 21 9.2-10.1A21 21 0 0 1 31 45z",
          fill: "#5f8fc4"
        }
      ),
      /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
        "circle",
        {
          cx: "52",
          cy: "45",
          r: "21",
          fill: "none",
          stroke: "#15171a",
          strokeWidth: "4"
        }
      ),
      /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
        "circle",
        {
          cx: "52",
          cy: "45",
          r: "21",
          fill: "none",
          stroke: "#ffffff",
          strokeWidth: "2"
        }
      ),
      /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("rect", { x: "82", y: "67", width: "25", height: "8", rx: "4", fill: "#15171a" })
    ]
  }
);
var presetSpotlight = {
  value: "spotlight",
  label: (0, import_i18n7.__)("Spotlight", "gslider-blocks"),
  description: (0, import_i18n7.__)(
    "A round lens shows the other image at one spot: for details, as in restoration and retouching.",
    "gslider-blocks"
  ),
  preview: /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(SpotlightPreview, {}),
  layouts: [
    {
      value: "standard",
      label: (0, import_i18n7.__)("Standard", "gslider-blocks"),
      styles: styles2
    }
  ],
  styles: styles2,
  attributes: presetAttributes2(styles2)
};
var presetSpotlight_default = presetSpotlight;

// ../../src/blocks/before-after/preset.ts
var BEFORE_AFTER_PRESETS = [
  presetSlider_default,
  presetFade_default,
  presetSpotlight_default,
  presetSideBySide_default,
  presetCase_default,
  presetCollection_default
];
var presetStyles = Object.fromEntries(
  BEFORE_AFTER_PRESETS.map(({ value, styles: styles3 }) => [value, styles3])
);

// ../../src/blocks/before-after/captionHtml.ts
var CAPTION_TAGS = [
  "a",
  "b",
  "br",
  "code",
  "em",
  "i",
  "mark",
  "s",
  "small",
  "span",
  "strong",
  "sub",
  "sup",
  "u"
];
var CAPTION_ATTRIBUTES = ["class", "dir", "lang", "title"];
var LINK_ATTRIBUTES = ["href", "rel", "target"];
var LINK_PROTOCOLS = ["http", "https", "mailto", "tel"];
var REMOVED_ELEMENTS = [
  "iframe",
  "math",
  "noembed",
  "noframes",
  "noscript",
  "object",
  "plaintext",
  "script",
  "style",
  "svg",
  "template",
  "textarea",
  "title",
  "xmp"
];
var VISIBLE = /[^\s\p{Z}\p{Cf}]/u;
var isLinkAllowed = (address) => {
  try {
    const { protocol } = new URL(address, "https://example.com/");
    return LINK_PROTOCOLS.includes(protocol.slice(0, -1));
  } catch {
    return false;
  }
};
var copyAllowed = (from, to) => {
  from.childNodes.forEach((node) => {
    if (node.nodeType === node.TEXT_NODE) {
      to.append(node.nodeValue ?? "");
      return;
    }
    if (node.nodeType !== node.ELEMENT_NODE) {
      return;
    }
    const element = node;
    const name = element.localName;
    if (REMOVED_ELEMENTS.includes(name)) {
      return;
    }
    if (!CAPTION_TAGS.includes(name)) {
      copyAllowed(element, to);
      return;
    }
    const copy = to.ownerDocument.createElement(name);
    const attributes2 = name === "a" ? [...CAPTION_ATTRIBUTES, ...LINK_ATTRIBUTES] : CAPTION_ATTRIBUTES;
    attributes2.forEach((attribute) => {
      const value = element.getAttribute(attribute);
      if (value !== null && (attribute !== "href" || isLinkAllowed(value))) {
        copy.setAttribute(attribute, value);
      }
    });
    copyAllowed(element, copy);
    to.append(copy);
  });
};
var read = (html) => {
  const { body } = document.implementation.createHTMLDocument("");
  const stored = body.ownerDocument.createElement("div");
  const copy = body.ownerDocument.createElement("div");
  stored.innerHTML = html;
  copyAllowed(stored, copy);
  return { stored, copy };
};
var captionHtml = (html) => {
  const { copy } = read(html);
  return VISIBLE.test(copy.textContent ?? "") ? copy.innerHTML.trim() : "";
};
var captionHtml_default = captionHtml;
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  attributes,
  cleanCaption,
  deprecated,
  meta,
  presets,
  save,
  styling
});
