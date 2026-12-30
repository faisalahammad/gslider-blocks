/* eslint-disable import/no-unresolved */
import { BlockControls } from '@wordpress/block-editor';
import {
	ToolbarButton,
	ToolbarDropdownMenu,
	ToolbarGroup,
} from '@wordpress/components';
import { __, sprintf } from '@wordpress/i18n';
import {
	ToolbarDeleteIcon,
	ToolbarDuplicateIcon,
	ToolbarMoveLeftIcon,
	ToolbarMoveRightIcon,
} from '@Utils/svgIcons';
import savedText from '@Carousel/savedText';

export type CaseAction = 'up' | 'down' | 'add' | 'duplicate' | 'remove';

const moveLabel = (
	action: 'up' | 'down',
	place: number,
	isSideways: boolean
) => {
	if ( isSideways ) {
		return action === 'up'
			? sprintf(
					/* translators: %d: the place of a comparison, such as 2. */
					__( 'Move case %d earlier', 'gslider-blocks' ),
					place
			  )
			: sprintf(
					/* translators: %d: the place of a comparison, such as 2. */
					__( 'Move case %d later', 'gslider-blocks' ),
					place
			  );
	}
	return action === 'up'
		? /* translators: %d: the place of a comparison, such as 2. */
		  sprintf( __( 'Move case %d up', 'gslider-blocks' ), place )
		: /* translators: %d: the place of a comparison, such as 2. */
		  sprintf( __( 'Move case %d down', 'gslider-blocks' ), place );
};

interface CaseToolbarProps {
	/** Index of the selected case, from 0. */
	selectedCase: number;
	/** The title of each case. */
	titles: string[];
	/** Whether the cases stand beside each other. */
	isSideways: boolean;
	onPress: ( action: CaseAction ) => void;
	onSelectCase: ( index: number ) => void;
}

/**
 * Block toolbar: what adds a case, and with several what moves, copies, removes
 * and selects one.
 *
 * @param props              Component properties.
 * @param props.selectedCase Index of the selected case, from 0.
 * @param props.titles       The title of each case.
 * @param props.isSideways   Whether the cases stand beside each other.
 * @param props.onPress      Gets what to do with the selected case.
 * @param props.onSelectCase Gets the index of a chosen case.
 * @return The buttons.
 */
const CaseToolbar = ( {
	selectedCase,
	titles,
	isSideways,
	onPress,
	onSelectCase,
}: CaseToolbarProps ) => {
	const count = titles.length;
	const place = selectedCase + 1;
	if ( count < 2 ) {
		return (
			<BlockControls>
				<ToolbarGroup>
					<ToolbarButton onClick={ () => onPress( 'add' ) }>
						{ __( 'Add case', 'gslider-blocks' ) }
					</ToolbarButton>
				</ToolbarGroup>
			</BlockControls>
		);
	}

	const moveButton = ( action: 'up' | 'down' ) => {
		const isOff = action === 'up' ? place === 1 : place === count;
		return (
			<ToolbarButton
				className={ `gslider-before-after-move-case${
					isSideways ? '' : ' is-stacked'
				}` }
				icon={
					action === 'up' ? (
						<ToolbarMoveLeftIcon />
					) : (
						<ToolbarMoveRightIcon />
					)
				}
				label={ moveLabel( action, place, isSideways ) }
				// Not `disabled`: at the end of its way the button keeps the focus.
				aria-disabled={ isOff || undefined }
				onClick={ () => ! isOff && onPress( action ) }
			/>
		);
	};
	const position = sprintf(
		/* translators: 1: the place of a comparison. 2: how many there are. */
		__( 'Case %1$d of %2$d', 'gslider-blocks' ),
		place,
		count
	);
	return (
		<BlockControls>
			<ToolbarGroup>
				{ moveButton( 'up' ) }
				{ moveButton( 'down' ) }
			</ToolbarGroup>
			<ToolbarGroup>
				<ToolbarDropdownMenu
					icon={ null }
					text={ position }
					label={ position }
					controls={ [
						[
							{
								title: __( 'Add case', 'gslider-blocks' ),
								icon: 'plus-alt2',
								onClick: () => onPress( 'add' ),
							},
							{
								title: __( 'Duplicate case', 'gslider-blocks' ),
								icon: <ToolbarDuplicateIcon />,
								onClick: () => onPress( 'duplicate' ),
							},
							{
								title: __( 'Remove case', 'gslider-blocks' ),
								icon: <ToolbarDeleteIcon />,
								onClick: () => onPress( 'remove' ),
							},
						],
						titles.map( ( title, index ) => ( {
							title:
								savedText( title ).trim() ||
								sprintf(
									/* translators: %d: the place of a comparison, such as 2. */
									__( 'Case %d', 'gslider-blocks' ),
									index + 1
								),
							// The others keep its room.
							icon:
								index === selectedCase ? (
									'yes'
								) : (
									<svg width="24" height="24" />
								),
							role: 'menuitemradio',
							isActive: index === selectedCase,
							onClick: () => onSelectCase( index ),
						} ) ),
					] }
				/>
			</ToolbarGroup>
		</BlockControls>
	);
};

export default CaseToolbar;
