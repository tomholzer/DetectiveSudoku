import { CONFIG } from '../config.js';
import { HOUSE } from '../themes/house.js';

import {
    range,
    shuffle
} from '../rules/spatial.js';

import {
    neighbours,
    roomCells
} from './layout.js';

export function objectsInRoom(g, room) {
    return g.objects.filter(
        o => g.rooms[o.cells[0]] === room
    );
}

function isWall(g, i, dx, dy) {
    const x = i % g.w + dx;
    const y = Math.floor(i / g.w) + dy;

    return (
        x < 0 ||
        x >= g.w ||
        y < 0 ||
        y >= g.h ||
        g.rooms[y * g.w + x] !== g.rooms[i]
    );
}

function besideWall(g, i) {
    return (
        isWall(g, i, -1, 0) ||
        isWall(g, i, 1, 0) ||
        isWall(g, i, 0, -1) ||
        isWall(g, i, 0, 1)
    );
}

function sameRoomNeighbours(g, i) {
    return neighbours(g.w, g.h, i).filter(
        j => g.rooms[j] === g.rooms[i]
    );
}

function objectAt(g, i) {
    return g.objects.find(
        o => o.cells.includes(i)
    );
}

function footprint(g, type, i) {
    const definition = CONFIG.objects[type];

    return range(definition.w).map(
        offset => i + offset
    );
}

function validFootprint(g, room, cells) {
    return cells.every(i =>
        i >= 0 &&
        i < g.w * g.h &&
        g.rooms[i] === room &&
        Math.floor(i / g.w) ===
            Math.floor(cells[0] / g.w) &&
        !objectAt(g, i)
    );
}

function bedPosition(g, cells) {
    const first = cells[0];
    const last = cells[cells.length - 1];

    const horizontalWall =
        cells.every(i => isWall(g, i, 0, -1)) ||
        cells.every(i => isWall(g, i, 0, 1));

    const corner =
        isWall(g, first, -1, 0) ||
        isWall(g, last, 1, 0);

    const accessible = cells.some(i =>
        sameRoomNeighbours(g, i).some(
            j => !cells.includes(j) && !objectAt(g, j)
        )
    );

    return horizontalWall && corner && accessible;
}

function chairPosition(g, room, i) {
    const objects = objectsInRoom(g, room);

    return objects.some(o => {
        if (o.type === 'bed') {
            return sameRoomNeighbours(
                g, o.cells[0]
            ).includes(i);
        }

        if (
            o.type === 'table' ||
            o.type === 'bookshelf'
        ) {
            return o.cells.some(j =>
                sameRoomNeighbours(g, j).includes(i)
            );
        }

        return false;
    });
}

function placementAllowed(g, room, type, cells) {
    const i = cells[0];

    switch (type) {
        case 'bed':
            return bedPosition(g, cells);

        case 'bookshelf':
            return (
                isWall(g, i, 0, -1) &&
                !isWall(g, i, 0, 1) &&
                !objectAt(g, i + g.w)
            );

        case 'chair':
            return chairPosition(g, room, i);

        case 'plant':
        case 'box':
            return besideWall(g, i);

        case 'table':
            return sameRoomNeighbours(g, i)
                .some(j => !objectAt(g, j));

        default:
            return false;
    }
}

export function furnitureValid(g, room) {
    const objects = objectsInRoom(g, room);

    for (const o of objects) {
        if (o.type === 'bookshelf') {
            const i = o.cells[0];

            if (isWall(g, i, 0, 1)) {
                return false;
            }

            const frontObject = objectAt(
                g, i + g.w
            );

            if (
                frontObject &&
                !CONFIG.objects[frontObject.type].open
            ) {
                return false;
            }
        }

        if (o.type === 'bed') {
            const accessible = o.cells.some(i =>
                sameRoomNeighbours(g, i).some(j => {
                    if (o.cells.includes(j)) {
                        return false;
                    }

                    const other = objectAt(g, j);

                    return (
                        !other ||
                        CONFIG.objects[other.type].open
                    );
                })
            );

            if (!accessible) {
                return false;
            }
        }
    }

    return true;
}

export function tryPlaceObject(
    g,
    room,
    type,
    r,
    assignment = {}
) {
    const occupied = new Set(
        Object.values(assignment)
    );

    const area = roomCells(g, room).length;

    const used = objectsInRoom(g, room)
        .reduce(
            (sum, o) => sum + o.cells.length,
            0
        );

    for (const i of shuffle(roomCells(g, room), r)) {
        const cells = footprint(g, type, i);

        if (!validFootprint(g, room, cells)) {
            continue;
        }

        if (
            used + cells.length >
            Math.floor(area * HOUSE.maxCoverage)
        ) {
            continue;
        }

        if (
            !CONFIG.objects[type].open &&
            cells.some(j => occupied.has(j))
        ) {
            continue;
        }

        if (
            !placementAllowed(
                g, room, type, cells
            )
        ) {
            continue;
        }

        g.objects.push({ type, cells });

        if (!furnitureValid(g, room)) {
            g.objects.pop();
            continue;
        }

        return true;
    }

    return false;
}

function furnishRoom(g, room, r) {
    const definition = HOUSE.rooms[room];

    for (const type of definition.required) {
        if (!tryPlaceObject(g, room, type, r)) {
            return false;
        }
    }

    const hasSeatReference = objectsInRoom(g, room)
        .some(o =>
            ['bed', 'table', 'bookshelf']
                .includes(o.type)
        );

    if (
        hasSeatReference &&
        definition.allowed.includes('chair')
    ) {
        tryPlaceObject(g, room, 'chair', r);
    }

    while (
        objectsInRoom(g, room).length <
        HOUSE.minObjectsPerRoom
    ) {
        const types = shuffle(
            definition.allowed.filter(
                type => type !== 'bed'
            ),
            r
        );

        const success = types.some(type =>
            tryPlaceObject(g, room, type, r)
        );

        if (!success) {
            return false;
        }
    }

    return true;
}

export function furnish(g, r) {
    for (let room = 0; room < g.roomCount; room++) {
        if (!furnishRoom(g, room, r)) {
            return false;
        }
    }

    return true;
}