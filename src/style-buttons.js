/**
 * Issue #15: combine gallery styles.
 *
 * Block styles are mutually exclusive in the core Styles panel - picking one
 * replaces the `is-style-*` class of the other. Here the style buttons select
 * several styles: each one is written as an `is-style-<name>` class into the
 * regular `className` attribute. Nothing about the saved markup changes, so
 * there are no block validation issues and the front end needs nothing new.
 *
 * Styles that cannot work together form a group (filter `gallery_styles_groups`
 * in PHP), and at most one style of a group can be active. Adding a style
 * replaces the other members of its group and a snackbar tells which one.
 */
import { __, _x, sprintf } from '@wordpress/i18n';
import { createHigherOrderComponent } from '@wordpress/compose';
import { store as blockEditorStore } from '@wordpress/block-editor';
import { store as blocksStore } from '@wordpress/blocks';
import { useDispatch, useSelect } from '@wordpress/data';
import { useEffect, useRef } from '@wordpress/element';
import { store as noticesStore } from '@wordpress/notices';

import { getLayout, getNeighbour } from './style-groups';

const STYLE_PREFIX = 'is-style-';

/**
 * The exclusion groups of one block, as printed by PHP.
 *
 * @param {string} blockName Block name.
 * @return {string[][]} Groups of style names.
 */
function getGroups(blockName) {
    const groups = window.galleryStylesConfig?.groups?.[blockName];
    return Array.isArray(groups)
        ? groups.filter((group) => Array.isArray(group))
        : [];
}

/**
 * Split a className into the style names and all other classes.
 *
 * @param {string} className The className attribute.
 * @return {{styles: string[], others: string[]}} Style names and other classes.
 */
function splitClassName(className) {
    const styles = [];
    const others = [];
    (className ?? '')
        .split(/\s+/)
        .filter(Boolean)
        .forEach((name) => {
            if (name.startsWith(STYLE_PREFIX)) {
                styles.push(name.slice(STYLE_PREFIX.length));
            } else {
                others.push(name);
            }
        });
    return { styles: [...new Set(styles)], others };
}

/**
 * Write the style names back into a className.
 *
 * @param {string[]} styles Style names.
 * @param {string[]} others Other classes.
 * @return {string|undefined} The className, or `undefined` when empty.
 */
function joinClassName(styles, others) {
    const className = [
        ...others,
        ...styles.map((style) => STYLE_PREFIX + style),
    ].join(' ');
    return className || undefined;
}

/**
 * Keep at most one style per group. The styles that were added last win: every
 * other member of their group is dropped.
 *
 * @param {string[]}   styles Style names, in their current order.
 * @param {string[]}   added  The style names that were just added.
 * @param {string[][]} groups Exclusion groups.
 * @return {{styles: string[], replaced: Array<[string, string]>}} The resolved
 *         styles, and the pairs [added, replaced] for the notice.
 */
function resolveGroups(styles, added, groups) {
    const removed = new Set();
    const replaced = [];

    added.forEach((style) => {
        groups
            .filter((group) => group.includes(style))
            .forEach((group) => {
                styles.forEach((other) => {
                    if (
                        other !== style &&
                        group.includes(other) &&
                        !removed.has(other) &&
                        !added.includes(other)
                    ) {
                        removed.add(other);
                        replaced.push([style, other]);
                    }
                });
            });
    });

    return {
        styles: styles.filter((style) => !removed.has(style)),
        replaced,
    };
}

/**
 * The style a button of core's Styles panel stands for.
 *
 * WordPress 7.2+ has the style name in the `id` of the button. Up to 7.1 there
 * is no `id`, but the label in `aria-label`. The text of the button is the last
 * resort, should both be missing.
 *
 * @param {Element}  button      The button.
 * @param {Object[]} blockStyles All styles in the panel, with "Default".
 * @return {Object|undefined} The style, or `undefined` when it isn't found or
 *                            when the label is used by several styles.
 */
function getButtonStyle(button, blockStyles) {
    const name = button.id.replace(/^block-editor-block-styles-\d+-/, '');
    const byName = blockStyles.find((style) => style.name === name);
    if (byName) {
        return byName;
    }
    const label =
        button.getAttribute('aria-label') ?? button.textContent.trim();
    const byLabel = blockStyles.filter(
        (style) => (style.label || style.name) === label
    );
    return byLabel.length === 1 ? byLabel[0] : undefined;
}

