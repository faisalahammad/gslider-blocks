/**
 * The `rel` of a link in saved markup.
 *
 * The result is stored in posts. A change to the rule makes saved blocks
 * invalid, so it needs a deprecation entry in every static block that calls it.
 */

interface LinkFlags {
	newTab?: boolean;
	nofollow?: boolean;
	sponsored?: boolean;
}

/**
 * Build the `rel` of a link.
 *
 * @param flags           What the author chose.
 * @param flags.newTab    Whether the link opens in a new tab.
 * @param flags.nofollow  Whether search engines should not follow it.
 * @param flags.sponsored Whether it is an advertisement.
 * @return The value, or undefined when there is nothing to say.
 */
const linkRel = ( { newTab, nofollow, sponsored }: LinkFlags ) =>
	[
		nofollow && 'nofollow',
		sponsored && 'sponsored',
		newTab && 'noopener noreferrer',
	]
		.filter( Boolean )
		.join( ' ' ) || undefined;

export default linkRel;
