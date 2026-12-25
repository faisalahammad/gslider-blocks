const { createLightbox } = window.ZenLightbox;

// No speaker of Arabic has reviewed the texts of this page. They are here to
// show the direction, and are no translation of the library.
const labels = {
	dialog: 'عارض الوسائط',
	close: 'إغلاق',
	toolbar: 'أدوات',
	previous: 'السابق',
	next: 'التالي',
	loading: 'جارٍ التحميل',
	error: 'تعذّر تحميل هذا العنصر.',
	retry: 'أعد المحاولة',
	counter: '{current} من {total}',
	imagePosition: 'الصورة {current} من {total}',
	caption: 'التعليق',
	thumbnails: 'الصور المصغّرة',
	zoomIn: 'تكبير',
	zoomOut: 'تصغير',
	zoomReset: 'الحجم الأصلي',
	zoomLevel: 'التكبير {percent}%',
	panUp: 'حرّك الصورة إلى الأعلى',
	panDown: 'حرّك الصورة إلى الأسفل',
	panLeft: 'حرّك الصورة إلى اليسار',
	panRight: 'حرّك الصورة إلى اليمين',
};

const makeItems = ( captions ) =>
	[ 'grid-1', 'grid-2', 'grid-3', 'grid-4', 'tall', 'wide' ].map(
		( name, index ) => ( {
			src: `/tests/fixtures/${ name }.png`,
			thumb: `/tests/fixtures/${ name }-small.png`,
			alt: captions[ index ],
			caption: captions[ index ],
		} )
	);
const items = makeItems( [
	'الصورة الأولى',
	'الصورة الثانية',
	'الصورة الثالثة',
	'الصورة الرابعة',
	'صورة طويلة',
	'صورة عريضة',
] );

const galleries = {
	open: createLightbox( { items, labels, thumbnails: true } ),
	'open-forced': createLightbox( {
		items,
		labels,
		thumbnails: true,
		dir: 'ltr',
	} ),
	'open-part': createLightbox( {
		items: makeItems( [
			'First image',
			'Second image',
			'Third image',
			'Fourth image',
			'A tall image',
			'A wide image',
		] ),
	} ),
};
for ( const [ id, lightbox ] of Object.entries( galleries ) ) {
	const opener = document.getElementById( id );
	opener.addEventListener( 'click', () => lightbox.open( 0, { opener } ) );
}

// For the browser tests.
window.galleries = galleries;
