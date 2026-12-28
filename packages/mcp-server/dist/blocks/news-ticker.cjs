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

// ../../src/blocks/news-ticker/news-ticker-entry.js
var news_ticker_entry_exports = {};
__export(news_ticker_entry_exports, {
  attributes: () => attributes_default,
  deprecated: () => deprecated_default,
  meta: () => block_default,
  presets: () => presets,
  save: () => save,
  styling: () => styling_default
});
module.exports = __toCommonJS(news_ticker_entry_exports);

// ../../src/blocks/news-ticker/block.json
var block_default = {
  $schema: "https://schemas.wp.org/trunk/block.json",
  apiVersion: 3,
  name: "gslider-blocks/news-ticker",
  version: "1.2.5",
  title: "News Ticker",
  category: "gslider-blocks",
  description: "Show the latest headlines one at a time on a single line, after a label such as Breaking News.",
  keywords: [
    "news",
    "ticker",
    "breaking",
    "headline",
    "latest posts",
    "news ticker",
    "breaking news"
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
  style: ["file:./style-index.css", "gslider-blocks-swiper-style"],
  viewScript: ["file:./view.js", "gslider-blocks-swiper-script"],
  render: "file:./render.php"
};

// ../../src/components/query-settings-panel/query-attributes.js
var queryAttributes = {
  postType: {
    type: "string",
    default: "post"
  },
  postsPerPage: {
    type: "object",
    default: {
      Desktop: 6,
      Tablet: 6,
      Mobile: 6
    }
  },
  categories: {
    type: "array",
    default: []
  },
  categoryFilterType: {
    type: "string",
    default: "include"
  },
  tags: {
    type: "array",
    default: []
  },
  tagFilterType: {
    type: "string",
    default: "include"
  },
  authors: {
    type: "array",
    default: []
  },
  authorFilterType: {
    type: "string",
    default: "include"
  },
  excludePosts: {
    type: "string",
    default: ""
  },
  includePosts: {
    type: "string",
    default: ""
  },
  offset: {
    type: "object",
    default: {
      Desktop: 0,
      Tablet: 0,
      Mobile: 0
    }
  },
  orderBy: {
    type: "string",
    default: "date"
  },
  order: {
    type: "string",
    default: "desc"
  },
  searchQuery: {
    type: "string",
    default: ""
  },
  stickyPosts: {
    type: "string",
    default: "include"
  },
  taxonomyQuery: {
    type: "object",
    default: {}
  },
  taxonomyFilterTypes: {
    type: "object",
    default: {}
  },
  metaKey: {
    type: "string",
    default: ""
  },
  metaValue: {
    type: "string",
    default: ""
  },
  metaCompare: {
    type: "string",
    default: "="
  },
  dateRange: {
    type: "string",
    default: "any"
  },
  excludeCurrentPost: {
    type: "boolean",
    default: false
  }
};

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

// ../../src/blocks/news-ticker/attributes.ts
var { enableSchemaMarkup, ...globalAttributes2 } = globalAttributes_default;
var attributes = {
  blockId: { type: "string", default: "" },
  deviceType: { type: "string", default: "Desktop" },
  blockStyle: { type: "string", default: "" },
  preview: { type: "boolean", default: false },
  /** Label */
  showLabel: { type: "boolean", default: true },
  labelText: { type: "string", default: "" },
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
  labelFontWeight: { type: "string", default: "700" },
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
  },
  labelPaddingUnits: {
    type: "object",
    default: { Desktop: "px", Tablet: "px", Mobile: "px" }
  },
  labelPaddingDesktop: {
    type: "object",
    default: { top: "", right: "", bottom: "", left: "" }
  },
  labelPaddingDesktopCssStyle: { type: "string", default: "" },
  labelPaddingTablet: {
    type: "object",
    default: { top: "", right: "", bottom: "", left: "" }
  },
  labelPaddingTabletCssStyle: { type: "string", default: "" },
  labelPaddingMobile: {
    type: "object",
    default: { top: "", right: "", bottom: "", left: "" }
  },
  labelPaddingMobileCssStyle: { type: "string", default: "" },
  labelPaddingLink: { type: "boolean", default: true },
  /** Headline */
  headlineFontFamily: { type: "string", default: "" },
  headlineFontSize: {
    type: "object",
    default: { Desktop: "", Tablet: "", Mobile: "" }
  },
  headlineFontSizeUnits: {
    type: "object",
    default: { Desktop: "px", Tablet: "px", Mobile: "px" }
  },
  headlineFontWeight: { type: "string", default: "" },
  headlineFontStyle: { type: "string", default: "" },
  headlineTextTransform: { type: "string", default: "" },
  headlineTextDecoration: { type: "string", default: "" },
  headlineLineHeight: {
    type: "object",
    default: { Desktop: "", Tablet: "", Mobile: "" }
  },
  headlineLineHeightUnits: {
    type: "object",
    default: { Desktop: "px", Tablet: "px", Mobile: "px" }
  },
  headlineLetterSpacing: {
    type: "object",
    default: { Desktop: "", Tablet: "", Mobile: "" }
  },
  headlineLetterSpacingUnits: {
    type: "object",
    default: { Desktop: "px", Tablet: "px", Mobile: "px" }
  },
  headlineWordSpacing: {
    type: "object",
    default: { Desktop: "", Tablet: "", Mobile: "" }
  },
  headlineWordSpacingUnits: {
    type: "object",
    default: { Desktop: "px", Tablet: "px", Mobile: "px" }
  },
  headlineColorSwitcher: { type: "string", default: "normal" },
  headlineColor: { type: "string", default: "" },
  headlineColorHover: { type: "string", default: "" },
  /** Date */
  showDate: { type: "boolean", default: true },
  dateFontFamily: { type: "string", default: "" },
  dateFontSize: {
    type: "object",
    default: { Desktop: "", Tablet: "", Mobile: "" }
  },
  dateFontSizeUnits: {
    type: "object",
    default: { Desktop: "px", Tablet: "px", Mobile: "px" }
  },
  dateFontWeight: { type: "string", default: "" },
  dateFontStyle: { type: "string", default: "" },
  dateTextTransform: { type: "string", default: "" },
  dateTextDecoration: { type: "string", default: "" },
  dateLineHeight: {
    type: "object",
    default: { Desktop: "", Tablet: "", Mobile: "" }
  },
  dateLineHeightUnits: {
    type: "object",
    default: { Desktop: "px", Tablet: "px", Mobile: "px" }
  },
  dateLetterSpacing: {
    type: "object",
    default: { Desktop: "", Tablet: "", Mobile: "" }
  },
  dateLetterSpacingUnits: {
    type: "object",
    default: { Desktop: "px", Tablet: "px", Mobile: "px" }
  },
  dateWordSpacing: {
    type: "object",
    default: { Desktop: "", Tablet: "", Mobile: "" }
  },
  dateWordSpacingUnits: {
    type: "object",
    default: { Desktop: "px", Tablet: "px", Mobile: "px" }
  },
  dateColorSwitcher: { type: "string", default: "normal" },
  dateColor: { type: "string", default: "" },
  dateColorHover: { type: "string", default: "" },
  /** Playback */
  tickerStyle: { type: "string", default: "step" },
  tickerEffect: { type: "string", default: "slide" },
  marqueeSpeed: {
    type: "object",
    default: { Desktop: 60, Tablet: 60, Mobile: 60 }
  },
  typeSpeed: {
    type: "object",
    default: { Desktop: 50, Tablet: 50, Mobile: 50 }
  },
  autoplay: { type: "boolean", default: true },
  autoplayDelay: {
    type: "object",
    default: { Desktop: 4e3, Tablet: 4e3, Mobile: 4e3 }
  },
  speed: {
    type: "object",
    default: { Desktop: 600, Tablet: 600, Mobile: 600 }
  },
  pauseOnHover: { type: "boolean", default: true },
  showPlayPause: { type: "boolean", default: true },
  showNavigation: { type: "boolean", default: true },
  allowTouchMove: { type: "boolean", default: true },
  controlsColorSwitcher: { type: "string", default: "normal" },
  controlsColor: { type: "string", default: "" },
  controlsColorHover: { type: "string", default: "" },
  /** Query */
  useRelatedPostsQuery: { type: "boolean", default: false },
  relatedPostsTaxonomy: { type: "string", default: "category" },
  ...globalAttributes2,
  ...queryAttributes
};
var attributes_default = attributes;

