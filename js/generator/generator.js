import { CONFIG, MODES } from '../config.js';

import {
    range,
    rng,
    shuffle,
    row,
    conflict,
    available
} from '../rules/spatial.js';

import { matches } from '../rules/registry.js';
import { poolFor } from './clues.js';
import { solve } from '../solver/logical.js';
import { countSolutions } from '../solver/exhaustive.js';

const EDGE_RULES = [
    'leftEdge',
    'rightEdge',
    'topEdge',
    'bottomEdge'
];

const OBJECT_RULES = [
    'on',
    'beside',
    'diagonal',
    'sameRowObject',
    'sameColumnObject',
    'above',
    'below',
    'front',
    'behind',
    'notBeside',
    'roomWith',
    'roomWithout',
    'either',
    'besideAnd',
    'besideOr',
    'besideNot'
];

function layout(w, h, variant) {
    return range(w * h).map(i => {
        const x = i % w;
        const y = Math.floor(i / w);

        const split = Math.floor(h / 2) +
            (variant % 2 && x >= Math.floor(w / 2) ? 1 : 0);

        if (y < split) {
            return x < Math.floor(w / 2) ? 0 : 1;
        }

        if (w === 9 && h === 9) {
            return 2 + Math.min(2, Math.floor(x / 3));
        }

        return x < Math.floor(w / 2) ? 2 : 3;
    });
}

function placePeople(g, r) {
    const target = shuffle(range(g.roomCount), r)[0];

    const targets = [
        target,
        ...shuffle(range(g.roomCount), r)
    ];

    const assignment = {};

    function place(k) {
        if (k === g.people.length) {
            return true;
        }

        const person = g.people[k];

        const cells = shuffle(
            range(g.w * g.h).filter(i =>
                g.rooms[i] === targets[k]
            ),
            r
        );

        for (const i of cells) {
            const blocked = Object.values(assignment).some(j =>
                conflict(g, i, j)
            );

            if (blocked) {
                continue;
            }

            assignment[person.id] = i;

            if (place(k + 1)) {
                return true;
            }

            delete assignment[person.id];
        }

        return false;
    }

    return place(0) ? assignment : null;
}

function placeObjects(g, assignment, r) {
    const used = new Set();
    const occupied = new Set(Object.values(assignment));

    const maxObjects = Math.floor(g.w * g.h / 5);
    const types = Object.keys(CONFIG.objects);

    for (const i of shuffle(range(g.w * g.h), r)) {
        if (g.objects.length >= maxObjects) {
            break;
        }

        const type = shuffle(types, r)[0];
        const definition = CONFIG.objects[type];

        const cells = range(definition.w).map(x => i + x);

        const invalid = cells.some(j =>
            j >= g.w * g.h ||
            row(g, j) !== row(g, i) ||
            g.rooms[j] !== g.rooms[i] ||
            used.has(j) ||
            (!definition.open && occupied.has(j))
        );

        if (invalid) {
            continue;
        }

        cells.forEach(j => used.add(j));

        g.objects.push({
            type,
            cells
        });
    }
}

function edgeAllowed(g, person, clue) {
    if (!EDGE_RULES.includes(clue.type)) {
        return true;
    }

    if (person.clues.some(c => EDGE_RULES.includes(c.type))) {
        return false;
    }

    const clues = [
        ...person.clues.filter(c => !c.other),
        clue
    ];

    const possible = available(g).filter(i =>
        clues.every(c => matches(g, i, c))
    );

    return possible.length >= 2;
}

