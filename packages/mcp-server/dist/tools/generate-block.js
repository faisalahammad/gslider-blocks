import { randomBytes } from 'crypto';
import { z } from 'zod';
import { BLOCK_ID_PREFIX } from '../core/registry.js';
import { attributeDefaults, iconLibrary, loadBundledBlock, prepareBlock, registerCoreBlocksOnce, storedIconMarkup, validationIssues, } from '../core/block-runtime.js';
import { commentAttributes } from '../core/markup.js';
import { attributeValueFaults, htmlFaults, styleScopeFaults, typeMatches, } from '../core/attribute-checks.js';
export const GENERATABLE_SLUGS = [
    'base',
    'testimonial',
    'image-slider',
    'logo-carousel',
    'flexi-content',
    'post-carousel',
    'news-ticker',
    'product-carousel',
    'before-after',
];
const SLIDE_FIELDS = {
    base: [
        'subTitle',
        'title',
        'description',
        'buttonText',
        'buttonUrl',
        'secondaryButtonText',
        'secondaryButtonUrl',
        'backgroundColor',
        'backgroundImageUrl',
    ],
    testimonial: [
        'testimonialTitle',
        'testimonialText',
        'authorName',
        'authorDesignation',
        'reviewDate',
        'authorImageUrl',
        'authorImageAlt',
        'rating',
    ],
    'image-slider': [
        'url',
        'alt',
        'link',
        'caption',
        'tooltipText',
        'slideHash',
        'videoSource',
        'videoFileUrl',
        'videoFileId',
        'videoPlayback',
        'videoCaptionsUrl',
        'videoCaptionsId',
        'videoCaptionsLang',
        'videoCaptionsLabel',
        'buttonText',
        'buttonLink',
        'buttonTargetLink',
        'buttonNofollow',
        'buttonSponsored',
        'overlayColor',
        'tabletImageUrl',
        'mobileImageUrl',
    ],
    'logo-carousel': ['url', 'alt', 'link', 'caption', 'tooltipText'],
    'flexi-content': ['blocks'],
    'post-carousel': [],
    'news-ticker': [],
    'product-carousel': [],
    'before-after': [
        'beforeUrl',
        'middleUrl',
        'afterUrl',
        'beforeAlt',
        'middleAlt',
        'afterAlt',
        'beforeId',
        'middleId',
        'afterId',
        'beforeFocus',
        'middleFocus',
        'afterFocus',
        'beforeCredit',
        'beforeVideoUrl',
        'middleCredit',
        'afterCredit',
        'afterVideoUrl',
        'captionHtml',
        'eyebrow',
        'title',
        'textHtml',
        'details',
        'buttonText',
        'buttonUrl',
        'buttonNewTab',
        'buttonNofollow',
        'buttonSponsored',
        'categories',
    ],
};
/** Dynamic blocks: the server renders posts from a query, so they take no slides. */
const DYNAMIC_SLUGS = [
    'post-carousel',
    'news-ticker',
    'product-carousel',
];
/** Blocks that take a product source, and get their default preset without one. */
const PRODUCT_SLUGS = ['product-carousel'];
/** Blocks that take a preset. */
const PRESET_SLUGS = [...PRODUCT_SLUGS, 'before-after'];
/** Blocks whose presets have layouts. */
const LAYOUT_SLUGS = ['before-after'];
/**
 * The layout fields a News Ticker has. It shows one line of headlines, so it
 * has no slider mode, columns, gap, loop setting or pagination, and its
 * arrows are on or off for every device.
 */
const TICKER_LAYOUT_FIELDS = [
    'effect',
    'speed',
    'autoplay',
    'autoplayDelay',
    'pauseOnHover',
    'navigation',
];
const RESERVED_ATTRIBUTES = ['blockId', 'blockStyle', 'deviceType'];
const deviceNumber = z.union([
    z.number(),
    z
        .object({
        Desktop: z.number().optional(),
        Tablet: z.number().optional(),
        Mobile: z.number().optional(),
    })
        .strict(),
]);
const deviceBoolean = z.union([
    z.boolean(),
    z
        .object({
        Desktop: z.boolean().optional(),
        Tablet: z.boolean().optional(),
        Mobile: z.boolean().optional(),
    })
        .strict(),
]);
/** The point of an image that stays in view, in percent from its left and top edge. */
const focusSchema = z
    .object({
    x: z.number().int().min(0).max(100),
    y: z.number().int().min(0).max(100),
})
    .strict();
