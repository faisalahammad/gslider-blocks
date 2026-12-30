/* eslint-disable import/no-unresolved */
import {
	BlockControls,
	MediaUpload,
	MediaUploadCheck,
} from '@wordpress/block-editor';
import type { Media } from '@wordpress/block-editor';
import {
	ToolbarButton,
	ToolbarDropdownMenu,
	ToolbarGroup,
} from '@wordpress/components';
import { __ } from '@wordpress/i18n';
import type { ReactElement } from 'react';
import type { ComparisonItem, ImageSide } from '../types';

const ALL_SIDES: ImageSide[] = [ 'before', 'middle', 'after' ];

const imageName = ( side: ImageSide ) =>
	( {
		before: __( 'Before image', 'gslider-blocks' ),
		middle: __( 'Middle image', 'gslider-blocks' ),
		after: __( 'After image', 'gslider-blocks' ),
	} )[ side ];

const swapIcon = (
	<svg
		xmlns="http://www.w3.org/2000/svg"
		width="24"
		height="24"
		viewBox="0 0 24 24"
		fill="currentColor"
	>
		<path d="M15.5 4.5 14.4 5.6 16.8 8H4v1.5h12.8l-2.4 2.4 1.1 1.1L19.7 8.75zM8.5 11l-4.2 4.25L8.5 19.5l1.1-1.1L7.2 16H20v-1.5H7.2l2.4-2.4z" />
	</svg>
);

interface ImageToolbarProps {
	item: ComparisonItem;
	/** The sides that have an image. */
	sides: ImageSide[];
	onSelect: ( side: ImageSide, media?: Media ) => void;
	/** Without it there is no button to exchange them. */
	onSwap?: () => void;
}

/**
 * Block toolbar: a menu that replaces an image, and a button that exchanges the
 * before and the after image.
 *
 * @param props          Component properties.
 * @param props.item     The comparison.
 * @param props.sides    The sides that have an image.
 * @param props.onSelect Gets the side and the chosen file.
 * @param props.onSwap   Exchanges the images.
 * @return The buttons.
 */
const ImageToolbar = ( {
	item,
	sides,
	onSelect,
	onSwap,
}: ImageToolbarProps ) => {
	// The libraries are around the menu: one in it would go as the menu closes,
	// before a file is chosen. Every side always has its own: an open library
	// must not become the one of another side as an upload of that one ends.
	const withLibraries = (
		left: ImageSide[],
		opens: Partial< Record< ImageSide, () => void > >
	): ReactElement => {
		const [ side, ...others ] = left;
		if ( side ) {
			return (
				<MediaUpload
					allowedTypes={ [ 'image' ] }
					value={ item[ `${ side }Id` ] }
					onSelect={ ( media ) => onSelect( side, media as Media ) }
					render={ ( { open } ) =>
						withLibraries( others, { ...opens, [ side ]: open } )
					}
				/>
			);
		}
		if ( sides.length === 1 ) {
			return (
				<ToolbarButton onClick={ opens[ sides[ 0 ] ] }>
					{ __( 'Replace', 'gslider-blocks' ) }
				</ToolbarButton>
			);
		}
		return (
			<ToolbarDropdownMenu
				icon={ null }
				text={ __( 'Replace', 'gslider-blocks' ) }
				label={ __( 'Replace an image', 'gslider-blocks' ) }
				controls={ sides.map( ( name ) => ( {
					title: imageName( name ),
					onClick: opens[ name ],
				} ) ) }
			/>
		);
	};

	return (
		<BlockControls>
			<ToolbarGroup>
				<MediaUploadCheck>
					{ withLibraries( ALL_SIDES, {} ) }
				</MediaUploadCheck>
				{ onSwap && (
					<ToolbarButton
						icon={ swapIcon }
						label={ __( 'Swap images', 'gslider-blocks' ) }
						onClick={ onSwap }
					/>
				) }
			</ToolbarGroup>
		</BlockControls>
	);
};

export default ImageToolbar;
