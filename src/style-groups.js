/**
 * Frames around the exclusion groups in core's Styles panel.
 *
 * The buttons are core's, so nothing is inserted or moved: the button container
 * becomes a grid, every button gets its place in it, and the `::before` and
 * `::after` of the container draw the frames (see editor.scss). That makes two
 * frames at most. The styles of further groups get rows of their own, but no
 * frame.
 */
const COLUMNS = 6;
const MAX_FRAMES = 2;

/**
 * The groups as they are shown: only styles that are in the panel, every style
 * in one group only, and no groups of a single style. A group that is part of
 * a larger one, e.g. extended by a theme, is dropped.
 *
 * @param {string[]}   names  Names of the styles in the panel.
 * @param {string[][]} groups Exclusion groups.
 * @return {string[][]} Groups of style names.
 */
function getVisibleGroups(names, groups) {
    const present = groups
        .map((group) => names.filter((name) => group.includes(name)))
        .filter((group) => group.length > 1);
    const isPartOf = (group, other) =>
        group.every((name) => other.includes(name));

    const used = new Set();
    return present
        .filter(
            (group, index) =>
                !present.some(
                    (other, i) =>
                        i !== index &&
                        isPartOf(group, other) &&
                        (group.length < other.length || i < index)
                )
        )
        .map((group) => {
            const free = group.filter((name) => !used.has(name));
            free.forEach((name) => used.add(name));
            return free;
        })
        .filter((group) => group.length > 1);
}

/**
 * Place the styles in the grid: "Default" on top, then the styles that combine
 * with every other, then the groups.
 *
 * @param {Object[]}   blockStyles Styles in the panel, with "Default".
 * @param {string[][]} groups      Exclusion groups.
 * @return {?{cells: Object, frames: Array}} The cell of each style by its name
 *         and the rows of the frames, or `null` without a group to show.
 */
export function getLayout(blockStyles, groups) {
    const names = blockStyles
        .filter((style) => !style.isDefault)
        .map((style) => style.name);
    const visible = getVisibleGroups(names, groups);
    if (!visible.length) {
        return null;
    }

    const cells = {};
    const frames = [];
    let row = 1;

    const place = (list, columns, frame) => {
        const span = COLUMNS / columns;
        list.forEach((name, index) => {
            const isAlone =
                index === list.length - 1 && index % columns === 0;
            cells[name] = {
                row: row + Math.floor(index / columns),
                column: isAlone ? 1 : (index % columns) * span + 1,
                span: isAlone ? COLUMNS : span,
                frame,
            };
        });
        row += Math.ceil(list.length / columns);
    };

    blockStyles
        .filter((style) => style.isDefault)
        .forEach((style) => place([style.name], 1));
    place(
        names.filter((name) => !visible.some((group) => group.includes(name))),
        2
    );
    visible.forEach((group, index) => {
        const start = row;
        const hasFrame = index < MAX_FRAMES;
        place(group, group.length === 3 ? 3 : 2, hasFrame ? index : undefined);
        if (hasFrame) {
            frames.push(`${start} / ${row}`);
        }
    });

    return { cells, frames };
}

/**
 * The style next to another one in the grid.
 *
 * @param {Object} cells Cells by style name, see `getLayout()`.
 * @param {string} name  Name of the current style.
 * @param {string} key   Key: an arrow key, Home or End.
 * @param {boolean} isRTL Whether the panel runs from right to left.
 * @return {string|undefined} Name of the next style.
 */
export function getNeighbour(cells, name, key, isRTL) {
    const order = Object.keys(cells).sort(
        (a, b) =>
            cells[a].row - cells[b].row || cells[a].column - cells[b].column
    );
    const index = order.indexOf(name);
    switch (key) {
        case 'Home':
            return order[0];
        case 'End':
            return order[order.length - 1];
        case 'ArrowLeft':
            return order[index + (isRTL ? 1 : -1)];
        case 'ArrowRight':
            return order[index + (isRTL ? -1 : 1)];
    }
    const { row, column } = cells[name];
    const nextRow = row + (key === 'ArrowUp' ? -1 : 1);
    return order
        .filter((other) => cells[other].row === nextRow)
        .reverse()
        .find((other) => cells[other].column <= column);
}
