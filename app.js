/* ============================================================
   QuickQuote — app logic
   A small state machine: landing → capture → analyzing → estimate.
   No backend, no dependencies. Everything below simulates the
   product so it can be shown live.
   ============================================================ */

const $  = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

const money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
const fmt$  = n => money.format(n);

let current = SCENARIOS.plumbing;   // active scenario
let captureTimer = null;
let analyzeTimer = null;

/* ----------------------------- navigation ----------------------------- */

function goto(name) {
  // tear down any running timers from prior screens
  if (captureTimer) { clearInterval(captureTimer); captureTimer = null; }
  if (analyzeTimer) { clearInterval(analyzeTimer); analyzeTimer = null; }

  $$('.screen').forEach(s => s.classList.remove('is-active'));
  $(`#screen-${name}`).classList.add('is-active');

  if (name !== 'landing') window.scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' });

  if (name === 'capture')   enterCapture();
  if (name === 'analyzing') runAnalysis();
  if (name === 'estimate')  renderEstimate();
}

// wire every [data-goto]
$$('[data-goto]').forEach(el => el.addEventListener('click', () => goto(el.dataset.goto)));

/* ----------------------------- scenarios on landing ----------------------------- */

function buildScenarioGrid() {
  const grid = $('#scenario-grid');
  grid.innerHTML = SCENARIO_ORDER.map(id => {
    const s = SCENARIOS[id];
    return `
      <button class="scenario" data-scenario="${id}">
        <div class="scenario__top">
          <span class="scenario__emoji">${s.emoji}</span>
          <div>
            <div class="scenario__label">${s.label}</div>
            <div class="scenario__blurb">${s.blurb}</div>
          </div>
        </div>
        <div class="scenario__chips">${s.chips.map(c => `<span>${c}</span>`).join('')}</div>
        <span class="scenario__go">Film this job →</span>
      </button>`;
  }).join('');

  $$('.scenario', grid).forEach(btn =>
    btn.addEventListener('click', () => { selectScenario(btn.dataset.scenario); goto('capture'); }));
}

function selectScenario(id) {
  current = SCENARIOS[id] || SCENARIOS.plumbing;
}

/* ----------------------------- capture ----------------------------- */

function enterCapture() {
  const s = current;
  $('#capture-title').textContent = `Film the walkthrough — ${s.label.toLowerCase()}`;
  $('#capture-sub').textContent = `Tap record. We'll simulate a 30-second walk of a ${s.blurb.toLowerCase()} and show what QuickQuote picks up in real time.`;
  $('#capture-chips').innerHTML = s.chips.map(c => `<span>${c}</span>`).join('');
  $('#cam-addr').textContent = s.addr;
  $('#cam-scene').innerHTML = s.scene;
  resetCaptureUI();
}

function resetCaptureUI() {
  $('#cam-dets').innerHTML = '';
  $('#cam-timer').textContent = '0:00';
  $('#cam-rec').classList.remove('is-live');
  $('#shutter').classList.remove('is-recording');
  $('#shutter').disabled = false;
  const t = $('#cam-transcript');
  t.classList.remove('is-on', 'done');
  $('#transcript-text').textContent = '';
}

// recording simulation -------------------------------------------------
const TICK_MS = 100;          // wall-clock tick
const SCENE_PER_TICK = 0.34;  // scene-seconds advanced per tick (~9s real for 30s scene)
const CHAR_MS = 24;           // transcript typing speed

function startRecording() {
  const s = current;
  resetCaptureUI();

  $('#shutter').classList.add('is-recording');
  $('#shutter').disabled = true;          // one take per visit; Skip still available
  $('#cam-rec').classList.add('is-live');
  $('#cam-transcript').classList.add('is-on');

  const dets = [...s.detections].sort((a, b) => a.t - b.t);
  const lines = [...s.transcript].sort((a, b) => a.t - b.t);
  const shown = new Set();
  let sceneT = 0;
  let lineIdx = -1, lineStart = 0;

  captureTimer = setInterval(() => {
    sceneT = Math.min(30, sceneT + SCENE_PER_TICK);
    $('#cam-timer').textContent = '0:' + String(Math.floor(sceneT)).padStart(2, '0');

    // reveal detections whose time has arrived
    dets.forEach((d, i) => {
      if (!shown.has(i) && d.t <= sceneT) { shown.add(i); addDetection(d); }
    });

    // advance transcript to the latest line reached
    let target = -1;
    lines.forEach((l, i) => { if (l.t <= sceneT) target = i; });
    if (target !== lineIdx) { lineIdx = target; lineStart = performance.now(); }
    if (lineIdx >= 0) {
      const full = lines[lineIdx].text;
      const chars = Math.floor((performance.now() - lineStart) / CHAR_MS);
      $('#transcript-text').textContent = full.slice(0, chars);
    }

    if (sceneT >= 30) {
      clearInterval(captureTimer); captureTimer = null;
      $('#transcript-text').textContent = lines[lines.length - 1].text;
      $('#cam-transcript').classList.add('done');
      $('#cam-rec').classList.remove('is-live');
      $('#shutter').classList.remove('is-recording');
      setTimeout(() => goto('analyzing'), 750);
    }
  }, TICK_MS);
}

