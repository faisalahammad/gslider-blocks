import { useEffect } from '@wordpress/element';
import {
	useBlockProps,
	InnerBlocks,
	store as blockEditorStore,
} from '@wordpress/block-editor';
import { useDispatch } from '@wordpress/data';
import { __ } from '@wordpress/i18n';
import './editor.scss';
import Inspector from './inspector';
import useBlockIdGenerator from '@Utils/useBlockIdGenerator';
import generateFlexiContentItemStyle from './styling';

export default function Edit( {
	attributes,
	setAttributes,
	clientId,
	isSelected,
} ) {
	const { blockId, blockStyle, isSlideHidden } = attributes;

	/** Handle block ID generation (handles duplication and initial ID) */
	useBlockIdGenerator( {
		clientId,
		blockId,
		blockPrefix: 'gslider-flexi-content-item',
		isSelected,
		attributes,
		setAttributes,
	} );

	/** Start Generate Block Style */
	const { __unstableMarkNextChangeAsNotPersistent } =
		useDispatch( blockEditorStore );
	useEffect( () => {
		if ( blockId ) {
			const css = generateFlexiContentItemStyle( attributes );
			// Derived from the other attributes: written as a regular change it adds an
			// undo level that Undo reverts and this effect writes straight back
			if ( css !== attributes.blockStyle ) {
				__unstableMarkNextChangeAsNotPersistent();
				setAttributes( { blockStyle: css } );
			}
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [ attributes, blockId ] );
	/** End Generate Block Style */

	const blockProps = useBlockProps( {
		className: `flexi-content-item swiper-slide ${ blockId }${
			isSlideHidden ? ' is-slide-hidden' : ''
		}`,
	} );

	return (
		<>
			{ isSelected && (
				<Inspector
					attributes={ attributes }
					setAttributes={ setAttributes }
				/>
			) }

			<div { ...blockProps }>
				{ isSlideHidden && (
					<span className="gslider-flexi-item-draft-badge">
						{ __( 'Draft (Hidden)', 'gslider-blocks' ) }
					</span>
				) }
				<div className="gslider-content-wrapper">
					<div className="gslider-content-inner-wrapper">
						<InnerBlocks
							template={ [ [ 'core/paragraph' ] ] }
							renderAppender={ InnerBlocks.DefaultBlockAppender }
						/>
					</div>
				</div>
			</div>
			<style>{ blockStyle }</style>
		</>
	);
}
