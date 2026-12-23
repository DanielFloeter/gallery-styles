/**
 * Issue #17: view script of the Fade in style.
 *
 * Fades the figures of a gallery with `is-style-fade-in` in as they enter the
 * viewport. A time-based transition started by an IntersectionObserver looks
 * the same at every scroll speed - a CSS-only `animation-timeline: view()`
 * follows the scroll position, so with a mouse wheel the figures would just
 * pop up. On wide screens the figures of a row follow each other from left to
 * right, 120 ms per column.
 *
 * The figures are only hidden once `gs-fade-in-ready` is set on <html>, so
 * without this script, or with reduced motion, they simply stay visible.
 */
( function () {
	if (
		! ( 'IntersectionObserver' in window ) ||
		window.matchMedia( '(prefers-reduced-motion: reduce)' ).matches
	) {
		return;
	}
	document.documentElement.classList.add( 'gs-fade-in-ready' );

	const DELAY_PER_COLUMN = 120;
	// A little longer than the transition in style.scss.
	const TRANSITION_TIME = 1200;

	function fadeIn( gallery ) {
		const figures = Array.from(
			gallery.querySelectorAll( '.wp-block-image' )
		);
		const observer = new window.IntersectionObserver(
			( entries ) => {
				entries.forEach( ( entry ) => {
					if ( ! entry.isIntersecting ) {
						return;
					}
					const figure = entry.target;
					// Count the figures of the same row that are further left. Works
					// for rows of any length (Hero, last row), Reverse and the
					// mobile layout.
					const column = figures.filter(
						( other ) =>
							other.offsetTop === figure.offsetTop &&
							other.offsetLeft < figure.offsetLeft
					).length;
					figure.style.transitionDelay =
						column * DELAY_PER_COLUMN + 'ms';
					figure.classList.add( 'is-visible' );
					observer.unobserve( figure );
					// Drop the delay afterwards, so Lift reacts at once.
					setTimeout( () => {
						figure.style.transitionDelay = '';
					}, TRANSITION_TIME );
				} );
			},
			{ threshold: 0.25, rootMargin: '0px 0px -10% 0px' }
		);
		figures.forEach( ( figure ) => observer.observe( figure ) );
	}

	function start() {
		document
			.querySelectorAll( '.wp-block-gallery.is-style-fade-in' )
			.forEach( fadeIn );
	}

	if ( document.readyState === 'loading' ) {
		document.addEventListener( 'DOMContentLoaded', start );
	} else {
		start();
	}
} )();
