/**
 * Before/After Block Icon component.
 *
 * @since 1.2.6
 *
 * @param {Object} props Component properties.
 * @return {JSX.Element} SVG element.
 */
const BeforeAfterIcon = ( props ) => {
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
				y="4"
				width="16"
				height="12"
				rx="2"
				stroke="currentColor"
				strokeWidth="1.5"
			/>
			<path
				d="M10 2V18"
				stroke="currentColor"
				strokeWidth="1.5"
				strokeLinecap="round"
			/>
			<path
				d="M7 8.5L5.5 10L7 11.5M13 8.5L14.5 10L13 11.5"
				stroke="currentColor"
				strokeWidth="1.5"
				strokeLinecap="round"
				strokeLinejoin="round"
			/>
		</svg>
	);
};

export default BeforeAfterIcon;
