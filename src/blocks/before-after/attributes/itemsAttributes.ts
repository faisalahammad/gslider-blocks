/**
 * The comparisons of the block. Saved blocks and PHP read the keys of an item
 * by name, so a key is never renamed. A key that holds formatted text ends in
 * `Html`; every other text key is plain text.
 */
const itemsAttributes = {
	items: {
		type: 'array',
		/** In a locked pattern the author can still change the images. */
		role: 'content',
		default: [],
		items: {
			type: 'object',
			properties: {
				/** A short random string that never changes */
				id: { type: 'string' },
				/** 0 without an attachment */
				beforeId: { type: 'number' },
				beforeUrl: { type: 'string' },
				/** Empty shows the text of the media library */
				beforeAlt: { type: 'string' },
				/** The part that stays in view: `{ x, y }` in percent of the image */
				beforeFocus: { type: 'object' },
				/** Who made the image, or where it is from */
				beforeCredit: { type: 'string' },
				/** A video file. Shows once both sides have one; the image is its poster */
				beforeVideoUrl: { type: 'string' },
				/** The type `three` shows a third image between the two */
				middleId: { type: 'number' },
				middleUrl: { type: 'string' },
				middleAlt: { type: 'string' },
				middleFocus: { type: 'object' },
				middleCredit: { type: 'string' },
				afterId: { type: 'number' },
				afterUrl: { type: 'string' },
				afterAlt: { type: 'string' },
				afterFocus: { type: 'object' },
				afterCredit: { type: 'string' },
				afterVideoUrl: { type: 'string' },
				/** Can hold a link, bold and italic text */
				captionHtml: { type: 'string' },
				/** The short line above the title */
				eyebrow: { type: 'string' },
				title: { type: 'string' },
				/** Can hold the same tags as the caption */
				textHtml: { type: 'string' },
				/** A list of `{ label, value }`, such as Duration and 2 weeks */
				details: { type: 'array' },
				buttonText: { type: 'string' },
				/** A site, `tel:`, `mailto:` or `#place`. Without an address there is no button */
				buttonUrl: { type: 'string' },
				buttonNewTab: { type: 'boolean' },
				buttonNofollow: { type: 'boolean' },
				buttonSponsored: { type: 'boolean' },
				/** Names, for the filter over a grid */
				categories: { type: 'array' },
			},
		},
	},
};

export default itemsAttributes;
