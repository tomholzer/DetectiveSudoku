const spatialRules = [
    {
        name: 'Beside / Next to',
        translation: 'Vedle',
        description: 'Directly beside the object.',
        cells: [1, 3, 5, 7]
    },
    {
        name: 'Above',
        translation: 'Nad',
        description: 'Directly above the object.',
        cells: [1]
    },
    {
        name: 'Below',
        translation: 'Pod',
        description: 'Directly below the object.',
        cells: [7]
    },
    {
        name: 'Diagonal',
        translation: 'Úhlopříčně',
        description: 'Diagonally next to the object.',
        cells: [0, 2, 6, 8]
    },
    {
        name: 'Left of',
        translation: 'Vlevo od',
        description: 'Directly to the left.',
        cells: [3]
    },
    {
        name: 'Right of',
        translation: 'Vpravo od',
        description: 'Directly to the right.',
        cells: [5]
    },
    {
        name: 'In front of',
        translation: 'Před',
        description: 'In front of the object.',
        cells: [7],
        direction: true
    },
    {
        name: 'Behind',
        translation: 'Za',
        description: 'Behind the object.',
        cells: [1],
        direction: true
    },
    {
        name: 'Same row',
        translation: 'Ve stejném řádku',
        description: 'In the same horizontal row.',
        cells: [3, 5]
    },
    {
        name: 'Same column',
        translation: 'Ve stejném sloupci',
        description: 'In the same vertical column.',
        cells: [1, 7]
    },
    {
        name: 'Between',
        translation: 'Mezi',
        description: 'Between two objects.',
        cells: [4],
        objects: [3, 5]
    },
    {
        name: 'On',
        translation: 'Na',
        description: 'On the object.',
        cells: [4]
    }
];

function createDiagram(rule) {
    const size = 40;
    const objects = rule.objects ?? [4];

    let content = '';

    for (let i = 0; i < 9; i++) {
        const x = (i % 3) * size;
        const y = Math.floor(i / 3) * size;

        const highlighted = rule.cells.includes(i);

        content += `
            <rect
                x="${x}"
                y="${y}"
                width="${size}"
                height="${size}"
                fill="${highlighted ? '#c5dfb9' : '#f5eddf'}"
                stroke="#a49a89"
                stroke-width="1"
            />
        `;

        if (objects.includes(i)) {
            content += `
                <rect
                    x="${x + 8}"
                    y="${y + 8}"
                    width="24"
                    height="24"
                    rx="4"
                    fill="#c6a584"
                    stroke="#796b58"
                    stroke-width="1.5"
                />
            `;
        }

        if (highlighted) {
            content += `
                <circle
                    cx="${x + 20}"
                    cy="${y + 20}"
                    r="10"
                    fill="#799b68"
                    stroke="#52654c"
                    stroke-width="1.5"
                />
            `;
        }
    }

    if (rule.direction) {
        content += `
            <path
                d="M60 52 V70 M54 64 L60 70 L66 64"
                fill="none"
                stroke="#514b40"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
            />
        `;
    }

    return `
        <svg viewBox="0 0 120 120"
             xmlns="http://www.w3.org/2000/svg">
            ${content}
        </svg>
    `;
}

function createSpatialRules() {
    return `
        <div class="help-grid">
            ${spatialRules.map(rule => `
                <article>
                    <strong>${rule.name}</strong>
                    ${createDiagram(rule)}
                    <strong>${rule.translation}</strong>
                    <small>${rule.description}</small>
                </article>
            `).join('')}
        </div>
    `;
}

function createGameRules() {
    return `
        <h3>Game rules</h3>

        <ul>
            <li>Each row contains exactly one person.</li>
            <li>Each column contains exactly one person.</li>
            <li>Two people cannot occupy the same square.</li>
            <li>Some objects cannot be occupied.</li>
            <li>Use clues to eliminate incorrect positions.</li>
            <li>The victim shares a room with the culprit only.</li>
        </ul>

        <h3>Pravidla hry</h3>

        <ul>
            <li>V každém řádku je právě jedna postava.</li>
            <li>V každém sloupci je právě jedna postava.</li>
            <li>Dvě postavy nesmí být na stejném políčku.</li>
            <li>Některé předměty nelze obsadit.</li>
            <li>Pomocí indicií vylučuj nesprávné pozice.</li>
            <li>Oběť je v místnosti pouze s pachatelem.</li>
        </ul>
    `;
}

