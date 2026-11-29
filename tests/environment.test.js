import test from 'node:test';
import assert from 'node:assert/strict';

import { CONFIG } from '../js/config.js';
import { HOUSE } from '../js/themes/house.js';
import { rng, valid } from '../js/rules/spatial.js';

import {
    createLayout,
    isConnected,
    roomCells
} from '../js/generator/layout.js';

import {
    furnish,
    furnitureValid,
    objectsInRoom
} from '../js/generator/furniture.js';

import {
    placePeople
} from '../js/generator/placement.js';

import {
    decorate
} from '../js/generator/decoration.js';

for (const [w, h] of CONFIG.sizes) {
    test(`Environment ${w}x${h}`, () => {
        let successful = 0;

        for (let seed = 1; seed <= 100; seed++) {
            const r = rng(seed);
            const rooms = createLayout(w, h, r);

            if (!rooms) {
                continue;
            }

            const g = {
                w,
                h,
                rooms,
                roomCount: Math.max(...rooms) + 1,
                mode: {
                    uniqueRows: true,
                    uniqueColumns: true
                },
                objects: [],
                people: CONFIG.names
                    .slice(0, w)
                    .map(name => ({
                        id: name[0],
                        name,
                        clues: []
                    }))
            };

            g.victim = g.people[0].id;

            for (
                let room = 0;
                room < g.roomCount;
                room++
            ) {
                assert.ok(
                    isConnected(w, h, rooms, room)
                );

                assert.ok(
                    roomCells(g, room).length >=
                    HOUSE.minRoomArea
                );
            }

            if (!furnish(g, r)) {
                continue;
            }

            const assignment = placePeople(g, r);

            if (!assignment) {
                continue;
            }

            decorate(g, assignment, r);

            assert.ok(valid(g, assignment, true));

            const occupied = new Set();

            for (const o of g.objects) {
                for (const i of o.cells) {
                    assert.ok(!occupied.has(i));
                    occupied.add(i);
                }
            }

            for (
                let room = 0;
                room < g.roomCount;
                room++
            ) {
                const objects = objectsInRoom(g, room);

                assert.ok(
                    objects.length >=
                    HOUSE.minObjectsPerRoom
                );

                assert.ok(
                    furnitureValid(g, room)
                );

                for (const o of objects) {
                    assert.ok(
                        HOUSE.rooms[room].allowed
                            .includes(o.type)
                    );
                }
            }

            successful++;
        }

        console.log(
            `${w}x${h}: ${successful}/100 valid environments`
        );

        assert.ok(
            successful > 0,
            'No valid environment generated'
        );
    });
}