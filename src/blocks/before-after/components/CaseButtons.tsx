import { Button } from '@wordpress/components';
import { __, sprintf } from '@wordpress/i18n';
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

const labelOf = ( action: CaseAction, place: number ) =>
	( {
		/* translators: %d: the place of a comparison, such as 2. */
		up: sprintf( __( 'Move case %d up', 'gslider-blocks' ), place ),
		/* translators: %d: the place of a comparison, such as 2. */
		down: sprintf( __( 'Move case %d down', 'gslider-blocks' ), place ),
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
	onPress: ( action: CaseAction ) => void;
}

/**
 * The buttons of one case on the canvas.
 *
 * @param props         Component properties.
 * @param props.place   Its place among the cases, from 1.
 * @param props.count   How many there are.
 * @param props.onPress Gets the name of the button.
 * @return The buttons.
 */
const CaseButtons = ( { place, count, onPress }: CaseButtonsProps ) => {
	const isOff = {
		up: place === 1,
		down: place === count,
		duplicate: false,
		remove: count === 1,
	};
	return (
		<div className="gslider-before-after-case-buttons">
			{ ( Object.keys( ICONS ) as CaseAction[] ).map( ( action ) => (
				<Button
					key={ action }
					className={ `is-${ action }` }
					icon={ ICONS[ action ] }
					label={ labelOf( action, place ) }
					// Not `disabled`: at the end of its way the button keeps the focus.
					aria-disabled={ isOff[ action ] || undefined }
					onClick={ () => ! isOff[ action ] && onPress( action ) }
				/>
			) ) }
		</div>
	);
};

export default CaseButtons;
