// Only the built-in color palettes and numeric scene IDs are used in this SVG.
export function artwork(colors: string[], scene: number) {
  const [sky, dusk, horizon, sun, far, near, ink] = colors;
  const x = [321,151,257][scene] ?? 321;
  const water = Array.from({length: 42}, (_, i) => {
    const length = 6 + (i*37 % 80);
    return `<path d="M${x-length/2+13*Math.sin(i*8)} ${275+i*2.7}h${length}" stroke="${sun}" opacity=".57"/>`;
  }).join('');
  const details = [
    `<g fill="${ink}"><path d="M0 333H500V344H0zM40 339h14v100H40zm290 0h14v100h-14z"/>
    <path d="M-5 300H252Q268 300 288 331H-5Z"/>
    ${Array.from({length: 12},(_,i)=>`<rect x="${5+i*21}" y="307" width="14" height="12" rx="2" fill="${sun}"/>`).join('')}
    <path d="M256 306h8l10 12h-14z" fill="${sun}"/></g>`,
    `<path d="M210 326h100l-16 12h-71zM257 226v99h-2z" fill="${ink}"/><path d="M251 239v80h-42zM263 244v75h33z" fill="#fff2cb"/>`,
    `<path d="M0 330Q145 235 287 350T500 308V500H0" fill="${near}"/>`
  ];
  return `<svg viewBox="0 0 500 500" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs>
      <linearGradient id="sky" x2="0" y2="1"><stop stop-color="${sky}"/><stop offset=".7" stop-color="${dusk}"/><stop offset="1" stop-color="${horizon}"/></linearGradient>
      <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency=".67" numOctaves="3" stitchTiles="stitch"/></filter>
    </defs>
    <path fill="url(#sky)" d="M0 0h500v291H0z"/>
    <circle cx="${x}" cy="205" r="64" fill="${sun}"/>
    <path d="M0 185l50 18 45-18 77 48 30-10 66 30 82-13 80-35 70-18v110H0" fill="${far}"/>
    <path d="M0 225l63-8 113 37 96 10 126-8 102-34v278H0" fill="${near}"/>
    <path d="M0 272h500v150H0" fill="${far}"/>${water}
    <path d="M0 267l136 19-28 7 76 8H0zM500 258l-116 26 54 7-110 19h172z" fill="${near}"/>
    <g fill="none" stroke="${ink}" stroke-width="2.4"><path d="M191 168q7-3 13 3 6-9 13-9M220 147q6-2 10 3 4-7 11-7M163 158q4-1 8 3 3-5 8-5"/></g>
    ${details[scene]}
    <path d="M0 353q104 14 150 40 95 26 154-7l196-62v176H0Z" fill="${ink}"/>
    <rect width="100%" height="100%" filter="url(#grain)" opacity=".15" style="mix-blend-mode:overlay"/>
  </svg>`;
}
