/**
 * The alternative text of an image in a slide.
 *
 * What it returns is stored in posts. A change of the rules changes saved
 * markup, so it needs a deprecated version in every static block that uses it.
 */

interface ImageAlt {
	alt?: string;
	/** The image says nothing that a visitor has to know. */
	decorative?: boolean;
	/** The image is all there is in a link, and a link needs a name. */
	linked: boolean;
	/** Printed when there is no text. */
	fallback: string;
}

/**
 * @param image            What is known about the image.
 * @param image.alt        Its alternative text.
 * @param image.decorative Whether it is decorative.
 * @param image.linked     Whether it is the only content of a link.
 * @param image.fallback   Text for an image without one.
 * @return Value of the alt attribute, empty for a decorative image.
 */
export const resolveAlt = ( {
	alt,
	decorative,
	linked,
	fallback,
}: ImageAlt ) => ( decorative && ! linked ? '' : alt || fallback );
