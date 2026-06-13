/* ============================================================
   QuickQuote — demo data
   Three sample jobs across trades. Each scenario drives the
   camera "scene", the live AI detections, the voice transcript,
   the analysis steps, and the final itemized estimate.
   All money is computed at render time from these line items,
   so the totals are always internally consistent.
   ============================================================ */

/* ---- reusable camera scenes (stylized "phone camera" views) ---- */

const SCENE_PLUMBING = `
<svg viewBox="0 0 320 420" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="wall" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#2b2f3a"/><stop offset="1" stop-color="#1c1f27"/>
    </linearGradient>
    <linearGradient id="tank" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#cdbfa6"/><stop offset="0.5" stop-color="#efe6d2"/><stop offset="1" stop-color="#b6a886"/>
    </linearGradient>
    <linearGradient id="floor" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#2a2d35"/><stop offset="1" stop-color="#15171c"/>
    </linearGradient>
    <radialGradient id="vig" cx="50%" cy="42%" r="75%">
      <stop offset="60%" stop-color="#000" stop-opacity="0"/><stop offset="100%" stop-color="#000" stop-opacity="0.55"/>
    </radialGradient>
  </defs>
  <rect width="320" height="420" fill="url(#wall)"/>
  <rect y="320" width="320" height="100" fill="url(#floor)"/>
  <rect y="316" width="320" height="6" fill="#0e1014" opacity="0.6"/>
  <!-- drip pan -->
  <ellipse cx="160" cy="332" rx="86" ry="16" fill="#3a3d46"/>
  <ellipse cx="160" cy="329" rx="86" ry="16" fill="#23262e"/>
  <!-- tank -->
  <rect x="96" y="120" width="128" height="210" rx="16" fill="url(#tank)"/>
  <rect x="96" y="120" width="128" height="210" rx="16" fill="none" stroke="#8d815f" stroke-width="2"/>
  <ellipse cx="160" cy="120" rx="64" ry="14" fill="#f3ecda"/>
  <rect x="112" y="232" width="96" height="40" rx="6" fill="#d8cdb2" stroke="#9a8d6a" stroke-width="2"/>
  <rect x="120" y="244" width="36" height="16" rx="3" fill="#6f6450" opacity="0.4"/>
  <circle cx="186" cy="252" r="9" fill="#b9ad8b" stroke="#7c7150" stroke-width="2"/>
  <!-- corrosion hint -->
  <path d="M120 150 q8 18 -2 34 q14 6 6 26" stroke="#8a6a3a" stroke-width="3" fill="none" opacity="0.55"/>
  <!-- top pipes -->
  <rect x="120" y="60" width="10" height="62" rx="4" fill="#c8772e"/>
  <rect x="190" y="60" width="10" height="62" rx="4" fill="#9aa0aa"/>
  <rect x="116" y="56" width="18" height="10" rx="3" fill="#a85f22"/>
  <rect x="186" y="56" width="18" height="10" rx="3" fill="#7e848e"/>
  <!-- shutoff valve -->
  <rect x="120" y="92" width="34" height="9" rx="4" fill="#9aa0aa"/>
  <circle cx="120" cy="96" r="9" fill="#c0563a"/>
  <rect x="116" y="93" width="8" height="6" fill="#7c3422"/>
  <!-- gas line -->
  <rect x="214" y="150" width="9" height="120" rx="4" fill="#e0b21e"/>
  <path d="M214 196 q-18 6 -18 22" stroke="#c9c2ac" stroke-width="7" fill="none"/>
  <!-- vent -->
  <rect x="150" y="20" width="20" height="44" rx="5" fill="#aab0ba"/>
  <ellipse cx="160" cy="20" rx="14" ry="5" fill="#cdd2da"/>
  <rect width="320" height="420" fill="url(#vig)"/>
</svg>`;

