import { HOUSE } from '../themes/house.js';
import { range, shuffle } from '../rules/spatial.js';

export function neighbours(w, h, i) {
    const x = i % w;
    const y = Math.floor(i / w);

    const result = [];

    if (x > 0) {
        result.push(i - 1);
    }

    if (x < w - 1) {
        result.push(i + 1);
    }

    if (y > 0) {
        result.push(i - w);
    }

    if (y < h - 1) {
        result.push(i + w);
    }

    return result;
}

export function roomCells(g, room) {
    return range(g.w * g.h).filter(
        i => g.rooms[i] === room
    );
}

export function isConnected(w, h, rooms, room) {
    const cells = range(w * h).filter(
        i => rooms[i] === room
    );

    if (!cells.length) {
        return false;
    }

    const visited = new Set([cells[0]]);
    const queue = [cells[0]];

    while (queue.length) {
        const i = queue.shift();

        for (const j of neighbours(w, h, i)) {
            if (
                rooms[j] === room &&
                !visited.has(j)
            ) {
                visited.add(j);
                queue.push(j);
            }
        }
    }

    return visited.size === cells.length;
}

function splitRectangle(rect, r) {
    const options = [];

    for (let x = 2; x <= rect.w - 2; x++) {
        if (
            x * rect.h >= HOUSE.minRoomArea &&
            (rect.w - x) * rect.h >= HOUSE.minRoomArea
        ) {
            options.push([
                {
                    ...rect,
                    w: x
                },
                {
                    x: rect.x + x,
                    y: rect.y,
                    w: rect.w - x,
                    h: rect.h
                }
            ]);
        }
    }

    for (let y = 2; y <= rect.h - 2; y++) {
        if (
            y * rect.w >= HOUSE.minRoomArea &&
            (rect.h - y) * rect.w >= HOUSE.minRoomArea
        ) {
            options.push([
                {
                    ...rect,
                    h: y
                },
                {
                    x: rect.x,
                    y: rect.y + y,
                    w: rect.w,
                    h: rect.h - y
                }
            ]);
        }
    }

    if (!options.length) {
        return null;
    }

    return shuffle(options, r)[0];
}

function irregularity(w, h, rooms, r) {
    const result = [...rooms];
    const iterations = Math.floor(w * h * 0.4);

    for (let k = 0; k < iterations; k++) {
        const i = Math.floor(r() * result.length);
        const source = result[i];

        const targets = neighbours(w, h, i)
            .map(j => result[j])
            .filter(room => room !== source);

        if (!targets.length) {
            continue;
        }

        const sourceSize = result.filter(
            room => room === source
        ).length;

        if (sourceSize <= HOUSE.minRoomArea) {
            continue;
        }

        const target = shuffle(targets, r)[0];

        result[i] = target;

        const connected = isConnected(
            w, h, result, source
        );

        const narrow = range(w * h).some(j =>
            result[j] === source &&
            neighbours(w, h, j).filter(
                n => result[n] === source
            ).length < 2
        );

        if (!connected || narrow) {
            result[i] = source;
        }
    }

    return result;
}

export function createLayout(w, h, r) {
    const [min, max] = HOUSE.roomCounts[w] ?? [4, 5];

    const targetCount =
        min + Math.floor(r() * (max - min + 1));

    const rectangles = [
        { x: 0, y: 0, w, h }
    ];

    while (rectangles.length < targetCount) {
        const ordered = rectangles
            .map((rect, index) => ({ rect, index }))
            .sort(
                (a, b) =>
                    b.rect.w * b.rect.h -
                    a.rect.w * a.rect.h
            );

        let success = false;

        for (const { rect, index } of ordered) {
            const parts = splitRectangle(rect, r);

            if (!parts) {
                continue;
            }

            rectangles.splice(index, 1, ...parts);
            success = true;
            break;
        }

        if (!success) {
            return null;
        }
    }

    const rooms = Array(w * h).fill(-1);

    rectangles.forEach((rect, room) => {
        for (
            let y = rect.y;
            y < rect.y + rect.h;
            y++
        ) {
            for (
                let x = rect.x;
                x < rect.x + rect.w;
                x++
            ) {
                rooms[y * w + x] = room;
            }
        }
    });

    return w >= 9
        ? irregularity(w, h, rooms, r)
        : rooms;
}