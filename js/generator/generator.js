import { CONFIG, MODES } from '../config.js';

import {
    rng,
    shuffle,
    available,
    valid
} from '../rules/spatial.js';

import { matches } from '../rules/registry.js';
import { poolFor } from './clues.js';
import { solve } from '../solver/logical.js';
import { countSolutions } from '../solver/exhaustive.js';

import { createLayout } from './layout.js';
import { furnish } from './furniture.js';
import { placePeople } from './placement.js';
import { decorate } from './decoration.js';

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

    if (w !== h || w > CONFIG.names.length) {
        throw new Error('Unsupported board size.');
    }

    for (
        let attempt = 0;
        attempt < CONFIG.attempts;
        attempt++
    ) {
        const rooms = createLayout(w, h, r);

        if (!rooms) {
            continue;
        }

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
            .slice(0, w);

        g.people = names.map(name => ({
            id: name[0],
            name,
            clues: []
        }));

        g.victim = g.people[0].id;

        if (!furnish(g, r)) {
            continue;
        }

        const assignment = placePeople(g, r);

        if (!assignment) {
            continue;
        }

        decorate(g, assignment, r);

        if (!valid(g, assignment, true)) {
            continue;
        }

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