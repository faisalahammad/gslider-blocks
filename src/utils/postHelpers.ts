/* eslint-disable @typescript-eslint/no-unused-vars, jsdoc/require-param-type */
import { __, _n, sprintf } from '@wordpress/i18n';
import { dateI18n, getSettings } from '@wordpress/date';
import type { Device, Responsive } from './types';

interface Term {
	id: number;
	name: string;
	slug: string;
	taxonomy: string;
}

interface Media {
	source_url: string;
	media_details?: { sizes?: Record< string, { source_url: string } > };
}

interface Author {
	name?: string;
	slug?: string;
	/** By size in pixels. Missing when the site shows no avatars. */
	avatar_urls?: Record< number, string >;
}

/** What the preview reads of a post record with embedded media and terms. */
export interface PostRecord {
	id: number;
	date?: string;
	/** Without a time zone. */
	date_gmt?: string;
	title?: { rendered?: string };
	excerpt?: { rendered?: string };
	/** `raw` is only in an answer for the editor. */
	content?: { raw?: string; rendered?: string };
	comments_count?: number;
	comment_count?: number;
	_embedded?: {
		'wp:featuredmedia'?: Media[];
		/** One list per taxonomy. */
		'wp:term'?: Term[][];
		author?: Author[];
		replies?: unknown[][];
	};
}

type MaybePost = PostRecord | null | undefined;

interface ExcerptOptions {
	enablePostExcerptLimit?: boolean;
	postExcerptLimitType?: string;
	postExcerptLimit?: Responsive< string | number >;
	postExcerptLimitSuffix?: string;
	postExcerptSource?: string;
	deviceType?: Device;
}

/**
 * Safely extract plain text from HTML or decode HTML entities via DOMParser.
 *
 * @param text Raw text or HTML markup.
 * @return Plain text content.
 */
const extractPlainTextFromHtml = ( text: string | undefined ) => {
	if ( ! text ) {
		return '';
	}
	const rawText = String( text );
	if (
		typeof window === 'undefined' ||
		typeof window.DOMParser !== 'function'
	) {
		return rawText.replace( /<[^>]*>/g, '' );
	}
	const doc = new window.DOMParser().parseFromString( rawText, 'text/html' );
	return doc?.body?.textContent || '';
};

/**
 * Decode HTML entities in text (e.g. converting &amp; to &)
 *
 * @param text Raw text string with HTML entities.
 * @return Decoded plain text string.
 */
export const decodeHtmlEntities = ( text: string | undefined ) => {
	return extractPlainTextFromHtml( text );
};

/**
 * Get featured image URL from embedded post REST API data, supporting fallback sizes.
 *
 * @param post          Embedded post record from WP REST API.
 * @param preferredSize Preferred image size slug (default 'medium_large').
 * @return Featured image URL or null if not found.
 */
export const getFeaturedImageUrl = (
	post: MaybePost,
	preferredSize = 'medium_large'
) => {
	if (
		post?._embedded &&
		post._embedded[ 'wp:featuredmedia' ] &&
		post._embedded[ 'wp:featuredmedia' ][ 0 ]
	) {
		const media = post._embedded[ 'wp:featuredmedia' ][ 0 ];

		if ( media.media_details && media.media_details.sizes ) {
			const sizes = media.media_details.sizes;
			if ( sizes[ preferredSize ] ) {
				return sizes[ preferredSize ].source_url;
			}
			// Fallbacks
			if ( sizes.large ) {
				return sizes.large.source_url;
			}
			if ( sizes.full ) {
				return sizes.full.source_url;
			}
		}
		return media.source_url;
	}
	return null;
};

/**
 * Get categories array from embedded post REST API data.
 *
 * @param post Embedded post record from WP REST API.
 * @return List of category term objects.
 */
export const getPostCategories = ( post: MaybePost ) => {
	if (
		post?._embedded &&
		post._embedded[ 'wp:term' ] &&
		post._embedded[ 'wp:term' ][ 0 ]
	) {
		return post._embedded[ 'wp:term' ][ 0 ].filter(
			( term ) => term.taxonomy === 'category'
		);
	}
	return [];
};

/**
 * Get cleaned excerpt text from post, stripping HTML and limiting by word count.
 *
 * @param post      Embedded post record from WP REST API.
 * @param wordLimit Maximum number of words to return.
 * @param options
 * @return Truncated plain excerpt text.
 */
