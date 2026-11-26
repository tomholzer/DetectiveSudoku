export function objectArt(o, g) {
    const i = o.cells[0];
    const x = i % g.w * 60;
    const y = Math.floor(i / g.w) * 60;

    const art = {
        chair: `
            <ellipse
                cx="30" cy="52" rx="19" ry="4"
                fill="#796b58" opacity=".15"
                stroke="none"
            />

            <g stroke="#796b58"
               stroke-width="1.5"
               stroke-linejoin="round">

                <path
                    d="M14 37L13 51Q15 54 18 51L21 37
                       M39 37L42 51Q45 54 47 51L46 37"
                    fill="#b49a7e"
                />

                <path
                    d="M18 20V37H23V20
                       M37 20V37H42V20"
                    fill="#b49a7e"
                />

                <path
                    d="M15 17V12Q15 5 30 5
                       Q45 5 45 12V17
                       Q45 24 30 24
                       Q15 24 15 17Z"
                    fill="#d5bda0"
                />

                <path
                    d="M16 12Q30 2 44 12V18
                       Q30 24 16 18Z"
                    fill="#f5e5c9"
                />

                <path
                    d="M16 29Q30 25 44 29L48 39
                       Q48 44 30 44
                       Q12 44 12 39Z"
                    fill="#d5bda0"
                />

                <path
                    d="M16 29Q30 25 44 29L47 36
                       Q30 42 13 36Z"
                    fill="#f5e5c9"
                />
            </g>
        `,

        table: `
            <ellipse
                cx="30" cy="53" rx="23" ry="3"
                fill="#796b58" opacity=".15"
                stroke="none"
            />

            <g stroke="#796b58"
               stroke-width="1.5"
               stroke-linejoin="round">

                <rect x="10" y="39"
                      width="5" height="15"
                      rx="1" fill="#9c8060"/>

                <rect x="45" y="39"
                      width="5" height="15"
                      rx="1" fill="#9c8060"/>

                <rect x="19" y="39"
                      width="4" height="12"
                      fill="#b09373"/>

                <rect x="37" y="39"
                      width="4" height="12"
                      fill="#b09373"/>

                <rect x="6" y="5"
                      width="48" height="42"
                      rx="3" fill="#b58e65"/>

                <rect x="6" y="5"
                      width="48" height="36"
                      rx="3" fill="#d8b68c"/>
            </g>
        `,

        plant: `
            <circle cx="30" cy="30" r="18"
                    fill="#b58e65"/>

            ${[0, 60, 120, 180, 240, 300].map(a => `
                <ellipse
                    cx="30" cy="20"
                    rx="6" ry="17"
                    fill="#799b68"
                    transform="rotate(${a} 30 30)"
                />
            `).join('')}
        `,

        bed: `
            <rect x="4" y="6"
                  width="112" height="48"
                  rx="5" fill="#9c8874"/>

            <rect x="9" y="11"
                  width="27" height="38"
                  rx="4" fill="#fff5e3"/>

            <rect x="40" y="11"
                  width="71" height="38"
                  rx="3" fill="#c58f80"/>
        `,

        box: `
            <ellipse
                cx="30" cy="53" rx="23" ry="3"
                fill="#796b58" opacity=".15"
                stroke="none"
            />

            <g stroke="#796b58"
               stroke-width="1.5"
               stroke-linejoin="round">

                <rect x="9" y="8"
                      width="42" height="45"
                      rx="2" fill="#b99b6c"/>

                <rect x="9" y="8"
                      width="42" height="32"
                      rx="2" fill="#dcc18c"/>

                <path
                    d="M27 8H34V40H27Z"
                    fill="#c6a571"
                />

                <path
                    d="M9 40H51M30 40V53"
                    fill="none"
                />

                <path
                    d="M13 44H21V49H13Z"
                    fill="#e7d6b1"
                    stroke="none"
                />
            </g>
        `,

        bookshelf: `
            <ellipse
                cx="30" cy="55" rx="23" ry="3"
                fill="#796b58" opacity=".15"
                stroke="none"
            />

            <g stroke="#796b58"
               stroke-width="1.4"
               stroke-linejoin="round">

                <rect x="7" y="4"
                      width="46" height="50"
                      rx="2" fill="#b59b77"/>

                <rect x="11" y="13"
                      width="38" height="37"
                      fill="#998366"/>

                ${[15, 28, 41].map(shelfY => `
                    ${[13, 19, 25, 32, 39].map((bookX, index) => `
                        <rect
                            x="${bookX}"
                            y="${shelfY + index % 2}"
                            width="${index % 2 === 0 ? 5 : 6}"
                            height="${9 - index % 2}"
                            rx=".5"
                            fill="${[
                                '#e9dfbc',
                                '#c3cdb3',
                                '#cbb4b1',
                                '#ddd1aa',
                                '#b8c6c8'
                            ][index]}"
                            stroke-width=".7"
                        />
                    `).join('')}

                    <rect
                        x="10"
                        y="${shelfY + 9}"
                        width="40"
                        height="3"
                        fill="#d5bda0"
                    />
                `).join('')}

                <rect x="6" y="4"
                      width="48" height="8"
                      rx="2" fill="#d5bda0"/>
            </g>
        `
    }[o.type];

    return `
        <g transform="translate(${x} ${y})"
           stroke="#796b58"
           stroke-width="1">
            ${art}
        </g>
    `;
}