function addDetection(d) {
  const el = document.createElement('div');
  el.className = `cam-det cam-det--${d.kind}`;
  el.style.left = d.x + '%';
  el.style.top  = d.y + '%';
  el.innerHTML = `<span class="cam-det__box">${d.label}</span><span class="cam-det__dot"></span>`;
  $('#cam-dets').appendChild(el);
}

$('#shutter').addEventListener('click', startRecording);
$('#cam-skip').addEventListener('click', () => goto('estimate'));

/* ----------------------------- analyzing ----------------------------- */

const RING_LEN = 327; // ~2πr, r=52

function runAnalysis() {
  const s = current;
  $('#analyze-head').textContent = 'Building your estimate';
  $('#ring-fg').style.strokeDashoffset = RING_LEN;
  $('#analyze-pct').textContent = '0';
  $('#analyze-found').innerHTML = '';

  const steps = s.analysis;
  $('#analyze-steps').innerHTML = steps.map(t =>
    `<li><span class="ic"></span><span class="lbl">${t}</span></li>`).join('');
  const stepEls = $$('#analyze-steps li');

  const found = s.found;
  const foundShown = new Set();

  const DURATION = 3200;
  let elapsed = 0;

  analyzeTimer = setInterval(() => {
    elapsed += 60;
    const p = Math.min(1, elapsed / DURATION);

    // ring + percentage
    $('#ring-fg').style.strokeDashoffset = RING_LEN * (1 - p);
    $('#analyze-pct').textContent = Math.round(p * 100);

    // steps
    const activeIdx = Math.min(steps.length - 1, Math.floor(p * steps.length));
    stepEls.forEach((li, i) => {
      li.classList.toggle('done', i < activeIdx || p >= 1);
      li.classList.toggle('active', i === activeIdx && p < 1);
      const ic = $('.ic', li);
      if (i < activeIdx || p >= 1) ic.innerHTML = '✓';
      else if (i === activeIdx)   ic.innerHTML = '<span class="spinner"></span>';
      else                        ic.innerHTML = '';
    });

    // detected items pop in during the back half
    found.forEach((f, i) => {
      const threshold = 0.45 + (i / found.length) * 0.5;
      if (p >= threshold && !foundShown.has(i)) {
        foundShown.add(i);
        const span = document.createElement('span');
        span.textContent = f;
        $('#analyze-found').appendChild(span);
      }
    });

    if (p >= 1) {
      clearInterval(analyzeTimer); analyzeTimer = null;
      $('#analyze-head').textContent = 'Estimate ready';
      setTimeout(() => goto('estimate'), 550);
    }
  }, 60);
}

/* ----------------------------- estimate ----------------------------- */

function computeTotals(est) {
  let materials = 0, total = 0;
  est.lines.forEach(l => {
    const amt = l.qty * l.unit;
    total += amt;
    if (l.kind === 'material') materials += amt;
  });
  const taxBase = est.taxBase === 'material' ? materials : total;
  const tax = Math.round(taxBase * est.taxRate * 100) / 100;
  return {
    subtotal: Math.round(total * 100) / 100,
    tax,
    grand: Math.round((total + tax) * 100) / 100,
    taxPct: (est.taxRate * 100).toFixed(2).replace(/\.?0+$/, ''),
  };
}

