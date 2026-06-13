# QuickQuote

**Estimating software for contractors.** An electrician, plumber, or HVAC tech
films a 30-second walkthrough of a job site and **uploads it** — QuickQuote
ingests the video and turns it into an itemized, priced, **send-ready estimate**,
before they're back in the truck.

> This repository is an **interactive product demo**, built to be shown to people
> (customers, investors, partners). There is **no real backend or video AI**: the
> uploaded video never leaves your browser, the 10-second "ingest" is a simulated
> progress pass, and the estimate is rendered from fixed sample data. It just
> *looks* like the product so the whole story can be told live in about a minute.

![Landing](screenshots/landing.png)

---

## Run it in 30 seconds

It's a static site — **no build step, no dependencies, no API keys, no server.**

**Easiest:** open `index.html` in any browser (double-click it).

**Or serve it locally** (nicer for phones on the same network):

```bash
python3 -m http.server 8000     # then open http://localhost:8000
# or:  npx serve .
```

**Or host it for free** with GitHub Pages (Settings → Pages → deploy from branch).
Every file is static, so it just works — great for pulling up on a phone.

---

## The demo flow

| Step | What people see |
|------|-----------------|
| **1. Upload** | Click **Upload a walkthrough**, then drag in a video (or tap a **sample job**). The video plays right in the page — nothing is uploaded anywhere. ![Upload](screenshots/upload.png) |
| **2. Ingest (10s)** | A 10-second processing pass over the footage: detections pop onto the frame (*"100A main · maxed out", "EV charger load · 50A"*), the narration is captioned, and a load calculation runs. ![Ingest](screenshots/ingest.png) |
| **3. Estimate** | A clean, branded, itemized estimate — every line tagged material / labor / fee, with materials subtotal, labor, and total. ![Estimate](screenshots/estimate.png) |
| **4. Send** | Text or email it to the customer with a one-tap approve link. *"Upload → sent in 58 seconds."* |

### Featured sample: 200A Service Upgrade + EV Circuit

Any video you upload maps to the featured estimate — a **100A → 200A panel upgrade
driven by an EV charger and AC load** (NYC), totaling **$3,770**. Two more sample
jobs are included for variety:

- ⚡ **Electrical** — 200A service upgrade + EV circuit → **$3,770**
- 🔧 **Plumbing** — water heater replacement → **$2,533.50**
- ❄️ **HVAC** — 3-ton AC condenser & coil replacement → **$4,034**

---

## Presenter tips

- No video handy? Use a **sample job** chip on the upload screen — the demo runs
  without a file.
- **"See a finished estimate →"** on the home page jumps straight to the quote.
- The **Send** button opens a realistic send sheet — toggle Text/Email, then
  "Send" for the approved-and-tracked confirmation.
- Works on a phone. For the most authentic pitch, host it and open it on your
  phone — the upload + ingest screens are designed to feel like the real app.

---

## What's under the hood

Plain HTML/CSS/JS — intentionally simple so it's easy to tweak before a pitch.

```
index.html    structure for all four screens (landing / upload / ingest / estimate)
styles.css    design system + the "paper" estimate document
data.js        the sample jobs: scenes, detections, transcripts, line items, totals
app.js         the state machine: landing → upload → ingest → estimate → send
```

**Want to change the numbers or add a trade?** Everything customer-facing lives in
`data.js`. Each job's `estimate.lines` are the itemized rows; totals are computed
from them automatically, unless a job sets `explicitTotals` (used for the EV job so
its headline figures display exactly as provided). Add a job to `SCENARIOS` and its
id to `SCENARIO_ORDER`, and it shows up as a sample with its estimate ready to go.