/** One fact of a case, such as Duration and 2 weeks. */
const detailSchema = z
    .object({ label: z.string(), value: z.string() })
    .strict();
const slideSchema = z
    .object({
    subTitle: z.string().optional(),
    title: z.string().optional(),
    description: z.string().optional(),
    buttonText: z.string().optional(),
    buttonUrl: z.string().optional(),
    secondaryButtonText: z.string().optional(),
    secondaryButtonUrl: z.string().optional(),
    backgroundColor: z.string().optional(),
    backgroundImageUrl: z.string().optional(),
    testimonialTitle: z.string().optional(),
    testimonialText: z.string().optional(),
    authorName: z.string().optional(),
    authorDesignation: z.string().optional(),
    reviewDate: z.string().optional(),
    authorImageUrl: z.string().optional(),
    authorImageAlt: z.string().optional(),
    rating: z.number().int().min(0).max(5).optional(),
    url: z.string().optional(),
    alt: z.string().optional(),
    link: z.string().optional(),
    caption: z.string().optional(),
    tooltipText: z.string().optional(),
    slideHash: z.string().optional(),
    videoSource: z.enum(['file']).optional(),
    videoFileUrl: z.string().optional(),
    videoFileId: z.number().int().positive().optional(),
    videoPlayback: z.enum(['background']).optional(),
    videoCaptionsUrl: z.string().optional(),
    videoCaptionsId: z.number().int().positive().optional(),
    videoCaptionsLang: z.string().optional(),
    videoCaptionsLabel: z.string().optional(),
    buttonLink: z.string().optional(),
    buttonTargetLink: z.boolean().optional(),
    buttonNofollow: z.boolean().optional(),
    buttonSponsored: z.boolean().optional(),
    overlayColor: z.string().optional(),
    tabletImageUrl: z.string().optional(),
    mobileImageUrl: z.string().optional(),
    beforeUrl: z.string().optional(),
    middleUrl: z.string().optional(),
    afterUrl: z.string().optional(),
    beforeAlt: z.string().optional(),
    middleAlt: z.string().optional(),
    afterAlt: z.string().optional(),
    beforeId: z.number().int().nonnegative().optional(),
    middleId: z.number().int().nonnegative().optional(),
    afterId: z.number().int().nonnegative().optional(),
    beforeFocus: focusSchema.optional(),
    middleFocus: focusSchema.optional(),
    afterFocus: focusSchema.optional(),
    beforeCredit: z.string().optional(),
    beforeVideoUrl: z.string().optional(),
    middleCredit: z.string().optional(),
    afterCredit: z.string().optional(),
    afterVideoUrl: z.string().optional(),
    captionHtml: z.string().optional(),
    eyebrow: z.string().optional(),
    textHtml: z.string().optional(),
    details: z.array(detailSchema).optional(),
    buttonNewTab: z.boolean().optional(),
    categories: z.array(z.string()).optional(),
    blocks: z
        .array(z
        .object({
        type: z.enum([
            'paragraph',
            'heading',
            'image',
            'button',
        ]),
        text: z.string().optional(),
        level: z.number().int().min(1).max(6).optional(),
        url: z.string().optional(),
        alt: z.string().optional(),
    })
        .strict())
        .min(1)
        .optional(),
})
    .strict();
