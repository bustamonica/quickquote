# QuickQuote

**Estimating software for contractors.** A plumber, electrician, or HVAC tech
films a 30-second walkthrough of a job site, and QuickQuote turns it into an
itemized, priced, **send-ready estimate** — before they're back in the truck.

> This repository is an **interactive product demo**. It's built to be shown to
> people (customers, investors, partners). There's no real video AI or backend
> behind it — the walkthrough → estimate flow is simulated so the whole story
> can be told live in about a minute.

![Landing](screenshots/landing.png)

---

## Show it in 30 seconds

It's a static site — **no build step, no dependencies, no API keys.**

**Easiest:** just open `index.html` in any browser (double-click it).

**Or serve it locally** (nicer for phones on the same network):

```bash
# pick one
python3 -m http.server 8000
npx serve .
```

Then open <http://localhost:8000>.

**Or host it for free:** push to GitHub and turn on **GitHub Pages**
(Settings → Pages → deploy from branch). Every file here is static, so it just
works — great for pulling up on a phone, which is how contractors actually use it.

---

## The demo flow

Click **Start a walkthrough** (or pick a trade under **Trades**) and walk through
the four screens:

| Step | What people see |
|------|-----------------|
| **1. Film the job** | A phone "camera" view of the work. Tap record and watch QuickQuote tag what it sees — *"40-gal heater, aged ’09"*, *"no expansion tank"*, *"corroded shutoff"* — while it transcribes the contractor talking through the job. |
| **2. We do the take-off** | An analysis pass: identifying fixtures, flagging code gaps, matching catalog SKUs, applying local labor rates. |
| **3. Estimate ready** | A clean, branded, itemized estimate — materials, labor, and fees, each line tagged, with subtotal, tax, and total. ![Estimate](screenshots/estimate.png) |
| **4. Send it on-site** | Text or email it to the customer with a one-tap approve link. "Walkthrough → sent in 58 seconds." |

![Walkthrough](screenshots/walkthrough.png)

### Three sample jobs included

- 🔧 **Plumbing** — water heater replacement → **$2,661.51**
- ⚡ **Electrical** — 100A→200A service panel upgrade → **$3,308.48**
- ❄️ **HVAC** — 3-ton AC condenser & coil replacement → **$4,255.77**

Every dollar on screen is **computed in code** from the line items, so the math is
always internally consistent. Figures are illustrative.

---

## Presenter tips

- **"Skip to estimate →"** (bottom of the camera screen) jumps straight to the
  finished quote if you're short on time.
- **"See a finished estimate →"** on the home page does the same from the start.
- The **Send** button opens a realistic send sheet — toggle Text/Email, then
  "Send" to show the approved-and-tracked confirmation.
- Works on a phone. For the most authentic pitch, host it and open it on your
  phone — the capture screen is designed to look like the real camera UI.

---

## What's under the hood

Plain HTML/CSS/JS — intentionally simple so it's easy to tweak before a pitch.

```
index.html    structure for all four screens
styles.css    design system + the "paper" estimate document
data.js        the three sample jobs: scenes, detections, transcripts, line items
app.js         the state machine: landing → capture → analyzing → estimate → send
```

**Want to add a trade or change the numbers?** Everything customer-facing lives in
`data.js`. Copy a scenario block in `SCENARIOS`, swap the line items, company, and
detections, add its id to `SCENARIO_ORDER`, and it shows up on the home page with
its estimate auto-calculated. No other file needs to change.
