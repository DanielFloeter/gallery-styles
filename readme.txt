=== Gallery Styles – Sort & Style the Gallery Block ===
Contributors:      kometschuh
Donate link:       https://www.paypal.com/donate/?hosted_button_id=RSR28JGA4M7JC
Tags:              gallery block, sort images, exif, photo gallery, image hover
Requires at least: 6.6
Tested up to:      7.2
Stable tag:        1.5.2
Requires PHP:      7.2
License:           GPL-2.0-or-later
License URI:       https://www.gnu.org/licenses/gpl-2.0.html

Sort gallery images by Exif date, title or filename, plus hover styles, colors and duotone filters for the WordPress gallery block.

== Description ==

Sorts the images of your image gallery by Exif date, title or filename, and adds hover and scroll styles, color and duotone filters to the WordPress gallery block. Styles can be combined.

= Features =
* Lines hover style
* Cross hover style
* Frame hover style, a transparent frame with a thin line
* Corners hover style, corner brackets like a viewfinder
* Slide caption style, the caption slides in on a bar, its text is cut out
* Appear caption style, the caption fades in and shrinks into place
* Hero style, first image large
* Reverse layout style
* Parallax scroll style
* Lift hover style
* Zoom hover style, the image grows inside its frame
* Fade in style, images appear on scroll
* Border style, a frame lights up around each image on scroll
* Combine styles
* Disable captions
* Foreground-, background and text colorpicker
* Filter duotone, multiply, luminosity
* Font-size, font blend-mode
* Sort by upload, ID, title, filename, Exif or date
* Lightbox (Enlarge on click) as default

= Tip Top Press =
We're [Tip Top Press](http://tiptoppress.com/) and create Gutenberg Blocks for Wordpress. If you want to know about what we're working on and you are interested in backgrounds then you can read all newes storys on our [blog](http://tiptoppress.com/blog/?utm_source=wp.org&utm_medium=readme.txt&utm_campaign=category+archives+block).

= Contribute =
While using this plugin if you find any bug or any conflict, please submit an issue at [Github](https://github.com/DanielFloeter/gallery-styles) (If possible with a pull request).

== Installation ==

This section describes how to install the plugin and get it working.

e.g.

1. Upload the plugin files to the `/wp-content/plugins/gallery-styles` directory, or install the plugin through the WordPress plugins screen directly.
2. Activate the plugin through the 'Plugins' screen in WordPress 


== Frequently Asked Questions ==

= How can I 'Link to' a Lightbox =

Since WordPress 6.8 the gallery block has its own lightbox option, 'Enlarge on click'. This plugin preselects it for newly inserted galleries. You can change it any time with the 'Link' button in the block toolbar of the gallery.
Galleries in existing posts keep their link settings, opening them in the editor does not change them.

= Where can I find the styles? =

Select the gallery and open the Styles tab in the block settings. You can choose one or more styles there, e.g. Hero and Lift. Only one style of each framed group can be active: one of Lines, Cross, Frame and Corners, and one of the caption styles Slide and Appear.

== Screenshots ==

1. Block Style: Lines
2. Blend mode
3. Block styles: Layout, hover and scroll animation can be combined
4. Option sort by WP modified
5. Block Style: Fade in, images appear on scroll

== Changelog ==

= Unreleased =
* New hover styles Frame, Corners and Zoom
* New hover styles for captions: Slide and Appear
* New style Border, a frame lights up when an image appears
* Fade in: the images appear one after the other, row by row

= 1.5.2 - December 28th 2026 =
* Hide Sort for dynamic galleries
* Remove extra gallery wrapper
* Bugfix Sorting, caption font size, lightbox default
* Bugfix Fade in, animate inside lines, menu overlap

= 1.5.1 - December 22nd 2026 =
* Styles UI: Use frame for Styles panel groups.
* Bugfix Combine styles for WordPress 7.2

= 1.5.0 - December 7th 2026 =
* Combine styles
* New styles Parallax, Zoom out, Drift, Lift and Fade in

= 1.4.5 - October 30th 2026 =
* Bugfix Lightbox image ratio for WordPress +7.1.4

= 1.4.4 - September 28th 2026 =
* Bugfix Lightbox did not open with block themes

= 1.4.3 - September 28th 2026 =
* Bugfix Link of uploaded images ([Gutenberg #83557](https://github.com/WordPress/gutenberg/pull/83557))
* Bugfix Lightbox image ratio ([Gutenberg #79058](https://github.com/WordPress/gutenberg/pull/79058))

= 1.4.2 - September 23rd 2026 =
* New styles Hero and Reverse

= 1.4.1 - September 20th 2026 =
* Bugfix Sort by
* Bugfix Sort order
* Bugfix Text domain
* Bugfix Default style colors

= 1.4.0 - Aug 28th 2026 =
* Link to 'Expand on click' (lightbox) is the new default for newly inserted galleries, on WordPress versions without a lightbox no default is set

= 1.3.6 - Dec 8th 2025 =
* Sort by Title
* Bugfix Animate inside lines with no links

= 1.3.5 - March 06th 2025 =
* Bugfix Escaping data

= 1.3.4 - Oct 04th 2024 =
* Bugfix Reset foreground-, background color

= 1.3.3 - Oct 03rd 2024 =
* Bugfix Text hover, text size and background

= 1.3.2 - Oct 01th 2024 =
* Bugfix Link inside lines

= 1.3.1 - Aug 14th 2024 =
* Option Sort by Exif created and As uploaded

= 1.2.6 - Dec 02th 2023 =
* Bugfix Blendmode, Inside Lines

= 1.2.5 - Juli 30th 2023 =
* Bugfix Style Inside Lines

= 1.2.4 - Mai 1st 2023 =
* Disable catpions

= 1.2.3 - January 28th 2023 =
* Font blend mode
* Font-size

= 1.2.2 - January 26th 2023 =
* Filter

= 1.2.1 - January 21th 2023 =
* Cross hover

= 1.2.0 - Dezember 02th 2022 =
* Sort by Exif

= 1.1.0 - October 13th 2021 =
* Colorpicker

= 0.1.0 - October 12th 2021 =
* Release
