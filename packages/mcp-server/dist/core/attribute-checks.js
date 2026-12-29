/**
 * Shared value checks for the generator and the validator.
 *
 * A generated block is pasted into a post as it is, so a value that escapes the
 * declaration it belongs to, or a URL with a script scheme, reaches the page
 * without the editor ever seeing it. Both tools run these checks so the two
 * cannot drift.
 */
/// <reference lib="dom" />
/// <reference lib="dom.iterable" />
import { ensureDom } from './block-runtime.js';
const DEVICES = ['Desktop', 'Tablet', 'Mobile'];
/** Attributes and slide fields that hold a URL. */
const URL_KEY = /(?:^url|Url|^link|ButtonLink|^reviewLink)$/;
/** The URL fields a reader follows; the others load an image or a video. */
const LINK_KEY = /(?:^link|ButtonLink|^buttonUrl)$/;
/** Images written into the CSS as `url(…)`, without quotes. */
const CSS_URL_KEY = /BackgroundImageUrl$/;
/** What ends a declaration or a rule, or hides the rest of it. */
const CSS_BREAKOUT = /[;{}<>`\\]|\/\*/;
const COLOR = /^(?:#(?:[\da-f]{3,4}|[\da-f]{6}|[\da-f]{8})|[a-z]+|(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch|color|color-mix|light-dark|var)\([\w\s.,%#/()+*-]*\))$/i;
const GRADIENT = /^(?:repeating-)?(?:linear|radial|conic)-gradient\([\w\s.,%#/()+*-]*\)$/i;
/**
 * Elements no text field needs, each able to run code or restyle the page. The
 * SVG animations are here because they can rewrite the link they sit in.
 */
const UNSAFE_ELEMENTS = 'script, style, iframe, object, embed, link, meta, base, form, animate, set';
/**
 * Returns whether a value has the declared attribute type.
 * @param type
 * @param value
 */
export function typeMatches(type, value) {
    if (type === 'array') {
        return Array.isArray(value);
    }
    if (type === 'object') {
        return (value !== null &&
            typeof value === 'object' &&
            !Array.isArray(value));
    }
    if (type === 'boolean') {
        return typeof value === 'boolean';
    }
    if (type === 'string') {
        return typeof value === 'string';
    }
    if (type === 'number') {
        return typeof value === 'number' && Number.isFinite(value);
    }
    return true;
}
/**
 * Returns why a URL is refused, or null where it is safe.
 *
 * A URL without a scheme is relative and safe. The scheme is read as a browser
 * reads it: character references are decoded, because the block serializer keeps
 * them, and control characters and spaces are dropped.
 * @param value
 * @param isLink Whether a reader follows the URL, so `mailto:` and `tel:` fit.
 */
export function urlFault(value, isLink = true) {
    ensureDom();
    const decoder = document.createElement('textarea');
    decoder.innerHTML = value;
    // eslint-disable-next-line no-control-regex
    const url = decoder.value.replace(/[\u0000-\u0020\u007f-\u00a0]/g, '');
    const scheme = url.match(/^([a-z][a-z0-9+.-]*):/i)?.[1].toLowerCase();
    const allowed = isLink
        ? ['http', 'https', 'mailto', 'tel']
        : ['http', 'https'];
    if (!scheme || allowed.includes(scheme)) {
        return null;
    }
    return isLink
        ? 'must be an http(s), mailto:, tel:, hash or relative URL'
        : 'must be an http(s) or relative URL';
}
/**
 * Returns why a colour is refused, or null where it is one.
 * @param value
 * @param isGradient Whether the field also takes a gradient.
 */
export function colorFault(value, isGradient = false) {
    const color = value.trim();
    const isBalanced = color.split('(').length === color.split(')').length;
    if (color === '' ||
        (isBalanced &&
            !CSS_BREAKOUT.test(color) &&
            !/url\(/i.test(color) &&
            (COLOR.test(color) ||
                (isGradient && GRADIENT.test(color))))) {
        return null;
    }
    return isGradient
        ? 'must be a CSS gradient or colour'
        : 'must be a CSS colour';
}
/**
 * Returns the faults of the HTML in a text field or in saved markup: a link or
 * source with an unsafe URL, an event handler, or an element that can run code
 * or restyle the page.
 * @param html
 */
export function htmlFaults(html) {
    if (!html.includes('<')) {
        return [];
    }
    ensureDom();
    const template = document.createElement('template');
    template.innerHTML = html;
    const faults = [];
    for (const element of template.content.querySelectorAll('*')) {
        const tag = element.tagName.toLowerCase();
        if (element.matches(UNSAFE_ELEMENTS)) {
            faults.push(`must not contain <${tag}>`);
        }
        for (const { name, value } of element.attributes) {
            if (/^on/i.test(name)) {
                faults.push(`must not contain ${name} on <${tag}>`);
            }
            if (/^(?:href|xlink:href|src|poster|formaction)$/i.test(name)) {
                const fault = urlFault(value, tag === 'a');
                if (fault) {
                    faults.push(`${name} of <${tag}> ${fault}`);
                }
            }
        }
    }
    return faults;
}
/**
 * Returns the faults of one per-device object, each naming its key.
 * @param key
 * @param value
 * @param fallback The attribute's default, which sets the type of each value.
 * @param allowed
 */
function deviceFaults(key, value, fallback, allowed) {
    const type = typeof fallback.Desktop;
    const faults = [];
    // Range controls store a quantity as a number or as its text, whichever of
    // the two the default uses
    const isQuantity = (entry) => typeof entry === 'number' ||
        (typeof entry === 'string' && Number.isFinite(Number(entry)));
    for (const [device, entry] of Object.entries(value)) {
        const name = `Attribute "${key}.${device}"`;
        if (!DEVICES.includes(device)) {
            faults.push(`${name} is not one of ${DEVICES.join(', ')}.`);
            continue;
        }
        const fits = typeMatches(type, entry) ||
            (type !== 'boolean' && type !== 'object' && isQuantity(entry));
        if (!fits) {
            faults.push(`${name} must be a ${type}.`);
            continue;
        }
        if (type === 'object') {
            // A focal point: each part goes into the CSS as a percentage
            for (const part of Object.keys(fallback.Desktop)) {
                if (!isQuantity(entry[part])) {
                    faults.push(`Attribute "${key}.${device}.${part}" must be a number.`);
                }
            }
        }
        if (allowed &&
            entry !== '' &&
            type === 'string' &&
            !allowed.includes(String(entry))) {
            faults.push(`${name} must be one of: ${allowed.join(', ')}.`);
        }
    }
    return faults;
}
/**
 * Calls back for every string in an attribute map, at any depth.
 *
 * The key given is the name of the field: a per-device value goes by the name
 * of its attribute, a slide's value by the name of the slide's field.
 * @param value
 * @param visit
 * @param key
 * @param path
 */
function eachString(value, visit, key = '', path = []) {
    if (typeof value === 'string') {
        visit(key, value, path);
    }
    else if (value && typeof value === 'object') {
        for (const [child, entry] of Object.entries(value)) {
            eachString(entry, visit, DEVICES.includes(child) ? key : child, [
                ...path,
                child,
            ]);
        }
    }
}
/**
 * Returns the faults of every value in one attribute map: per-device objects,
 * URLs, colours, HTML in text, and text that would end its CSS declaration.
 * @param schema
 * @param attributes The attributes that are set, without the defaults.
 * @param styling    Writes the block's CSS for these attributes.
 */
export function attributeValueFaults(schema, attributes, styling) {
    const faults = [];
    const checkDevices = (values, defaults, prefix = '') => {
        for (const [key, value] of Object.entries(values)) {
            const fallback = defaults[key];
            if (typeMatches('object', fallback) &&
                DEVICES.every((device) => device in fallback)) {
                faults.push(...(typeMatches('object', value)
                    ? deviceFaults(prefix + key, value, fallback, schema.allowedValues?.[key])
                    : [
                        `Attribute "${prefix}${key}" must be an object.`,
                    ]));
            }
        }
    };
    checkDevices(attributes, Object.fromEntries(Object.entries(schema.attributes).map(([key, { default: fallback }]) => [key, fallback])));
    const slides = attributes[schema.slideField];
    const slideDefaults = schema.attributes[schema.slideField]?.default;
    if (Array.isArray(slides) && Array.isArray(slideDefaults)) {
        slides.forEach((slide, index) => {
            if (typeMatches('object', slide)) {
                checkDevices(slide, slideDefaults[0] ?? {}, `${schema.slideField}[${index}].`);
            }
        });
    }
    const suspects = [];
    eachString(attributes, (key, text, path) => {
        // The block's own CSS has its own check, styleScopeFaults
        if (path[0] === 'blockStyle') {
            return;
        }
        const name = `Attribute "${path
            .join('.')
            .replace(/\.(\d+)(?=\.|$)/g, '[$1]')}"`;
        const add = (fault) => {
            if (fault) {
                faults.push(`${name} ${fault}.`);
            }
        };
        if (URL_KEY.test(key)) {
            add(urlFault(text, LINK_KEY.test(key)));
            if (CSS_URL_KEY.test(key) && /[\s'"()\\;{}<>]/.test(text)) {
                add('must not contain spaces, quotes, brackets or semicolons; encode them');
            }
            return;
        }
        if (/Color$/.test(key)) {
            add(colorFault(text, /Gradient/.test(key)));
            return;
        }
        htmlFaults(text).forEach(add);
        // A custom gradient may be pasted with its closing semicolon
        if (CSS_BREAKOUT.test(text.replace(/;\s*$/, ''))) {
            suspects.push({ name, path });
        }
    });
    // Most text with such a character is content. It matters only where the
    // block writes that field into its CSS, so ask the block's own styling.
    if (faults.length === 0) {
        for (const { name, path } of suspects) {
            const probe = structuredClone(attributes);
            let parent = probe;
            for (const step of path.slice(0, -1)) {
                parent = parent[step];
            }
            parent[path[path.length - 1]] = 'gsliderprobe';
            if (styling(probe).includes('gsliderprobe')) {
                faults.push(`${name} must not contain a declaration or rule terminator.`);
            }
        }
    }
    return faults;
}
/**
 * What a brace, a quote or a comment sign has no meaning in: a comment, a
 * string or an unquoted `url(…)`. One left open runs on to where a browser ends
 * it, so each character is read once.
 */
