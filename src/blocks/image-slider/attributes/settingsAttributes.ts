const settingsAttributes = {
	/** Start Carousel Settings */
	carouselPerColumn: {
		type: 'object',
		default: {
			Desktop: 1,
			Tablet: 1,
			Mobile: 1,
		},
	},
	/** Rows that slide together, 1 to 3. Read it with `slideRows()`. */
	carouselRows: {
		type: 'object',
		default: {
			Desktop: 1,
			Tablet: 1,
			Mobile: 1,
		},
	},
	/** Slides as wide as their image at the height of the slider. */
	carouselAutoWidth: {
		type: 'object',
		default: {
			Desktop: false,
			Tablet: false,
			Mobile: false,
		},
	},
	carouselPerColumnGap: {
		type: 'object',
		default: {
			Desktop: 0,
			Tablet: 0,
			Mobile: 0,
		},
	},
	slidesPerStep: {
		type: 'object',
		default: {
			Desktop: 1,
			Tablet: 1,
			Mobile: 1,
		},
	},
	speed: {
		type: 'object',
		default: {
			Desktop: 800,
			Tablet: 800,
			Mobile: 800,
		},
	},
	autoplay: {
		type: 'boolean',
		default: false,
	},
	/**
	 * Whether a slider with autoplay has a play/pause button. No default, so a
	 * slider that never had the choice differs from one with the button off.
	 */
	showPlayPause: {
		type: 'boolean',
	},
	/** File of the slide images on the front end. Only PHP reads it. */
	imageSize: {
		type: 'string',
		default: 'full',
	},
	enableLazyLoad: {
		type: 'boolean',
		default: false,
	},
	/** Devices on which the looping videos play. The others show the image. */
	enableBackgroundVideo: {
		type: 'object',
		default: {
			Desktop: true,
			Tablet: true,
			Mobile: true,
		},
	},
	/** Whether visitors who asked their browser to save data get the image. */
	backgroundVideoSaveData: {
		type: 'boolean',
		default: true,
	},
	autoplayDelay: {
		type: 'object',
		default: {
			Desktop: 1000,
			Tablet: 1000,
			Mobile: 1000,
		},
	},
	showAutoplayProgress: {
		type: 'boolean',
		default: false,
	},
	autoplayProgressPosition: {
		type: 'string',
		default: 'bottom',
	},
	autoplayProgressColor: {
		type: 'string',
		default: '#007cba',
	},
	autoplayProgressHeight: {
		type: 'object',
		default: {
			Desktop: 3,
			Tablet: 3,
			Mobile: 3,
		},
	},
	infiniteLoop: {
		type: 'boolean',
		default: true,
	},
	/** Repeats the images where a centred loop has too few of them. */
	fillLoop: {
		type: 'boolean',
		default: false,
	},
	rewind: {
		type: 'boolean',
		default: false,
	},
	centeredSlides: {
		type: 'boolean',
		default: false,
	},
	centerFewSlides: {
		type: 'boolean',
		default: false,
	},
	enableRandomOrder: {
		type: 'boolean',
		default: false,
	},
	allowTouchMove: {
		type: 'boolean',
		default: true,
	},
	freeMode: {
		type: 'boolean',
		default: false,
	},
	pauseOnHover: {
		type: 'boolean',
		default: false,
	},
	stopOnLastSlide: {
		type: 'boolean',
		default: false,
	},
	reverseDirection: {
		type: 'boolean',
		default: false,
	},
	/**
	 * `carousel`, `marquee` for one row that never stops, or `unfold` for one open
	 * picture beside narrow doors.
	 */
	carouselMode: {
		type: 'string',
		default: 'carousel',
	},
	/** Milliseconds for one slide to pass in a marquee. */
	marqueeSpeed: {
		type: 'object',
		default: {
			Desktop: 6000,
			Tablet: 6000,
			Mobile: 6000,
		},
	},
	marqueePauseOnHover: {
		type: 'boolean',
		default: true,
	},
	/** Doors in view in the Unfold layout, 2 to 8. The open one counts. */
	unfoldDoors: {
		type: 'object',
		default: {
			Desktop: 6,
			Tablet: 5,
			Mobile: 6,
		},
	},
	/** Pixels of a closed door, 48 to 160. */
	unfoldClosedSize: {
		type: 'object',
		default: {
			Desktop: 86,
			Tablet: 66,
			Mobile: 58,
		},
	},
	carouselEffect: {
		type: 'string',
		default: 'slide',
	},
	/** Read it with `verticalDevices()`: not every effect can run up and down. */
	carouselDirection: {
		type: 'string',
		default: 'horizontal',
	},
	/** Read it with `verticalDevices()`. */
	carouselVerticalDevices: {
		type: 'object',
		default: {
			Desktop: true,
			Tablet: true,
			Mobile: true,
		},
	},
	/** Height of the whole slider while it is vertical. */
	carouselVerticalHeight: {
		type: 'object',
		default: {
			Desktop: '',
			Tablet: '',
			Mobile: '',
		},
	},
	carouselVerticalHeightUnits: {
		type: 'object',
		default: {
			Desktop: 'px',
			Tablet: 'px',
			Mobile: 'px',
		},
	},
	/** Darkens the cards behind the top one. Only the effect `cards` reads it. */
	cardsSlideShadows: {
		type: 'boolean',
		default: true,
	},
	creativeTransitionStyle: {
		type: 'string',
		default: 'push',
	},
	/** Slow zoom on the active slide: `none`, `in` or `out`. */
	kenBurnsEffect: {
		type: 'string',
		default: 'none',
	},
	/** The larger scale of that zoom. */
	kenBurnsScale: {
		type: 'object',
		default: {
			Desktop: 1.15,
			Tablet: 1.15,
			Mobile: 1.15,
		},
	},
	/**
	 * How the title and the button of a slide come in: `none`, `rise`, `lift`,
	 * `focus`, `gather`, `side` or `turn`.
	 */
	textEntrance: {
		type: 'string',
		default: 'none',
	},
	/** `slow`, `normal` or `fast`. */
	textEntranceSpeed: {
		type: 'string',
		default: 'normal',
	},
	mousewheelControl: {
		type: 'boolean',
		default: false,
	},
	keyboardNavigation: {
		type: 'boolean',
		default: false,
	},
	enableHashNavigation: {
		type: 'boolean',
		default: false,
	},
	paginationType: {
		type: 'string',
		default: 'bullets',
	},
	dynamicBullets: {
		type: 'boolean',
		default: false,
	},
	/** End Carousel Settings */

	showCaption: {
		type: 'object',
		default: {
			Desktop: false,
			Tablet: false,
			Mobile: false,
		},
	},

	/** Start Show/Hide Elements */
	paginationPositionType: {
		type: 'string',
		default: 'outside',
	},
	showNavigation: {
		type: 'object',
		default: {
			Desktop: true,
			Tablet: true,
			Mobile: true,
		},
	},
	showPagination: {
		type: 'object',
		default: {
			Desktop: true,
			Tablet: true,
			Mobile: true,
		},
	},
	/** End Show/Hide Elements */
};

export default settingsAttributes;