/**
 * Set an attribute only when it changes, so the observers don't loop.
 *
 * @param {Element} element Element.
 * @param {string}  name    Attribute name.
 * @param {string}  value   Attribute value.
 */
function setAttribute(element, name, value) {
    if (element.getAttribute(name) !== value) {
        element.setAttribute(name, value);
    }
}

/**
 * Give a button the look of core's `solid` or `outline` variant (WordPress
 * 7.2+). The variants are hashed class names, so they are taken from the
 * buttons: core always renders one of them solid and the others outline.
 *
 * @param {Element[]} items    All style buttons.
 * @param {Element}   button   The button to change.
 * @param {boolean}   isActive Whether its style is active.
 */
function setVariant(items, button, isActive) {
    const find = (suffix) => {
        for (const item of items) {
            const name = [...item.classList].find((c) => c.endsWith(suffix));
            if (name) {
                return name;
            }
        }
    };
    const solid = find('__is-solid');
    const outline = find('__is-outline');
    if (!solid || !outline || button.classList.contains(solid) === isActive) {
        return;
    }
    button.classList.replace(
        isActive ? outline : solid,
        isActive ? solid : outline
    );
}

/**
 * Multiple selection with core's style buttons.
 *
 * Core's "Styles" panel sets exactly one style per click and has no API to
 * change that. So the clicks on its buttons are caught (capture phase, before
 * React's own handling on the root) and handed to `onSelect()`, which toggles
 * the style: a click on an inactive button adds its style, on an active one
 * removes it, and "Default" removes them all.
 *
 * See `getButtonStyle()` for how a button is matched with its style. A button
 * without a match is left to core.
 *
 * Since WordPress 7.2 the buttons are the radios of a composite widget: core
 * selects a style as soon as its button gets the focus, by mouse or with the
 * arrow keys. With several styles that can't work - moving through the buttons
 * would change the selection. So focus and arrow keys are caught too, the arrow
 * keys only move the focus, and Space, Enter or a click toggle the style. The
 * buttons become checkboxes, a radio group can't have several checked radios.
 *
 * Core also marks only one button as active - the first `is-style-*` class it
 * finds. Instead every button whose style is in the className is marked
 * active, and "Default" only when no style is. The buttons are core's, so their
 * state is set on the DOM and set again whenever core renders them anew. It is
 * set for every button, every time: React only touches a button whose own
 * props changed, so a mark set here would otherwise outlive its style.
 *
 * Should core's markup change, so that the buttons are not found or not matched,
 * they simply behave as core's again - one style at a time. Styles can then
 * still be combined by hand in "Additional CSS class(es)", where the groups
 * apply too.
 *
 * @param {boolean}  active      Whether the block is selected.
 * @param {string[]} styles      Names of the active styles.
 * @param {Object[]} blockStyles All styles in the panel, with "Default".
 * @param {string[][]} groups    Exclusion groups, shown with frames.
 * @param {Function} onSelect    Called with the clicked style.
 */
