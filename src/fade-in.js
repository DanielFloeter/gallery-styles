/**
 * Issues #17 and #19: view script of the styles Fade in and Border.
 *
 * Fade in fades the figures of a gallery in as they enter the viewport, Border
 * lights up a frame around each of them once. A time-based animation started
 * by an IntersectionObserver looks the same at every scroll speed - a CSS-only
 * `animation-timeline: view()` follows the scroll position, so with a mouse
 * wheel the figures would just pop up.
 *
 * The figures follow each other from left to right and from top to bottom, 200
 * ms apart. Only figures in the viewport take part: one that leaves it before
 * its turn is skipped and animated when it comes back, so after fast scrolling
 * nobody waits for images that are out of sight.
 *
 * The figures are only hidden once `gs-fade-in-ready` is set on <html>, and the
 * frames are added here, so without this script, or with reduced motion, the
 * gallery simply shows its images.
 */
( function () {
	if (
		! ( 'IntersectionObserver' in window ) ||
		window.matchMedia( '(prefers-reduced-motion: reduce)' ).matches
	) {
		return;
	}
	document.documentElement.classList.add( 'gs-fade-in-ready' );

	const STAGGER = 200;
	// Part of a figure that has to be in the viewport before it starts.
	const VISIBLE_PART = 0.25;
	// With Fade in, the frame waits until the image is nearly opaque.
	const FRAME_DELAY = 300;
	// A little longer than FRAME_DELAY and the animation in style.scss.
	const ANIMATION_TIME = 1400;

	/**
	 * Add the frame of the Border style. It needs an element of its own: an
	 * outline of the figure would be below its link and its image, which has a
	 * blend mode, and the pseudo-elements belong to the hover styles.
	 *
	 * @param {HTMLElement} figure Figure of the gallery.
	 * @param {number}      delay  Delay of the animation in ms.
	 */
	function addFrame( figure, delay ) {
		const frame = document.createElement( 'span' );
		const image = figure.querySelector( 'img' );
		frame.className = 'gs-border';
		frame.setAttribute( 'aria-hidden', 'true' );
		frame.style.animationDelay = delay + 'ms';
		if ( image ) {
			// Rounded images get a rounded frame.
			frame.style.borderRadius =
				window.getComputedStyle( image ).borderRadius;
		}
		figure.append( frame );
		setTimeout( () => frame.remove(), ANIMATION_TIME );
	}

	function animate( gallery ) {
		const isBorder = gallery.classList.contains( 'is-style-border' );
		const isFadeIn = gallery.classList.contains( 'is-style-fade-in' );
		// Figures in the viewport that have not started yet.
		const waiting = new Set();
		let isRunning = false;

		// Start the first waiting figure, then the next one after STAGGER.
		function startNext() {
			// Sorted by position, not by document order: covers Reverse too.
			const [ figure ] = Array.from( waiting ).sort(
				( a, b ) =>
					a.offsetTop - b.offsetTop || a.offsetLeft - b.offsetLeft
			);
			isRunning = !! figure;
			if ( ! figure ) {
				return;
			}
			waiting.delete( figure );
			observer.unobserve( figure );
			figure.classList.add( 'is-visible' );
			if ( isBorder ) {
				addFrame( figure, isFadeIn ? FRAME_DELAY : 0 );
			}
			setTimeout( startNext, STAGGER );
		}

		const observer = new window.IntersectionObserver(
			( entries ) => {
				entries.forEach( ( entry ) => {
					if ( ! entry.isIntersecting ) {
						waiting.delete( entry.target );
					} else if ( entry.intersectionRatio >= VISIBLE_PART ) {
						waiting.add( entry.target );
					}
				} );
				if ( ! isRunning ) {
					startNext();
				}
			},
			// 0 reports when a figure has left the viewport completely.
			{ threshold: [ 0, VISIBLE_PART ], rootMargin: '0px 0px -10% 0px' }
		);
		gallery
			.querySelectorAll( '.wp-block-image' )
			.forEach( ( figure ) => observer.observe( figure ) );
	}

	function start() {
		document
			.querySelectorAll(
				'.wp-block-gallery:is(.is-style-fade-in, .is-style-border)'
			)
			.forEach( animate );
	}

	if ( document.readyState === 'loading' ) {
		document.addEventListener( 'DOMContentLoaded', start );
	} else {
		start();
	}
} )();
