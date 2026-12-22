=== Gallery Styles – Sort & Style the Gallery Block ===
Contributors:      kometschuh
Donate link:       https://www.paypal.com/donate/?hosted_button_id=RSR28JGA4M7JC
Tags:              gallery block, sort images, exif, photo gallery, image hover
Requires at least: 6.6
Tested up to:      7.2
Stable tag:        1.5.1
Requires PHP:      7.2
License:           GPL-2.0-or-later
License URI:       https://www.gnu.org/licenses/gpl-2.0.html

Sort gallery images by Exif date, title or filename, plus hover styles, colors and duotone filters for the WordPress gallery block.

== Description ==

Sorts the images of your image gallery by Exif date, title or filename, and adds hover and scroll styles, color and duotone filters to the WordPress gallery block. Styles can be combined.

= Features =
* Animated, inside lines style
* Cross hover style
* Hero style, first image large
* Reverse layout style
* Scroll styles: Parallax, Zoom out, Drift
* Lift hover style
* Fade in style, images appear on scroll
* Combine styles
* Disable captions
* Foreground-, background and text colorpicker
* Filter duotone, multiply, luminosity
* Font-size, font blend-mode
* Sort by upload, ID, title, filename, Exif or date
* Lightbox (Expand on click) as default

= Demo =
Please check out our demos: [demo.tiptoppress.com/gallery-styles/](https://demo.tiptoppress.com/gallery-styles/)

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

Since WordPress 6.4 the image block brings its own lightbox, and 'Expand on click' is the default of this plugin for newly inserted galleries. You can change it any time with the 'Link' button in the block toolbar of the gallery.
On older WordPress versions without a lightbox this plugin sets no default at all. Search for 'Lightbox' in the [Plugins directory](https://wordpress.org/plugins/search/lightbox/), install a Lightbox Plugin you want and choose 'Link images to media files' in the block toolbar.

= I use a Lightbox Plugin, why does it not open my gallery images? =

Lightbox Plugins work on links to the media file, so they need 'Link images to media files'.
Since WordPress 6.4 this plugin preselects 'Expand on click' instead, which uses the lightbox built into WordPress and leaves no link for your Lightbox Plugin to pick up.
Select 'Link images to media files' with the 'Link' button in the block toolbar of the gallery and your Lightbox Plugin takes over again. Galleries you created before are not affected.

= Does this change my existing galleries? =

No. The default is only written to galleries you insert after installing this plugin. Galleries in existing posts keep their link settings, opening them in the editor does not change them.

= How can I combine styles? =

Open the gallery's Styles tab and click the style buttons you want, e.g. Hero and Reverse, or Zoom out, Lift and Fade in. A click on an active style removes it again, 'Default' removes all styles.

= How can I keep styles from being combined? =

Styles that can't work together form a group, and only one style of each group can be active on a gallery. If you add a style from a group, it replaces the other style of that group and a notice tells you which one.
Two groups come out of the box:

* Animate inside lines and Cross, since both draw their lines on the same elements.
* Parallax, Zoom out and Drift, since all three animate the image while the page scrolls.

Hero, Reverse, Lift and Fade in combine with every style. Lift and Fade in together: a figure only lifts on hover once it has faded in.
A theme or plugin that brings its own gallery styles can add groups with the `gallery_styles_groups` filter. Use the style names, without `is-style-`:

`
add_filter( 'gallery_styles_groups', function ( $groups ) {
    // My hover style can't be combined with the hover styles of this plugin
    $groups['core/gallery'][] = [ 'animate-inside-lines', 'cross', 'my-hover' ];
    return $groups;
} );
`

Styles that are in no group can be combined with all others. In the Styles panel the first two groups are shown in a frame.

= Why don't the scroll styles move in my browser? =

Parallax, Zoom out and Drift use CSS scroll-driven animations. Browsers that don't support them yet, and visitors who chose reduced motion in their system settings, see the normal gallery. With reduced motion Lift and Fade in stay still as well.

== Screenshots ==

1. Animated, inside lines
2. Blend mode
3. Option sort by WP modified

== Changelog ==

= 1.5.1 - December 22nd 2026 =
* Styles that can't be combined are shown in a frame in the Styles panel.
* Fix: combining styles works again with the new Styles panel in WordPress 7.2. A click on a style removed all styles.
* Fix: "Reset" in the menu of the Styles panel removes all styles, not only one.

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