function useStyleButtons(active, styles, blockStyles, groups, onSelect) {
    const key = JSON.stringify([
        styles,
        blockStyles.map(({ name, label }) => [name, label]),
        groups,
    ]);
    const selectRef = useRef(onSelect);
    selectRef.current = onSelect;

    useEffect(() => {
        if (!active) {
            return;
        }
        let observed = null;
        const layout = getLayout(blockStyles, groups);

        const getItems = () =>
            observed
                ? [
                      ...observed.querySelectorAll(
                          '.block-editor-block-styles__item'
                      ),
                  ]
                : [];

        const getItem = (event) =>
            event.target.closest?.('.block-editor-block-styles__item');

        // Core's composite widget (WordPress 7.2+), or plain buttons.
        const isComposite = (items) =>
            ['radio', 'checkbox'].includes(items[0]?.getAttribute('role'));

        const onClick = (event) => {
            const button = getItem(event);
            const style = button && getButtonStyle(button, blockStyles);
            if (!style) {
                return;
            }
            event.preventDefault();
            event.stopPropagation();
            selectRef.current(style);
        };

        const onFocus = (event) => {
            const items = getItems();
            const index = items.indexOf(getItem(event));
            if (index === -1 || !isComposite(items)) {
                return;
            }
            event.stopPropagation();
            items.forEach((item, i) =>
                setAttribute(item, 'tabindex', i === index ? '0' : '-1')
            );
        };

        const onKeyDown = (event) => {
            const items = getItems();
            const index = items.indexOf(getItem(event));
            if (
                index === -1 ||
                !isComposite(items) ||
                event.ctrlKey ||
                event.metaKey ||
                event.altKey
            ) {
                return;
            }
            const isRTL =
                window.getComputedStyle(observed).direction === 'rtl';
            // By name in the grid, otherwise the buttons are in rows of two.
            const name = getButtonStyle(items[index], blockStyles)?.name;
            const isNavigation = [
                'ArrowLeft',
                'ArrowRight',
                'ArrowUp',
                'ArrowDown',
                'Home',
                'End',
            ].includes(event.key);
            if (!isNavigation) {
                return;
            }
            event.preventDefault();
            event.stopPropagation();
            if (layout?.cells[name]) {
                const next = getNeighbour(
                    layout.cells,
                    name,
                    event.key,
                    isRTL
                );
                items
                    .find(
                        (item) =>
                            next &&
                            getButtonStyle(item, blockStyles)?.name === next
                    )
                    ?.focus();
                return;
            }
            const next = {
                ArrowLeft: index + (isRTL ? 1 : -1),
                ArrowRight: index + (isRTL ? -1 : 1),
                ArrowUp: index - 2,
                ArrowDown: index + 2,
                Home: 0,
                End: items.length - 1,
            }[event.key];
            items[next]?.focus();
        };

        // Only when every button has a place, so that none ends up in a frame
        // it doesn't belong to.
        const applyLayout = (items) => {
            const cells = items.map(
                (item) =>
                    layout?.cells[getButtonStyle(item, blockStyles)?.name]
            );
            if (!cells.length || !cells.every(Boolean)) {
                observed?.removeAttribute('data-gallery-styles-groups');
                items.forEach((item) => {
                    item.removeAttribute('data-gallery-styles-group');
                    item.style.removeProperty('grid-area');
                });
                return;
            }
            setAttribute(
                observed,
                'data-gallery-styles-groups',
                String(layout.frames.length)
            );
            layout.frames.forEach((rows, index) =>
                observed.style.setProperty(
                    `--gallery-styles-frame-${index}`,
                    rows
                )
            );
            items.forEach((item, index) => {
                const { row, column, span, frame } = cells[index];
                item.style.gridArea = `${row} / ${column} / auto / span ${span}`;
                if (frame !== undefined) {
                    setAttribute(
                        item,
                        'data-gallery-styles-group',
                        String(frame)
                    );
                }
            });
        };

        const listeners = {
            click: onClick,
            focusin: onFocus,
            keydown: onKeyDown,
        };
        const listen = (method) =>
            Object.entries(listeners).forEach(([type, listener]) =>
                observed?.[method](type, listener, true)
            );

        const apply = () => {
            const variants = document.querySelector(
                '.block-editor-block-inspector .block-editor-block-styles__variants'
            );
            if (variants !== observed) {
                buttonObserver.disconnect();
                listen('removeEventListener');
                observed = variants;
                if (variants) {
                    listen('addEventListener');
                    buttonObserver.observe(variants, {
                        attributes: true,
                        subtree: true,
                        attributeFilter: [
                            'class',
                            'aria-current',
                            'aria-checked',
                            'role',
                        ],
                    });
                }
            }

            const items = getItems();
            applyLayout(items);
            const composite = isComposite(items);
            if (composite) {
                setAttribute(observed, 'role', 'group');
            }
            items.forEach((button) => {
                if (composite) {
                    setAttribute(button, 'role', 'checkbox');
                }
                const style = getButtonStyle(button, blockStyles);
                if (!style) {
                    return;
                }
                const isActive = style.isDefault
                    ? !styles.length
                    : styles.includes(style.name);
                if (composite) {
                    setAttribute(button, 'aria-checked', String(isActive));
                    setVariant(items, button, isActive);
                    return;
                }
                if (button.classList.contains('is-active') !== isActive) {
                    button.classList.toggle('is-active', isActive);
                }
                setAttribute(button, 'aria-current', String(isActive));
            });
        };

        const buttonObserver = new MutationObserver(apply);
        const treeObserver = new MutationObserver(apply);
        apply();
        treeObserver.observe(document.body, { childList: true, subtree: true });

        return () => {
            treeObserver.disconnect();
            buttonObserver.disconnect();
            listen('removeEventListener');
        };
    }, [active, key]);
}

