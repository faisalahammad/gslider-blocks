import type { BlockDetail } from './registry.js';
type Attributes = Record<string, unknown>;
/**
 * Returns whether a value has the declared attribute type.
 * @param type
 * @param value
 */
export declare function typeMatches(type: string, value: unknown): boolean;
/**
 * Returns why a URL is refused, or null where it is safe.
 *
 * A URL without a scheme is relative and safe. The scheme is read as a browser
 * reads it: character references are decoded, because the block serializer keeps
 * them, and control characters and spaces are dropped.
 * @param value
 * @param isLink Whether a reader follows the URL, so `mailto:` and `tel:` fit.
 */
export declare function urlFault(value: string, isLink?: boolean): string | null;
/**
 * Returns why a colour is refused, or null where it is one.
 * @param value
 * @param isGradient Whether the field also takes a gradient.
 */
export declare function colorFault(value: string, isGradient?: boolean): string | null;
/**
 * Returns the faults of the HTML in a text field or in saved markup: a link or
 * source with an unsafe URL, an event handler, or an element that can run code
 * or restyle the page.
 * @param html
 */
export declare function htmlFaults(html: string): string[];
/**
 * Returns the faults of every value in one attribute map: per-device objects,
 * URLs, colours, HTML in text, and text that would end its CSS declaration.
 * @param schema
 * @param attributes The attributes that are set, without the defaults.
 * @param styling    Writes the block's CSS for these attributes.
 */
export declare function attributeValueFaults(schema: BlockDetail, attributes: Attributes, styling: (attributes: Attributes) => string): string[];
/**
 * Returns the faults of a block's CSS where a rule is not the block's own: a
 * selector outside the block, or an at-rule other than `@media`.
 * @param blockStyle
 * @param blockId
 */
export declare function styleScopeFaults(blockStyle: string, blockId: string): string[];
export {};
//# sourceMappingURL=attribute-checks.d.ts.map