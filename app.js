/* ============================================================
   QuickQuote — app logic
   A small state machine: landing → upload → ingest → estimate.
   Pure front-end demo: the uploaded video never leaves the
   browser, the 10-second "ingest" is a simulated progress pass,
   and the estimate is rendered from fixed sample data.
   ============================================================ */

const $  = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

const money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
const fmt$  = n => money.format(n);

let current     = SCENARIOS[DEFAULT_SCENARIO];  // active scenario
let mediaMode   = null;                          // 'video' | 'sample' | null
let uploadedURL = null;                          // object URL for the chosen video
let ingestTimer = null;

/* ----------------------------- navigation ----------------------------- */

function goto(name) {
  if (ingestTimer) { clearInterval(ingestTimer); ingestTimer = null; }

  $$('.screen').forEach(s => s.classList.remove('is-active'));
  $(`#screen-${name}`).classList.add('is-active');
  if (name !== 'landing') window.scrollTo({ top: 0 });

  if (name === 'upload')   enterUpload();
  if (name === 'ingest')   runIngest();
  if (name === 'estimate') renderEstimate();
}

$$('[data-goto]').forEach(el => el.addEventListener('click', () => goto(el.dataset.goto)));

/* ----------------------------- scenario cards on landing ----------------------------- */

function buildScenarioGrid() {
  $('#scenario-grid').innerHTML = SCENARIO_ORDER.map(id => {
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
        <span class="scenario__go">Build this estimate →</span>
      </button>`;
  }).join('');

  $$('.scenario', $('#scenario-grid')).forEach(btn =>
    btn.addEventListener('click', () => { pickSample(btn.dataset.scenario); goto('ingest'); }));
}

/* ----------------------------- upload ----------------------------- */

function buildSampleChips() {
  $('#upload-samples').innerHTML = SCENARIO_ORDER.map(id => {
    const s = SCENARIOS[id];
    return `<button class="sample-chip" data-scenario="${id}">
      <span class="sample-chip__emoji">${s.emoji}</span>
      <span><b>${s.label}</b><i>${s.blurb}</i></span>
    </button>`;
  }).join('');
  $$('.sample-chip').forEach(b => b.addEventListener('click', () => pickSample(b.dataset.scenario)));
}

function enterUpload() {
  // reset selection state each visit
  clearUpload();
  $$('.sample-chip').forEach(c => c.classList.remove('is-active'));
  mediaMode = null;
  $('#upload-go').disabled = true;
}

function handleFile(file) {
  if (!file) return;
  if (!file.type.startsWith('video/')) { toast('Please choose a video file (MP4, MOV, WebM).'); return; }

  if (uploadedURL) URL.revokeObjectURL(uploadedURL);
  uploadedURL = URL.createObjectURL(file);

  const v = $('#upload-video');
  v.src = uploadedURL;
  v.play().catch(() => {});
  $('#upload-filename').textContent = file.name;
  $('#upload-filesize').textContent = (file.size / (1024 * 1024)).toFixed(1) + ' MB';
  $('#dropzone-empty').hidden = true;
  $('#dropzone-preview').hidden = false;
  $('#dropzone').classList.add('has-file');

  // an upload maps to the featured estimate
  mediaMode = 'video';
  current = SCENARIOS[DEFAULT_SCENARIO];
  $$('.sample-chip').forEach(c => c.classList.remove('is-active'));
  $('#upload-go').disabled = false;
}

function clearUpload() {
  if (uploadedURL) { URL.revokeObjectURL(uploadedURL); uploadedURL = null; }
  const v = $('#upload-video'); v.removeAttribute('src'); v.load();
  $('#file-input').value = '';
  $('#dropzone-empty').hidden = false;
  $('#dropzone-preview').hidden = true;
  $('#dropzone').classList.remove('has-file');
  if (mediaMode === 'video') { mediaMode = null; $('#upload-go').disabled = true; }
}

function pickSample(id) {
  current = SCENARIOS[id] || SCENARIOS[DEFAULT_SCENARIO];
  mediaMode = 'sample';
  // dropping a sample supersedes any uploaded clip
  if (uploadedURL) clearUpload();
  $$('.sample-chip').forEach(c => c.classList.toggle('is-active', c.dataset.scenario === id));
  $('#upload-go').disabled = false;
}

// dropzone wiring
const dz = $('#dropzone');
$('#file-input').addEventListener('change', e => handleFile(e.target.files[0]));
$('#upload-clear').addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); clearUpload(); });
['dragenter', 'dragover'].forEach(ev => dz.addEventListener(ev, e => { e.preventDefault(); dz.classList.add('is-drag'); }));
['dragleave', 'drop'].forEach(ev => dz.addEventListener(ev, e => { e.preventDefault(); dz.classList.remove('is-drag'); }));
dz.addEventListener('drop', e => handleFile(e.dataTransfer.files[0]));
$('#upload-go').addEventListener('click', () => { if (mediaMode) goto('ingest'); });

/* ----------------------------- ingest (10 seconds) ----------------------------- */

const RING_LEN  = 327;    // ~2πr, r=52
const INGEST_MS = 10000;  // exactly 10s, as requested

function runIngest() {
  const s = current;

  // media: the uploaded video, or the sample scene
  const frame = $('#ingest-frame');
  if (mediaMode === 'video' && uploadedURL) {
    frame.innerHTML = `<video src="${uploadedURL}" autoplay muted loop playsinline></video>`;
    const v = frame.querySelector('video'); if (v) v.play().catch(() => {});
  } else {
    frame.innerHTML = `<div class="ingest__scene">${s.scene}</div>`;
  }

  // reset overlays + panel
  $('#ingest-dets').innerHTML = '';
  $('#ingest-caption').textContent = '';
  $('#ingest-caption').classList.remove('is-on');
  $('#ingest-found').innerHTML = '';
  $('#ingest-head').textContent = 'Ingesting walkthrough…';
  $('#ring-fg').style.strokeDashoffset = RING_LEN;
  $('#ingest-pct').textContent = '0';
  $('#ingest-time').textContent = '0:00 / 0:10';

  const steps = s.analysis;
  $('#ingest-steps').innerHTML = steps.map(t => `<li><span class="ic"></span><span class="lbl">${t}</span></li>`).join('');
  const stepEls = $$('#ingest-steps li');

  const dets   = [...s.detections].sort((a, b) => a.t - b.t);
  const lines  = [...s.transcript];
  const found  = s.found;
  const shownDet = new Set(), shownFound = new Set();
  let lineIdx = -1;

  let elapsed = 0;
  ingestTimer = setInterval(() => {
    elapsed += 50;
    const p = Math.min(1, elapsed / INGEST_MS);

    // ring + readouts
    $('#ring-fg').style.strokeDashoffset = RING_LEN * (1 - p);
    $('#ingest-pct').textContent = Math.round(p * 100);
    $('#ingest-time').textContent = `0:${String(Math.min(10, Math.floor(p * 10))).padStart(2, '0')} / 0:10`;

    // steps
    const activeIdx = Math.min(steps.length - 1, Math.floor(p * steps.length));
    stepEls.forEach((li, i) => {
      const done = i < activeIdx || p >= 1;
      li.classList.toggle('done', done);
      li.classList.toggle('active', i === activeIdx && p < 1);
      $('.ic', li).innerHTML = done ? '✓' : (i === activeIdx ? '<span class="spinner"></span>' : '');
    });

    // detections spread across the first ~85%
    dets.forEach((d, i) => {
      const at = 0.08 + (i / dets.length) * 0.78;
      if (p >= at && !shownDet.has(i)) { shownDet.add(i); addDet(d); }
    });

    // rolling caption from the narration
    const li = Math.min(lines.length - 1, Math.floor(p * lines.length));
    if (li !== lineIdx && lines[li]) {
      lineIdx = li;
      const cap = $('#ingest-caption');
      cap.textContent = '🎙  ' + lines[li].text;
      cap.classList.remove('is-on'); void cap.offsetWidth; cap.classList.add('is-on');
    }

    // detected items in the back half
    found.forEach((f, i) => {
      const at = 0.5 + (i / found.length) * 0.45;
      if (p >= at && !shownFound.has(i)) {
        shownFound.add(i);
        const span = document.createElement('span');
        span.textContent = f;
        $('#ingest-found').appendChild(span);
      }
    });

    if (p >= 1) {
      clearInterval(ingestTimer); ingestTimer = null;
      $('#ingest-head').textContent = 'Estimate ready';
      setTimeout(() => goto('estimate'), 550);
    }
  }, 50);
}

function addDet(d) {
  const el = document.createElement('div');
  el.className = `vdet vdet--${d.kind}`;
  el.style.left = d.x + '%';
  el.style.top  = d.y + '%';
  el.innerHTML = `<span class="vdet__box">${d.label}</span><span class="vdet__dot"></span>`;
  $('#ingest-dets').appendChild(el);
}

/* ----------------------------- estimate ----------------------------- */

function computeTotals(e) {
  let labor = 0, nonLabor = 0;
  e.lines.forEach(l => { (l.kind === 'labor' ? (labor += l.amount) : (nonLabor += l.amount)); });
  if (e.explicitTotals) {
    const t = e.explicitTotals;
    return { materials: t.materials, labor: t.labor, grand: t.total };
  }
  return { materials: nonLabor, labor, grand: nonLabor + labor };
}

function renderEstimate() {
  const e = current.estimate;
  const t = computeTotals(e);

  $('#doc-company').textContent = e.company;
  $('#doc-company-sub').textContent = e.companySub;
  $('#doc-estno').textContent = e.estNo;
  $('#doc-date').textContent = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
  $('#doc-customer').textContent = e.customer;
  $('#doc-address').textContent = e.address;
  $('#doc-jobtitle').textContent = e.jobTitle;
  $('#doc-jobdesc').textContent = e.jobDesc;
  $('#doc-notes').textContent = e.notes;

  $('#doc-lines').innerHTML = e.lines.map((l, i) => `
    <tr>
      <td>
        <div class="line__desc"><span class="line__no">${i + 1}</span>${l.desc}<span class="line__kind line__kind--${l.kind}">${l.kind}</span></div>
        ${l.sub ? `<div class="line__sub">${l.sub}</div>` : ''}
      </td>
      <td class="num">${l.qty}</td>
      <td class="num">${fmt$(l.amount)}</td>
    </tr>`).join('');

  $('#doc-totals').innerHTML = `
    <div class="tot"><span>Materials subtotal</span><b>${fmt$(t.materials)}</b></div>
    <div class="tot"><span>Labor</span><b>${fmt$(t.labor)}</b></div>
    <div class="tot tot--grand"><span>Total</span><b>${fmt$(t.grand)}</b></div>
    <div class="tot__hint">Itemized from your walkthrough</div>`;

  current._total = t.grand;
  primeSendModal();
}

/* ----------------------------- send modal ----------------------------- */

let sendMethod = 'text';

function primeSendModal() {
  const e = current.estimate;
  $('#modal-estno').textContent = e.estNo;
  $('#send-go').textContent = `Send estimate · ${fmt$(current._total)}`;
  sendMethod = 'text';
  $$('#send-seg .seg__btn').forEach(b => b.classList.toggle('is-active', b.dataset.method === 'text'));
  applySendMethod();
  $('#send-msg').value =
    `Hi ${e.customer} — here's the estimate for the ${e.jobTitle.toLowerCase()} at ${e.address.split(',')[0]}. Tap to review & approve. Thanks! — ${e.company}`;
  $('#send-step-1').hidden = false;
  $('#send-step-2').hidden = true;
}

function applySendMethod() {
  const c = current.estimate.contact;
  $('#send-to-label').textContent = sendMethod === 'text' ? 'Mobile number' : 'Email address';
  $('#send-to').value = sendMethod === 'text' ? c.phone : c.email;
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
  $('#send-success-sub').textContent = `Delivered to ${$('#send-to').value}. You'll get a ping the moment it's approved.`;
  $('#send-step-1').hidden = true;
  $('#send-step-2').hidden = false;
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
  toast('Tap any line to adjust qty or price — live in the full app.'));
$('#btn-restart').addEventListener('click', () => goto('upload'));

/* ----------------------------- toast ----------------------------- */

let toastTimer = null;
function toast(msg) {
  const el = $('#toast');
  el.textContent = msg;
  el.classList.add('is-on');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('is-on'), 2600);
}

document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });

/* ----------------------------- init ----------------------------- */

buildScenarioGrid();
buildSampleChips();