export const getExcerpt = (
	post: MaybePost,
	wordLimit: string | number = 20,
	options: ExcerptOptions = {}
) => {
	if ( typeof options !== 'object' || options === null ) {
		options = {};
	}

	const {
		enablePostExcerptLimit = options.enablePostExcerptLimit !== undefined
			? options.enablePostExcerptLimit
			: true,
		postExcerptLimitType = 'words',
		postExcerptLimit = {
			Desktop: String( wordLimit ),
			Tablet: String( wordLimit ),
			Mobile: String( wordLimit ),
		},
		postExcerptLimitSuffix = '...',
		postExcerptSource = 'auto',
		deviceType = 'Desktop',
	} = options;

	let text = '';
	if ( postExcerptSource === 'excerpt' ) {
		text = post?.excerpt?.rendered || '';
	} else if ( postExcerptSource === 'content' ) {
		text = post?.content?.rendered || '';
	} else {
		text = post?.excerpt?.rendered || post?.content?.rendered || '';
	}

	if ( ! text ) {
		return '';
	}

	text = extractPlainTextFromHtml( text ).trim();

	if ( options.enablePostExcerptLimit === false ) {
		return text;
	}

	let limitValue = parseInt(
		( postExcerptLimit?.[ deviceType ] || wordLimit ) as string,
		10
	);
	if ( isNaN( limitValue ) || limitValue <= 0 ) {
		limitValue = parseInt( wordLimit as string, 10 ) || 20;
	}

	if ( postExcerptLimitType === 'characters' ) {
		if ( text.length > limitValue ) {
			return text.substring( 0, limitValue ) + postExcerptLimitSuffix;
		}
		return text;
	}
	const words = text.split( /\s+/ );
	if ( words.length > limitValue ) {
		return (
			words.slice( 0, limitValue ).join( ' ' ) + postExcerptLimitSuffix
		);
	}
	return text;
};

/**
 * Get author display name from embedded post REST API data.
 *
 * @param post Embedded post record from WP REST API.
 * @return Author name.
 */
export const getAuthorName = ( post: MaybePost ) => {
	if (
		post?._embedded &&
		post._embedded.author &&
		post._embedded.author[ 0 ]
	) {
		return (
			post._embedded.author[ 0 ].name ||
			post._embedded.author[ 0 ].slug ||
			''
		);
	}
	return '';
};

/**
 * Whether the site shows avatars at all (Settings > Discussion). With the
 * setting off, the REST API leaves `avatar_urls` out of the author.
 *
 * @param post Embedded post record from WP REST API.
 * @return False when the site has avatars turned off.
 */
export const areAvatarsEnabled = ( post: MaybePost ) => {
	const author = post?._embedded?.author?.[ 0 ];
	return ! author || !! author.avatar_urls;
};

/**
 * Get author avatar URL from embedded post REST API data.
 * WordPress REST API provides avatar_urls with sizes: 24, 48, 96.
 *
 * @param post          Embedded post record from WP REST API.
 * @param preferredSize Preferred avatar size (24, 48, or 96). Default 96.
 * @return Avatar image URL or empty string if not available.
 */
export const getAuthorAvatarUrl = ( post: MaybePost, preferredSize = 96 ) => {
	if (
		post?._embedded &&
		post._embedded.author &&
		post._embedded.author[ 0 ]
	) {
		const author = post._embedded.author[ 0 ];
		if ( author.avatar_urls ) {
			// Try preferred size, then fallback to largest available
			return (
				author.avatar_urls[ preferredSize ] ||
				author.avatar_urls[ 96 ] ||
				author.avatar_urls[ 48 ] ||
				author.avatar_urls[ 24 ] ||
				''
			);
		}
	}
	return '';
};

/**
 * Get formatted post date using localized date string.
 *
 * @param post    Post record.
 * @param locale  Locale string (default 'en-US').
 * @param options DateTimeFormat options.
 * @return Formatted date string.
 */
export const getFormattedDate = (
	post: MaybePost,
	locale = 'en-US',
	options: Intl.DateTimeFormatOptions = {
		year: 'numeric',
		month: 'short',
		day: 'numeric',
	}
) => {
	if ( ! post?.date ) {
		return '';
	}
	const date = new Date( post.date );
	return date.toLocaleDateString( locale, options );
};

/**
 * Get the post date in the site's date format (Settings → General), which is
 * what `get_the_date()` prints on the frontend.
 *
 * @param post Post record.
 * @return Formatted date string.
 */
export const getSiteFormattedDate = ( post: MaybePost ) => {
	if ( ! post?.date ) {
		return '';
	}
	return dateI18n( getSettings().formats.date, post.date );
};

/**
 * Get tags array from embedded post REST API data.
 *
 * @param post Embedded post record from WP REST API.
 * @return List of tag term objects.
 */
