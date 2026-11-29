import { CONFIG } from './config.js';
import { range, available, conflict, solve } from './core.js';
import { fresh, candidates, snapshot, undo, confirm } from './player.js';
import { objectArt } from './graphics.js';
import { showHelp } from './help.js?v=0.4.1';

const $ = id => document.getElementById(id);

$('version').textContent = `v${CONFIG.version}`;

let g;
let s;
let active;
let exclude = false;
let worker;

const modal = $('modal');

function save() {
    try {
        localStorage.setItem(
            CONFIG.storage,
            JSON.stringify({ g, s, active })
        );
    } catch {
    }
}

function dialog(title, options) {
    modal.replaceChildren();

    const h = document.createElement('h3');
    h.textContent = title;

    modal.append(h);

    for (const [label, fn] of options) {
        const b = document.createElement('button');

        b.textContent = label;

        b.onclick = () => {
            modal.close();
            fn();
        };

        modal.append(b);
    }

    modal.showModal();
}

function render() {
    if (!g) {
        return;
    }

    let svg = `
        <svg
            viewBox="-2 -2 ${g.w * 60 + 4} ${g.h * 60 + 4}"
            xmlns="http://www.w3.org/2000/svg">

            <defs>
                <pattern
                    id="wood"
                    width="20"
                    height="40"
                    patternUnits="userSpaceOnUse">

                    <path
                        d="M0 0V40 M10 0V40 M0 20H10"
                        stroke="#927b60"
                        opacity=".25"
                        fill="none"
                    />
                </pattern>

                <pattern
                    id="tile"
                    width="15"
                    height="15"
                    patternUnits="userSpaceOnUse">

                    <path
                        d="M0 0H15V15"
                        stroke="#718a80"
                        opacity=".3"
                        fill="none"
                    />
                </pattern>
            </defs>
    `;

    for (const i of range(g.w * g.h)) {
        const x = i % g.w * 60;
        const y = Math.floor(i / g.w) * 60;
        const r = g.rooms[i];

        svg += `
            <rect
                x="${x}"
                y="${y}"
                width="60"
                height="60"
                fill="${CONFIG.roomColors[r]}"
                stroke="#aaa08d"
                stroke-width=".6"
            />

            <rect
                x="${x}"
                y="${y}"
                width="60"
                height="60"
                fill="url(#${r % 2 ? 'tile' : 'wood'})"
            />
        `;
    }

    svg += g.objects
        .map(o => objectArt(o, g))
        .join('');

    for (const i of range(g.w * g.h)) {
        const x = i % g.w * 60;
        const y = Math.floor(i / g.w) * 60;

        const p = Object.keys(s.placed)
            .find(k => s.placed[k] === i);

        const cross = Object.values(s.placed)
            .some(j => j !== i && conflict(g, i, j));

        const notes = g.people.filter(person =>
            !(person.id in s.placed) &&
            candidates(g, s, person.id).includes(i)
        );

        svg += `<g transform="translate(${x} ${y})">`;

        if (p) {
            svg += `
                <circle
                    cx="30"
                    cy="30"
                    r="22"
                    fill="#a5bd96"
                    stroke="#58734d"
                />

                <text
                    x="30"
                    y="39"
                    text-anchor="middle"
                    font-size="26"
                    font-weight="bold">

                    ${p}

                </text>
            `;
        } else if (cross) {
            svg += `
                <path
                    d="M19 19L41 41M41 19L19 41"
                    stroke="#777"
                    stroke-width="2"
                />
            `;
        } else {
            notes
                .slice(0, CONFIG.maxVisible)
                .forEach((person, k) => {
                    svg += `
                        <text
                            x="${10 + k % 2 * 20}"
                            y="${16 + Math.floor(k / 2) * 20}"
                            font-size="16"
                            font-weight="bold"
                            fill="${person.id === active
                                ? '#204f25'
                                : '#50564b'}">

                            ${person.id}

                        </text>
                    `;
                });

            if (notes.length > CONFIG.maxVisible) {
                svg += `
                    <text
                        x="39"
                        y="55"
                        font-size="12">

                        +${notes.length - CONFIG.maxVisible}

                    </text>
                `;
            }
        }

        if (s.excluded.includes(i)) {
            svg += `
                <text
                    x="43"
                    y="54"
                    fill="#a44"
                    font-size="13">

                    ⊘V

                </text>
            `;
        }

        if (
            i % g.w === 0 ||
            g.rooms[i - 1] !== g.rooms[i]
        ) {
            svg += `
                <path
                    d="M0 0V60"
                    stroke="#514b40"
                    stroke-width="3"
                />
            `;
        }

        if (
            i < g.w ||
            g.rooms[i - g.w] !== g.rooms[i]
        ) {
            svg += `
                <path
                    d="M0 0H60"
                    stroke="#514b40"
                    stroke-width="3"
                />
            `;
        }

        svg += `
            <rect
                data-cell="${i}"
                width="60"
                height="60"
                fill="transparent"
            />
            </g>
        `;
    }

    svg += `
        <rect
            width="${g.w * 60}"
            height="${g.h * 60}"
            fill="none"
            stroke="#514b40"
            stroke-width="3"
            pointer-events="none"
        />
    `;

    for (let r = 0; r < g.roomCount; r++) {
        const i = g.rooms.indexOf(r);
        const name = CONFIG.roomNames[r];

        const x = i % g.w * 60 + 4;
        const y = Math.floor(i / g.w) * 60 + 10;

        const labelWidth = name.length * 5.2 + 8;

        svg += `
            <g pointer-events="none">
                <rect
                    x="${x - 3}"
                    y="${y - 9}"
                    width="${labelWidth}"
                    height="13"
                    rx="3"
                    fill="#faf6e9"
                    stroke="#a99b80"
                    stroke-width=".5"
                />

                <text
                    x="${x}"
                    y="${y}"
                    font-size="9"
                    font-weight="bold"
                    fill="#514b40">
                    ${name}
                </text>
            </g>
        `;
    }

    svg += '</svg>';

    $('board').innerHTML = svg;
    $('people').replaceChildren();

    for (const p of g.people) {
        const b = document.createElement('button');

        const symbol = p.id === g.victim ? '†' : '♟';
        const confirmed = p.id in s.placed ? ' ✓' : '';

        b.textContent = `${symbol} ${p.id}${confirmed}`;
        b.title = p.name;
        b.className = p.id === active ? 'active' : '';

        b.onclick = () => {
            active = p.id;
            exclude = false;

            render();
        };

        $('people').append(b);
    }

    $('clues').innerHTML = `
        <h2>Case clues</h2>

        <p>
            Exactly one person per row and column.
            Rooms may contain any number of people.
            The victim shares a room only with the murderer.
            Next to means sharing an edge in the same room.
            North is up.
        </p>

        ${g.people.map(p => {
            const isPlaced = p.id in s.placed;

            const hasNotes =
                candidates(g, s, p.id).length > 0;

            const className = isPlaced
                ? 'clue-confirmed'
                : hasNotes
                    ? 'clue-marked'
                    : '';

            const marker = !isPlaced && hasNotes
                ? ' *'
                : '';

            return `
                <p class="${className}">
                    <b>
                        ${p.name}${p.id === g.victim
                            ? ' — Victim'
                            : ''}${marker}
                    </b>

                    <br>

                    ${p.id === g.victim
                        ? 'Alone with the murderer.<br>'
                        : ''}

                    ${p.clues.map(c => c.text).join('<br>')}
                </p>
            `;
        }).join('')}
    `;

    $('confirm').disabled =
        !active ||
        active in s.placed ||
        candidates(g, s, active).length !== 1;

    $('exclude').classList.toggle('active', exclude);
    
    $('confirm').disabled =
        !active ||
        active in s.placed ||
        candidates(g, s, active).length !== 1;

    $('exclude').classList.toggle('active', exclude);

    $('undo').disabled = !s.history.length;

    $('status').textContent = active
        ? `${active}: ${
            active in s.placed
                ? 'confirmed'
                : candidates(g, s, active).length +
                    ' marked positions'
        }`
        : '';

    save();
}

