/**
 * News Ticker Block Icon component.
 *
 * @since 1.2.3
 *
 * @param {Object} props Component properties.
 * @return {JSX.Element} SVG element.
 */
const NewsTickerIcon = ( props ) => {
	return (
		<svg
			width="22"
			height="22"
			viewBox="0 0 20 20"
			fill="none"
			xmlns="http://www.w3.org/2000/svg"
			aria-hidden="true"
			{ ...props }
		>
			<rect
				x="2"
				y="6"
				width="16"
				height="8"
				rx="2"
				stroke="currentColor"
				strokeWidth="1.5"
			/>
			<rect
				x="4"
				y="8.5"
				width="4"
				height="3"
				rx="0.75"
				fill="currentColor"
			/>
			<path
				d="M10.5 10H15.5"
				stroke="currentColor"
				strokeWidth="1.5"
				strokeLinecap="round"
			/>
		</svg>
	);
};

export default NewsTickerIcon;