const CSS_TOKEN = /\/\*[\s\S]*?(?:\*\/|$)|"(?:\\[\s\S]|[^"\\\n\r\f])*"?|'(?:\\[\s\S]|[^'\\\n\r\f])*'?|(?<![\w\u0080-\uffff-])url\(\s*(?!["'\s])(?:\\[\s\S]|[^)\\])*\)?/gi;
/**
 * Whether a selector starts at the block and cannot reach out of it. The same
 * rule as `StyleGenerator::is_scoped_selector()`, which drops the others when
 * the page is rendered.
 * @param selector
 * @param blockId
 */
function isScopedSelector(selector, blockId) {
    const root = `.${blockId}`;
    return (selector.startsWith(root) &&
        !/^[\w-]/.test(selector.slice(root.length)) &&
        !/:(?:has|not|is|where|host|root)\s*\(|[~+]|\\/i.test(selector));
}
/**
 * Returns the faults of a block's CSS where a rule is not the block's own: a
 * selector outside the block, or an at-rule other than `@media`.
 * @param blockStyle
 * @param blockId
 */
export function styleScopeFaults(blockStyle, blockId) {
    const faults = [];
    const report = (text) => faults.push(`blockStyle holds a rule outside .${blockId}: ${text
        .trim()
        .replace(/\s+/g, ' ')
        .slice(0, 60)}`);
    if (blockStyle.includes('<')) {
        report('HTML');
    }
    const css = blockStyle.replace(CSS_TOKEN, (token) => {
        const isComment = token.startsWith('/*');
        const isClosed = isComment
            ? /^\/\*[\s\S]*\*\/$/.test(token)
            : token.length > 1 &&
                token.endsWith(/^["']/.test(token) ? token[0] : ')');
        if (!isClosed) {
            report('an unclosed comment, string or url()');
        }
        return isComment ? '' : '_';
    });
    if (css.includes('\\')) {
        report('an escape outside a string');
    }
    let inMedia = false;
    let inRule = false;
    for (const [, text, end] of css.matchAll(/([^{};]*)([{};]|$)/g)) {
        const prelude = text.trim();
        if (end === '}') {
            if (inRule) {
                inRule = false;
            }
            else if (inMedia) {
                inMedia = false;
            }
            else {
                report(`${prelude}}`);
            }
        }
        else if (inRule) {
            if (end === '{') {
                report(prelude);
            }
        }
        else if (prelude.startsWith('@')) {
            if (end === '{' && !inMedia && /^@media\b/i.test(prelude)) {
                inMedia = true;
            }
            else {
                report(prelude);
                inRule = end === '{';
            }
        }
        else if (end === '{') {
            inRule = true;
            prelude
                .split(',')
                .map((selector) => selector.trim())
                .filter((selector) => !isScopedSelector(selector, blockId))
                .forEach(report);
        }
    }
    if (inRule || inMedia) {
        report('an unclosed rule or @media block');
    }
    return faults;
}
//# sourceMappingURL=attribute-checks.js.map