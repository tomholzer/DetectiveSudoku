import { HOUSE } from '../themes/house.js';
import { shuffle } from '../rules/spatial.js';
import { roomCells } from './layout.js';

import {
    objectsInRoom,
    tryPlaceObject
} from './furniture.js';

export function decorate(g, assignment, r) {
    for (let room = 0; room < g.roomCount; room++) {
        const area = roomCells(g, room).length;

        const target = Math.max(
            HOUSE.minObjectsPerRoom,
            Math.floor(area * 0.3)
        );

        const allowed = HOUSE.rooms[room].allowed
            .filter(type => type !== 'bed');

        while (
            objectsInRoom(g, room).length < target
        ) {
            const success = shuffle(allowed, r)
                .some(type =>
                    tryPlaceObject(
                        g,
                        room,
                        type,
                        r,
                        assignment
                    )
                );

            if (!success) {
                break;
            }
        }
    }
}