export const getPostTags = ( post: MaybePost ) => {
	if (
		post?._embedded &&
		post._embedded[ 'wp:term' ] &&
		post._embedded[ 'wp:term' ][ 1 ]
	) {
		return post._embedded[ 'wp:term' ][ 1 ].filter(
			( term ) => term.taxonomy === 'post_tag'
		);
	}
	return [];
};

/**
 * Calculates estimated reading time in minutes for standard Latin and CJK text.
 *
 * @param content        Raw HTML or plain text content.
 * @param wordsPerMinute Reading speed in words per minute (default 200).
 * @return Estimated reading minutes (minimum 1).
 */
export const calculateReadingTime = (
	content: string | undefined,
	wordsPerMinute = 200
) => {
	if ( ! content ) {
		return 1;
	}
	const plainText = extractPlainTextFromHtml( content ).trim();
	if ( ! plainText ) {
		return 1;
	}
	// Multi-byte character counting for CJK scripts (Chinese Hanzi/Kanji, Japanese Kana, Korean Hangul)
	const cjkPattern =
		/[\u4e00-\u9fa5\u3040-\u309f\u30a0-\u30ff\uac00-\ud7af\u1100-\u11ff\u3130-\u318f]/g;
	const cjkMatches = plainText.match( cjkPattern );
	const cjkCharCount = cjkMatches ? cjkMatches.length : 0;

	const nonCjkText = plainText.replace( cjkPattern, ' ' );
	const words = nonCjkText.split( /\s+/ ).filter( Boolean );
	const wordCount = words.length;

	const cjkWpm = 500;
	const cjkTime = cjkCharCount / cjkWpm;
	const latinTime = wordCount / Math.max( 1, wordsPerMinute );
	const totalTime = cjkTime + latinTime;

	return Math.max( 1, Math.ceil( totalTime ) );
};

/**
 * Returns human-friendly relative time difference string (e.g. "2 hours ago").
 *
 * @param dateString ISO or date string parseable by Date constructor.
 * @return Human-friendly relative date string.
 */
export const getRelativeDate = ( dateString: string | undefined ) => {
	if ( ! dateString ) {
		return '';
	}
	const date = new Date( dateString );
	if ( Number.isNaN( date.getTime() ) ) {
		return '';
	}
	const now = new Date();
	const diffInSeconds = Math.max(
		0,
		Math.floor( ( now.getTime() - date.getTime() ) / 1000 )
	);

	if ( diffInSeconds < 60 ) {
		return __( 'just now', 'gslider-blocks' );
	}
	const diffInMinutes = Math.floor( diffInSeconds / 60 );
	if ( diffInMinutes < 60 ) {
		return sprintf(
			/* translators: %d: Number of minutes */
			_n( '%d min ago', '%d mins ago', diffInMinutes, 'gslider-blocks' ),
			diffInMinutes
		);
	}
	const diffInHours = Math.floor( diffInMinutes / 60 );
	if ( diffInHours < 24 ) {
		return sprintf(
			/* translators: %d: Number of hours */
			_n( '%d hour ago', '%d hours ago', diffInHours, 'gslider-blocks' ),
			diffInHours
		);
	}
	const diffInDays = Math.floor( diffInHours / 24 );
	if ( diffInDays < 30 ) {
		return sprintf(
			/* translators: %d: Number of days */
			_n( '%d day ago', '%d days ago', diffInDays, 'gslider-blocks' ),
			diffInDays
		);
	}
	const diffInMonths = Math.floor( diffInDays / 30 );
	if ( diffInMonths < 12 ) {
		return sprintf(
			/* translators: %d: Number of months */
			_n(
				'%d month ago',
				'%d months ago',
				diffInMonths,
				'gslider-blocks'
			),
			diffInMonths
		);
	}
	const diffInYears = Math.max( 1, Math.floor( diffInDays / 365 ) );
	return sprintf(
		/* translators: %d: Number of years */
		_n( '%d year ago', '%d years ago', diffInYears, 'gslider-blocks' ),
		diffInYears
	);
};

/**
 * Safely extracts comment count integer from embedded post object.
 *
 * @param post Post REST API entity.
 * @return Total comment count.
 */
export const getCommentCount = ( post: MaybePost ) => {
	if ( typeof post?.comments_count === 'number' ) {
		return post.comments_count;
	}
	if ( typeof post?.comment_count === 'number' ) {
		return post.comment_count;
	}
	if (
		post?._embedded &&
		Array.isArray( post._embedded.replies ) &&
		Array.isArray( post._embedded.replies[ 0 ] )
	) {
		return post._embedded.replies[ 0 ].length;
	}
	return 0;
};
