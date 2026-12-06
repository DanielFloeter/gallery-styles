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
import { __, sprintf } from '@wordpress/i18n';
import { createHigherOrderComponent } from '@wordpress/compose';
import { store as blockEditorStore } from '@wordpress/block-editor';
import { store as blocksStore } from '@wordpress/blocks';
import { useDispatch, useSelect } from '@wordpress/data';
import { useEffect, useRef } from '@wordpress/element';
import { store as noticesStore } from '@wordpress/notices';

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
 * Multiple selection with core's style buttons.
 *
 * Core's "Styles" panel sets exactly one style per click and has no API to
 * change that. So the clicks on its buttons are caught (capture phase, before
 * React's own handling on the root) and handed to `onSelect()`, which toggles
 * the style: a click on an inactive button adds its style, on an active one
 * removes it, and "Default" removes them all.
 *
 * Core also marks only one button as active - the first `is-style-*` class it
 * finds. Instead every button whose style is in the className is marked
 * active, and "Default" only when no style is. The buttons are core's, so their
 * state is set on the DOM and set again whenever core renders them anew. It is
 * set for every button, every time: React only touches a button whose own
 * props changed, so a mark set here would otherwise outlive its style.
 *
 * Should core's markup change, the buttons are no longer found and simply
 * behave as core's again - one style at a time. Styles can then still be
 * combined by hand in "Additional CSS class(es)", where the groups apply too.
 *
 * @param {boolean}  active   Whether the block is selected.
 * @param {string[]} labels   Labels of the active styles.
 * @param {string[]} known    Labels of all registered styles but "Default".
 * @param {Function} onSelect Called with the label of the clicked button.
 */
function useStyleButtons(active, labels, known, onSelect) {
    const key = labels.join('\n') + '\n\n' + known.join('\n');
    const selectRef = useRef(onSelect);
    selectRef.current = onSelect;

    useEffect(() => {
        if (!active) {
            return;
        }
        let observed = null;

        const onClick = (event) => {
            const button = event.target.closest?.(
                '.block-editor-block-styles__item'
            );
            if (!button) {
                return;
            }
            event.preventDefault();
            event.stopPropagation();
            selectRef.current(button.getAttribute('aria-label'));
        };

        const apply = () => {
            const variants = document.querySelector(
                '.block-editor-block-inspector .block-editor-block-styles__variants'
            );
            if (variants !== observed) {
                buttonObserver.disconnect();
                observed?.removeEventListener('click', onClick, true);
                observed = variants;
                if (variants) {
                    variants.addEventListener('click', onClick, true);
                    buttonObserver.observe(variants, {
                        attributes: true,
                        subtree: true,
                        attributeFilter: ['class', 'aria-current'],
                    });
                }
            }
            if (!variants) {
                return;
            }
            variants
                .querySelectorAll('.block-editor-block-styles__item')
                .forEach((button) => {
                    const label = button.getAttribute('aria-label');
                    const isActive = labels.length
                        ? labels.includes(label)
                        : !known.includes(label);
                    if (button.classList.contains('is-active') !== isActive) {
                        button.classList.toggle('is-active', isActive);
                    }
                    if (
                        button.getAttribute('aria-current') !==
                        String(isActive)
                    ) {
                        button.setAttribute('aria-current', String(isActive));
                    }
                });
        };

        const buttonObserver = new MutationObserver(apply);
        const treeObserver = new MutationObserver(apply);
        apply();
        treeObserver.observe(document.body, { childList: true, subtree: true });

        return () => {
            treeObserver.disconnect();
            buttonObserver.disconnect();
            observed?.removeEventListener('click', onClick, true);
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

        const blockStyles = useSelect(
            (select) =>
                (select(blocksStore).getBlockStyles(name) ?? []).filter(
                    (style) => !style.isDefault
                ),
            [name]
        );
        const { createInfoNotice } = useDispatch(noticesStore);

        const labelOf = (style) =>
            blockStyles.find((s) => s.name === style)?.label || style;
        const nameOf = (label) =>
            blockStyles.find((s) => s.label === label || s.name === label)
                ?.name;

        const { styles, others } = splitClassName(attributes.className);

        const knownStyles = styles.filter((style) => nameOf(style));
        const activeLabels = knownStyles.map(labelOf);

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
                (style) => !nameOf(style) && style !== 'default'
            );
            const all = [...unknown, ...resolved.styles];

            previousStyles.current = all;
            setAttributes({ className: joinClassName(all, others) });
            notify(resolved.replaced);
        }

        /**
         * A click on one of core's style buttons toggles its style. "Default"
         * - or any button no registered style answers to - removes them all.
         *
         * @param {string} label Label of the clicked button.
         */
        function onSelectButton(label) {
            const style = nameOf(label);
            if (!style) {
                setStyles([]);
            } else if (knownStyles.includes(style)) {
                setStyles(knownStyles.filter((s) => s !== style));
            } else {
                setStyles([...knownStyles, style]);
            }
        }

        useStyleButtons(
            isSelected,
            activeLabels,
            blockStyles.map((style) => style.label || style.name),
            onSelectButton
        );

        return <BlockEdit {...props} />;
    },
    'withStyleButtons'
);

export default withStyleButtons;