const SCENE_ELECTRICAL = `
<svg viewBox="0 0 320 420" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="ewall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#33373f"/><stop offset="1" stop-color="#202329"/></linearGradient>
    <linearGradient id="panel" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#d7dade"/><stop offset="0.5" stop-color="#f1f3f5"/><stop offset="1" stop-color="#c2c6cb"/></linearGradient>
    <radialGradient id="evig" cx="50%" cy="42%" r="75%"><stop offset="60%" stop-color="#000" stop-opacity="0"/><stop offset="100%" stop-color="#000" stop-opacity="0.5"/></radialGradient>
  </defs>
  <rect width="320" height="420" fill="url(#ewall)"/>
  <!-- open door -->
  <rect x="36" y="48" width="40" height="320" rx="6" fill="#9aa0a8" stroke="#7b8088" stroke-width="2"/>
  <!-- panel box -->
  <rect x="84" y="44" width="172" height="332" rx="8" fill="#3a3e45"/>
  <rect x="92" y="52" width="156" height="316" rx="4" fill="url(#panel)"/>
  <!-- main breaker -->
  <rect x="120" y="64" width="100" height="34" rx="4" fill="#2c2f35"/>
  <rect x="160" y="70" width="20" height="22" rx="3" fill="#e0e3e7"/>
  <text x="170" y="86" font-size="9" fill="#2c2f35" text-anchor="middle" font-family="monospace">100</text>
  <!-- breaker rows -->
  <g fill="#2c2f35">
    ${Array.from({length:9}).map((_,i)=>{const y=112+i*26;return `<rect x="104" y="${y}" width="60" height="18" rx="3"/><rect x="176" y="${y}" width="60" height="18" rx="3"/>`}).join('')}
  </g>
  <g fill="#cfd3d8">
    ${Array.from({length:9}).map((_,i)=>{const y=116+i*26;return `<rect x="128" y="${y}" width="12" height="10" rx="2"/><rect x="200" y="${y}" width="12" height="10" rx="2"/>`}).join('')}
  </g>
  <!-- a hand-wired mess of conductors -->
  <path d="M120 360 q-20 -120 24 -150 M210 360 q24 -90 -10 -160 M150 360 q4 -60 30 -120" stroke="#111418" stroke-width="3" fill="none" opacity="0.7"/>
  <path d="M134 358 q-6 -80 20 -130" stroke="#b23b2e" stroke-width="3" fill="none" opacity="0.6"/>
  <path d="M196 358 q12 -70 -8 -120" stroke="#ffffff" stroke-width="2.5" fill="none" opacity="0.5"/>
  <!-- rust at top corner -->
  <path d="M236 56 q8 6 6 16 q-10 -2 -12 8" stroke="#8a5a32" stroke-width="3" fill="none" opacity="0.6"/>
  <rect width="320" height="420" fill="url(#evig)"/>
</svg>`;