function selectClues(g, assignment, r) {
    const pool = shuffle(
        g.people.flatMap(person =>
            poolFor(g, person, assignment).map(clue => ({
                person,
                clue
            }))
        ),
        r
    );

    let result = solve(g, false);

    for (
        let k = 0;
        k < 36 && result.status !== 'solved';
        k++
    ) {
        let best = -1;
        let bestScore = -Infinity;

        for (let j = 0; j < pool.length; j++) {
            const { person, clue } = pool[j];

            if (person.clues.length >= 4) {
                continue;
            }

            if (!edgeAllowed(g, person, clue)) {
                continue;
            }

            const domain = result.domains[person.id];

            const remaining = domain.filter(i =>
                clue.other
                    ? result.domains[clue.other].some(v =>
                        clue.test(g, i, v)
                    )
                    : clue.test(g, i)
            ).length;

            const reduction =
                (domain.length - remaining) /
                Math.max(1, domain.length);

            const objectBonus = OBJECT_RULES.includes(clue.type)
                ? 0.15
                : 0;

            const edgePenalty = EDGE_RULES.includes(clue.type)
                ? 0.15
                : 0;

            const score =
                reduction +
                objectBonus -
                edgePenalty -
                person.clues.length * 0.12;

            if (score > bestScore) {
                bestScore = score;
                best = j;
            }
        }

        if (best < 0) {
            break;
        }

        const { person, clue } = pool.splice(best, 1)[0];

        const { test, ...serial } = clue;

        person.clues.push(serial);

        result = solve(g, false);
    }

    return result.status === 'solved';
}

function removeRedundantClues(g, r) {
    for (const person of shuffle(g.people, r)) {
        for (let k = person.clues.length - 1; k >= 0; k--) {
            const [clue] = person.clues.splice(k, 1);

            if (solve(g, false).status !== 'solved') {
                person.clues.splice(k, 0, clue);
            }
        }
    }
}

function passesQuality(g) {
    const clues = g.people.flatMap(person => person.clues);

    if (clues.length < 4) {
        return false;
    }

    const objectClues = clues.filter(clue =>
        OBJECT_RULES.includes(clue.type)
    );

    if (objectClues.length < Math.ceil(clues.length * 0.6)) {
        return false;
    }

    const edgeClues = clues.filter(clue =>
        EDGE_RULES.includes(clue.type)
    );

    if (edgeClues.length > Math.max(1, Math.floor(clues.length * 0.2))) {
        return false;
    }

    const forbidden = [
        'row',
        'column',
        'sameRoom',
        'rowDistance',
        'colDistance',
        'north',
        'south',
        'east',
        'west'
    ];

    if (clues.some(clue => forbidden.includes(clue.type))) {
        return false;
    }

    for (const person of g.people) {
        const hasEdge = person.clues.some(clue =>
            EDGE_RULES.includes(clue.type)
        );

        if (!hasEdge) {
            continue;
        }

        const unaryClues = person.clues.filter(clue => !clue.other);

        const possible = available(g).filter(i =>
            unaryClues.every(clue => matches(g, i, clue))
        );

        if (possible.length < 2) {
            return false;
        }
    }

    return true;
}

export function generate(w, h, seed = Date.now()) {
    const r = rng(seed);

    for (let attempt = 0; attempt < CONFIG.attempts; attempt++) {
        const rooms = layout(w, h, attempt);
        const roomCount = Math.max(...rooms) + 1;

        const g = {
            w,
            h,
            rooms,
            roomCount,
            mode: MODES.classic,
            seed,
            objects: [],
            people: []
        };

        const names = shuffle(CONFIG.names, r)
            .slice(0, roomCount + 1);

        g.people = names.map(name => ({
            id: name[0],
            name,
            clues: []
        }));

        g.victim = g.people[0].id;

        const assignment = placePeople(g, r);

        if (!assignment) {
            continue;
        }

        placeObjects(g, assignment, r);

        if (!selectClues(g, assignment, r)) {
            continue;
        }

        removeRedundantClues(g, r);

        if (!passesQuality(g)) {
            continue;
        }

        if (countSolutions(g) !== 1) {
            continue;
        }

        g.solution = assignment;

        g.culprit = g.people.find(person =>
            person.id !== g.victim &&
            rooms[assignment[person.id]] ===
            rooms[assignment[g.victim]]
        ).id;

        return g;
    }

    throw new Error(
        'Generation failed: no quality case found. Try New again.'
    );
}