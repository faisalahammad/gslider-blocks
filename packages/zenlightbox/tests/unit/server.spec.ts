// @vitest-environment node
import { expect, it, vi } from 'vitest';

it( 'loads and does nothing where there is no page', async () => {
	expect( typeof document ).toBe( 'undefined' );
	await import( '../../src/global.js' );
	const { createLightbox, isSupported } = await import(
		'../../src/index.js'
	);
	expect( isSupported() ).toBe( false );
	const opener = {} as HTMLElement;
	const warned = vi.spyOn( console, 'warn' ).mockReturnValue();
	const lightbox = createLightbox( {
		items: [ { src: 'https://example.com/a.jpg', opener } ],
		focusFallback: opener,
	} );
	expect( warned ).toHaveBeenCalledOnce();
	expect( lightbox.open( 0, { opener } ) ).toBe( false );
	expect( lightbox.close() ).toBe( false );
	expect( lightbox.isOpen ).toBe( false );
	lightbox.destroy();
} );
