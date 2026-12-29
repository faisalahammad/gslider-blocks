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
  presets: () => presets,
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
  /** How several cases stand: `stack` or `carousel`. A value that is not known counts as `stack` */
  collectionLayout: { type: "string", default: "stack" },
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
  paginationPositionType: { type: "string", default: "outside" }
};
var casesCarouselAttributes_default = casesCarouselAttributes;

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
        buttonSponsored: { type: "boolean" }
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
  sideBySide: ["swapSides"],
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

// ../../src/carousel/styling/styleHelpers.ts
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
  const button = `${caseScope(attributes2)} .gslider-before-after-button`;
  const isDesktop = device === "Desktop";
  const padding = {
    Desktop: attributes2.caseButtonPaddingDesktopCssStyle,
    Tablet: attributes2.caseButtonPaddingTabletCssStyle,
    Mobile: attributes2.caseButtonPaddingMobileCssStyle
  }[device];
  const align = contentLayout(attributes2) === "hero" ? attributes2.caseContentAlign?.[device] : "";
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

// ../../src/carousel/savedText.ts
var import_html_entities = require("@wordpress/html-entities");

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
var DEVICES = ["Desktop", "Tablet", "Mobile"];
var LARGEST = 45;
var DEFAULT = 15;
var slants = (angles) => {
  let angle = DEFAULT;
  const all = {};
  for (const device of DEVICES) {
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
  buildCaseButtonStyles(attributes2, device)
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

// ../../src/blocks/before-after/before-after-entry.js
var presets = [];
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
