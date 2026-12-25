/** The three windows of the journey. A phone and a tablet are a small desktop. */
export const VIEWPORTS = {
	phone: { viewport: { width: 360, height: 740 }, hasTouch: true },
	tablet: { viewport: { width: 768, height: 1024 }, hasTouch: true },
	desktop: { viewport: { width: 1280, height: 900 }, hasTouch: false },
} as const;
