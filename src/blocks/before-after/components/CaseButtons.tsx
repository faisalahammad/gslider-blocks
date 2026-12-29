import { Button } from '@wordpress/components';
import { __, sprintf } from '@wordpress/i18n';
import type { ReactNode } from 'react';
import {
	ToolbarDeleteIcon,
	ToolbarDuplicateIcon,
	ToolbarMoveLeftIcon,
	ToolbarMoveRightIcon,
	// eslint-disable-next-line import/no-unresolved
} from '@Utils/svgIcons';

export type CaseAction = 'up' | 'down' | 'duplicate' | 'remove';

// The stylesheet of the editor turns the first two.
const ICONS = {
	up: <ToolbarMoveLeftIcon />,
	down: <ToolbarMoveRightIcon />,
	duplicate: <ToolbarDuplicateIcon />,
	remove: <ToolbarDeleteIcon />,
};

const labelOf = ( action: CaseAction, place: number, isSideways: boolean ) =>
	( {
		up: isSideways
			? sprintf(
					/* translators: %d: the place of a comparison, such as 2. */
					__( 'Move case %d earlier', 'gslider-blocks' ),
					place
			  )
			: /* translators: %d: the place of a comparison, such as 2. */
			  sprintf( __( 'Move case %d up', 'gslider-blocks' ), place ),
		down: isSideways
			? sprintf(
					/* translators: %d: the place of a comparison, such as 2. */
					__( 'Move case %d later', 'gslider-blocks' ),
					place
			  )
			: /* translators: %d: the place of a comparison, such as 2. */
			  sprintf( __( 'Move case %d down', 'gslider-blocks' ), place ),
		duplicate: sprintf(
			/* translators: %d: the place of a comparison, such as 2. */
			__( 'Duplicate case %d', 'gslider-blocks' ),
			place
		),
		/* translators: %d: the place of a comparison, such as 2. */
		remove: sprintf( __( 'Remove case %d', 'gslider-blocks' ), place ),
	} )[ action ];

interface CaseButtonsProps {
	/** Its place, from 1. */
	place: number;
	count: number;
	/** Whether they only keep their room. */
	isHidden: boolean;
	/** Whether the cases stand beside each other. */
	isSideways: boolean;
	onPress: ( action: CaseAction ) => void;
	/** More buttons after them. */
	children?: ReactNode;
}

/**
 * The buttons of one case on the canvas.
 *
 * @param props            Component properties.
 * @param props.place      Its place among the cases, from 1.
 * @param props.count      How many there are.
 * @param props.isHidden   Whether they only keep their room.
 * @param props.isSideways Whether the cases stand beside each other.
 * @param props.onPress    Gets the name of the button.
 * @param props.children   More buttons.
 * @return The buttons.
 */
const CaseButtons = ( {
	place,
	count,
	isHidden,
	isSideways,
	onPress,
	children,
}: CaseButtonsProps ) => {
	const isOff = {
		up: place === 1,
		down: place === count,
		duplicate: false,
		remove: count === 1,
	};
	return (
		<div
			className="gslider-before-after-case-buttons"
			style={ isHidden ? { visibility: 'hidden' } : undefined }
		>
			{ ( Object.keys( ICONS ) as CaseAction[] ).map( ( action ) => (
				<Button
					key={ action }
					className={ `is-${ action }` }
					icon={ ICONS[ action ] }
					label={ labelOf( action, place, isSideways ) }
					// Not `disabled`: at the end of its way the button keeps the focus.
					aria-disabled={ isOff[ action ] || undefined }
					onClick={ () => ! isOff[ action ] && onPress( action ) }
				/>
			) ) }
			{ children }
		</div>
	);
};

export default CaseButtons;