const SCENE_HVAC = `
<svg viewBox="0 0 320 420" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5b6b7e"/><stop offset="1" stop-color="#3a4453"/></linearGradient>
    <linearGradient id="unit" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#b9bfc6"/><stop offset="0.5" stop-color="#dfe3e7"/><stop offset="1" stop-color="#a7adb5"/></linearGradient>
    <radialGradient id="hvig" cx="50%" cy="42%" r="78%"><stop offset="60%" stop-color="#000" stop-opacity="0"/><stop offset="100%" stop-color="#000" stop-opacity="0.5"/></radialGradient>
  </defs>
  <rect width="320" height="420" fill="url(#sky)"/>
  <!-- siding -->
  <g stroke="#46505e" stroke-width="2" opacity="0.5">${Array.from({length:7}).map((_,i)=>`<line x1="0" y1="${30+i*26}" x2="320" y2="${30+i*26}"/>`).join('')}</g>
  <!-- ground -->
  <rect y="330" width="320" height="90" fill="#6f6a60"/>
  <rect y="326" width="320" height="6" fill="#4d4940"/>
  <!-- concrete pad (heaved) -->
  <polygon points="60,372 268,360 286,408 44,408" fill="#9b958a"/>
  <polygon points="60,372 268,360 270,366 60,378" fill="#b4afa4"/>
  <!-- condenser body -->
  <rect x="78" y="150" width="168" height="200" rx="12" fill="url(#unit)" stroke="#8b9097" stroke-width="2"/>
  <!-- fan grille -->
  <circle cx="162" cy="222" r="62" fill="#2f343b"/>
  <circle cx="162" cy="222" r="62" fill="none" stroke="#8b9097" stroke-width="4"/>
  <g stroke="#565c64" stroke-width="3" fill="none">${Array.from({length:10}).map((_,i)=>{const a=i*36*Math.PI/180;return `<line x1="162" y1="222" x2="${162+58*Math.cos(a)}" y2="${222+58*Math.sin(a)}"/>`}).join('')}</g>
  <g class="fan-blades">${Array.from({length:5}).map((_,i)=>{const a=i*72;return `<path d="M162 222 q26 -10 40 -2 q-6 18 -28 20 z" transform="rotate(${a} 162 222)" fill="#454b53"/>`}).join('')}</g>
  <circle cx="162" cy="222" r="12" fill="#1c2026"/>
  <!-- line set -->
  <path d="M246 250 q40 -4 40 -40 l0 -40" stroke="#caa86a" stroke-width="7" fill="none"/>
  <path d="M250 262 q34 -2 34 -34 l0 -42" stroke="#9aa0a8" stroke-width="9" fill="none" opacity="0.85"/>
  <!-- disconnect box -->
  <rect x="262" y="150" width="34" height="46" rx="4" fill="#3b3f46" stroke="#23262c" stroke-width="2"/>
  <rect x="270" y="160" width="18" height="10" rx="2" fill="#cfd3d8"/>
  <!-- corrosion / rust streaks -->
  <path d="M92 300 q4 22 -2 40 M232 300 q-4 20 2 38" stroke="#7c5a34" stroke-width="3" fill="none" opacity="0.5"/>
  <rect width="320" height="420" fill="url(#hvig)"/>
</svg>`;

/* ------------------------------- SCENARIOS ------------------------------- */

