/**
 * Captions for a video file that embedVideo.ts puts into a slide.
 *
 * The box of the video names a WebVTT file in `data-captions-src`, and
 * optionally its language and its name in `data-captions-lang` and
 * `data-captions-label`. The player gets it as a track that the visitor
 * switches on in the menu of the browser.
 */

const FILE_URL = /^https?:\/\/[^\s"'<>]+$/i;

/**
 * Whether an address is one of a WebVTT file. What a block saves depends on it
 * and is frozen in posts.
 *
 * @param value Address.
 * @return True for an absolute address of such a file.
 */
export const isCaptionsUrl = ( value: unknown ): value is string => {
	if ( typeof value !== 'string' || ! FILE_URL.test( value ) ) {
		return false;
	}
	try {
		return /\.vtt$/i.test( new URL( value ).pathname );
	} catch ( error ) {
		return false;
	}
};

/**
 * The captions that a video box names.
 *
 * @param box Video box.
 * @return Fields of a `<track>`, or null without a file that can be used.
 */
export const captionsOf = ( box: Element ) => {
	const src = box.getAttribute( 'data-captions-src' );
	return isCaptionsUrl( src )
		? {
				src,
				srclang: box.getAttribute( 'data-captions-lang' ) || undefined,
				label: box.getAttribute( 'data-captions-label' ) || undefined,
		  }
		: null;
};

/**
 * Put captions at the top of their video, for a video with a text over its
 * lower end. A cue that has its own place in the file keeps it. No stylesheet
 * can move captions in every browser.
 *
 * @param track     Track of the video. Its file may still have to load.
 * @param getOffset How far below the top they start, in percent of the height
 *                  of the video. Asked when they are moved.
 */
export const putCaptionsAtTop = (
	track: HTMLTrackElement,
	getOffset: () => number = () => 0
) => {
	const move = () => {
		const offset = getOffset();
		for ( const cue of [ ...( track.track.cues ?? [] ) ] as VTTCue[] ) {
			if ( cue.line === 'auto' ) {
				// Without this the number would count lines of text.
				if ( offset ) {
					cue.snapToLines = false;
				}
				cue.line = offset;
			}
		}
	};
	move();
	track.addEventListener( 'load', move );
};

const scopes = new Set< string >();

/**
 * Give the players in one kind of block wrapper their captions, once for each
 * selector. The listener is on the document, so a player need not exist
 * beforehand.
 *
 * @param scope Selector of the block wrapper.
 */
export const initVideoCaptions = ( scope: string ) => {
	if ( scopes.has( scope ) ) {
		return;
	}
	scopes.add( scope );

	// The event does not bubble, but the document sees it on its way down.
	document.addEventListener(
		'loadstart',
		( { target } ) => {
			if (
				! ( target instanceof HTMLVideoElement ) ||
				target.querySelector( 'track' )
			) {
				return;
			}
			const box = target.closest(
				`${ scope } .gslider-embed-video[data-captions-src]`
			);
			const captions = box && captionsOf( box );
			if ( ! captions ) {
				return;
			}
			const track = document.createElement( 'track' );
			track.kind = 'captions';
			track.src = captions.src;
			if ( captions.srclang ) {
				track.srclang = captions.srclang;
			}
			if ( captions.label ) {
				track.label = captions.label;
			}
			target.append( track );
		},
		true
	);
};
