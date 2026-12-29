/* eslint-disable import/no-unresolved */
/**
 * Before/After Block - Edit Component
 *
 * Shows a note until both images are chosen, then the two images.
 */

import { __ } from '@wordpress/i18n';
import { useBlockProps } from '@wordpress/block-editor';
import { useMergeRefs } from '@wordpress/compose';
import { useEffect, useRef } from '@wordpress/element';
import useBlockIdGenerator from '@Utils/useBlockIdGenerator';
import { useDeviceType } from '@Utils/displayType';
import SwitchToBlockSettings from '@Utils/switchToBlockSettings';
import useDerivedAttributes from '@Carousel/inspector/useDerivedAttributes';
import Inspector from './inspector';
import generateBeforeAfterStyle from './styling';
import type { ComparisonItem, Device, EditProps } from './types';

/** Editor-only attributes that must not make useBlockIdGenerator issue a new ID. */
const BLOCK_ID_EXCLUDE_KEYS = [ 'deviceType' ];

/**
 * The images of the inserter preview.
 *
 * @return A comparison of the two sample pictures.
 */
const sampleItem = (): ComparisonItem => {
	const samples = `${
		window.GSliderBlocksData?.pluginUrl ?? ''
	}assets/images/patterns/before-after-1`;
	return {
		id: 'sample',
		beforeId: 0,
		beforeUrl: `${ samples }-before.svg`,
		beforeAlt: '',
		afterId: 0,
		afterUrl: `${ samples }-after.svg`,
		afterAlt: '',
	};
};

/**
 * Edit component.
 *
 * @param props               Block props.
 * @param props.attributes    Block attributes.
 * @param props.setAttributes Attribute setter.
 * @param props.clientId      Block client ID.
 * @param props.isSelected    Whether the block is selected.
 * @return Editor markup.
 */
export default function Edit( {
	attributes,
	setAttributes,
	clientId,
	isSelected,
}: EditProps ) {
	const { blockId, preview, items } = attributes;

	useBlockIdGenerator( {
		clientId,
		blockId,
		blockPrefix: 'gslider-before-after',
		isSelected,
		attributes,
		setAttributes,
		excludeKeys: BLOCK_ID_EXCLUDE_KEYS,
	} );

	const setDerivedAttributes = useDerivedAttributes(
		attributes,
		setAttributes
	);
	const deviceType = useDeviceType() as Device;
	useEffect( () => {
		setDerivedAttributes( { deviceType } );
	}, [ deviceType, setDerivedAttributes ] );
	useEffect( () => {
		if ( blockId ) {
			setDerivedAttributes( { blockStyle: generateBeforeAfterStyle() } );
		}
	}, [ attributes, blockId, setDerivedAttributes ] );

	const blockProps = useBlockProps( {
		className: [ 'gslider-before-after-wrapper', blockId ]
			.filter( Boolean )
			.join( ' ' ),
	} );
	const panelRef = useRef< HTMLDivElement >( null );
	SwitchToBlockSettings( panelRef );
	const mergedRef = useMergeRefs( [ blockProps.ref, panelRef ] );

	const item = preview ? sampleItem() : items[ 0 ];

	return (
		<>
			<Inspector
				attributes={ attributes }
				setAttributes={ setAttributes }
			/>
			<div { ...blockProps } ref={ mergedRef }>
				{ item?.beforeUrl && item.afterUrl ? (
					<div className="gslider-before-after-plain">
						<img src={ item.beforeUrl } alt={ item.beforeAlt } />
						<img src={ item.afterUrl } alt={ item.afterAlt } />
					</div>
				) : (
					<p className="gslider-before-after-note">
						{ __(
							'Choose a before image and an after image in the block settings.',
							'gslider-blocks'
						) }
					</p>
				) }
			</div>
		</>
	);
}