function renderEstimate() {
  const e = current.estimate;
  const t = computeTotals(e);

  $('#doc-company').innerHTML = e.company;
  $('#doc-company-sub').textContent = e.companySub;
  $('#doc-estno').textContent = e.estNo;
  $('#doc-date').textContent = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
  $('#doc-customer').textContent = e.customer;
  $('#doc-address').textContent = e.address;
  $('#doc-jobtitle').textContent = e.jobTitle;
  $('#doc-jobdesc').textContent = e.jobDesc;
  $('#doc-notes').textContent = e.notes;

  // line items
  $('#doc-lines').innerHTML = e.lines.map(l => {
    const amt = l.qty * l.unit;
    return `<tr>
      <td>
        <div class="line__desc">${l.desc}<span class="line__kind line__kind--${l.kind}">${l.kind}</span></div>
        ${l.sub ? `<div class="line__sub">${l.sub}</div>` : ''}
      </td>
      <td class="num">${l.qty}</td>
      <td class="num">${fmt$(l.unit)}</td>
      <td class="num">${fmt$(amt)}</td>
    </tr>`;
  }).join('');

  // totals
  $('#doc-totals').innerHTML = `
    <div class="tot"><span>Subtotal</span><b>${fmt$(t.subtotal)}</b></div>
    <div class="tot"><span>Tax (${t.taxPct}% · materials)</span><b>${fmt$(t.tax)}</b></div>
    <div class="tot tot--grand"><span>Estimate total</span><b>${fmt$(t.grand)}</b></div>
    <div class="tot__hint">Itemized from a 30-sec walkthrough</div>`;

  // stash for the send flow
  current._total = t.grand;
  $('#btn-send').textContent = 'Send to customer';
  primeSendModal();
}

/* ----------------------------- send modal ----------------------------- */

let sendMethod = 'text';

function primeSendModal() {
  const e = current.estimate;
  $('#modal-estno').textContent = e.estNo;
  $('#send-go').textContent = `Send estimate · ${fmt$(current._total)}`;
  // reset to text method
  sendMethod = 'text';
  $$('#send-seg .seg__btn').forEach(b => b.classList.toggle('is-active', b.dataset.method === 'text'));
  applySendMethod();
  // first-name greeting in the message
  const first = e.customer;
  $('#send-msg').value = `Hi ${first} — here's the estimate for the ${e.jobTitle.toLowerCase()} at ${e.address.split(',')[0]}. Tap to review & approve. Thanks! — ${e.company}`;
  // ensure on step 1
  $('#send-step-1').hidden = false;
  $('#send-step-2').hidden = true;
}

function applySendMethod() {
  const c = current.estimate.contact;
  if (sendMethod === 'text') {
    $('#send-to-label').textContent = 'Mobile number';
    $('#send-to').value = c.phone;
  } else {
    $('#send-to-label').textContent = 'Email address';
    $('#send-to').value = c.email;
  }
}

function openModal()  { $('#send-modal').classList.add('is-open'); $('#send-modal').setAttribute('aria-hidden', 'false'); }
function closeModal() { $('#send-modal').classList.remove('is-open'); $('#send-modal').setAttribute('aria-hidden', 'true'); }

$('#btn-send').addEventListener('click', () => { primeSendModal(); openModal(); });
$('#modal-x').addEventListener('click', closeModal);
$('#send-modal').addEventListener('click', e => { if (e.target.id === 'send-modal') closeModal(); });

$$('#send-seg .seg__btn').forEach(b => b.addEventListener('click', () => {
  sendMethod = b.dataset.method;
  $$('#send-seg .seg__btn').forEach(x => x.classList.toggle('is-active', x === b));
  applySendMethod();
}));

$('#send-go').addEventListener('click', () => {
  const dest = $('#send-to').value;
  $('#send-success-sub').textContent =
    `Delivered to ${dest}. You'll get a ping the moment it's approved.`;
  $('#send-step-1').hidden = true;
  $('#send-step-2').hidden = false;
  // re-trigger the check-draw animation
  const path = $('#check-path');
  path.style.animation = 'none'; void path.offsetWidth; path.style.animation = '';
});

$('#send-done').addEventListener('click', () => { closeModal(); toast('Estimate sent ✓ Tracking for approval.'); });

/* ----------------------------- misc actions ----------------------------- */

$('#btn-pdf').addEventListener('click', () => {
  toast('Generating branded PDF…');
  setTimeout(() => toast(`${current.estimate.estNo}.pdf ready ✓`), 1100);
});
$('#btn-edit').addEventListener('click', () =>
  toast('Tap any line to adjust qty, price, or labor — live in the full app.'));
$('#btn-restart').addEventListener('click', () => goto('capture'));

/* ----------------------------- toast ----------------------------- */

let toastTimer = null;
function toast(msg) {
  const el = $('#toast');
  el.textContent = msg;
  el.classList.add('is-on');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('is-on'), 2600);
}

/* ----------------------------- keyboard niceties ----------------------------- */

document.addEventListener('keydown', e => {
  if (e.key === 'Escape') closeModal();
});

/* ----------------------------- init ----------------------------- */

buildScenarioGrid();
