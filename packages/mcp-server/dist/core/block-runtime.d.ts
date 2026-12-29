import { type BlockDetail } from './registry.js';
export interface BundledBlock {
    meta: {
        name: string;
        title?: string;
        [key: string]: unknown;
    };
    attributes: Record<string, {
        type?: string;
        default?: unknown;
    }>;
    save: (props: {
        attributes: Record<string, unknown>;
    }) => unknown;
    styling: (attributes: Record<string, unknown>) => string;
    deprecated: unknown[];
    /** Only Before/After: takes out of a caption what the page would not print. */
    cleanCaption?: (html: string) => string;
    /** Presets the block's picker offers: `{ value, attributes: [ { label, value } ] }`. */
    presets?: Array<{
        isDefault?: boolean;
        value?: string;
        attributes?: Array<{
            label?: string;
            value?: unknown;
        }>;
    }>;
}
interface BlocksApi {
    registerBlockType: (name: string, settings: Record<string, unknown>) => unknown;
    createBlock: (name: string, attributes: Record<string, unknown>, innerBlocks?: unknown[]) => {
        innerBlocks?: unknown[];
    };
    serialize: (blocks: unknown[]) => string;
    parse: (markup: string) => Array<{
        name: string;
        attributes: Record<string, unknown>;
        innerBlocks?: unknown[];
    }>;
    validateBlock: (block: unknown) => unknown;
}
interface IconShape {
    width: number;
    height: number;
    path: string;
}
/**
 * The editor's icon library, as `bundle-icons.js` writes it. It is read the
 * first time a block prints an icon.
 */
export declare function iconLibrary(): Record<string, {
    svg: {
        solid: IconShape;
    };
}>;
/**
 * The markup a dynamic block stores for an icon, as the editor writes it
 * (src/utils/generateSvgIcon.ts).
 * @param name Name of an icon in the library.
 */
export declare function storedIconMarkup(name: string): string;
/**
 * @wordpress/block-editor reads `window` as soon as it loads. The block
 * bundles require it, so the window has to exist before the first require.
 */
export declare function ensureDom(): void;
export declare function loadBundledBlock(slug: string): BundledBlock;
export declare function attributeDefaults(attributes: BundledBlock['attributes']): Record<string, unknown>;
/**
 * Registers the core blocks a Flexi slide may contain, using the save
 * functions bundled from @wordpress/block-library. Only those saves are
 * loaded, so the server does not start the whole block library.
 */
export declare function registerCoreBlocksOnce(): void;
export declare function wordpressBlocks(): BlocksApi;
/**
 * Registers the block with its real attributes, save, and deprecated, once.
 * @param slug
 */
export declare function prepareBlock(slug: string): {
    blocks: BlocksApi;
    bundled: BundledBlock;
    schema: BlockDetail;
};
/**
 * Returns the validation issues of a block and of every block nested in it.
 *
 * `validateBlock` checks one block against its own save output, so a tampered
 * or invalid inner block is only found by walking the tree.
 *
 * @param api               Blocks API used to validate each block.
 * @param api.validateBlock Validates one block against its save output.
 * @param block             Block to validate, together with its inner blocks.
 * @param path              Location of the block in the tree, used to prefix each issue.
 * @return The issues of the block and of all nested blocks.
 */
export declare function validationIssues(api: {
    validateBlock: (block: unknown) => unknown;
}, block: unknown, path?: string): unknown[];
export declare function validationOf(raw: unknown): {
    isValid: boolean;
    issues: unknown[];
};
export {};
//# sourceMappingURL=block-runtime.d.ts.map