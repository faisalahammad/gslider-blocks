import { z } from 'zod';
export declare const getBlockSchemaInputZod: z.ZodObject<{
    blockSlug: z.ZodEnum<{
        base: "base";
        "before-after": "before-after";
        "flexi-content": "flexi-content";
        "flexi-content-item": "flexi-content-item";
        "image-slider": "image-slider";
        "logo-carousel": "logo-carousel";
        "news-ticker": "news-ticker";
        "post-carousel": "post-carousel";
        "product-carousel": "product-carousel";
        testimonial: "testimonial";
    }>;
}, z.core.$strip>;
export declare const getBlockSchemaToolDefinition: {
    name: string;
    description: string;
    inputSchema: {
        type: string;
        properties: {
            blockSlug: {
                type: string;
                enum: readonly ["image-slider", "testimonial", "logo-carousel", "flexi-content", "flexi-content-item", "post-carousel", "news-ticker", "product-carousel", "before-after", "base"];
                description: string;
            };
        };
        required: string[];
    };
};
/**
 * Handles the gslider_get_block_schema MCP tool request.
 *
 * Returns raw schema payload directly without wrapper noise.
 * Returns { isError: true } on validation or lookup errors so callers receive clear diagnostics.
 * @param args
 */
export declare function handleGetBlockSchema(args: unknown): Promise<{
    isError: boolean;
    content: {
        type: string;
        text: string;
    }[];
} | {
    isError?: undefined;
    content: {
        type: string;
        text: string;
    }[];
}>;
//# sourceMappingURL=get-schema.d.ts.map