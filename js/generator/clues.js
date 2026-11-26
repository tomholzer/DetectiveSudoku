import { CONFIG } from '../config.js';
import { matches } from '../rules/registry.js';
import { available, conflict } from '../rules/spatial.js';

export function poolFor(g, p, a) {
    if (p.id === g.victim) {
        return [];
    }

    const pool = [];
    const i = a[p.id];
    const cells = available(g);

    const types = Object.keys(CONFIG.objects).filter(type =>
        g.objects.some(object => object.type === type)
    );

    function add(type, value, text, other) {
        const c = {
            type,
            value,
            text,
            ...(other ? { other } : {})
        };

        const test = (g, i, j) => matches(g, i, c, j);

        if (!test(g, i, other ? a[other] : undefined)) {
            return;
        }

        if (other) {
            const alwaysTrue = cells.every(x =>
                cells.every(y =>
                    conflict(g, x, y) || test(g, x, y)
                )
            );

            if (alwaysTrue) {
                return;
            }
        } else {
            const possible = cells.filter(x => test(g, x));

            if (possible.length === cells.length) {
                return;
            }
        }

        pool.push({
            ...c,
            test
        });
    }

    const roomName = CONFIG.roomNames[g.rooms[i]].toLowerCase();

    add(
        'room',
        g.rooms[i],
        `I was in the ${roomName}.`
    );

    for (const type of types) {
        const object = CONFIG.objects[type];
        const name = object.name;

        if (object.open) {
            add(
                'on',
                type,
                type === 'chair'
                    ? 'I was sitting on a chair.'
                    : `I was on a ${name}.`
            );
        }

        add(
            'beside',
            type,
            `I was beside a ${name}.`
        );

        add(
            'diagonal',
            type,
            `I was diagonally beside a ${name}.`
        );

        add(
            'sameRowObject',
            type,
            `I was in the same row as a ${name}.`
        );

        add(
            'sameColumnObject',
            type,
            `I was in the same column as a ${name}.`
        );

        if (object.front === 'down') {
            add(
                'front',
                type,
                `I was in front of a ${name}.`
            );

            add(
                'behind',
                type,
                `I was behind a ${name}.`
            );
        } else {
            add(
                'above',
                type,
                `I was directly above a ${name}.`
            );

            add(
                'below',
                type,
                `I was directly below a ${name}.`
            );
        }

        add(
            'notBeside',
            type,
            `I was not beside any ${name}.`
        );

        add(
            'roomWith',
            type,
            `I was in a room with a ${name}.`
        );

        add(
            'roomWithout',
            type,
            `I was in a room without a ${name}.`
        );

        for (const otherType of types) {
            if (type === otherType) {
                continue;
            }

            const otherName = CONFIG.objects[otherType].name;

            add(
                'besideNot',
                [type, otherType],
                `I was beside a ${name}, but not a ${otherName}.`
            );

            if (type < otherType) {
                add(
                    'besideAnd',
                    [type, otherType],
                    `I was beside a ${name} and a ${otherName}.`
                );

                add(
                    'besideOr',
                    [type, otherType],
                    `I was beside a ${name} or a ${otherName}.`
                );
            }
        }
    }

    add(
        'leftEdge',
        null,
        'I was in the first or second column from the left.'
    );

    add(
        'rightEdge',
        null,
        'I was in the first or second column from the right.'
    );

    add(
        'topEdge',
        null,
        'I was in the first or second row from the top.'
    );

    add(
        'bottomEdge',
        null,
        'I was in the first or second row from the bottom.'
    );

    add(
        'wall',
        null,
        'I was beside a wall.'
    );

    add(
        'corner',
        null,
        'I was in a corner of the room.'
    );

    add(
        'noFurniture',
        null,
        'I was not beside any furniture.'
    );

    if (types.includes('chair') && types.includes('bed')) {
        add(
            'either',
            ['chair', 'bed'],
            'I was on a chair or a bed.'
        );
    }

    for (const q of g.people) {
        if (q.id === p.id) {
            continue;
        }

        if (p.id === g.victim || q.id === g.victim) {
            continue;
        }

        add(
            'differentRoom',
            null,
            `I was in a different room from ${q.name}.`,
            q.id
        );
    }

    return pool;
}