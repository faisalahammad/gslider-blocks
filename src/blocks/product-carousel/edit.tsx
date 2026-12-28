/* eslint-disable import/no-unresolved */
/**
 * Product Carousel Block - Edit Component
 *
 * Without a supported WooCommerce the block explains what it needs; the
 * front end then prints nothing. Otherwise the canvas shows the products
 * the block's query finds, read from the WooCommerce Store API.
 */

import { __, sprintf } from '@wordpress/i18n';
import { useBlockProps } from '@wordpress/block-editor';
import { useEffect, useState } from '@wordpress/element';
import { Placeholder } from '@wordpress/components';
import useBlockIdGenerator from '@Utils/useBlockIdGenerator';
import { useDeviceType } from '@Utils/displayType';
import useDerivedAttributes from '@Carousel/inspector/useDerivedAttributes';
import buildPresetUpdates from '@Carousel/inspector/buildPresetUpdates';
import blockAttributes from './attributes';
import { DEFAULT_PRESET, PRODUCT_CAROUSEL_PRESETS } from './preset';
import Inspector from './inspector';
import generateProductCarouselStyle from './styling';
import Icon from './icon';
import ProductPreview from './components/ProductPreview';
import {
	showsEditorDesktopGrid,
	useShownAttributes,
	useSliderShell,
} from './components/useEditorSlider';
import { hiddenNote } from './components/deviceVisibility';
import type {
	AttributeDefinition,
	Device,
	EditProps,
	ProductCarouselAttributes,
	WooCommerceStatus,
} from './types';

/**
 * Order-insensitive comparison of two attribute values, as in Post Carousel.
 *
 * @param a First value.
 * @param b Second value.
 * @return True when both hold the same data.
 */
const isSameValue = ( a: unknown, b: unknown ) => {
	const normalize = ( value: unknown ) =>
		JSON.stringify(
			value && typeof value === 'object' && ! Array.isArray( value )
				? Object.fromEntries( Object.entries( value ).sort() )
				: value
		);
	return normalize( a ) === normalize( b );
};

/**
 * Wrapper classes for the badges' position and shape and dimmed sold-out
 * images, as
 * ProductCarouselRenderer::badge_classes() prints them on the page.
 *
 * @param attributes Block attributes.
 * @return Classes.
 */
export const badgeClasses = ( attributes: ProductCarouselAttributes ) =>
	[
		[ 'top-left', 'top-right', 'bottom-left', 'bottom-right' ].includes(
			attributes.saleBadgePosition
		)
			? `has-badge-${ attributes.saleBadgePosition }`
			: '',
		[ 'pill', 'square', 'circle', 'ribbon' ].includes(
			attributes.saleBadgeShape
		)
			? `has-badge-${ attributes.saleBadgeShape }`
			: '',
		[ 'top-right', 'bottom-left', 'bottom-right' ].includes(
			attributes.outOfStockBadgePosition
		)
			? `has-stock-badge-${ attributes.outOfStockBadgePosition }`
			: '',
		attributes.dimOutOfStockImage ? 'has-dimmed-out-of-stock' : '',
	].filter( Boolean );

/**
 * Wrapper classes for the image hover effect and colour mode, as
 * ProductCarouselRenderer::image_classes() prints them on the page.
 *
 * @param attributes Block attributes.
 * @return Classes.
 */
export const imageClasses = ( attributes: ProductCarouselAttributes ) =>
	[
		[ 'zoom-in', 'zoom-out', 'fade' ].includes( attributes.imageHoverZoom )
			? `has-image-${ attributes.imageHoverZoom }`
			: '',
		[ 'grayscale', 'grayscale-hover', 'color-hover', 'tint' ].includes(
			attributes.imageColorMode
		)
			? `has-image-${ attributes.imageColorMode }`
			: '',
	].filter( Boolean );

/**
 * Wrapper classes for the desktop grid with a large first product, as
 * ProductCarouselRenderer::grid_classes() prints them on the page.
 *
 * @param attributes Block attributes.
 * @return Classes.
 */
export const gridClasses = ( attributes: ProductCarouselAttributes ) => {
	const columns = parseInt(
		( attributes.desktopGridColumns ?? 3 ) as unknown as string,
		10
	);
	if (
		! attributes.largeFirstProduct ||
		attributes.carouselMode !== 'mobile-only' ||
		! ( columns > 1 )
	) {
		return [];
	}
	return columns === 4
		? [ 'has-large-first', 'is-grid-4' ]
		: [ 'has-large-first' ];
};

/** Editor-only attributes that must not make useBlockIdGenerator issue a new ID. */
const BLOCK_ID_EXCLUDE_KEYS = [ 'deviceType' ];

/**
 * What the server says about WooCommerce (see `WooCommerceSupport::editor_status()`).
 *
 * @return Status.
 */
export const getWooCommerceStatus = () => {
	const status = window.GSliderBlocksData?.wooCommerce || {};
	return {
		active: Boolean( status.active ),
		supported: Boolean( status.supported ),
		version: String( status.version || '' ),
		minVersion: String( status.minVersion || '' ),
	};
};

/**
 * The notice for a site whose WooCommerce the block cannot use.
 *
 * @param status Status from getWooCommerceStatus().
 * @return Notice text.
 */