const withStyleButtons = createHigherOrderComponent(
    (BlockEdit) => (props) => {
        const { name, attributes, setAttributes, isSelected } = props;
        const groups = getGroups(name);

        // Only blocks that have groups configured select several styles.
        if (!window.galleryStylesConfig?.groups?.[name]) {
            return <BlockEdit {...props} />;
        }

        const allStyles = useSelect(
            (select) => select(blocksStore).getBlockStyles(name),
            [name]
        );
        const blockStyles = (allStyles ?? []).filter(
            (style) => !style.isDefault
        );
        // The styles in the panel: without a default style, core adds one. Its
        // label is core's, so it needs core's translation - no text domain.
        const panelStyles =
            allStyles && allStyles.length !== blockStyles.length
                ? allStyles
                : [
                      {
                          name: 'default',
                          label: _x( 'Default', 'block style' ),
                          isDefault: true,
                      },
                      ...blockStyles,
                  ];
        const { createInfoNotice } = useDispatch(noticesStore);

        const labelOf = (style) =>
            blockStyles.find((s) => s.name === style)?.label || style;
        const isKnown = (style) => blockStyles.some((s) => s.name === style);

        const { styles, others } = splitClassName(attributes.className);

        const knownStyles = styles.filter(isKnown);

        /**
         * Show which style replaced which.
         *
         * @param {Array<[string, string]>} replaced Pairs [added, replaced].
         */
        function notify(replaced) {
            replaced.forEach(([added, removed]) => {
                createInfoNotice(
                    sprintf(
                        /* translators: 1: added style, 2: replaced style */
                        __( '"%1$s" replaces "%2$s".', 'gallery-styles' ),
                        labelOf(added),
                        labelOf(removed)
                    ),
                    {
                        type: 'snackbar',
                        id: `gallery-styles-replace-${added}-${removed}`,
                    }
                );
            });
        }

        /**
         * The "Additional CSS class(es)" field - and core's buttons, should
         * their clicks not be caught - change the className without going
         * through `setStyles()`. A style they add wins over its group just
         * the same. The className the
         * block was opened with is left as it is - existing content is never
         * changed by merely opening it.
         */
        const previousStyles = useRef(styles);
        const { __unstableMarkNextChangeAsNotPersistent } = useDispatch(
            blockEditorStore
        );
        useEffect(() => {
            const before = previousStyles.current;
            previousStyles.current = styles;

            const added = styles.filter((style) => !before.includes(style));
            if (!added.length) {
                return;
            }
            // "Reset" in the panel menu (WordPress 7.0+) sets the default style,
            // but removes only the first of the others.
            if (added.includes('default')) {
                __unstableMarkNextChangeAsNotPersistent?.();
                setStyles([]);
                return;
            }
            const resolved = resolveGroups(styles, added, groups);
            if (!resolved.replaced.length) {
                return;
            }
            previousStyles.current = resolved.styles;
            __unstableMarkNextChangeAsNotPersistent?.();
            setAttributes({
                className: joinClassName(resolved.styles, others),
            });
            notify(resolved.replaced);
        }, [attributes.className]);

        /**
         * Write the chosen styles. Styles that were just added win over the
         * other members of their group.
         *
         * Style classes the block has but no registered style knows - typed
         * by hand, or from a theme that was switched - stay. `is-style-default`
         * goes as soon as styles are chosen.
         *
         * @param {string[]} next The registered styles that should be active.
         */
        function setStyles(next) {
            const added = next.filter((style) => !styles.includes(style));
            const resolved = resolveGroups(next, added, groups);
            const unknown = styles.filter(
                (style) => !isKnown(style) && style !== 'default'
            );
            const all = [...unknown, ...resolved.styles];

            previousStyles.current = all;
            setAttributes({ className: joinClassName(all, others) });
            notify(resolved.replaced);
        }

        /**
         * A click on one of core's style buttons toggles its style. "Default"
         * removes them all.
         *
         * @param {Object} blockStyle The style of the button.
         */
        function onSelectButton({ name: style, isDefault }) {
            if (isDefault) {
                setStyles([]);
            } else if (knownStyles.includes(style)) {
                setStyles(knownStyles.filter((s) => s !== style));
            } else {
                setStyles([...knownStyles, style]);
            }
        }

        useStyleButtons(
            isSelected,
            knownStyles,
            panelStyles,
            groups,
            onSelectButton
        );

        return <BlockEdit {...props} />;
    },
    'withStyleButtons'
);

export default withStyleButtons;
