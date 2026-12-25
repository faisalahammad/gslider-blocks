/**
 * Stands for a second script that opens an overlay from the same links. It was
 * written for this test. It does not ask whether a click is prevented, so only
 * a stopped one keeps it away.
 */
{
	const { prototype } = window.Document;
	const listen = ( target, handler, capture = false ) =>
		window.EventTarget.prototype.addEventListener.call(
			target,
			'click',
			handler,
			capture
		);
	const open = ( event ) => {
		event.preventDefault();
		const overlay = prototype.createElement.call( document, 'div' );
		overlay.className = 'other-overlay';
		overlay.textContent = 'The other script';
		Reflect.get( prototype, 'body', document ).append( overlay );
	};
	/** Opens for the links of one root only. */
	const within = ( selector ) => ( event ) => {
		if ( event.target.closest( selector ) ) {
			open( event );
		}
	};
	for ( const link of prototype.querySelectorAll.call(
		document,
		'#other-a a, #other-b a'
	) ) {
		listen( link, open );
	}
	listen( document, within( '#other-a a' ) );
	listen( document, within( '#other-c a' ), true );
}
