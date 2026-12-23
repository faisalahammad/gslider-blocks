import { __ } from '@wordpress/i18n';
import { classicCardStyles, allDevices } from './presetClassicCard';

/**
 * Deal Countdown: Classic cards for products on sale, with the discount in
 * the sale badge, a countdown to the end of the sale in four boxes under the
 * price, and a bar of the stock left. The shop picks which products show (the
 * "On sale" source suits it); a preset never changes the products.
 *
 * It starts from the Classic Card values, so it sets every key of the shared
 * preset key set. The countdown is #b32d2e: 6.3:1 on the white card and
 * 5.7:1 on its #fdf2f2 boxes. The badge is white on #b32d2e, 6.3:1. The
 * countdown and the bar show only for sales with an end date and products
 * that track their stock.
 */
export const dealCountdownStyles = {
	...classicCardStyles,
	presetStyle: 'deal-countdown',
	saleBadgeContent: 'percentage',
	showSaleCountdown: allDevices( true ),
	saleCountdownStyle: 'boxed',
	/* 13px keeps the four boxes on one line in a three-column card. */
	saleCountdownFontSize: allDevices( '13' ),
	saleCountdownFontWeight: '600',
	showStockBar: allDevices( true ),
};

/**
 * Picker thumbnail: a card with a discount badge, a red price, four countdown
 * boxes and a stock bar.
 *
 * @return {Element} SVG.
 */
const DealCountdownPreview = () => (
	<svg
		viewBox="0 0 120 90"
		width="120"
		height="90"
		fill="none"
		aria-hidden="true"
	>
		<rect
			x="28"
			y="4"
			width="64"
			height="82"
			rx="4"
			fill="#ffffff"
			stroke="#cbd5e1"
		/>
		<rect x="32" y="8" width="56" height="30" rx="2" fill="#e2e8f0" />
		<rect x="34" y="10" width="16" height="7" rx="2" fill="#b32d2e" />
		<rect x="32" y="42" width="40" height="4" rx="2" fill="#111c2d" />
		<rect x="32" y="49" width="22" height="4" rx="2" fill="#b32d2e" />
		{ [ 32, 46, 60, 74 ].map( ( x ) => (
			<rect
				key={ x }
				x={ x }
				y="57"
				width="12"
				height="10"
				rx="2"
				fill="#fdf2f2"
				stroke="#b32d2e"
				strokeWidth="0.5"
			/>
		) ) }
		<rect x="32" y="72" width="56" height="3" rx="1.5" fill="#dcdcde" />
		<rect x="32" y="72" width="20" height="3" rx="1.5" fill="#b32d2e" />
		<rect x="32" y="78" width="24" height="5" rx="2" fill="#111c2d" />
	</svg>
);

const presetDealCountdown = {
	value: 'deal-countdown',
	label: __( 'Deal Countdown', 'gslider-blocks' ),
	description: __(
		'Cards for deals: the discount in the badge, a countdown to the end of the sale and a bar of the stock left. Choose "On sale" products to show only deals.',
		'gslider-blocks'
	),
	preview: <DealCountdownPreview />,
	styles: dealCountdownStyles,
	attributes: Object.entries( dealCountdownStyles ).map(
		( [ label, value ] ) => ( { label, value } )
	),
};

export default presetDealCountdown;
