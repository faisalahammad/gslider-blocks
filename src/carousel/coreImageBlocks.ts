/**
 * Reads the image blocks of WordPress (Image, Gallery and Cover) for a block
 * that can be made from them.
 */

/** Attributes the checks below read. */
interface CoreBlockAttributes {
	url?: string;
	/** Of a Cover block: `image` or `video`. An old one has none. */
	backgroundType?: string;
	metadata?: { bindings?: unknown };
}

/**
 * Convert rich text (HTML markup) to plain text, for a caption that is stored
 * and printed as a plain string. The result is not trimmed.
 *
 * @param value Caption or heading of a core block.
 * @return Plain text without HTML tags or entities.
 */
export const toPlainText = ( value: unknown ) => {
	if ( ! value ) {
		return '';
	}
	const doc = new window.DOMParser().parseFromString(
		String( value ),
		'text/html'
	);
	return doc.body.textContent || '';
};

/**
 * Start a list of item IDs.
 *
 * Every entry needs a distinct positive ID: the editor uses it for React keys
 * and per-item actions, while WP_Query absint() turns negative IDs into real
 * post IDs inside MediaUpload. Start fallback IDs from Date.now() so they
 * stay unique without colliding with WordPress attachment IDs.
 *
 * @return Takes the attachment ID of the next item. Returns it, or a made up
 *         number when it is missing, not positive or in use.
 */
export const createItemIds = () => {
	const usedIds = new Set< number >();
	let nextFallbackId = Date.now();

	return ( attachmentId?: number ) => {
		let id = attachmentId!;
		if ( ! Number.isInteger( id ) || id <= 0 || usedIds.has( id ) ) {
			while ( usedIds.has( nextFallbackId ) ) {
				nextFallbackId++;
			}
			id = nextFallbackId++;
		}
		usedIds.add( id );
		return id;
	};
};

/**
 * Whether a block takes an attribute from somewhere else (Block Bindings). A
 * copy of its attributes would lose that.
 *
 * @param attributes Attributes of the block.
 * @return True when any attribute is bound.
 */
export const hasBindings = ( attributes?: CoreBlockAttributes ) => {
	const bindings = attributes?.metadata?.bindings;
	return (
		!! bindings &&
		typeof bindings === 'object' &&
		Object.keys( bindings ).length > 0
	);
};

/**
 * Whether a Cover block has an image of its own. A video has a `url` too.
 *
 * @param attributes Attributes of the Cover block.
 * @return True for an image background with a file.
 */
export const isImageCover = ( attributes?: CoreBlockAttributes ) =>
	!! attributes?.url &&
	( ! attributes.backgroundType || attributes.backgroundType === 'image' );

/**
 * Whether a file is still on its way to the media library. Its address works in
 * this browser tab only.
 *
 * @param url Address of the image.
 * @return True for a `blob:` URL.
 */
export const isUploading = ( url?: string ) => !! url?.startsWith( 'blob:' );
