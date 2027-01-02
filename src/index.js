/**
 * Gallery Styles is an add-on for the core/gallery block, it does not
 * register a block of its own.
 */
import { __, _x } from '@wordpress/i18n';
import { addFilter } from '@wordpress/hooks';
import './style.scss';
import './editor.scss';
import editInspectorControls from './hooks';
import withStyleButtons from './style-buttons';

const icon = {
    src: <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"> <path d="M20.2 8v11c0 .7-.6 1.2-1.2 1.2H6v1.5h13c1.5 0 2.7-1.2 2.7-2.8V8h-1.5zM18 16.4V4.6c0-.9-.7-1.6-1.6-1.6H4.6C3.7 3 3 3.7 3 4.6v11.8c0 .9.7 1.6 1.6 1.6h11.8c.9 0 1.6-.7 1.6-1.6zM4.5 4.6c0-.1.1-.1.1-.1h11.8c.1 0 .1.1.1.1V12l-2.3-1.7c-.3-.2-.6-.2-.9 0l-2.9 2.1L8 11.3c-.2-.1-.5-.1-.7 0l-2.9 1.5V4.6zm0 11.8v-1.8l3.2-1.7 2.4 1.2c.2.1.5.1.8-.1l2.8-2 2.8 2v2.5c0 .1-.1.1-.1.1H4.6c0-.1-.1-.2-.1-.2z"> </path></svg>,
    foreground: '#62beda',
}

// Search keywords for the block inserter (mirrors "keywords" in package.json)
const keywords = [
    __( 'gallery', 'gallery-styles' ),
    __( 'gallery-block', 'gallery-styles' ),
    __( 'image-gallery', 'gallery-styles' ),
    __( 'photo-gallery', 'gallery-styles' ),
    __( 'sort-images', 'gallery-styles' ),
    __( 'sort-gallery', 'gallery-styles' ),
    __( 'exif', 'gallery-styles' ),
    __( 'hover-effects', 'gallery-styles' ),
    __( 'parallax', 'gallery-styles' ),
    __( 'scroll-effects', 'gallery-styles' ),
    __( 'fade-in', 'gallery-styles' ),
    __( 'duotone', 'gallery-styles' ),
    __( 'image-filters', 'gallery-styles' ),
    __( 'blend-mode', 'gallery-styles' ),
    __( 'lightbox', 'gallery-styles' ),
];

// Add a color attribute
function addAttributes(settings, name) { 
    if (typeof settings.attributes !== 'undefined') {
        if (name == 'core/gallery') { 
            settings.attributes = Object.assign(settings.attributes, {
                lineColor: {
                    type: 'string',
                    default: '#fffffffe',
                },
                foreground: {
                    type: 'string',
                },
                background: {
                    type: 'string',
                },
                blendMode: {
                    type: 'string',
                    default: 'multiply',
                },
                disableCaption: {
                    type: 'boolean',
                    default: false,
                },
                textBlendMode: {
                    type: 'boolean',
                    default: false,
                },
                fontSize: {
                    type: 'string',
                },
                sortOrder: {
                    type: 'boolean',
                    default: false
                },
                orderBy: {
                    type: 'string',
                    default: 'none'
                },
                innerBlockImagesDB: {
                    type: 'array',
                    default: []
                },
                uploadOrder: {
                    type: 'array',
                    default: []
                }
            });

        }
    }
    if (name == 'core/gallery') {
        settings = Object.assign(settings, {
            icon,
            keywords: [
                ...new Set([
                    ...(settings.keywords || []),
                    ...keywords,
                ]),
            ],
        });
    }
    return settings;
}

addFilter(
    'blocks.registerBlockType',
    'core/gallery',
    addAttributes
);


addFilter(
    'editor.BlockEdit',
    'core/gallery',
    editInspectorControls
);

addFilter(
    'editor.BlockEdit',
    'gallery-styles/style-buttons',
    withStyleButtons
);

// In the order of the Styles panel: styles that combine with every other first,
// then the groups of `gallery_styles_groups()`.
[
    { name: 'hero', label: _x( 'Hero', 'block style: the first image spans a whole row', 'gallery-styles' ) },
    { name: 'reverse', label: _x( 'Reverse', 'block style: the gallery is shown in reverse order, bottom up and right to left', 'gallery-styles' ) },
    { name: 'lift', label: _x( 'Lift', 'block style: the image rises with a shadow on hover', 'gallery-styles' ) },
    { name: 'zoom-in', label: _x( 'Zoom', 'block style: the image grows inside its frame on hover', 'gallery-styles' ) },
    { name: 'fade-in', label: _x( 'Fade in', 'block style: images fade in when they enter the viewport', 'gallery-styles' ) },
    { name: 'border', label: _x( 'Border', 'block style: a frame lights up around the image when it enters the viewport', 'gallery-styles' ) },
    { name: 'parallax', label: __( 'Parallax', 'gallery-styles' ) },
    { name: 'animate-inside-lines', label: _x( 'Lines', 'block style: lines are drawn inside the image on hover', 'gallery-styles' ) },
    { name: 'cross', label: __( 'Cross', 'gallery-styles' ) },
    { name: 'frame', label: _x( 'Frame', 'block style: a transparent frame with a thin line appears on hover', 'gallery-styles' ) },
    { name: 'corners', label: _x( 'Corners', 'block style: corner brackets appear on the image on hover', 'gallery-styles' ) },
    { name: 'caption-slide', label: _x( 'Slide', 'block style: the caption slides in from the left on hover', 'gallery-styles' ) },
    { name: 'caption-appear', label: _x( 'Appear', 'block style: the caption fades in and shrinks into place on hover', 'gallery-styles' ) },
].forEach(element => {
    wp.blocks.registerBlockStyle(
        'core/gallery',
        element
    );
});
