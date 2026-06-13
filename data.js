/* ============================================================
   QuickQuote — demo data
   Sample jobs across trades. Each scenario drives the ingest
   "scene" (detections + transcript) and the final itemized
   estimate. Line amounts are the extended (line-total) price,
   matching how a contractor's estimate reads. Totals are
   computed from the lines unless a scenario provides
   explicitTotals (used when the figures are dictated directly).
   ============================================================ */

/* ---- reusable "scene" views (stand in for video frames) ---- */

const SCENE_PLUMBING = `
<svg viewBox="0 0 320 420" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2b2f3a"/><stop offset="1" stop-color="#1c1f27"/></linearGradient>
    <linearGradient id="tank" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#cdbfa6"/><stop offset="0.5" stop-color="#efe6d2"/><stop offset="1" stop-color="#b6a886"/></linearGradient>
    <linearGradient id="floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a2d35"/><stop offset="1" stop-color="#15171c"/></linearGradient>
    <radialGradient id="vig" cx="50%" cy="42%" r="75%"><stop offset="60%" stop-color="#000" stop-opacity="0"/><stop offset="100%" stop-color="#000" stop-opacity="0.55"/></radialGradient>
  </defs>
  <rect width="320" height="420" fill="url(#wall)"/>
  <rect y="320" width="320" height="100" fill="url(#floor)"/>
  <rect y="316" width="320" height="6" fill="#0e1014" opacity="0.6"/>
  <ellipse cx="160" cy="332" rx="86" ry="16" fill="#3a3d46"/>
  <ellipse cx="160" cy="329" rx="86" ry="16" fill="#23262e"/>
  <rect x="96" y="120" width="128" height="210" rx="16" fill="url(#tank)"/>
  <rect x="96" y="120" width="128" height="210" rx="16" fill="none" stroke="#8d815f" stroke-width="2"/>
  <ellipse cx="160" cy="120" rx="64" ry="14" fill="#f3ecda"/>
  <rect x="112" y="232" width="96" height="40" rx="6" fill="#d8cdb2" stroke="#9a8d6a" stroke-width="2"/>
  <rect x="120" y="244" width="36" height="16" rx="3" fill="#6f6450" opacity="0.4"/>
  <circle cx="186" cy="252" r="9" fill="#b9ad8b" stroke="#7c7150" stroke-width="2"/>
  <path d="M120 150 q8 18 -2 34 q14 6 6 26" stroke="#8a6a3a" stroke-width="3" fill="none" opacity="0.55"/>
  <rect x="120" y="60" width="10" height="62" rx="4" fill="#c8772e"/>
  <rect x="190" y="60" width="10" height="62" rx="4" fill="#9aa0aa"/>
  <rect x="116" y="56" width="18" height="10" rx="3" fill="#a85f22"/>
  <rect x="186" y="56" width="18" height="10" rx="3" fill="#7e848e"/>
  <rect x="120" y="92" width="34" height="9" rx="4" fill="#9aa0aa"/>
  <circle cx="120" cy="96" r="9" fill="#c0563a"/>
  <rect x="116" y="93" width="8" height="6" fill="#7c3422"/>
  <rect x="214" y="150" width="9" height="120" rx="4" fill="#e0b21e"/>
  <path d="M214 196 q-18 6 -18 22" stroke="#c9c2ac" stroke-width="7" fill="none"/>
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
  <rect x="36" y="48" width="40" height="320" rx="6" fill="#9aa0a8" stroke="#7b8088" stroke-width="2"/>
  <rect x="84" y="44" width="172" height="332" rx="8" fill="#3a3e45"/>
  <rect x="92" y="52" width="156" height="316" rx="4" fill="url(#panel)"/>
  <rect x="120" y="64" width="100" height="34" rx="4" fill="#2c2f35"/>
  <rect x="160" y="70" width="20" height="22" rx="3" fill="#e0e3e7"/>
  <text x="170" y="86" font-size="9" fill="#2c2f35" text-anchor="middle" font-family="monospace">100</text>
  <g fill="#2c2f35">${Array.from({length:9}).map((_,i)=>{const y=112+i*26;return `<rect x="104" y="${y}" width="60" height="18" rx="3"/><rect x="176" y="${y}" width="60" height="18" rx="3"/>`}).join('')}</g>
  <g fill="#cfd3d8">${Array.from({length:9}).map((_,i)=>{const y=116+i*26;return `<rect x="128" y="${y}" width="12" height="10" rx="2"/><rect x="200" y="${y}" width="12" height="10" rx="2"/>`}).join('')}</g>
  <path d="M120 360 q-20 -120 24 -150 M210 360 q24 -90 -10 -160 M150 360 q4 -60 30 -120" stroke="#111418" stroke-width="3" fill="none" opacity="0.7"/>
  <path d="M134 358 q-6 -80 20 -130" stroke="#b23b2e" stroke-width="3" fill="none" opacity="0.6"/>
  <path d="M196 358 q12 -70 -8 -120" stroke="#ffffff" stroke-width="2.5" fill="none" opacity="0.5"/>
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
  <g stroke="#46505e" stroke-width="2" opacity="0.5">${Array.from({length:7}).map((_,i)=>`<line x1="0" y1="${30+i*26}" x2="320" y2="${30+i*26}"/>`).join('')}</g>
  <rect y="330" width="320" height="90" fill="#6f6a60"/>
  <rect y="326" width="320" height="6" fill="#4d4940"/>
  <polygon points="60,372 268,360 286,408 44,408" fill="#9b958a"/>
  <polygon points="60,372 268,360 270,366 60,378" fill="#b4afa4"/>
  <rect x="78" y="150" width="168" height="200" rx="12" fill="url(#unit)" stroke="#8b9097" stroke-width="2"/>
  <circle cx="162" cy="222" r="62" fill="#2f343b"/>
  <circle cx="162" cy="222" r="62" fill="none" stroke="#8b9097" stroke-width="4"/>
  <g stroke="#565c64" stroke-width="3" fill="none">${Array.from({length:10}).map((_,i)=>{const a=i*36*Math.PI/180;return `<line x1="162" y1="222" x2="${162+58*Math.cos(a)}" y2="${222+58*Math.sin(a)}"/>`}).join('')}</g>
  <g>${Array.from({length:5}).map((_,i)=>{const a=i*72;return `<path d="M162 222 q26 -10 40 -2 q-6 18 -28 20 z" transform="rotate(${a} 162 222)" fill="#454b53"/>`}).join('')}</g>
  <circle cx="162" cy="222" r="12" fill="#1c2026"/>
  <path d="M246 250 q40 -4 40 -40 l0 -40" stroke="#caa86a" stroke-width="7" fill="none"/>
  <path d="M250 262 q34 -2 34 -34 l0 -42" stroke="#9aa0a8" stroke-width="9" fill="none" opacity="0.85"/>
  <rect x="262" y="150" width="34" height="46" rx="4" fill="#3b3f46" stroke="#23262c" stroke-width="2"/>
  <rect x="270" y="160" width="18" height="10" rx="2" fill="#cfd3d8"/>
  <path d="M92 300 q4 22 -2 40 M232 300 q-4 20 2 38" stroke="#7c5a34" stroke-width="3" fill="none" opacity="0.5"/>
  <rect width="320" height="420" fill="url(#hvig)"/>
</svg>`;