const SCENARIOS = {

  plumbing: {
    id: 'plumbing', emoji: '🔧', label: 'Plumbing',
    blurb: 'Water heater replacement',
    accent: '#3de1b0',
    addr: '142 Oakmont Dr',
    scene: SCENE_PLUMBING,
    chips: ['Tankless or tank', 'Code corrections', 'Permit + haul-away'],
    transcript: [
      { t: 2,  text: 'Alright, so this 40-gallon’s the original — sticker says 2009.' },
      { t: 7,  text: 'Shutoff up top is pretty corroded, I’d swap that out.' },
      { t: 13, text: 'No expansion tank on here, and the gas flex is the old style.' },
      { t: 19, text: 'Clearance is tight, maybe 24 inches, but the 50 will fit.' },
      { t: 25, text: 'Customer wants it up to code, pull a permit and haul the old one.' },
    ],
    detections: [
      { t: 3,  x: 50, y: 55, label: '40-gal gas heater · aged ’09', kind: 'flag' },
      { t: 7,  x: 30, y: 24, label: 'Corroded ¾" shutoff', kind: 'flag' },
      { t: 12, x: 71, y: 18, label: 'No expansion tank', kind: 'add' },
      { t: 16, x: 73, y: 42, label: 'Gas flex · out of code', kind: 'flag' },
      { t: 21, x: 16, y: 58, label: 'Clearance 24" · tight', kind: 'note' },
      { t: 26, x: 60, y: 70, label: 'T&P discharge missing', kind: 'add' },
    ],
    analysis: [
      'Stabilizing footage & sampling frames',
      'Identifying fixtures & connections',
      'Transcribing on-site narration',
      'Flagging code gaps (expansion tank, T&P)',
      'Matching catalog SKUs & pricing',
      'Applying your local labor rates',
    ],
    found: ['40-gal gas water heater (2009)', 'Corroded ¾" shutoff valve', 'Missing thermal expansion tank', 'Non-compliant gas flex connector', 'Missing T&P discharge line', '24" closet clearance'],
    estimate: {
      estNo: '#QQ-2041', company: 'Rivera Plumbing & Mechanical', companySub: 'Lic. #PL-884213 · (415) 555-0147',
      customer: 'M. Delgado', address: '142 Oakmont Dr, San Rafael, CA',
      jobTitle: 'Water heater replacement',
      jobDesc: 'Remove failing 40-gal unit; install code-compliant 50-gal gas heater',
      taxRate: 0.085, taxBase: 'material',
      contact: { phone: '(415) 555-0182', email: 'm.delgado@email.com' },
      lines: [
        { desc: '50-gal gas water heater', sub: 'Bradford White RG250T6N', qty: 1, unit: 1249.00, kind: 'material' },
        { desc: 'Thermal expansion tank, 2 gal', sub: 'Code requirement — closed system', qty: 1, unit: 79.00, kind: 'material' },
        { desc: 'Gas appliance connector + sediment trap', sub: 'Replaces out-of-code flex', qty: 1, unit: 46.00, kind: 'material' },
        { desc: 'Water heater flex connectors, ¾"', sub: 'Hot & cold', qty: 2, unit: 19.00, kind: 'material' },
        { desc: 'Brass ball shutoff valve, ¾"', sub: 'Replaces corroded gate valve', qty: 1, unit: 24.00, kind: 'material' },
        { desc: 'T&P relief valve + discharge pipe', sub: 'Run to within 6" of floor', qty: 1, unit: 32.00, kind: 'material' },
        { desc: 'Misc fittings, solder & seismic strap kit', sub: '', qty: 1, unit: 38.00, kind: 'material' },
        { desc: 'Removal of existing unit', sub: '1.5 hr @ $145/hr', qty: 1.5, unit: 145.00, kind: 'labor' },
        { desc: 'Installation & connections', sub: '3.0 hr @ $145/hr', qty: 3, unit: 145.00, kind: 'labor' },
        { desc: 'Code corrections & seismic strapping', sub: '1.0 hr @ $145/hr', qty: 1, unit: 145.00, kind: 'labor' },
        { desc: 'City permit (water heater)', sub: 'Pulled & scheduled', qty: 1, unit: 165.00, kind: 'fee' },
        { desc: 'Disposal / haul-away fee', sub: 'Old unit removed from site', qty: 1, unit: 65.00, kind: 'fee' },
      ],
      notes: 'Includes draining, disconnect, and disposal of existing unit. Price holds for 30 days. Work scheduled within 3 business days of approval. Warranty: 6-year tank, 1-year labor.',
    },
  },

  electrical: {
    id: 'electrical', emoji: '⚡', label: 'Electrical',
    blurb: 'Service panel upgrade',
    accent: '#ffd24a',
    addr: '88 Larkspur Ln',
    scene: SCENE_ELECTRICAL,
    chips: ['100A → 200A', 'Circuit transfer', 'Permit + inspection'],
    transcript: [
      { t: 2,  text: 'Okay, existing panel’s a 100-amp and it’s maxed — no open slots.' },
      { t: 8,  text: 'Got a double-tapped neutral here, and some cloth wiring.' },
      { t: 14, text: 'Bedrooms aren’t on AFCI, we’ll fix that on the new panel.' },
      { t: 20, text: 'Counting about eighteen circuits to move over.' },
      { t: 25, text: 'Going to 200-amp, need a permit and a reconnect from the utility.' },
    ],
    detections: [
      { t: 3,  x: 54, y: 18, label: '100A main · at capacity', kind: 'flag' },
      { t: 8,  x: 40, y: 44, label: 'Double-tapped neutral', kind: 'flag' },
      { t: 13, x: 60, y: 62, label: 'No AFCI on bedrooms', kind: 'add' },
      { t: 17, x: 74, y: 14, label: 'Rust at service entry', kind: 'note' },
      { t: 21, x: 48, y: 78, label: '18 circuits to transfer', kind: 'note' },
      { t: 25, x: 30, y: 56, label: 'Cloth wiring present', kind: 'flag' },
    ],
    analysis: [
      'Stabilizing footage & sampling frames',
      'Reading panel schedule & main rating',
      'Transcribing on-site narration',
      'Flagging code gaps (AFCI, double-tap)',
      'Matching gear & breaker SKUs',
      'Applying your local labor rates',
    ],
    found: ['100A main panel at capacity', 'Double-tapped neutral bar', 'Cloth-insulated branch wiring', 'No AFCI protection on bedrooms', 'Corrosion at service entry', '18 circuits to transfer'],
    estimate: {
      estNo: '#QQ-2042', company: 'Vega Electric Co.', companySub: 'Lic. #EC-501922 · (628) 555-0190',
      customer: 'T. Brennan', address: '88 Larkspur Ln, Novato, CA',
      jobTitle: 'Service panel upgrade — 100A to 200A',
      jobDesc: 'Replace maxed 100A panel with 200A service; transfer & label 18 circuits',
      taxRate: 0.085, taxBase: 'material',
      contact: { phone: '(628) 555-0173', email: 't.brennan@email.com' },
      lines: [
        { desc: '200A main breaker load center', sub: '40-space, copper bus', qty: 1, unit: 389.00, kind: 'material' },
        { desc: 'Meter-main combo + weatherhead kit', sub: 'Service entrance', qty: 1, unit: 245.00, kind: 'material' },
        { desc: 'Branch breakers, 15–50A', sub: 'Incl. 6 AFCI', qty: 12, unit: 14.00, kind: 'material' },
        { desc: 'Grounding electrode, rod & #4 Cu', sub: 'New grounding system', qty: 1, unit: 96.00, kind: 'material' },
        { desc: 'SE cable, 2/0 copper', sub: 'Per ft', qty: 25, unit: 8.50, kind: 'material' },
        { desc: 'Connectors, anti-ox & circuit labels', sub: '', qty: 1, unit: 54.00, kind: 'material' },
        { desc: 'Disconnect & demo existing panel', sub: '2.0 hr @ $165/hr', qty: 2, unit: 165.00, kind: 'labor' },
        { desc: 'Install & terminate new service', sub: '5.0 hr @ $165/hr', qty: 5, unit: 165.00, kind: 'labor' },
        { desc: 'Circuit transfer & labeling (18)', sub: '3.0 hr @ $165/hr', qty: 3, unit: 165.00, kind: 'labor' },
        { desc: 'Permit + utility disconnect/reconnect', sub: 'Coordinated with PG&E', qty: 1, unit: 310.00, kind: 'fee' },
        { desc: 'Inspection coordination', sub: 'On-site for sign-off', qty: 1, unit: 85.00, kind: 'fee' },
      ],
      notes: 'Power will be off approximately 6–8 hours on install day. Includes load calculation and final inspection coordination. Price holds for 30 days. Warranty: 1-year labor, mfr. warranty on gear.',
    },
  },

  hvac: {
    id: 'hvac', emoji: '❄️', label: 'HVAC',
    blurb: 'AC condenser replacement',
    accent: '#5cc6ff',
    addr: '21 Ridgeview Ct',
    scene: SCENE_HVAC,
    chips: ['Condenser + coil', 'R-410A changeover', 'Permit + disposal'],
    transcript: [
      { t: 2,  text: 'This 3-ton condenser’s done — fan motor’s seized up.' },
      { t: 8,  text: 'It’s an old R-22 system, so we’re changing the whole thing over.' },
      { t: 13, text: 'Line set’s corroded and the disconnect’s undersized.' },
      { t: 19, text: 'Pad’s heaved a little, I’ll re-level it.' },
      { t: 25, text: 'New 15-SEER2 unit with a matched coil, permit and haul the old one.' },
    ],
    detections: [
      { t: 3,  x: 50, y: 52, label: '3-ton condenser · seized fan', kind: 'flag' },
      { t: 8,  x: 30, y: 30, label: 'R-22 legacy system', kind: 'flag' },
      { t: 13, x: 80, y: 40, label: 'Corroded line set', kind: 'add' },
      { t: 16, x: 84, y: 22, label: 'Disconnect undersized', kind: 'flag' },
      { t: 21, x: 46, y: 84, label: 'Pad heaved / unlevel', kind: 'note' },
      { t: 25, x: 66, y: 64, label: 'Coil mismatch', kind: 'add' },
    ],
    analysis: [
      'Stabilizing footage & sampling frames',
      'Identifying unit model & tonnage',
      'Transcribing on-site narration',
      'Flagging refrigerant changeover (R-22 → R-410A)',
      'Matching condenser, coil & line-set SKUs',
      'Applying your local labor rates',
    ],
    found: ['3-ton condenser — seized fan motor', 'Legacy R-22 refrigerant system', 'Corroded line set', 'Undersized disconnect', 'Heaved / unlevel pad', 'Mismatched evaporator coil'],
    estimate: {
      estNo: '#QQ-2043', company: 'Summit Air & Heat', companySub: 'Lic. #C20-733410 · (707) 555-0166',
      customer: 'R. Okafor', address: '21 Ridgeview Ct, Petaluma, CA',
      jobTitle: 'AC condenser & coil replacement — 3 ton',
      jobDesc: 'Replace failed R-22 condenser with 15-SEER2 system; new matched coil & line set',
      taxRate: 0.085, taxBase: 'material',
      contact: { phone: '(707) 555-0158', email: 'r.okafor@email.com' },
      lines: [
        { desc: '3-ton 15-SEER2 condenser', sub: 'Goodman GLXS3BA3610', qty: 1, unit: 1690.00, kind: 'material' },
        { desc: 'Matched evaporator coil', sub: 'Cased, R-410A', qty: 1, unit: 445.00, kind: 'material' },
        { desc: 'Line set, ⅜" × ¾"', sub: 'Per ft', qty: 25, unit: 6.40, kind: 'material' },
        { desc: 'Filter drier, TXV & composite pad', sub: '', qty: 1, unit: 128.00, kind: 'material' },
        { desc: 'Whip, fused disconnect & misc', sub: 'Right-sized disconnect', qty: 1, unit: 72.00, kind: 'material' },
        { desc: 'R-410A refrigerant charge', sub: 'Per lb', qty: 6, unit: 19.00, kind: 'material' },
        { desc: 'Recover refrigerant & remove old unit', sub: '2.0 hr @ $155/hr', qty: 2, unit: 155.00, kind: 'labor' },
        { desc: 'Set & braze new condenser/coil', sub: '4.0 hr @ $155/hr', qty: 4, unit: 155.00, kind: 'labor' },
        { desc: 'Evacuate, charge & commission', sub: '2.0 hr @ $155/hr', qty: 2, unit: 155.00, kind: 'labor' },
        { desc: 'Permit & disposal', sub: 'EPA recovery + haul-away', qty: 1, unit: 185.00, kind: 'fee' },
      ],
      notes: 'Includes EPA-certified refrigerant recovery and disposal of old equipment. System pressure-tested and commissioned before sign-off. Price holds for 30 days. Warranty: 10-year parts (registered), 1-year labor.',
    },
  },
};

const SCENARIO_ORDER = ['plumbing', 'electrical', 'hvac'];