export const getWooCommerceNotice = ( status: WooCommerceStatus ) => {
	if ( ! status.active ) {
		return __(
			'Product Carousel shows products from WooCommerce. Install and activate WooCommerce to use it. Until then, nothing shows on the page.',
			'gslider-blocks'
		);
	}
	return sprintf(
		/* translators: 1: required WooCommerce version, 2: installed WooCommerce version. */
		__(
			'Product Carousel needs WooCommerce %1$s or newer. This site runs WooCommerce %2$s. Update WooCommerce to use it. Until then, nothing shows on the page.',
			'gslider-blocks'
		),
		status.minVersion,
		status.version
	);
};

/**
 * Edit component.
 *
 * @param props               Block props.
 * @param props.attributes    Block attributes.
 * @param props.setAttributes Attribute setter.
 * @param props.clientId      Block client ID.
 * @param props.isSelected    Whether the block is selected.
 * @param props.context       Block context: the post being edited.
 * @return Editor markup.
 */
export default function Edit( {
	attributes,
	setAttributes,
	clientId,
	isSelected,
	context,
}: EditProps ) {
	const { blockId, presetStyle } = attributes;

	useBlockIdGenerator( {
		clientId,
		blockId,
		blockPrefix: 'gslider-product-carousel',
		isSelected,
		attributes,
		setAttributes,
		excludeKeys: BLOCK_ID_EXCLUDE_KEYS,
	} );

	const setDerivedAttributes = useDerivedAttributes(
		attributes,
		setAttributes
	);
	// A block that has no ID yet was just created. Give it the look of its
	// preset once, as Post Carousel does: keys already changed by a
	// transform or a pattern are kept.
	useEffect( () => {
		if ( blockId ) {
			return;
		}
		const updates = buildPresetUpdates(
			presetStyle || DEFAULT_PRESET,
			attributes,
			PRODUCT_CAROUSEL_PRESETS
		);
		if ( ! updates ) {
			return;
		}
		setDerivedAttributes(
			Object.fromEntries(
				Object.entries( updates ).filter( ( [ key ] ) =>
					isSameValue(
						attributes[ key as keyof ProductCarouselAttributes ],
						(
							blockAttributes as Record<
								string,
								AttributeDefinition | undefined
							>
						 )[ key ]?.default
					)
				)
			)
		);
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [] );

	const deviceType = useDeviceType() as Device;
	useEffect( () => {
		setDerivedAttributes( { deviceType } );
	}, [ deviceType, setDerivedAttributes ] );
	useEffect( () => {
		if ( blockId ) {
			setDerivedAttributes( {
				blockStyle: generateProductCarouselStyle( attributes ),
			} );
		}
	}, [ attributes, blockId, setDerivedAttributes ] );

	const status = getWooCommerceStatus();
	const [ cardCount, setCardCount ] = useState( 0 );
	const { shell, isWaiting } = useSliderShell( attributes, cardCount );
	const shown = useShownAttributes( attributes, shell );
	// Classes the page's slider puts on the wrapper (mode, arrows, pagination).
	const sliderClasses =
		status.supported && shell
			? [
					...( shell.classes || [] ),
					showsEditorDesktopGrid( shown, deviceType )
						? 'editor-device-desktop'
						: '',
			  ]
			: // The loading cards leave the same room for arrows outside.
			  [
					status.supported &&
					isWaiting &&
					shown.navigationArrowPositionType === 'outside'
						? 'outside'
						: '',
			  ];

	const blockProps = useBlockProps( {
		className: [
			'gslider-product-carousel-wrapper',
			blockId,
			// As on the front end: WooCommerce styles stars, badges and prices inside `.woocommerce`.
			status.supported ? 'woocommerce' : '',
			`is-preset-${ shown.presetStyle || DEFAULT_PRESET }`,
			status.supported && shown.equalHeight !== false
				? 'has-equal-height'
				: '',
			shown.wholeCardLink ? 'has-card-link' : '',
			shown.salePriceFirst ? 'has-sale-price-first' : '',
			shown.addToCartStyle === 'icon' ? 'has-icon-button' : '',
			shown.centeredSlides &&
			( shown.carouselMode || 'carousel' ) === 'carousel'
				? 'has-centered-slides'
				: '',
			...gridClasses( shown ),
			...badgeClasses( shown ),
			...imageClasses( shown ),
			( shown.globalClass || '' ).trim(),
			...sliderClasses,
		]
			.filter( Boolean )
			.filter( ( name, index, all ) => all.indexOf( name ) === index )
			.join( ' ' ),
		...( shown.globalID ? { id: shown.globalID } : {} ),
	} );

	return (
		<>
			{ status.supported && (
				<Inspector
					attributes={ attributes }
					setAttributes={ setAttributes }
				/>
			) }
			<style>{ shown.blockStyle }</style>
			<div { ...blockProps }>
				{ hiddenNote( shown, deviceType ) && (
					<p className="gslider-product-carousel-preview-note is-hidden-note">
						{ hiddenNote( shown, deviceType ) }
					</p>
				) }
				{ status.supported ? (
					<ProductPreview
						attributes={ shown }
						setAttributes={ setAttributes }
						currentProductId={
							context?.postType === 'product'
								? Number( context.postId ) || 0
								: 0
						}
						isSelected={ isSelected }
						deviceType={ deviceType }
						shell={ shell }
						isWaiting={ isWaiting }
						onCount={ setCardCount }
					/>
				) : (
					<Placeholder
						icon={ <Icon /> }
						label={ __( 'Product Carousel', 'gslider-blocks' ) }
						instructions={ getWooCommerceNotice( status ) }
					/>
				) }
			</div>
		</>
	);
}
