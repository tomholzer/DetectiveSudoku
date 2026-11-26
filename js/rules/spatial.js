import { CONFIG } from '../config.js';

export const range = n =>
    Array.from({ length: n }, (_, i) => i);

export function rng(seed) {
    let s = seed >>> 0;

    return () => {
        s = (
            Math.imul(s, 1664525) + 1013904223
        ) >>> 0;

        return s / 4294967296;
    };
}

export function shuffle(a, r) {
    a = [...a];

    for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(r() * (i + 1));

        [a[i], a[j]] = [a[j], a[i]];
    }

    return a;
}

export const row = (g, i) =>
    Math.floor(i / g.w);

export const col = (g, i) =>
    i % g.w;

export const conflict = (g, a, b) =>
    a === b ||
    (g.mode.uniqueRows && row(g, a) === row(g, b)) ||
    (g.mode.uniqueColumns && col(g, a) === col(g, b));

export const adjacent = (g, a, b) =>
    g.rooms[a] === g.rooms[b] &&
    Math.abs(row(g, a) - row(g, b)) +
    Math.abs(col(g, a) - col(g, b)) === 1;

export const available = g =>
    range(g.w * g.h).filter(i =>
        !g.objects.some(o =>
            !CONFIG.objects[o.type].open &&
            o.cells.includes(i)
        )
    );

export function valid(g, a, full = false) {
    const entries = Object.entries(a);
    const cells = available(g);
    const personIds = new Set(
        g.people.map(person => person.id)
    );

    for (const [person, i] of entries) {
        if (
            !personIds.has(person) ||
            !Number.isInteger(i) ||
            !cells.includes(i)
        ) {
            return false;
        }

        const hasConflict = entries.some(
            ([other, j]) =>
                person !== other &&
                conflict(g, i, j)
        );

        if (hasConflict) {
            return false;
        }
    }

    const victimPosition = a[g.victim];

    if (victimPosition !== undefined) {
        const victimRoom = g.rooms[victimPosition];

        const peopleInVictimRoom = entries.filter(
            ([person, i]) =>
                g.rooms[i] === victimRoom
        ).length;

        if (peopleInVictimRoom > 2) {
            return false;
        }

        if (full && peopleInVictimRoom !== 2) {
            return false;
        }
    }

    if (!full) {
        return true;
    }

    if (
        g.w !== g.h ||
        g.people.length !== g.w ||
        entries.length !== g.people.length ||
        victimPosition === undefined
    ) {
        return false;
    }

    const usedRows = new Set(
        entries.map(([person, i]) => row(g, i))
    );

    const usedColumns = new Set(
        entries.map(([person, i]) => col(g, i))
    );

    return (
        usedRows.size === g.h &&
        usedColumns.size === g.w
    );
}