function createVocabulary() {
    const vocabulary = [
        ['Chair', 'Židle / křeslo'],
        ['Table', 'Stůl'],
        ['Plant', 'Rostlina'],
        ['Potted plant', 'Rostlina v květináči'],
        ['Bed', 'Postel'],
        ['Box', 'Krabice'],
        ['Bookshelf', 'Knihovna / police na knihy'],
        ['Furniture', 'Nábytek'],
        ['Object', 'Předmět'],

        ['Room', 'Místnost'],
        ['Living room', 'Obývací pokoj'],
        ['Bedroom', 'Ložnice'],
        ['Study', 'Pracovna'],
        ['Kitchen', 'Kuchyně'],
        ['Dining room', 'Jídelna'],
        ['Guest room', 'Pokoj pro hosty'],
        ['Storage room', 'Sklad / komora'],
        ['Reading room', 'Čítárna'],

        ['Wall', 'Stěna'],
        ['Corner', 'Roh'],
        ['Row', 'Řádek'],
        ['Column', 'Sloupec'],
        ['Square', 'Políčko'],
        ['Position', 'Pozice / umístění'],
        ['Edge', 'Okraj'],

        ['Above', 'Nad'],
        ['Below', 'Pod'],
        ['Beside', 'Vedle'],
        ['Next to', 'Vedle'],
        ['Behind', 'Za'],
        ['In front of', 'Před'],
        ['Between', 'Mezi'],
        ['Diagonal', 'Úhlopříčný'],
        ['Diagonally beside', 'Úhlopříčně vedle'],
        ['Directly', 'Přímo'],
        ['Directly above', 'Přímo nad'],
        ['Directly below', 'Přímo pod'],
        ['Left of', 'Vlevo od'],
        ['Right of', 'Vpravo od'],
        ['On', 'Na'],
        ['In', 'V / uvnitř'],
        ['Same row', 'Stejný řádek'],
        ['Same column', 'Stejný sloupec'],
        ['Same room', 'Stejná místnost'],
        ['Different room', 'Jiná místnost'],
        ['Different room from', 'V jiné místnosti než'],
        ['Not beside', 'Ne vedle'],
        ['Beside a wall', 'Vedle stěny'],
        ['In a corner', 'V rohu'],

        ['Left', 'Vlevo / levý'],
        ['Right', 'Vpravo / pravý'],
        ['Top', 'Nahoře / horní část'],
        ['Bottom', 'Dole / spodní část'],
        ['North', 'Sever'],
        ['From the left', 'Zleva'],
        ['From the right', 'Zprava'],
        ['From the top', 'Shora'],
        ['From the bottom', 'Zdola'],
        ['First', 'První'],
        ['Second', 'Druhý'],
        ['First or second', 'První nebo druhý'],

        ['Alone', 'Sám / sama'],
        ['Victim', 'Oběť'],
        ['Culprit', 'Pachatel'],
        ['Murderer', 'Vrah'],
        ['Person', 'Osoba'],
        ['People', 'Lidé / osoby'],
        ['Clue', 'Indicie'],
        ['Case', 'Případ'],
        ['Alone with the murderer', 'O samotě s vrahem'],

        ['I was', 'Byl jsem / byla jsem'],
        ['I was in', 'Byl jsem / byla jsem v'],
        ['I was on', 'Byl jsem / byla jsem na'],
        ['Sitting', 'Sedící'],
        ['Sitting on', 'Sedící na'],
        ['With', 'S / se'],
        ['Without', 'Bez'],
        ['Room with', 'Místnost s'],
        ['Room without', 'Místnost bez'],
        ['Different', 'Jiný / odlišný'],
        ['Same', 'Stejný'],
        ['And', 'A'],
        ['Or', 'Nebo'],
        ['Either', 'Buď'],
        ['Either ... or', 'Buď ... nebo'],
        ['But', 'Ale'],
        ['But not', 'Ale ne'],
        ['Not', 'Ne'],
        ['Any', 'Jakýkoliv / žádný v záporu'],
        ['Not beside any', 'Vedle žádného'],
        ['Only', 'Pouze'],
        ['Exactly', 'Přesně'],
        ['Each', 'Každý'],
        ['Contains', 'Obsahuje'],
        ['Occupy', 'Obsadit'],
        ['Share a room', 'Sdílet místnost'],
        ['Eliminate', 'Vyloučit'],
        ['Incorrect', 'Nesprávný'],
        ['Correct', 'Správný'],
        ['Possible', 'Možný'],
        ['Confirmed', 'Potvrzený'],

        ['Confirm', 'Potvrdit'],
        ['Clear', 'Vymazat'],
        ['Undo', 'Vrátit poslední krok'],
        ['Solve', 'Vyřešit'],
        ['Retry', 'Zkusit znovu'],
        ['Next case', 'Další případ'],
        ['New case', 'Nový případ'],
        ['No victim', 'Bez oběti'],
        ['Help', 'Nápověda'],
        ['Rules', 'Pravidla'],
        ['Spatial rules', 'Prostorová pravidla'],
        ['Vocabulary', 'Slovní zásoba']
    ];

    vocabulary.sort((a, b) =>
        a[0].localeCompare(b[0], 'en', {
            sensitivity: 'base'
        })
    );

    return `
        <table class="help-vocabulary">
            <tbody>
                ${vocabulary.map(([english, czech]) => `
                    <tr>
                        <td>${english}</td>
                        <td>${czech}</td>
                    </tr>
                `).join('')}
            </tbody>
        </table>
    `;
}

export function showHelp() {
    const modal = document.getElementById('helpModal');

    modal.innerHTML = `
        <div class="help-header">
            <h2>Rules &amp; Help</h2>
            <button id="closeHelp" type="button">✕</button>
        </div>

        <div class="help-tabs">
            <button type="button" data-tab="rules">
                Game rules
            </button>

            <button type="button"
                    data-tab="spatial"
                    class="active">
                Spatial rules
            </button>

            <button type="button" data-tab="vocabulary">
                Vocabulary
            </button>
        </div>

        <div id="helpContent">
            ${createSpatialRules()}
        </div>
    `;

    const content = modal.querySelector('#helpContent');
    const tabs = modal.querySelectorAll('[data-tab]');

    const pages = {
        rules: createGameRules,
        spatial: createSpatialRules,
        vocabulary: createVocabulary
    };

    tabs.forEach(button => {
        button.addEventListener('click', () => {
            tabs.forEach(tab => {
                tab.classList.remove('active');
            });

            button.classList.add('active');

            const page = button.dataset.tab;

            content.innerHTML = pages[page]();
        });
    });

    modal.querySelector('#closeHelp').onclick = () => {
        modal.close();
    };

    if (!modal.open) {
        modal.showModal();
    }
}