function start() {
    worker?.terminate();

    $('status').textContent = 'Generating case…';
    $('new').disabled = true;

    worker = new Worker(
        new URL('./worker.js', import.meta.url),
        { type: 'module' }
    );

    worker.onmessage = ({ data }) => {
        $('new').disabled = false;

        if (data.error) {
            $('status').textContent = data.error;
            return;
        }

        g = data.game;
        s = fresh();
        active = g.people[0].id;
        exclude = false;

        render();
    };

    worker.onerror = () => {
        $('new').disabled = false;
        $('status').textContent = 'Generation error';
    };

    worker.postMessage(
        $('size').value.split('×').map(Number)
    );
}

$('board').onclick = e => {
    let i = e.target.dataset.cell;

    if (i === undefined || !g) {
        return;
    }

    i = Number(i);

    if (exclude) {
        if (s.placed[g.victim] === i) {
            return;
        }

        snapshot(s);

        s.excluded = s.excluded.includes(i)
            ? s.excluded.filter(j => j !== i)
            : [...s.excluded, i];
    } else {
        if (
            !active ||
            active in s.placed ||
            !available(g).includes(i) ||
            Object.values(s.placed)
                .some(j => conflict(g, i, j))
        ) {
            return;
        }

        snapshot(s);

        const a = s.notes[active] || [];

        s.notes[active] = a.includes(i)
            ? a.filter(j => j !== i)
            : [...a, i];
    }

    render();
};

$('confirm').onclick = () => {
    confirm(g, s, active);

    render();
};

$('exclude').onclick = () => {
    exclude = !exclude;

    render();
};

$('undo').onclick = () => {
    undo(s);

    render();
};

$('clear').onclick = () => {
    dialog('Clear notes', [
        [
            `Clear ${active}`,
            () => {
                snapshot(s);

                delete s.notes[active];
                delete s.placed[active];

                render();
            }
        ],
        [
            'Reset board',
            () => {
                snapshot(s);

                s.notes = {};
                s.placed = {};
                s.excluded = [];

                render();
            }
        ],
        [
            'Cancel',
            () => {}
        ]
    ]);
};

$('finish').onclick = () => {
    dialog('Identify the murderer', [
        ...g.people
            .filter(p => p.id !== g.victim)
            .map(p => [
                p.name,
                () => {
                    dialog(
                        p.id === g.culprit
                            ? 'Correct!'
                            : 'Incorrect',
                        [
                            ['Retry', () => {}],
                            ['Next case', start]
                        ]
                    );
                }
            ]),
        [
            'Cancel',
            () => {}
        ]
    ]);
};

$('story').onclick = () => {
    document.body.classList.toggle('story');
};

$('help').onclick = showHelp;

$('new').onclick = start;

const sizeSelect = $('size');

sizeSelect.replaceChildren();

for (const [width, height] of CONFIG.sizes) {
    const option = document.createElement('option');

    option.value = `${width}×${height}`;
    option.textContent = option.value;

    sizeSelect.append(option);
}

sizeSelect.onchange = start;

try {
    const old = JSON.parse(
        localStorage.getItem(CONFIG.storage)
    );

    if (old?.g) {
        ({ g, s, active } = old);

        $('size').value = `${g.w}×${g.h}`;

        render();
    } else {
        start();
    }
} catch {
    start();
}