export const generateBlockInputZod = z
    .object({
    blockSlug: z.enum(GENERATABLE_SLUGS),
    slides: z.array(slideSchema).optional(),
    layout: z
        .object({
        mode: z.enum(['slider', 'carousel']).optional(),
        effect: z.string().optional(),
        columns: deviceNumber.optional(),
        gap: deviceNumber.optional(),
        speed: z.number().optional(),
        autoplay: z.boolean().optional(),
        autoplayDelay: z.number().optional(),
        loop: z.boolean().optional(),
        pauseOnHover: z.boolean().optional(),
        navigation: deviceBoolean.optional(),
        pagination: deviceBoolean.optional(),
        paginationType: z.string().optional(),
    })
        .strict()
        .optional(),
    attributes: z.record(z.string(), z.unknown()).optional(),
    preset: z.string().optional(),
    presetLayout: z.string().optional(),
    source: z.string().optional(),
})
    .strict()
    .superRefine((data, ctx) => {
    const blocksOf = {
        preset: PRESET_SLUGS,
        presetLayout: LAYOUT_SLUGS,
        source: PRODUCT_SLUGS,
    };
    for (const key of ['preset', 'presetLayout', 'source']) {
        if (data[key] !== undefined &&
            !blocksOf[key].includes(data.blockSlug)) {
            ctx.addIssue({
                code: 'custom',
                path: [key],
                message: `${key} applies to ${blocksOf[key].join(' and ')} only.`,
            });
        }
    }
    if (data.presetLayout !== undefined &&
        data.preset === undefined &&
        LAYOUT_SLUGS.includes(data.blockSlug)) {
        ctx.addIssue({
            code: 'custom',
            path: ['presetLayout'],
            message: 'presetLayout needs a preset: it chooses one of its layouts.',
        });
    }
    if (DYNAMIC_SLUGS.includes(data.blockSlug)) {
        if (data.slides !== undefined) {
            ctx.addIssue({
                code: 'custom',
                path: ['slides'],
                message: `${data.blockSlug} queries ${data.blockSlug === 'product-carousel'
                    ? 'products'
                    : 'posts'} dynamically via WP_Query; omit slides and configure query and playback options via layout and attributes.`,
            });
        }
        return;
    }
    if (!data.slides || data.slides.length === 0) {
        ctx.addIssue({
            code: 'custom',
            path: ['slides'],
            message: 'slides is required and must contain at least 1 item.',
        });
    }
});
export class GeneratorInputError extends Error {
}
/** Attributes that hold the name of an icon. */
const ICON_ATTRIBUTES = [
    'navigationArrowsIconLeft',
    'navigationArrowsIconRight',
    'quoteIcon',
    'readMoreButtonIcon',
    'cursorFollowerLeftIcon',
    'cursorFollowerRightIcon',
];
/**
 * Checks the picked icons, and returns the markup the dynamic blocks store.
 *
 * A static block prints its icons in save(). A dynamic block keeps the markup
 * of an icon in `<attribute>Html`, which the editor fills when an icon is
 * picked and the server prints. Markup that the caller passed is kept.
 * @param changed  Attributes that differ from the defaults.
 * @param defaults Default attributes of the block.
 */
