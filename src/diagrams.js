/**
 * Hand-authored SVG diagrams. They are decorative teaching aids: all meaning is
 * also in the lesson text, and labelled tasks use HTML hotspots on top.
 */

const wrap = (title, body, view = '0 0 600 340') => `
<svg class="diagram" viewBox="${view}" role="img" aria-label="${title}">
  ${body}
</svg>`;

const badge = (x, y, letter) => `
  <circle cx="${x}" cy="${y}" r="12" fill="#5a3bf5" />
  <text x="${x}" y="${y + 4}" text-anchor="middle" fill="#fff" font-family="Inter, sans-serif" font-size="11" font-weight="700">${letter}</text>`;

export const DIAGRAMS = {
  parabola: wrap('A parabola crossing the x-axis at two roots', `
    <line x1="60" y1="250" x2="540" y2="250" stroke="#b9b4d4" stroke-width="1.5"/>
    <line x1="300" y1="40" x2="300" y2="300" stroke="#b9b4d4" stroke-width="1.5"/>
    <path d="M150 70 Q300 380 450 70" fill="none" stroke="#5a3bf5" stroke-width="3" stroke-linecap="round"/>
    <circle cx="216" cy="250" r="5" fill="#ff6a5c"/>
    <circle cx="384" cy="250" r="5" fill="#ff6a5c"/>
    <text x="204" y="274" fill="#4a4866" font-family="Inter, sans-serif" font-size="12">root 1</text>
    <text x="372" y="274" fill="#4a4866" font-family="Inter, sans-serif" font-size="12">root 2</text>
    <text x="520" y="270" fill="#7a7893" font-family="Inter, sans-serif" font-size="12">x</text>
    <text x="308" y="52" fill="#7a7893" font-family="Inter, sans-serif" font-size="12">y</text>
    <text x="72" y="72" fill="#7a7893" font-family="Inter, sans-serif" font-size="12">y = ax² + bx + c</text>
  `),

  'right-triangle': wrap('A right-angled triangle with labelled sides', `
    <path d="M120 270 L120 90 L470 270 Z" fill="#f0edff" stroke="#5a3bf5" stroke-width="2.5"/>
    <path d="M120 246 L144 246 L144 270" fill="none" stroke="#5a3bf5" stroke-width="2"/>
    <path d="M160 270 A42 42 0 0 0 152 244" fill="none" stroke="#ff6a5c" stroke-width="2"/>
    <text x="166" y="258" fill="#b3352a" font-family="Inter, sans-serif" font-size="12" font-weight="600">θ</text>
    <text x="285" y="86" fill="#4a4866" font-family="Inter, sans-serif" font-size="12">hypotenuse (c)</text>
    <text x="58" y="190" fill="#4a4866" font-family="Inter, sans-serif" font-size="12" transform="rotate(-90 58 190)">opposite (a)</text>
    <text x="285" y="294" fill="#4a4866" font-family="Inter, sans-serif" font-size="12">adjacent (b)</text>
  `),

  'plant-cell': wrap('Plant cell with a nucleus, cell wall, chloroplasts and a vacuole', `
    <rect x="70" y="45" width="460" height="250" rx="26" fill="#e2f7ee" stroke="#0a6b47" stroke-width="7"/>
    <rect x="86" y="61" width="428" height="218" rx="19" fill="#f2fbf7" stroke="#0fae9c" stroke-width="2.5"/>
    <ellipse cx="330" cy="170" rx="105" ry="66" fill="#d9f2ff" stroke="#3b82f6" stroke-width="2"/>
    <circle cx="278" cy="140" r="38" fill="#ffd9e7" stroke="#d946a8" stroke-width="2.5"/>
    <circle cx="278" cy="140" r="13" fill="#d946a8"/>
    <ellipse cx="210" cy="222" rx="22" ry="12" fill="#c7f0a8" stroke="#0a6b47" stroke-width="2" transform="rotate(-20 210 222)"/>
    <ellipse cx="240" cy="245" rx="18" ry="10" fill="#c7f0a8" stroke="#0a6b47" stroke-width="2" transform="rotate(14 240 245)"/>
    <ellipse cx="380" cy="232" rx="20" ry="11" fill="#c7f0a8" stroke="#0a6b47" stroke-width="2" transform="rotate(-8 380 232)"/>
    <ellipse cx="430" cy="115" rx="17" ry="9" fill="#ffd9a8" stroke="#b45309" stroke-width="2" transform="rotate(10 430 115)"/>
    ${badge(282, 132, 'A')}
    ${badge(408, 214, 'B')}
    ${badge(216, 231, 'C')}
    ${badge(330, 88, 'D')}
    <text x="318" y="304" fill="#7a7893" font-family="Inter, sans-serif" font-size="11">cell wall (outer) · membrane · vacuole · chloroplasts</text>
  `, '0 0 600 330'),

  leaf: wrap('Cross-section of a leaf', `
    <rect x="60" y="52" width="480" height="30" rx="8" fill="#ffe9b0" stroke="#b45309" stroke-width="2"/>
    <rect x="60" y="86" width="480" height="34" fill="#e8f7de" stroke="#7bbf5a" stroke-width="1.5"/>
    <rect x="60" y="124" width="480" height="82" fill="#f4fbee" stroke="#7bbf5a" stroke-width="1.5"/>
    <rect x="60" y="210" width="480" height="52" fill="#eef8e6" stroke="#7bbf5a" stroke-width="1.5"/>
    <rect x="60" y="266" width="480" height="30" fill="#e8f7de" stroke="#7bbf5a" stroke-width="1.5"/>
    <g fill="#b7e08f" stroke="#0a6b47" stroke-width="1.2">
      <rect x="108" y="132" width="30" height="66" rx="8"/>
      <rect x="158" y="132" width="30" height="66" rx="8"/>
      <rect x="208" y="132" width="30" height="66" rx="8"/>
      <rect x="258" y="132" width="30" height="66" rx="8"/>
      <rect x="308" y="132" width="30" height="66" rx="8"/>
      <rect x="358" y="132" width="30" height="66" rx="8"/>
      <rect x="408" y="132" width="30" height="66" rx="8"/>
    </g>
    <g fill="none" stroke="#7bbf5a" stroke-width="1.5">
      <circle cx="130" cy="236" r="9"/><circle cx="170" cy="248" r="8"/><circle cx="215" cy="230" r="9"/>
      <circle cx="260" cy="247" r="8"/><circle cx="310" cy="234" r="9"/><circle cx="360" cy="248" r="8"/>
      <circle cx="410" cy="232" r="9"/>
    </g>
    <path d="M420 281 q14 -14 28 0 q-14 14 -28 0" fill="#cfe8ff" stroke="#1c5cb4" stroke-width="2"/>
    ${badge(345, 103, 'A')}
    ${badge(345, 168, 'B')}
    ${badge(434, 281, 'C')}
    <text x="70" y="36" fill="#7a7893" font-family="Inter, sans-serif" font-size="11">waxy cuticle · upper epidermis · palisade mesophyll · spongy mesophyll · lower epidermis</text>
  `, '0 0 600 320'),

  forces: wrap('Free-body diagram of a falling skydiver', `
    <line x1="300" y1="70" x2="300" y2="132" stroke="#ff6a5c" stroke-width="4"/>
    <path d="M300 132 l-9 -14 h18 z" fill="#ff6a5c"/>
    <text x="318" y="98" fill="#b3352a" font-family="Inter, sans-serif" font-size="12" font-weight="600">air resistance</text>
    <circle cx="300" cy="190" r="30" fill="#e6ecff" stroke="#5a3bf5" stroke-width="3"/>
    <path d="M300 220 v62" stroke="#0fae9c" stroke-width="4"/>
    <path d="M300 282 l-9 -14 h18 z" fill="#0fae9c"/>
    <text x="318" y="270" fill="#06766a" font-family="Inter, sans-serif" font-size="12" font-weight="600">weight (W = mg)</text>
    <text x="120" y="196" fill="#4a4866" font-family="Inter, sans-serif" font-size="12">Forces act on the skydiver;</text>
    <text x="120" y="214" fill="#4a4866" font-family="Inter, sans-serif" font-size="12">arrows show direction.</text>
  `, '0 0 600 320'),

  waterfall: wrap('A waterfall retreating upstream and leaving a gorge', `
    <path d="M40 250 L80 250 L80 120 L160 120 L160 90 L240 90 L240 120 L300 120 L300 250 Z" fill="#e8e2d0" stroke="#a89873" stroke-width="2"/>
    <rect x="160" y="90" width="80" height="30" fill="#cdbfa0" stroke="#a89873" stroke-width="2"/>
    <path d="M160 120 q-10 60 -6 120" stroke="#3b82f6" stroke-width="5" fill="none"/>
    <path d="M40 250 q60 -18 120 0 q60 20 140 0" stroke="#3b82f6" stroke-width="4" fill="none"/>
    <ellipse cx="150" cy="246" rx="52" ry="18" fill="#bfe3ff" stroke="#1c5cb4" stroke-width="2"/>
    <path d="M300 118 q80 20 120 66" stroke="#b9b4d4" stroke-width="2" stroke-dasharray="5 5" fill="none"/>
    <text x="345" y="120" fill="#4a4866" font-family="Inter, sans-serif" font-size="12">waterfall retreats</text>
    <text x="345" y="138" fill="#4a4866" font-family="Inter, sans-serif" font-size="12">upstream</text>
    <text x="120" y="292" fill="#4a4866" font-family="Inter, sans-serif" font-size="12">plunge pool</text>
    <text x="292" y="70" fill="#4a4866" font-family="Inter, sans-serif" font-size="12">resistant rock</text>
    <text x="42" y="74" fill="#4a4866" font-family="Inter, sans-serif" font-size="12">gorge</text>
  `, '0 0 600 320'),

  hydrograph: wrap('A storm hydrograph showing peak discharge and lag time', `
    <line x1="70" y1="60" x2="70" y2="260" stroke="#b9b4d4" stroke-width="1.5"/>
    <line x1="70" y1="260" x2="540" y2="260" stroke="#b9b4d4" stroke-width="1.5"/>
    <g fill="#cfe3ff">
      <rect x="110" y="245" width="18" height="15" />
      <rect x="140" y="232" width="18" height="28" />
      <rect x="170" y="240" width="18" height="20" />
      <rect x="200" y="250" width="18" height="10" />
    </g>
    <path d="M110 254 C170 252 190 120 260 96 C330 74 400 200 520 248" fill="none" stroke="#5a3bf5" stroke-width="3"/>
    <circle cx="262" cy="96" r="5" fill="#ff6a5c"/>
    <text x="272" y="86" fill="#b3352a" font-family="Inter, sans-serif" font-size="12">peak discharge</text>
    <line x1="180" y1="260" x2="180" y2="88" stroke="#7a7893" stroke-dasharray="4 4"/>
    <line x1="100" y1="140" x2="262" y2="140" stroke="#7a7893" stroke-dasharray="4 4"/>
    <text x="120" y="132" fill="#4a4866" font-family="Inter, sans-serif" font-size="12">lag time</text>
    <text x="52" y="100" fill="#4a4866" font-family="Inter, sans-serif" font-size="12" transform="rotate(-90 52 100)">discharge</text>
    <text x="500" y="284" fill="#4a4866" font-family="Inter, sans-serif" font-size="12">time</text>
    <text x="94" y="278" fill="#7a7893" font-family="Inter, sans-serif" font-size="10">rainfall bars</text>
  `, '0 0 600 300'),
};

export function diagramSvg(id) {
  return DIAGRAMS[id] ?? wrap(`Diagram: ${id}`, '<text x="20" y="40" fill="#7a7893">Diagram unavailable.</text>');
}
