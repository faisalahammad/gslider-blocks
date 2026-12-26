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

// saved-icon-entry.js
var saved_icon_entry_exports = {};
__export(saved_icon_entry_exports, {
  cloneElement: () => import_element.cloneElement,
  renderSavedIcon: () => savedIcon_default,
  renderToString: () => import_element.renderToString
});
module.exports = __toCommonJS(saved_icon_entry_exports);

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
var import_jsx_runtime = require("react/jsx-runtime");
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
    return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
      "svg",
      {
        width: "18",
        height: "12",
        viewBox: "0 0 18 12",
        xmlns: "http://www.w3.org/2000/svg",
        children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { ...ALIGN_SHAPES[name] })
      }
    );
  }
  return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
    "svg",
    {
      xmlns: "https://www.w3.org/2000/svg",
      viewBox: `0 0 ${shape.width} ${shape.height}`,
      children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: shape.path })
    }
  );
};
var savedIcon_default = renderSavedIcon;

// saved-icon-entry.js
var import_element = require("@wordpress/element");
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  cloneElement,
  renderSavedIcon,
  renderToString
});
