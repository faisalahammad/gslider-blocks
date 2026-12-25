/**
 * Product Carousel Block Icon component.
 *
 * @since 1.2.4
 *
 * @param {Object} props Component properties.
 * @return {JSX.Element} SVG element.
 */
const ProductCarouselIcon = ( props ) => {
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
			<path
				d="M5.5 7.5H14.5L13.6 16H6.4L5.5 7.5Z"
				stroke="currentColor"
				strokeWidth="1.5"
				strokeLinejoin="round"
			/>
			<path
				d="M7.75 7.5V6.25C7.75 5 8.75 4 10 4C11.25 4 12.25 5 12.25 6.25V7.5"
				stroke="currentColor"
				strokeWidth="1.5"
				strokeLinecap="round"
			/>
			<path
				d="M2 9.5L1 11L2 12.5M18 9.5L19 11L18 12.5"
				stroke="currentColor"
				strokeWidth="1.5"
				strokeLinecap="round"
				strokeLinejoin="round"
			/>
		</svg>
	);
};

export default ProductCarouselIcon;
