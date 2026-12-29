/**
 * The installed version of `@wordpress/block-editor` has no types. These are the
 * parts that TypeScript code uses so far.
 */
declare module '@wordpress/block-editor' {
	import type { ReduxStoreConfig, StoreDescriptor } from '@wordpress/data';
	import type {
		ComponentType,
		HTMLAttributes,
		ReactElement,
		ReactNode,
		RefCallback,
	} from 'react';

	interface Actions {
		__unstableMarkNextChangeAsNotPersistent: () => { type: string };
		__unstableMarkLastChangeAsPersistent: () => { type: string };
	}

	interface Selectors {
		getBlockAttributes: (
			state: unknown,
			clientId: string
		) => Record< string, unknown > | null;
		getBlockName: ( state: unknown, clientId: string ) => string | null;
		getBlockParents: ( state: unknown, clientId: string ) => string[];
		getClientIdsWithDescendants: ( state: unknown ) => string[];
		getSettings: ( state: unknown ) => {
			imageSizes?: { slug: string; name: string }[];
		};
	}

	/** What the media library, or the server after an upload, hands over for one file. */
	export interface Media {
		id: number;
		url: string;
		alt?: string;
		title?: string;
		caption?: string;
		type?: string;
		mime?: string;
		/** After an upload, in place of `type` and `mime`. */
		media_type?: string;
		mime_type?: string;
		sizes?: { full?: { url?: string } };
	}

	interface MediaProps {
		allowedTypes?: string[];
		multiple?: boolean;
		/** Gets a list when `multiple` is set. */
		onSelect: ( media: Media | Media[] ) => void;
	}

	export const BlockControls: ComponentType< {
		children: ReactNode;
		group?: string;
	} >;

	export const MediaPlaceholder: ComponentType<
		MediaProps & {
			accept?: string;
			className?: string;
			/** Gets an address that was typed. */
			onSelectURL?: ( url: string ) => void;
			/** Gets the message of an upload that failed. */
			onError?: ( error: string | Error ) => void;
			icon?: ReactNode;
			labels?: { title?: string; instructions?: string };
		}
	>;

	export const MediaUpload: ComponentType<
		MediaProps & {
			addToGallery?: boolean;
			gallery?: boolean;
			value?: number | number[];
			/** The media library was closed, with a choice or without. */
			onClose?: () => void;
			render: ( props: { open: () => void } ) => ReactElement;
		}
	>;

	export const MediaUploadCheck: ComponentType< { children: ReactNode } >;

	/** The props that both text fields of the canvas have. */
	interface TextFieldProps {
		value: string;
		onChange: ( value: string ) => void;
		/** Tells the fields of one block apart. */
		identifier?: string;
		tagName?: string;
		className?: string;
		placeholder?: string;
		'aria-label'?: string;
		disableLineBreaks?: boolean;
		preserveWhiteSpace?: boolean;
	}

	/** Version 2 has a tag of its own, reads its value as HTML and gives plain text. */
	export const PlainText: ComponentType<
		TextFieldProps & { __experimentalVersion: 2 }
	>;

	export const RichText: ComponentType<
		TextFieldProps & { allowedFormats?: string[] }
	>;

	export const useBlockProps: {
		(
			props?: HTMLAttributes< HTMLElement > & {
				[ data: `data-${ string }` ]: string | undefined;
			}
		): HTMLAttributes< HTMLElement > & {
			ref: RefCallback< HTMLDivElement >;
		};
		/** For save(), without the parts of the editor. */
		save: (
			props?: HTMLAttributes< HTMLElement >
		) => HTMLAttributes< HTMLElement >;
	};

	export const store: StoreDescriptor<
		ReduxStoreConfig< unknown, Actions, Selectors >
	>;
}