// ../../src/blocks/news-ticker/save.ts
function save() {
  return null;
}

// ../../src/blocks/news-ticker/styling.ts
var declare = (property, value) => value !== void 0 && value !== null && value !== "" ? `${property}: ${value};` : "";
var generateNewsTickerStyle = (attributes2) => {
  const {
    blockId,
    /** Start Label */
    labelColor,
    labelBackgroundColor,
    labelFontFamily,
    labelFontSize,
    labelFontSizeUnits,
    labelFontWeight,
    labelFontStyle,
    labelTextTransform,
    labelTextDecoration,
    labelLineHeight,
    labelLineHeightUnits,
    labelLetterSpacing,
    labelLetterSpacingUnits,
    labelWordSpacing,
    labelWordSpacingUnits,
    labelPaddingDesktopCssStyle,
    labelPaddingTabletCssStyle,
    labelPaddingMobileCssStyle,
    /** End Label */
    /** Start Headline */
    headlineColor,
    headlineColorHover,
    headlineFontFamily,
    headlineFontSize,
    headlineFontSizeUnits,
    headlineFontWeight,
    headlineFontStyle,
    headlineTextTransform,
    headlineTextDecoration,
    headlineLineHeight,
    headlineLineHeightUnits,
    headlineLetterSpacing,
    headlineLetterSpacingUnits,
    headlineWordSpacing,
    headlineWordSpacingUnits,
    /** End Headline */
    /** Start Date */
    dateColor,
    dateColorHover,
    dateFontFamily,
    dateFontSize,
    dateFontSizeUnits,
    dateFontWeight,
    dateFontStyle,
    dateTextTransform,
    dateTextDecoration,
    dateLineHeight,
    dateLineHeightUnits,
    dateLetterSpacing,
    dateLetterSpacingUnits,
    dateWordSpacing,
    dateWordSpacingUnits,
    /** End Date */
    /** Start Controls */
    controlsColor,
    controlsColorHover,
    /** End Controls */
    /** Start Global Background */
    globalNormalBackgroundType,
    globalNormalClassicColor,
    globalNormalGradientColor,
    globalNormalCustomGradientSwitcher,
    globalNormalCustomGradientInputValue,
    globalNormalBackgroundImageUrl,
    globalNormalBackgroundImagePosition,
    globalNormalBackgroundImageAttachment,
    globalNormalBackgroundImageRepeat,
    globalNormalBackgroundImageSize,
    globalHoverBackgroundType,
    globalHoverClassicColor,
    globalHoverGradientColor,
    globalHoverCustomGradientSwitcher,
    globalHoverCustomGradientInputValue,
    globalHoverBackgroundImageUrl,
    globalHoverBackgroundImagePosition,
    globalHoverBackgroundImageAttachment,
    globalHoverBackgroundImageRepeat,
    globalHoverBackgroundImageSize,
    /** End Global Background */
    /** Start Global Spacing, Border & Shadow */
    globalMarginDesktopCssStyle,
    globalMarginTabletCssStyle,
    globalMarginMobileCssStyle,
    globalPaddingDesktopCssStyle,
    globalPaddingTabletCssStyle,
    globalPaddingMobileCssStyle,
    globalBorder,
    globalBorderColor,
    globalBorderHoverColor,
    globalBorderDesktopCssStyle,
    globalBorderTabletCssStyle,
    globalBorderMobileCssStyle,
    globalBorderRadiusDesktopCssStyle,
    globalBorderRadiusTabletCssStyle,
    globalBorderRadiusMobileCssStyle,
    globalBoxShadowCssValue,
    globalBoxShadowHoverCssValue,
    globalZIndex
    /** End Global Spacing, Border & Shadow */
  } = attributes2;
  const getGlobalBackgroundNormalStyles = (device) => {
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
    return styles;
  };
  const getGlobalBackgroundHoverStyles = (device) => {
    const bgType = globalHoverBackgroundType;
    const bgColor = globalHoverClassicColor;
    const bgGradient = globalHoverGradientColor;
    const customGradient = globalHoverCustomGradientInputValue;
    const customGradientEnabled = globalHoverCustomGradientSwitcher;
    const bgImageUrl = globalHoverBackgroundImageUrl?.[device];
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
    return styles;
  };
  const backgroundStyleObjectToString = (styleObj) => Object.entries(styleObj).map(([key, value]) => `${key}: ${value};`).join(" ");
  const globalDesktopBackgroundNormalStyles = backgroundStyleObjectToString(
    getGlobalBackgroundNormalStyles("Desktop")
  );
  const globalTabletBackgroundNormalStyles = backgroundStyleObjectToString(
    getGlobalBackgroundNormalStyles("Tablet")
  );
  const globalMobileBackgroundNormalStyles = backgroundStyleObjectToString(
    getGlobalBackgroundNormalStyles("Mobile")
  );
  const globalDesktopBackgroundHoverStyles = backgroundStyleObjectToString(
    getGlobalBackgroundHoverStyles("Desktop")
  );
  const wrapper = `.${blockId}.gslider-news-ticker-wrapper`;
  const newsTickerCSS = `
        ${wrapper} {
            ${globalDesktopBackgroundNormalStyles}
            ${globalBorder && globalBorder !== "none" ? `border-style: ${globalBorder};` : ""}
            ${declare("border-color", globalBorderColor)}
            ${declare("box-shadow", globalBoxShadowCssValue)}
        }
        ${wrapper}:hover {
            ${globalDesktopBackgroundHoverStyles}
            ${declare("border-color", globalBorderHoverColor)}
            ${declare("box-shadow", globalBoxShadowHoverCssValue)}
        }
        ${wrapper} .gslider-news-ticker-label {
            ${declare("color", labelColor)}
            ${declare("background-color", labelBackgroundColor)}
        }
        ${wrapper} .gslider-news-ticker-link {
            ${declare("color", headlineColor)}
        }
        ${wrapper} .gslider-news-ticker-link:hover,
        ${wrapper} .gslider-news-ticker-link:focus-visible {
            ${declare("color", headlineColorHover)}
        }
        ${wrapper} .gslider-news-ticker-date {
            ${declare("color", dateColor)}
        }
        ${wrapper} .gslider-news-ticker-item:hover .gslider-news-ticker-date {
            ${declare("color", dateColorHover)}
        }
        ${wrapper} .gslider-news-ticker-button {
            ${declare("color", controlsColor)}
        }
        ${wrapper} .gslider-news-ticker-button:hover,
        ${wrapper} .gslider-news-ticker-button:focus-visible {
            ${declare("color", controlsColorHover)}
        }

        ${wrapper} {
            ${declare("margin", globalMarginDesktopCssStyle)}
            ${declare("padding", globalPaddingDesktopCssStyle)}
            ${declare("border-width", globalBorderDesktopCssStyle)}
            ${declare("border-radius", globalBorderRadiusDesktopCssStyle)}
            ${declare("z-index", globalZIndex?.Desktop)}
        }
        ${wrapper} .gslider-news-ticker-label {
            ${declare("padding", labelPaddingDesktopCssStyle)}
            ${labelFontFamily ? `font-family: ${labelFontFamily};` : ""}
            ${labelFontSize?.Desktop && labelFontSizeUnits?.Desktop ? `font-size: ${labelFontSize.Desktop}${labelFontSizeUnits.Desktop};` : ""}
            ${labelFontWeight ? `font-weight: ${labelFontWeight};` : ""}
            ${labelFontStyle ? `font-style: ${labelFontStyle};` : ""}
            ${labelTextTransform ? `text-transform: ${labelTextTransform};` : ""}
            ${labelTextDecoration ? `text-decoration: ${labelTextDecoration};` : ""}
            ${labelLineHeight?.Desktop && labelLineHeightUnits?.Desktop ? `line-height: ${labelLineHeight.Desktop}${labelLineHeightUnits.Desktop};` : ""}
            ${labelLetterSpacing?.Desktop && labelLetterSpacingUnits?.Desktop ? `letter-spacing: ${labelLetterSpacing.Desktop}${labelLetterSpacingUnits.Desktop};` : ""}
            ${labelWordSpacing?.Desktop && labelWordSpacingUnits?.Desktop ? `word-spacing: ${labelWordSpacing.Desktop}${labelWordSpacingUnits.Desktop};` : ""}
        }
        ${wrapper} .gslider-news-ticker-link {
            ${headlineFontFamily ? `font-family: ${headlineFontFamily};` : ""}
            ${headlineFontSize?.Desktop && headlineFontSizeUnits?.Desktop ? `font-size: ${headlineFontSize.Desktop}${headlineFontSizeUnits.Desktop};` : ""}
            ${headlineFontWeight ? `font-weight: ${headlineFontWeight};` : ""}
            ${headlineFontStyle ? `font-style: ${headlineFontStyle};` : ""}
            ${headlineTextTransform ? `text-transform: ${headlineTextTransform};` : ""}
            ${headlineTextDecoration ? `text-decoration: ${headlineTextDecoration};` : ""}
            ${headlineLineHeight?.Desktop && headlineLineHeightUnits?.Desktop ? `line-height: ${headlineLineHeight.Desktop}${headlineLineHeightUnits.Desktop};` : ""}
            ${headlineLetterSpacing?.Desktop && headlineLetterSpacingUnits?.Desktop ? `letter-spacing: ${headlineLetterSpacing.Desktop}${headlineLetterSpacingUnits.Desktop};` : ""}
            ${headlineWordSpacing?.Desktop && headlineWordSpacingUnits?.Desktop ? `word-spacing: ${headlineWordSpacing.Desktop}${headlineWordSpacingUnits.Desktop};` : ""}
        }
        ${wrapper} .gslider-news-ticker-date {
            ${dateFontFamily ? `font-family: ${dateFontFamily};` : ""}
            ${dateFontSize?.Desktop && dateFontSizeUnits?.Desktop ? `font-size: ${dateFontSize.Desktop}${dateFontSizeUnits.Desktop};` : ""}
            ${dateFontWeight ? `font-weight: ${dateFontWeight};` : ""}
            ${dateFontStyle ? `font-style: ${dateFontStyle};` : ""}
            ${dateTextTransform ? `text-transform: ${dateTextTransform};` : ""}
            ${dateTextDecoration ? `text-decoration: ${dateTextDecoration};` : ""}
            ${dateLineHeight?.Desktop && dateLineHeightUnits?.Desktop ? `line-height: ${dateLineHeight.Desktop}${dateLineHeightUnits.Desktop};` : ""}
            ${dateLetterSpacing?.Desktop && dateLetterSpacingUnits?.Desktop ? `letter-spacing: ${dateLetterSpacing.Desktop}${dateLetterSpacingUnits.Desktop};` : ""}
            ${dateWordSpacing?.Desktop && dateWordSpacingUnits?.Desktop ? `word-spacing: ${dateWordSpacing.Desktop}${dateWordSpacingUnits.Desktop};` : ""}
        }

        @media only screen and (max-width: 1024px) {

            ${wrapper} {
                ${globalTabletBackgroundNormalStyles}
                ${declare("margin", globalMarginTabletCssStyle)}
                ${declare("padding", globalPaddingTabletCssStyle)}
                ${declare("border-width", globalBorderTabletCssStyle)}
                ${declare(
    "border-radius",
    globalBorderRadiusTabletCssStyle
  )}
                ${declare("z-index", globalZIndex?.Tablet)}
            }
            ${wrapper} .gslider-news-ticker-label {
                ${declare("padding", labelPaddingTabletCssStyle)}
                ${labelFontSize?.Tablet && labelFontSizeUnits?.Tablet ? `font-size: ${labelFontSize.Tablet}${labelFontSizeUnits.Tablet};` : ""}
                ${labelLineHeight?.Tablet && labelLineHeightUnits?.Tablet ? `line-height: ${labelLineHeight.Tablet}${labelLineHeightUnits.Tablet};` : ""}
                ${labelLetterSpacing?.Tablet && labelLetterSpacingUnits?.Tablet ? `letter-spacing: ${labelLetterSpacing.Tablet}${labelLetterSpacingUnits.Tablet};` : ""}
                ${labelWordSpacing?.Tablet && labelWordSpacingUnits?.Tablet ? `word-spacing: ${labelWordSpacing.Tablet}${labelWordSpacingUnits.Tablet};` : ""}
            }
            ${wrapper} .gslider-news-ticker-link {
                ${headlineFontSize?.Tablet && headlineFontSizeUnits?.Tablet ? `font-size: ${headlineFontSize.Tablet}${headlineFontSizeUnits.Tablet};` : ""}
                ${headlineLineHeight?.Tablet && headlineLineHeightUnits?.Tablet ? `line-height: ${headlineLineHeight.Tablet}${headlineLineHeightUnits.Tablet};` : ""}
                ${headlineLetterSpacing?.Tablet && headlineLetterSpacingUnits?.Tablet ? `letter-spacing: ${headlineLetterSpacing.Tablet}${headlineLetterSpacingUnits.Tablet};` : ""}
                ${headlineWordSpacing?.Tablet && headlineWordSpacingUnits?.Tablet ? `word-spacing: ${headlineWordSpacing.Tablet}${headlineWordSpacingUnits.Tablet};` : ""}
            }
            ${wrapper} .gslider-news-ticker-date {
                ${dateFontSize?.Tablet && dateFontSizeUnits?.Tablet ? `font-size: ${dateFontSize.Tablet}${dateFontSizeUnits.Tablet};` : ""}
                ${dateLineHeight?.Tablet && dateLineHeightUnits?.Tablet ? `line-height: ${dateLineHeight.Tablet}${dateLineHeightUnits.Tablet};` : ""}
                ${dateLetterSpacing?.Tablet && dateLetterSpacingUnits?.Tablet ? `letter-spacing: ${dateLetterSpacing.Tablet}${dateLetterSpacingUnits.Tablet};` : ""}
                ${dateWordSpacing?.Tablet && dateWordSpacingUnits?.Tablet ? `word-spacing: ${dateWordSpacing.Tablet}${dateWordSpacingUnits.Tablet};` : ""}
            }
        }@media only screen and (max-width: 767px) {

            ${wrapper} {
                ${globalMobileBackgroundNormalStyles}
                ${declare("margin", globalMarginMobileCssStyle)}
                ${declare("padding", globalPaddingMobileCssStyle)}
                ${declare("border-width", globalBorderMobileCssStyle)}
                ${declare(
    "border-radius",
    globalBorderRadiusMobileCssStyle
  )}
                ${declare("z-index", globalZIndex?.Mobile)}
            }
            ${wrapper} .gslider-news-ticker-label {
                ${declare("padding", labelPaddingMobileCssStyle)}
                ${labelFontSize?.Mobile && labelFontSizeUnits?.Mobile ? `font-size: ${labelFontSize.Mobile}${labelFontSizeUnits.Mobile};` : ""}
                ${labelLineHeight?.Mobile && labelLineHeightUnits?.Mobile ? `line-height: ${labelLineHeight.Mobile}${labelLineHeightUnits.Mobile};` : ""}
                ${labelLetterSpacing?.Mobile && labelLetterSpacingUnits?.Mobile ? `letter-spacing: ${labelLetterSpacing.Mobile}${labelLetterSpacingUnits.Mobile};` : ""}
                ${labelWordSpacing?.Mobile && labelWordSpacingUnits?.Mobile ? `word-spacing: ${labelWordSpacing.Mobile}${labelWordSpacingUnits.Mobile};` : ""}
            }
            ${wrapper} .gslider-news-ticker-link {
                ${headlineFontSize?.Mobile && headlineFontSizeUnits?.Mobile ? `font-size: ${headlineFontSize.Mobile}${headlineFontSizeUnits.Mobile};` : ""}
                ${headlineLineHeight?.Mobile && headlineLineHeightUnits?.Mobile ? `line-height: ${headlineLineHeight.Mobile}${headlineLineHeightUnits.Mobile};` : ""}
                ${headlineLetterSpacing?.Mobile && headlineLetterSpacingUnits?.Mobile ? `letter-spacing: ${headlineLetterSpacing.Mobile}${headlineLetterSpacingUnits.Mobile};` : ""}
                ${headlineWordSpacing?.Mobile && headlineWordSpacingUnits?.Mobile ? `word-spacing: ${headlineWordSpacing.Mobile}${headlineWordSpacingUnits.Mobile};` : ""}
            }
            ${wrapper} .gslider-news-ticker-date {
                ${dateFontSize?.Mobile && dateFontSizeUnits?.Mobile ? `font-size: ${dateFontSize.Mobile}${dateFontSizeUnits.Mobile};` : ""}
                ${dateLineHeight?.Mobile && dateLineHeightUnits?.Mobile ? `line-height: ${dateLineHeight.Mobile}${dateLineHeightUnits.Mobile};` : ""}
                ${dateLetterSpacing?.Mobile && dateLetterSpacingUnits?.Mobile ? `letter-spacing: ${dateLetterSpacing.Mobile}${dateLetterSpacingUnits.Mobile};` : ""}
                ${dateWordSpacing?.Mobile && dateWordSpacingUnits?.Mobile ? `word-spacing: ${dateWordSpacing.Mobile}${dateWordSpacingUnits.Mobile};` : ""}
            }
        }
    `;
  return newsTickerCSS.replace(/\s+/g, " ").trim();
};
var styling_default = generateNewsTickerStyle;

// ../../src/blocks/news-ticker/deprecated.ts
var deprecated = [];
var deprecated_default = deprecated;

// ../../src/blocks/news-ticker/news-ticker-entry.js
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
