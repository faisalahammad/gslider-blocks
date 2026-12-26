import type { ReactElement, ReactNode } from 'react';

interface ImageProps {
	label?: string;
	/** The three setters get `null` when the image is removed. */
	imageUrl?: string | null;
	setImageUrl: ( url: string | null ) => void;
	imageAlt?: string | null;
	setImageAlt: ( alt: string | null ) => void;
	/** A number from the media library, also where the default is a string. */
	imageID?: string | number | null;
	setImageID: ( id: number | null ) => void;
	helpText?: ReactNode;
}

type SizeProps =
	| {
			isImageSize?: true;
			/** The value for `object-fit`. */
			imageSize?: string;
			setImageSize: ( size: string ) => void;
	  }
	| { isImageSize: false };

export default function ImageControl(
	props: ImageProps & SizeProps
): ReactElement;
