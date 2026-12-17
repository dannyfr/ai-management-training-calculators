# AI for Managers — Calculators

A browser-based companion to executive AI strategy and operational leadership training. All examples are synthetic. No client data, presentation files, logos, confidential material, APIs, analytics, external fonts, credentials or backend are included. Calculations run in memory in the browser; the application does not transmit or persist inputs. Do not enter confidential information on an unapproved device or platform.

## Use

Download or clone the repository, then open `index.html` in a modern browser. No installation or build is required. For a hosted version, enable GitHub Pages on the default branch, with `/ (root)` as the source. The same static files work offline.

## Course mapping and example checks

| Tool | Deck and slide | Default result |
|---|---|---|
| Compliance cost per customer | D1 M2.3 Regulatory and Pharmaceutical Compliance, S05 | $100 vs $1 per customer/year |
| Enterprise model evaluation scorecard | D1 M3.1 Technology and Vendor Selection; D1 M3.4 Enterprise AI Laboratory | 80/100 illustrative, gates unresolved |
| Token economics and cost per accepted output | D1 M3.3 AI Economics and Vendor Dependency, S01–S03 | $1,320 inference + $8,250 review = $9,570/month; $0.916 per accepted output |
| Cloud versus local TCO | D1 M3.3, S05 | 13.33-month simple break-even; $20,400 local nominal cost advantage over 36 months |
| Raw model-weight memory (supplementary) | D1 M3.4 Enterprise AI Laboratory, local deployment notes | 70B at 4 bits = 35 decimal GB of raw weights |
| Zero-failure confidence bound | D1 M4.2 Human Oversight and Verification, S07 | 100 independent zero-failure tests: exact one-sided 95% upper bound ≈ 2.9513% |
| Productive capacity recovery | D2 M1.1 Defining Business Value, S03 | 4 gross hours, 2.8 usable hours/week (7% of a 40-hour week) |
| Economic ROI and sensitivity | D2 M1.3 ROI and Business Impact, S03–S05 | 24 usable hours/month; 20% economic ROI over 12 months; 7.5-month simple economic break-even |
| Weighted opportunity assessment | D2 M3.2 Task Eligibility and Opportunity Mapping, S03–S04 (T14) | 77/100 prioritization, gates unresolved |

The model scorecard default weights are 30/20/20/15/10/5; its sample ratings are deliberately illustrative, not empirical measurements. Opportunity score weights are 25/15/20/15/15/10, with example ratings 4/5/4/3/3/4. Both tools normalize weights by their sum; enter zero for a criterion only if the criterion is deliberately excluded from weighted prioritization. Unknown ratings block the score, and unknown qualification gates remain unresolved. Mandatory gates never become weighted criteria. The memory calculator is an additional course-derived tool, not asserted to be an earlier interactive widget.

## Caveats and sources

- Numerical inputs are teaching assumptions, not live vendor prices, forecasts, actual staffing plans or measured client outcomes.
- The exact zero-failure bound follows the binomial model; see Hanley & Lippman-Hand (1983), *If nothing goes wrong, is everything all right? Interpreting zero numerators*, JAMA 249(13), 1743–1745, [DOI](https://doi.org/10.1001/jama.1983.03330370053031). The model requires representative, independent trials at a fixed failure probability; it is not a regulatory threshold.
- Model and opportunity scorecards are proposed prioritization methods, not validated risk assessments. Independent qualification gates remain separate. For general lifecycle governance, see the [NIST AI RMF](https://www.nist.gov/itl/ai-risk-management-framework).
- Raw weight storage is not VRAM sizing. TCO comparisons require equivalent workload, quality and service levels. Recovered capacity is not cash savings, and economic ROI is not actual financial ROI. The ROI model counts added work in full when assisted time exceeds baseline. Costs must not be double-counted.
- Static classroom slides remain the delivery baseline. These calculators are optional practice and instructor demonstration aids.

## Development and verification

- `index.html`: page shell
- `style.css`: responsive UI and light/dark color scheme
- `calculators.js`: pure calculation functions (browser and CommonJS)
- `app.js`: input forms, rendering and reset controls
- `test.cjs`: default-example and edge-case assertions

Run `node test.cjs` with Node.js. No npm packages are required. `node --check app.js` checks syntax. Test cases include zero denominators, failed/unresolved gates, unknown ratings, no local-cost advantage and negative productivity gains.

## Publication

This repository is public. To use the hosted calculators, enable GitHub Pages under Settings → Pages, choose Deploy from a branch, and select main and / (root). For offline use:

```sh
git clone https://github.com/dannyfr/ai-management-training-calculators.git
cd ai-management-training-calculators
node test.cjs
```

No open-source license has been selected on the owner's behalf. Public visibility is not the same as an open-source license.

## Interactive graphs (v2)

Seven numerical calculators now include live, dependency-free SVG sensitivity graphs. Drag the circular handles or use the existing numeric fields and sliders; focus a handle and use the arrow keys for keyboard adjustments. Hover to inspect curve values. TCO supports direct adjustment of setup and monthly cost endpoints. ROI has recovery-sensitivity and cumulative-value/cost views. Token economics has review-time and acceptance-rate views. Compliance and zero-failure charts use logarithmic scales where appropriate. The two scorecards provide selectable discrete rating plots and show weighted point contributions without treating unrelated criteria as a continuous variable. Mandatory gates remain independent.

The chart model uses the same calculation engine and synthetic assumptions as the numerical results. The original calculator IDs and slide links are unchanged. All assets remain local and work offline; no external charting library or service is required.
