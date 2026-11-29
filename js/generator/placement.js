import {
    available,
    range,
    shuffle
} from '../rules/spatial.js';

export function placePeople(g, r) {
    if (
        g.w !== g.h ||
        g.people.length !== g.w
    ) {
        return null;
    }

    const cells = available(g);

    const rows = range(g.h).map(y => ({
        row: y,

        cells: shuffle(
            cells.filter(
                i => Math.floor(i / g.w) === y
            ),
            r
        )
    }));

    if (rows.some(row => !row.cells.length)) {
        return null;
    }

    rows.sort(
        (a, b) => a.cells.length - b.cells.length
    );

    const usedColumns = new Set();
    const positions = [];

    let nodes = 0;
    const maxNodes = 10000;

    function search(index) {
        nodes++;

        if (nodes > maxNodes) {
            return false;
        }

        if (index === rows.length) {
            const counts = Array(g.roomCount).fill(0);

            for (const i of positions) {
                counts[g.rooms[i]]++;
            }

            return counts.includes(2);
        }

        for (const i of rows[index].cells) {
            const column = i % g.w;

            if (usedColumns.has(column)) {
                continue;
            }

            usedColumns.add(column);
            positions.push(i);

            if (search(index + 1)) {
                return true;
            }

            positions.pop();
            usedColumns.delete(column);
        }

        return false;
    }

    if (!search(0)) {
        return null;
    }

    const counts = Array(g.roomCount).fill(0);

    for (const i of positions) {
        counts[g.rooms[i]]++;
    }

    const victimPositions = positions.filter(
        i => counts[g.rooms[i]] === 2
    );

    const victimPosition =
        shuffle(victimPositions, r)[0];

    const remaining = shuffle(
        positions.filter(i => i !== victimPosition),
        r
    );

    const assignment = {
        [g.victim]: victimPosition
    };

    let index = 0;

    for (const person of g.people) {
        if (person.id !== g.victim) {
            assignment[person.id] = remaining[index++];
        }
    }

    return assignment;
}