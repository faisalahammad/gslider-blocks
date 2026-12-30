import { __, sprintf } from '@wordpress/i18n';
// eslint-disable-next-line import/no-unresolved
import savedText from '@Carousel/savedText';
import { cleanName, isCarousel } from '../carouselSettings';
import { controlName } from '../caseName';
import type { BeforeAfterAttributes, ComparisonItem } from '../types';

/**
 * The button that opens the comparison large. It is hidden until the script of
 * the page runs. The canvas shows it, and it opens nothing there.
 *
 * @param props          Component properties.
 * @param props.caseName Name of the case, one of several.
 * @return The button.
 */
export const ExpandButton = ( { caseName }: { caseName?: string } ) => (
	<button
		type="button"
		className="gslider-before-after-expand"
		aria-haspopup="dialog"
		aria-label={ controlName(
			__( 'Enlarge comparison', 'gslider-blocks' ),
			caseName
		) }
		hidden
	>
		<svg viewBox="0 0 24 24" aria-hidden="true">
			<path d="M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7" />
		</svg>
	</button>
);

const SignButton = ( {
	name,
	label,
	path,
}: {
	name: string;
	label: string;
	path: string;
} ) => (
	<button
		type="button"
		className={ `gslider-before-after-${ name }` }
		aria-label={ label }
	>
		<svg viewBox="0 0 24 24" aria-hidden="true">
			<path d={ path } />
		</svg>
	</button>
);

/** The place of a case from 1, and how many there are. */
export type Place = [ place: number, count: number ];

interface ExpandDialogProps {
	item: ComparisonItem;
	attributes: Partial<
		Pick< BeforeAfterAttributes, 'blockId' | 'collectionLayout' >
	>;
	place?: Place;
}

/**
 * The empty dialog of the large view. The script moves the comparison into it.
 *
 * @param props            Component properties.
 * @param props.item       The comparison, with every key.
 * @param props.attributes Block attributes.
 * @param props.place      Its place. Not for the only case.
 * @return The dialog. One of several cases has a head that tells which one it is.
 */
export const ExpandDialog = ( {
	item,
	attributes,
	place,
}: ExpandDialogProps ) => {
	const close = (
		<SignButton
			name="close"
			label={ __( 'Close', 'gslider-blocks' ) }
			path="M5 5l14 14M19 5L5 19"
		/>
	);
	if ( ! place ) {
		return (
			<dialog
				className="gslider-before-after-dialog swiper-no-swiping"
				aria-label={ __( 'Enlarged comparison', 'gslider-blocks' ) }
			>
				{ close }
			</dialog>
		);
	}

	const eyebrow = savedText( item.eyebrow ).trim();
	const id = `${ cleanName( attributes.blockId ) }-large-${ place[ 0 ] }`;
	return (
		<dialog
			className="gslider-before-after-dialog has-head swiper-no-swiping"
			aria-labelledby={ id }
		>
			<div className="gslider-before-after-dialog-head">
				<div className="gslider-before-after-dialog-name">
					{ eyebrow && (
						<p className="gslider-before-after-dialog-eyebrow">
							{ eyebrow }
						</p>
					) }
					<h2 className="gslider-before-after-dialog-title" id={ id }>
						{ savedText( item.title ).trim() ||
							sprintf(
								/* translators: 1: the place of a comparison in a list. 2: how many there are. */
								__( 'Case %1$d of %2$d', 'gslider-blocks' ),
								...place
							) }
					</h2>
				</div>
				{ ! isCarousel( attributes ) && (
					<>
						<SignButton
							name="previous"
							label={ __( 'Previous case', 'gslider-blocks' ) }
							path="M15 5l-7 7 7 7"
						/>
						<SignButton
							name="next"
							label={ __( 'Next case', 'gslider-blocks' ) }
							path="M9 5l7 7-7 7"
						/>
					</>
				) }
				{ close }
			</div>
		</dialog>
	);
};
