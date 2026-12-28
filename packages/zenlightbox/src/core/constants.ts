/** Longest address, as it comes in and as it goes out. */
export const MAX_URL_LENGTH = 2048;

/** Most addresses in one `srcset`. */
export const MAX_SRCSET_CANDIDATES = 32;

/** Most items in one list. */
export const MAX_ITEMS = 2000;

/** Longest texts, in characters. */
export const MAX_CAPTION_LENGTH = 5000;
export const MAX_ALT_LENGTH = 1000;
export const MAX_LABEL_LENGTH = 300;
export const MAX_SIZES_LENGTH = 500;

/** Most files and most text tracks of one video item. */
export const MAX_VIDEO_SOURCES = 8;
export const MAX_VIDEO_TRACKS = 16;

/** Longest media type of a file, in characters. */
export const MAX_MEDIA_TYPE_LENGTH = 100;

/** Longest value of the option `className`, in characters. */
export const MAX_CLASS_NAME_LENGTH = 500;

/** Most paths of an icon, and the longest of one, in characters. */
export const MAX_ICON_PATHS = 16;
export const MAX_PATH_LENGTH = 2000;

/** Longest language tag, in characters. */
export const MAX_LANGUAGE_LENGTH = 35;

/** Shortest time an item stays in the slideshow, in ms. */
export const MIN_SLIDESHOW_INTERVAL = 1000;

/** Thumbnail buttons on each side of the current one. */
export const THUMBNAIL_WINDOW = 30;

/** Below this height of the viewport the thumbnail row starts hidden, in px. */
export const THUMBNAILS_MIN_HEIGHT = 480;

/** Longest wait for the closing animation, in ms. */
export const CLOSE_TIMEOUT = 1000;

/** How far one press moves a zoomed image, in CSS pixels. */
export const PAN_STEP = 80;

/** How fast the wheel and a pinch on a trackpad zoom, for each pixel. */
export const WHEEL_ZOOM_RATE = 0.002;
export const PINCH_ZOOM_RATE = 0.01;

/** Two fingers that are closer when they land start no pinch, in CSS pixels. */
export const PINCH_MIN_DISTANCE = 10;

/** How far a pointer moves on a zoomed image until it is no press, in CSS pixels. */
export const PAN_SLOP = 5;

/** A finger that is longer on the image, in ms, or moves further, is no tap. */
export const TAP_MAX_MS = 300;
export const TAP_SLOP = 10;
/** Two taps with more time or more way between them are no pair. */
export const DOUBLE_TAP_MS = 300;
export const DOUBLE_TAP_DISTANCE = 30;

/** How far a finger goes until it is clear whose drag it is, in CSS pixels. */
export const DISMISS_SLOP = 10;
/** The part of the stage height after which a pull down closes. */
export const DISMISS_PART = 0.25;
/** A pull that is shorter closes when it is this fast, in CSS pixels and ms. */
export const DISMISS_FLICK_SPEED = 0.5;
export const DISMISS_FLICK_DISTANCE = 40;

/** A pan that ends faster than this goes on, in CSS pixels for each ms. */
export const GLIDE_MIN_SPEED = 0.3;
/** What is left of its speed after each frame of a sixtieth of a second. */
export const GLIDE_FRICTION = 0.95;

/** Quiet time that ends a zoom with the wheel or a trackpad, in ms. */
export const ZOOM_SETTLE_DELAY = 150;

/** Quiet time before a text goes into the live region, in ms. */
export const ANNOUNCE_DELAY = 150;

/** Time before the loading indicator shows, in ms. */
export const LOADER_DELAY = 300;
