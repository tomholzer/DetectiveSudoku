import { CONFIG } from '../config.js';
import { row, col, adjacent } from './spatial.js';

function wall(g, i, dr, dc) {
    const r = row(g, i) + dr;
    const c = col(g, i) + dc;

    return (
        r < 0 ||
        r >= g.h ||
        c < 0 ||
        c >= g.w ||
        g.rooms[r * g.w + c] !== g.rooms[i]
    );
}

function objectMatches(g, i, type, predicate) {
    return g.objects.some(object =>
        (!type || object.type === type) &&
        object.cells.some(j => predicate(g, i, j))
    );
}

function sameRoom(g, i, j) {
    return g.rooms[i] === g.rooms[j];
}

function near(g, i, type) {
    return objectMatches(g, i, type, adjacent);
}

function diagonal(g, i, type) {
    return objectMatches(g, i, type, (g, i, j) =>
        sameRoom(g, i, j) &&
        Math.abs(row(g, i) - row(g, j)) === 1 &&
        Math.abs(col(g, i) - col(g, j)) === 1
    );
}

function on(g, i, type) {
    return g.objects.some(object =>
        object.type === type &&
        object.cells.includes(i)
    );
}

function has(g, i, type) {
    return objectMatches(g, i, type, sameRoom);
}

function alignedRow(g, i, type) {
    return objectMatches(g, i, type, (g, i, j) =>
        i !== j &&
        row(g, i) === row(g, j)
    );
}

function alignedColumn(g, i, type) {
    return objectMatches(g, i, type, (g, i, j) =>
        i !== j &&
        col(g, i) === col(g, j)
    );
}

function verticalOffset(g, i, type, offset) {
    return objectMatches(g, i, type, (g, i, j) =>
        sameRoom(g, i, j) &&
        col(g, i) === col(g, j) &&
        row(g, i) === row(g, j) + offset
    );
}

function front(g, i, type) {
    if (CONFIG.objects[type]?.front !== 'down') {
        return false;
    }

    return verticalOffset(g, i, type, 1);
}

function behind(g, i, type) {
    if (CONFIG.objects[type]?.front !== 'down') {
        return false;
    }

    return verticalOffset(g, i, type, -1);
}

export const RULES = {
    room: (g, i, c) =>
        g.rooms[i] === c.value,

    on: (g, i, c) =>
        on(g, i, c.value),

    beside: (g, i, c) =>
        near(g, i, c.value),

    diagonal: (g, i, c) =>
        diagonal(g, i, c.value),

    sameRowObject: (g, i, c) =>
        alignedRow(g, i, c.value),

    sameColumnObject: (g, i, c) =>
        alignedColumn(g, i, c.value),

    above: (g, i, c) =>
        verticalOffset(g, i, c.value, -1),

    below: (g, i, c) =>
        verticalOffset(g, i, c.value, 1),

    front: (g, i, c) =>
        front(g, i, c.value),

    behind: (g, i, c) =>
        behind(g, i, c.value),

    notBeside: (g, i, c) =>
        !near(g, i, c.value),

    roomWith: (g, i, c) =>
        has(g, i, c.value),

    roomWithout: (g, i, c) =>
        !has(g, i, c.value),

    wall: (g, i) =>
        [[1, 0], [-1, 0], [0, 1], [0, -1]]
            .some(([r, c]) => wall(g, i, r, c)),

    corner: (g, i) =>
        (wall(g, i, 1, 0) || wall(g, i, -1, 0)) &&
        (wall(g, i, 0, 1) || wall(g, i, 0, -1)),

    noFurniture: (g, i) =>
        !near(g, i),

    either: (g, i, c) =>
        c.value.some(type => on(g, i, type)),

    besideAnd: (g, i, c) =>
        near(g, i, c.value[0]) &&
        near(g, i, c.value[1]),

    besideOr: (g, i, c) =>
        near(g, i, c.value[0]) ||
        near(g, i, c.value[1]),

    besideNot: (g, i, c) =>
        near(g, i, c.value[0]) &&
        !near(g, i, c.value[1]),

    leftEdge: (g, i) =>
        col(g, i) < 2,

    rightEdge: (g, i) =>
        col(g, i) >= g.w - 2,

    topEdge: (g, i) =>
        row(g, i) < 2,

    bottomEdge: (g, i) =>
        row(g, i) >= g.h - 2,

    differentRoom: (g, i, c, j) =>
        g.rooms[i] !== g.rooms[j]
};

export function matches(g, i, c, j) {
    return RULES[c.type](g, i, c, j);
}