/* ------------------------------- SCENARIOS ------------------------------- */

const SCENARIOS = {

  /* Featured: the EV / 200A upgrade (figures dictated, shown verbatim). */
  ev: {
    id: 'ev', emoji: '⚡', label: 'Electrical',
    blurb: '200A service upgrade + EV circuit',
    addr: 'Bronx, NY',
    scene: SCENE_ELECTRICAL,
    chips: ['100A → 200A', 'EV + AC load', 'NYC permit'],
    transcript: [
      { t: 2,  text: 'They just put in a Level 2 EV charger and the panel is already full.' },
      { t: 6,  text: 'It is a 100-amp service — no open spaces for the charger or the new AC.' },
      { t: 10, text: 'Service entry is undersized too, that mast has to be redone.' },
      { t: 14, text: 'We will go 200-amp meter-main, pull the city permit…' },
      { t: 18, text: 'Run a dedicated 50-amp for the EV, then transfer the branch circuits.' },
    ],
    detections: [
      { t: 2,  x: 52, y: 18, label: '100A main · maxed out', kind: 'flag' },
      { t: 5,  x: 30, y: 42, label: 'No open breaker spaces', kind: 'flag' },
      { t: 8,  x: 72, y: 30, label: 'EV charger load · 50A', kind: 'add' },
      { t: 11, x: 64, y: 64, label: 'New AC condenser load', kind: 'add' },
      { t: 14, x: 80, y: 15, label: 'Service entry undersized', kind: 'note' },
      { t: 17, x: 40, y: 80, label: 'NYC permit required', kind: 'note' },
    ],
    analysis: [
      'Decoding video & sampling frames',
      'Detecting panel & service rating',
      'Reading EV charger & AC loads',
      'Running load calculation (NEC 220)',
      'Matching gear & breaker SKUs',
      'Pricing materials & NYC permit',
      'Applying labor rates',
    ],
    found: ['100A service — at capacity', 'Level 2 EV charger (50A)', 'New AC condenser load', 'No open breaker spaces', '200A upgrade required', 'NYC electrical permit'],
    estimate: {
      estNo: '#QQ-2044', company: 'Five Boroughs Electric Co.', companySub: 'NYC Lic. #EL-44719 · (718) 555-0192',
      customer: 'J. Halloran', address: '1180 Grand Concourse, Bronx, NY',
      jobTitle: '200A Service Upgrade + EV Circuit',
      jobDesc: '100A → 200A panel upgrade driven by an EV charger and AC load',
      contact: { phone: '(917) 555-0148', email: 'j.halloran@email.com' },
      explicitTotals: { materials: 2445, labor: 1500, total: 3945 },
      lines: [
        { desc: '200A meter-main combo panel', sub: 'Outdoor-rated, 40-space', qty: '1',     amount: 385,  kind: 'material' },
        { desc: '200A main breaker',           sub: '',                        qty: '1',     amount: 95,   kind: 'material' },
        { desc: 'Circuit breakers, 15A / 20A', sub: 'Branch protection',       qty: '20',    amount: 240,  kind: 'material' },
        { desc: 'AFCI / GFCI breakers',        sub: 'Code-required protection',qty: '6',     amount: 330,  kind: 'material' },
        { desc: '50A breaker — EV charger circuit', sub: 'Dedicated Level 2',  qty: '1',     amount: 45,   kind: 'material' },
        { desc: 'SE service-entrance cable (2/0)',  sub: 'Copper',             qty: '25 ft', amount: 175,  kind: 'material' },
        { desc: 'Weatherhead + 2" mast',       sub: 'New service entry',       qty: '1',     amount: 85,   kind: 'material' },
        { desc: 'Grounding electrode conductor + 2 ground rods', sub: 'New grounding system', qty: '1 set', amount: 120, kind: 'material' },
        { desc: 'EV charger circuit wire (6 AWG)', sub: '50 ft run',           qty: '50 ft', amount: 140,  kind: 'material' },
        { desc: 'Branch circuit wire (Romex 12/14 AWG)', sub: '',             qty: '250 ft', amount: 210,  kind: 'material' },
        { desc: 'Conduit + fittings',          sub: '',                        qty: '1 lot', amount: 95,   kind: 'material' },
        { desc: 'Electrical permit (NYC)',     sub: 'Filed with DOB',          qty: '1',     amount: 350,  kind: 'fee' },
        { desc: 'Labor — service upgrade + EV circuit', sub: '12 hrs @ $125/hr', qty: '12 hrs', amount: 1500, kind: 'labor' },
      ],
      notes: 'Includes utility coordination for disconnect/reconnect and final DOB inspection. Power off approx. 6–8 hours on install day. EV circuit sized for a 48A Level 2 charger. Price holds for 30 days. Warranty: 1-year labor, mfr. warranty on gear.',
    },
  },

  plumbing: {
    id: 'plumbing', emoji: '🔧', label: 'Plumbing',
    blurb: 'Water heater replacement',
    addr: '142 Oakmont Dr',
    scene: SCENE_PLUMBING,
    chips: ['Tank or tankless', 'Code corrections', 'Permit + haul-away'],
    transcript: [
      { t: 2,  text: 'So this 40-gallon is the original — sticker says 2009.' },
      { t: 7,  text: 'Shutoff up top is pretty corroded, I would swap that out.' },
      { t: 12, text: 'No expansion tank on here, and the gas flex is the old style.' },
      { t: 17, text: 'Customer wants it up to code — pull a permit and haul the old one.' },
    ],
    detections: [
      { t: 2,  x: 50, y: 55, label: '40-gal gas heater · aged ’09', kind: 'flag' },
      { t: 6,  x: 30, y: 24, label: 'Corroded ¾" shutoff', kind: 'flag' },
      { t: 10, x: 71, y: 18, label: 'No expansion tank', kind: 'add' },
      { t: 14, x: 73, y: 42, label: 'Gas flex · out of code', kind: 'flag' },
      { t: 17, x: 60, y: 70, label: 'T&P discharge missing', kind: 'add' },
    ],
    analysis: [
      'Decoding video & sampling frames',
      'Identifying fixtures & connections',
      'Transcribing on-site narration',
      'Flagging code gaps (expansion tank, T&P)',
      'Matching catalog SKUs & pricing',
      'Applying your local labor rates',
    ],
    found: ['40-gal gas water heater (2009)', 'Corroded ¾" shutoff valve', 'Missing thermal expansion tank', 'Non-compliant gas flex', 'Missing T&P discharge'],
    estimate: {
      estNo: '#QQ-2041', company: 'Rivera Plumbing & Mechanical', companySub: 'Lic. #PL-884213 · (415) 555-0147',
      customer: 'M. Delgado', address: '142 Oakmont Dr, San Rafael, CA',
      jobTitle: 'Water heater replacement',
      jobDesc: 'Remove failing 40-gal unit; install code-compliant 50-gal gas heater',
      contact: { phone: '(415) 555-0182', email: 'm.delgado@email.com' },
      lines: [
        { desc: '50-gal gas water heater', sub: 'Bradford White RG250T6N', qty: '1', amount: 1249.00, kind: 'material' },
        { desc: 'Thermal expansion tank, 2 gal', sub: 'Code requirement', qty: '1', amount: 79.00, kind: 'material' },
        { desc: 'Gas appliance connector + sediment trap', sub: 'Replaces out-of-code flex', qty: '1', amount: 46.00, kind: 'material' },
        { desc: 'Water heater flex connectors, ¾"', sub: 'Hot & cold', qty: '2', amount: 38.00, kind: 'material' },
        { desc: 'Brass ball shutoff valve, ¾"', sub: 'Replaces corroded gate valve', qty: '1', amount: 24.00, kind: 'material' },
        { desc: 'T&P relief valve + discharge pipe', sub: '', qty: '1', amount: 32.00, kind: 'material' },
        { desc: 'Misc fittings, solder & seismic strap kit', sub: '', qty: '1', amount: 38.00, kind: 'material' },
        { desc: 'Removal of existing unit', sub: '1.5 hrs @ $145/hr', qty: '1.5 hrs', amount: 217.50, kind: 'labor' },
        { desc: 'Installation & connections', sub: '3.0 hrs @ $145/hr', qty: '3 hrs', amount: 435.00, kind: 'labor' },
        { desc: 'Code corrections & seismic strapping', sub: '1.0 hr @ $145/hr', qty: '1 hr', amount: 145.00, kind: 'labor' },
        { desc: 'City permit (water heater)', sub: 'Pulled & scheduled', qty: '1', amount: 165.00, kind: 'fee' },
        { desc: 'Disposal / haul-away fee', sub: 'Old unit removed from site', qty: '1', amount: 65.00, kind: 'fee' },
      ],
      notes: 'Includes draining, disconnect, and disposal of existing unit. Price holds for 30 days. Work scheduled within 3 business days of approval. Warranty: 6-year tank, 1-year labor.',
    },
  },

  hvac: {
    id: 'hvac', emoji: '❄️', label: 'HVAC',
    blurb: 'AC condenser replacement',
    addr: '21 Ridgeview Ct',
    scene: SCENE_HVAC,
    chips: ['Condenser + coil', 'R-410A changeover', 'Permit + disposal'],
    transcript: [
      { t: 2,  text: 'This 3-ton condenser is done — fan motor is seized up.' },
      { t: 7,  text: 'It is an old R-22 system, so we are changing the whole thing over.' },
      { t: 12, text: 'Line set is corroded and the disconnect is undersized.' },
      { t: 17, text: 'New 15-SEER2 unit with a matched coil, permit and haul the old one.' },
    ],
    detections: [
      { t: 2,  x: 50, y: 52, label: '3-ton condenser · seized fan', kind: 'flag' },
      { t: 6,  x: 30, y: 30, label: 'R-22 legacy system', kind: 'flag' },
      { t: 10, x: 80, y: 40, label: 'Corroded line set', kind: 'add' },
      { t: 14, x: 84, y: 22, label: 'Disconnect undersized', kind: 'flag' },
      { t: 17, x: 66, y: 64, label: 'Coil mismatch', kind: 'add' },
    ],
    analysis: [
      'Decoding video & sampling frames',
      'Identifying unit model & tonnage',
      'Transcribing on-site narration',
      'Flagging refrigerant changeover (R-22 → R-410A)',
      'Matching condenser, coil & line-set SKUs',
      'Applying your local labor rates',
    ],
    found: ['3-ton condenser — seized fan', 'Legacy R-22 system', 'Corroded line set', 'Undersized disconnect', 'Mismatched evaporator coil'],
    estimate: {
      estNo: '#QQ-2043', company: 'Summit Air & Heat', companySub: 'Lic. #C20-733410 · (707) 555-0166',
      customer: 'R. Okafor', address: '21 Ridgeview Ct, Petaluma, CA',
      jobTitle: 'AC condenser & coil replacement — 3 ton',
      jobDesc: 'Replace failed R-22 condenser with 15-SEER2 system; new matched coil & line set',
      contact: { phone: '(707) 555-0158', email: 'r.okafor@email.com' },
      lines: [
        { desc: '3-ton 15-SEER2 condenser', sub: 'Goodman GLXS3BA3610', qty: '1', amount: 1690.00, kind: 'material' },
        { desc: 'Matched evaporator coil', sub: 'Cased, R-410A', qty: '1', amount: 445.00, kind: 'material' },
        { desc: 'Line set, ⅜" × ¾"', sub: '', qty: '25 ft', amount: 160.00, kind: 'material' },
        { desc: 'Filter drier, TXV & composite pad', sub: '', qty: '1', amount: 128.00, kind: 'material' },
        { desc: 'Whip, fused disconnect & misc', sub: 'Right-sized disconnect', qty: '1', amount: 72.00, kind: 'material' },
        { desc: 'R-410A refrigerant charge', sub: '', qty: '6 lb', amount: 114.00, kind: 'material' },
        { desc: 'Recover refrigerant & remove old unit', sub: '2.0 hrs @ $155/hr', qty: '2 hrs', amount: 310.00, kind: 'labor' },
        { desc: 'Set & braze new condenser/coil', sub: '4.0 hrs @ $155/hr', qty: '4 hrs', amount: 620.00, kind: 'labor' },
        { desc: 'Evacuate, charge & commission', sub: '2.0 hrs @ $155/hr', qty: '2 hrs', amount: 310.00, kind: 'labor' },
        { desc: 'Permit & disposal', sub: 'EPA recovery + haul-away', qty: '1', amount: 185.00, kind: 'fee' },
      ],
      notes: 'Includes EPA-certified refrigerant recovery and disposal of old equipment. System pressure-tested and commissioned before sign-off. Price holds for 30 days. Warranty: 10-year parts (registered), 1-year labor.',
    },
  },
};

const SCENARIO_ORDER = ['ev', 'plumbing', 'hvac'];
const DEFAULT_SCENARIO = 'ev';   // what an uploaded video maps to