function iconMarkup(changed, defaults) {
    const markup = {};
    for (const key of ICON_ATTRIBUTES) {
        const name = changed[key];
        if (typeof name !== 'string' || name === '') {
            continue;
        }
        if (!Object.hasOwn(iconLibrary(), name)) {
            throw new GeneratorInputError(`${key}: "${name}" is not in the icon library. Use a Font Awesome name such as "arrow-left", "chevron-right" or "quote-left".`);
        }
        const markupKey = `${key}Html`;
        if (markupKey in defaults && !changed[markupKey]) {
            markup[markupKey] = storedIconMarkup(name);
        }
    }
    return markup;
}
export const generateBlockToolDefinition = {
    name: 'gslider_generate_block',
    description: "Generates paste-ready Gutenberg markup for a GSlider block. The markup is produced by the block's own save function and checked with validateBlock before it is returned. Flexi Content slides are child flexi-content-item blocks; Post Carousel, News Ticker and Product Carousel are dynamic server-rendered blocks (save returns null) configured without slides. Before/After is server-rendered too, and takes one object per comparison in slides, and a preset with a presetLayout. Product Carousel also takes a preset and a product source.",
    inputSchema: {
        type: 'object',
        properties: {
            blockSlug: {
                type: 'string',
                enum: GENERATABLE_SLUGS,
                description: 'Block to generate: base, testimonial, image-slider, logo-carousel, flexi-content, post-carousel, news-ticker, product-carousel, or before-after.',
            },
            slides: {
                type: 'array',
                minItems: 1,
                description: 'One object per slide (required for base, testimonial, image-slider, logo-carousel, flexi-content, before-after; omit for the dynamic post-carousel, news-ticker and product-carousel). Fields must belong to the chosen block. before-after takes one object per comparison: beforeUrl and afterUrl (both required; with attributes.compareType filter only afterUrl), beforeAlt, afterAlt, beforeId, afterId, beforeFocus and afterFocus (x and y from 0 to 100: the part of the image that stays in view when it is cut), beforeCredit and afterCredit (plain text), captionHtml (links, bold and italic text). The content under the comparison: eyebrow, title, textHtml (as captionHtml), details (a list of label and value), buttonText, buttonUrl, buttonNewTab, buttonNofollow, buttonSponsored. categories (a list of names) with attributes.collectionLayout grid and attributes.showCategoryFilter true prints a button for each category. With the attribute compareType three, a middle image shows between the two: middleUrl, middleAlt, middleId, middleFocus, middleCredit. With the types wipe, fade, diagonal and curve, beforeVideoUrl and afterVideoUrl (absolute addresses of video files: mp4, webm, ogg or mov) together show two videos with one play button; the images are their posters and stay required.',
                items: { type: 'object' },
            },
            layout: {
                type: 'object',
                description: 'High-level layout: mode, effect, columns, gap, speed, autoplay, loop, navigation, pagination. news-ticker takes only effect, speed, autoplay, autoplayDelay, pauseOnHover and navigation (one boolean). before-after takes none.',
            },
            attributes: {
                type: 'object',
                description: 'Raw attribute overrides by their real attribute names. These win over layout, the preset and the source; the slide array is not overridable. Unknown names are rejected.',
            },
            preset: {
                type: 'string',
                description: 'product-carousel: a card preset slug (studio, runway, lookbook, big-sale, spec, market, noir, candy, launch, stage, mosaic, journal, ticker). Without one, the default preset is applied. before-after: the name of a preset, such as slider. Without one, no preset is applied. Both are applied as the editor applies them; an unknown name is answered with the list of names.',
            },
            presetLayout: {
                type: 'string',
                description: 'before-after only, together with preset: a layout of that preset, such as classic of slider. Without it, the first layout of the preset counts; an unknown name is answered with the list of layouts.',
            },
            source: {
                type: 'string',
                description: 'product-carousel only: the product source (latest, featured, on_sale, best_selling, top_rated, related, upsells, cross_sells, category, tag, picked). Shorthand for attributes.productSource.',
            },
        },
        required: ['blockSlug'],
    },
};
function toolError(text) {
    return { isError: true, content: [{ type: 'text', text }] };
}
function deviceObject(value, fallback) {
    if (value !== null && typeof value === 'object') {
        return { ...(fallback ?? {}), ...value };
    }
    return { Desktop: value, Tablet: value, Mobile: value };
}
function buildSlide(slug, slide, index, fallback, overrides) {
    const foreign = Object.keys(slide).filter((key) => !SLIDE_FIELDS[slug].includes(key));
    if (foreign.length > 0) {
        throw new GeneratorInputError(`Slide field "${foreign[0]}" is not valid for ${slug}. Valid fields: ${SLIDE_FIELDS[slug].join(', ')}.`);
    }
    if (slug === 'image-slider' || slug === 'logo-carousel') {
        if (!slide.url) {
            throw new GeneratorInputError(`Each ${slug} slide needs a url. The generator does not upload media.`);
        }
        return {
            id: -(index + 1),
            url: slide.url,
            alt: slide.alt ?? '',
            link: slide.link ?? '',
            caption: slide.caption ?? '',
            tooltipText: slide.tooltipText ?? '',
            ...(slide.slideHash && { slideHash: slide.slideHash }),
            ...(slide.videoSource && { videoSource: slide.videoSource }),
            ...(slide.videoFileUrl && { videoFileUrl: slide.videoFileUrl }),
            ...(slide.videoFileId && { videoFileId: slide.videoFileId }),
            ...(slide.videoPlayback && {
                videoPlayback: slide.videoPlayback,
            }),
            ...(slide.videoCaptionsUrl && {
                videoCaptionsUrl: slide.videoCaptionsUrl,
            }),
            ...(slide.videoCaptionsId && {
                videoCaptionsId: slide.videoCaptionsId,
            }),
            ...(slide.videoCaptionsLang && {
                videoCaptionsLang: slide.videoCaptionsLang,
            }),
            ...(slide.videoCaptionsLabel && {
                videoCaptionsLabel: slide.videoCaptionsLabel,
            }),
            ...(slide.buttonText && { buttonText: slide.buttonText }),
            ...(slide.buttonLink && { buttonLink: slide.buttonLink }),
            ...(slide.buttonTargetLink && { buttonTargetLink: true }),
            ...(slide.buttonNofollow && { buttonNofollow: true }),
            ...(slide.buttonSponsored && { buttonSponsored: true }),
            ...(slide.overlayColor && { overlayColor: slide.overlayColor }),
            ...(slide.tabletImageUrl && {
                tabletImageUrl: slide.tabletImageUrl,
            }),
            ...(slide.mobileImageUrl && {
                mobileImageUrl: slide.mobileImageUrl,
            }),
        };
    }
    if (slug === 'before-after') {
        // Its before side is made from the after image.
        const isFilter = overrides.compareType === 'filter';
        if (!slide.afterUrl?.trim() ||
            (!isFilter && !slide.beforeUrl?.trim())) {
            throw new GeneratorInputError(isFilter
                ? 'Each before-after slide of the type filter needs an afterUrl. The generator does not upload media.'
                : 'Each before-after slide needs a beforeUrl and an afterUrl. The generator does not upload media.');
        }
        // As the page and the canvas print it.
        const clean = (html = '') => loadBundledBlock(slug).cleanCaption?.(html) ?? '';
        return {
            id: randomBytes(4).toString('hex'),
            beforeId: slide.beforeId ?? 0,
            beforeUrl: slide.beforeUrl ?? '',
            beforeAlt: slide.beforeAlt ?? '',
            beforeFocus: slide.beforeFocus ?? { x: 50, y: 50 },
            beforeCredit: slide.beforeCredit ?? '',
            beforeVideoUrl: slide.beforeVideoUrl ?? '',
            middleId: slide.middleId ?? 0,
            middleUrl: slide.middleUrl ?? '',
            middleAlt: slide.middleAlt ?? '',
            middleFocus: slide.middleFocus ?? { x: 50, y: 50 },
            middleCredit: slide.middleCredit ?? '',
            afterId: slide.afterId ?? 0,
            afterUrl: slide.afterUrl,
            afterAlt: slide.afterAlt ?? '',
            afterFocus: slide.afterFocus ?? { x: 50, y: 50 },
            afterCredit: slide.afterCredit ?? '',
            afterVideoUrl: slide.afterVideoUrl ?? '',
            captionHtml: clean(slide.captionHtml),
            eyebrow: slide.eyebrow ?? '',
            title: slide.title ?? '',
            textHtml: clean(slide.textHtml),
            details: slide.details ?? [],
            buttonText: slide.buttonText ?? '',
            buttonUrl: slide.buttonUrl ?? '',
            buttonNewTab: slide.buttonNewTab ?? false,
            buttonNofollow: slide.buttonNofollow ?? false,
            buttonSponsored: slide.buttonSponsored ?? false,
            categories: slide.categories ?? [],
        };
    }
    const item = fallback
        ? structuredClone(fallback)
        : {};
    item.id = `item-${index + 1}`;
    const copy = (from, to) => {
        if (slide[from] !== undefined) {
            item[to] = slide[from];
        }
    };
    if (slug === 'base') {
        copy('subTitle', 'subTitle');
        copy('title', 'title');
        copy('description', 'description');
        copy('buttonText', 'primaryButtonText');
        copy('buttonUrl', 'primaryButtonLink');
        if (slide.secondaryButtonText !== undefined ||
            slide.secondaryButtonUrl !== undefined) {
            item.secondaryButtonSwitcher = true;
            copy('secondaryButtonText', 'secondaryButtonText');
            copy('secondaryButtonUrl', 'secondaryButtonLink');
        }
        if (slide.backgroundColor !== undefined) {
            item.normalItemBackgroundType = 'classic';
            item.normalItemClassicColor = slide.backgroundColor;
        }
        if (slide.backgroundImageUrl !== undefined) {
            const current = (item.normalBackgroundImageUrl ?? {});
            item.normalBackgroundImageUrl = {
                ...current,
                Desktop: slide.backgroundImageUrl,
            };
        }
    }
    else {
        copy('testimonialTitle', 'testimonialTitle');
        copy('testimonialText', 'testimonialText');
        copy('authorName', 'authorName');
        copy('authorDesignation', 'authorDesignation');
        // The review date is plain text: encode it the way the editor does
        // (encodeReviewDate in src/blocks/testimonial/review-date.js), so
        // `&`, `<` and `>` render as text, not markup.
        if (slide.reviewDate !== undefined) {
            item.reviewDate = slide.reviewDate
                .replace(/&/g, '&amp;')
                .replace(/</g, '&lt;')
                .replace(/>/g, '&gt;');
        }
        copy('rating', 'ratingNumber');
        if (slide.authorImageUrl !== undefined ||
            slide.authorImageAlt !== undefined) {
            const current = (item.authorImage ?? {});
            item.authorImage = {
                url: slide.authorImageUrl ?? current.url ?? '',
                id: '',
                alt: slide.authorImageAlt ?? current.alt ?? '',
            };
        }
    }
    return item;
}
function coreBlock(blocksApi, inner) {
    if (inner.type === 'paragraph') {
        if (!inner.text) {
            throw new GeneratorInputError('A paragraph needs text.');
        }
        return blocksApi.createBlock('core/paragraph', {
            content: inner.text,
        });
    }
    if (inner.type === 'heading') {
        if (!inner.text) {
            throw new GeneratorInputError('A heading needs text.');
        }
        return blocksApi.createBlock('core/heading', {
            content: inner.text,
            level: inner.level ?? 2,
        });
    }
    if (inner.type === 'image') {
        if (!inner.url) {
            throw new GeneratorInputError('An image needs a url. The generator does not upload media.');
        }
        return blocksApi.createBlock('core/image', {
            url: inner.url,
            alt: inner.alt ?? '',
        });
    }
    if (!inner.text) {
        throw new GeneratorInputError('A button needs text.');
    }
    return blocksApi.createBlock('core/buttons', {}, [
        blocksApi.createBlock('core/button', {
            text: inner.text,
            url: inner.url ?? '',
        }),
    ]);
}
/**
 * A preset's attribute values as the editor's preset picker writes them:
 * the values, the preset slug, and the `*CssStyle` string of each spacing
 * box the preset sets, so the block's styles see the preset's spacing.
 *
 * @param slug         Block slug.
 * @param bundled      Bundled block code, of which only the presets count.
 * @param preset       Preset slug.
 * @param defaults     Attribute defaults.
 * @param presetLayout Layout of the preset. Without it, the first one counts.
 * @return Attribute updates.
 */
export function presetUpdates(slug, bundled, preset, defaults, presetLayout) {
    const presets = bundled.presets ?? [];
    const found = presets.find((item) => item?.value === preset);
    if (!found) {
        throw new GeneratorInputError(`Unknown preset "${preset}" for ${slug}. Presets: ${presets
            .map((item) => item?.value)
            .filter(Boolean)
            .join(', ')}.`);
    }
    const layouts = found.layouts ?? [];
    const chosen = presetLayout === undefined
        ? layouts[0]
        : layouts.find((item) => item.value === presetLayout);
    if (presetLayout !== undefined && !chosen) {
        throw new GeneratorInputError(layouts.length > 0
            ? `Unknown presetLayout "${presetLayout}" for the preset "${preset}" of ${slug}. Layouts: ${layouts
                .map((item) => item.value)
                .join(', ')}.`
            : `The preset "${preset}" of ${slug} has no layouts.`);
    }
    const updates = { ...chosen?.styles };
    for (const item of chosen ? [] : found.attributes ?? []) {
        if (item?.label) {
            updates[item.label] = item.value;
        }
    }
    const merged = { ...defaults, ...updates };
    for (const key of Object.keys(updates)) {
        const value = updates[key];
        const device = key.match(/(Desktop|Tablet|Mobile)/)?.[1];
        if (!device ||
            !value ||
            typeof value !== 'object' ||
            Array.isArray(value) ||
            !['top', 'right', 'bottom', 'left'].every((side) => side in value)) {
            continue;
        }
        const units = merged[`${key.replace(device, '')}Units`]?.[device] || 'px';
        const side = (part) => part === '' || part === undefined || part === null
            ? '0'
            : `${part}${units}`;
        const anySet = Object.values(value).some((part) => part !== '' && part !== undefined && part !== null);
        updates[`${key}CssStyle`] = anySet
            ? `${side(value.top)} ${side(value.right)} ${side(value.bottom)} ${side(value.left)}`
            : '';
    }
    updates.presetStyle = preset;
    return updates;
}
function generate(input) {
    const slug = input.blockSlug;
    const { blocks, bundled, schema } = prepareBlock(slug);
    const defaults = attributeDefaults(bundled.attributes);
    const isDynamic = DYNAMIC_SLUGS.includes(slug);
    const isTicker = slug === 'news-ticker';
    const isComparison = slug === 'before-after';
    const carouselOnly = slug === 'image-slider' ||
        slug === 'logo-carousel' ||
        slug === 'post-carousel' ||
        slug === 'product-carousel';
    const layout = input.layout ?? {};
    const overrides = input.attributes ?? {};
    const [layoutKey] = Object.keys(layout);
    if (isComparison && layoutKey) {
        throw new GeneratorInputError(`layout.${layoutKey} does not apply to before-after. It takes no layout; use attributes.`);
    }
    if (isTicker) {
        const foreign = Object.keys(layout).filter((key) => !TICKER_LAYOUT_FIELDS.includes(key));
        if (foreign.length > 0) {
            throw new GeneratorInputError(`layout.${foreign[0]} does not apply to news-ticker. It takes ${TICKER_LAYOUT_FIELDS.join(', ')}.`);
        }
        if (layout.navigation !== undefined &&
            typeof layout.navigation !== 'boolean') {
            throw new GeneratorInputError('news-ticker shows its arrows on every device or none; layout.navigation must be true or false.');
        }
    }
    if (layout.mode && carouselOnly) {
        throw new GeneratorInputError(`${slug} is always a carousel and has no slider mode.`);
    }
    for (const key of Object.keys(overrides)) {
        if (RESERVED_ATTRIBUTES.includes(key)) {
            throw new GeneratorInputError(`"${key}" cannot be set through attributes. blockId and blockStyle are generated, and deviceType is editor-only state.`);
        }
        // The slide array is built from `slides`, item by item and validated;
        // a raw override would bypass that
        if (key === schema.slideField) {
            throw new GeneratorInputError(`"${key}" cannot be set through attributes; pass slides instead.`);
        }
        const definition = schema.attributes[key];
        if (!definition) {
            throw new GeneratorInputError(`Unknown attribute "${key}" for ${slug}.`);
        }
        if (!typeMatches(definition.type, overrides[key])) {
            throw new GeneratorInputError(`Attribute "${key}" must be a ${definition.type}.`);
        }
        const allowed = schema.allowedValues?.[key];
        if (Array.isArray(allowed) &&
            typeof overrides[key] === 'string' &&
            !allowed.includes(overrides[key])) {
            throw new GeneratorInputError(`Attribute "${key}" must be one of: ${allowed.join(', ')}.`);
        }
    }
    const isFlexi = slug === 'flexi-content';
    const inputSlides = input.slides ?? [];
    let flexiItems = [];
    let slides = [];
    if (isFlexi) {
        registerCoreBlocksOnce();
        prepareBlock('flexi-content-item');
        const itemBundled = loadBundledBlock('flexi-content-item');
        const itemDefaults = attributeDefaults(itemBundled.attributes);
        flexiItems = inputSlides.map((slide) => {
            const foreign = Object.keys(slide).filter((key) => key !== 'blocks');
            if (foreign.length > 0) {
                throw new GeneratorInputError(`Slide field "${foreign[0]}" is not valid for flexi-content. Each slide needs a blocks array.`);
            }
            if (!slide.blocks || slide.blocks.length === 0) {
                throw new GeneratorInputError('Each flexi slide needs at least one block.');
            }
            const itemId = `${BLOCK_ID_PREFIX['flexi-content-item']}-${randomBytes(4).toString('hex')}`;
            const itemChanged = { blockId: itemId };
            const itemStyle = itemBundled.styling({
                ...itemDefaults,
                ...itemChanged,
            });
            return blocks.createBlock('gslider-blocks/flexi-content-item', { ...itemChanged, blockStyle: itemStyle }, slide.blocks.map((inner) => coreBlock(blocks, inner)));
        });
    }
    else if (!isDynamic) {
        const fallbackItems = defaults[schema.slideField];
        const fallbackItem = Array.isArray(fallbackItems) && fallbackItems.length > 0
            ? fallbackItems[0]
            : null;
        if (!carouselOnly && !isComparison && !fallbackItem) {
            throw new GeneratorInputError(`${slug} has no default slide item to build from.`);
        }
        slides = inputSlides.map((slide, index) => buildSlide(slug, slide, index, fallbackItem, overrides));
    }
    const changed = {
        blockId: `${BLOCK_ID_PREFIX[slug]}-${randomBytes(4).toString('hex')}`,
    };
    if (!isFlexi && !isDynamic && schema.slideField) {
        changed[schema.slideField] = slides;
    }
    // A block with an ID does not get its preset on insertion, so a product
    // carousel without a preset gets the default one here.
    const preset = input.preset ??
        (PRODUCT_SLUGS.includes(slug) && overrides.presetStyle === undefined
            ? bundled.presets?.find((item) => item?.isDefault)?.value
            : undefined);
    if (preset !== undefined) {
        Object.assign(changed, presetUpdates(slug, bundled, preset, defaults, input.presetLayout));
    }
    if (input.source !== undefined) {
        const allowed = schema.allowedValues?.productSource ?? [];
        if (!allowed.includes(input.source)) {
            throw new GeneratorInputError(`source must be one of: ${allowed.join(', ')}.`);
        }
        changed.productSource = input.source;
    }
    if (layout.mode) {
        changed.sliderType = layout.mode;
    }
    if (layout.columns !== undefined) {
        changed.carouselPerColumn = deviceObject(layout.columns, defaults.carouselPerColumn);
    }
    if (layout.gap !== undefined) {
        changed.carouselPerColumnGap = deviceObject(layout.gap, defaults.carouselPerColumnGap);
    }
    if (layout.speed !== undefined) {
        changed.speed = deviceObject(layout.speed, defaults.speed);
    }
    if (layout.autoplay !== undefined) {
        changed.autoplay = layout.autoplay;
        // As the switch in the editor does.
        if (layout.autoplay && slug === 'image-slider') {
            changed.showPlayPause = true;
        }
    }
    if (layout.autoplayDelay !== undefined) {
        changed.autoplayDelay = deviceObject(layout.autoplayDelay, defaults.autoplayDelay);
    }
    if (layout.loop !== undefined) {
        changed.infiniteLoop = layout.loop;
    }
    if (layout.pauseOnHover !== undefined) {
        changed.pauseOnHover = layout.pauseOnHover;
    }
    if (layout.navigation !== undefined && isTicker) {
        changed.showNavigation = layout.navigation;
    }
    else if (layout.navigation !== undefined) {
        changed.showNavigation = deviceObject(layout.navigation, defaults.showNavigation);
    }
    if (layout.pagination !== undefined) {
        changed.showPagination = deviceObject(layout.pagination, defaults.showPagination);
    }
    if (layout.paginationType !== undefined) {
        const allowed = schema.allowedValues?.paginationType ?? [];
        if (allowed.length > 0 &&
            !allowed.includes(layout.paginationType)) {
            throw new GeneratorInputError(`paginationType must be one of: ${allowed.join(', ')}.`);
        }
        changed.paginationType = layout.paginationType;
    }
    const sliderType = (typeof overrides.sliderType === 'string'
        ? overrides.sliderType
        : undefined) ??
        (typeof changed.sliderType === 'string'
            ? changed.sliderType
            : undefined) ??
        (carouselOnly ? 'carousel' : 'slider');
    if (layout.effect !== undefined) {
        let effectKey = 'slideEffect';
        if (isTicker) {
            effectKey = 'tickerEffect';
        }
        else if (sliderType === 'carousel') {
            effectKey = 'carouselEffect';
        }
        const allowed = schema.allowedEffects[effectKey] ?? [];
        if (!allowed.includes(layout.effect)) {
            throw new GeneratorInputError(`Effect "${layout.effect}" is not allowed for ${slug}${isTicker ? '' : ` in ${sliderType} mode`}. Allowed: ${allowed.join(', ')}.`);
        }
        changed[effectKey] = layout.effect;
    }
    Object.assign(changed, overrides);
    Object.assign(changed, iconMarkup(changed, defaults));
    const styling = (attributes) => bundled.styling({ ...defaults, ...attributes });
    const valueFault = attributeValueFaults(schema, changed, styling)[0];
    if (valueFault) {
        throw new GeneratorInputError(valueFault);
    }
    changed.blockStyle = styling(changed);
    const scopeFault = styleScopeFaults(String(changed.blockStyle), String(changed.blockId))[0];
    if (scopeFault) {
        throw new GeneratorInputError(scopeFault);
    }
    const block = blocks.createBlock(schema.name, changed, isFlexi ? flexiItems : undefined);
    const markup = blocks.serialize([block]);
    const markupFault = htmlFaults(markup)[0];
    if (markupFault) {
        throw new GeneratorInputError(`Generated markup: ${markupFault}.`);
    }
    const parsed = blocks.parse(markup)[0];
    const issues = validationIssues(blocks, parsed);
    if (issues.length > 0) {
        throw new GeneratorInputError(`Generated markup failed block validation: ${JSON.stringify(issues)}`);
    }
    return {
        blockName: schema.name,
        blockId: changed.blockId,
        markup,
        attributes: commentAttributes(markup) ?? {},
        validation: { isValid: true, issues: [] },
    };
}
export async function handleGenerateBlock(args) {
    const parsed = generateBlockInputZod.safeParse(args);
    if (!parsed.success) {
        const message = parsed.error.issues
            .map((issue) => `${issue.path.join('.')}: ${issue.message}`)
            .join(', ');
        return toolError(`Invalid arguments for gslider_generate_block: ${message}`);
    }
    try {
        return {
            content: [
                {
                    type: 'text',
                    text: JSON.stringify(generate(parsed.data), null, 2),
                },
            ],
        };
    }
    catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        return toolError(message);
    }
}
//# sourceMappingURL=generate-block.js.map