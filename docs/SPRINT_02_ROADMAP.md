# Impulse Sprint 2 — Proposed Technical Roadmap

This is a planning document, not a claim that the listed work has already been completed. Update status, owners and dates as the team makes progress.

## Priority 0 — Resolve the measurement definition

**Deliverable:** written FLC reference protocol.

Questions:
- Which FLC method is used by the target BLFs?
- Is the target definition weight-based, count/ballometric, or another operational method?
- What are the exact categories and inclusion/exclusion rules?
- How is the reference sample selected and sorted?
- How should two trained assessors resolve borderline leaves?

Do not train or label the final dataset until the target label definition is stable.

## Priority 1 — Build a minimum viable physical capture rig

Suggested MVP:
- Fixed camera position and lens.
- Enclosed or shaded chamber to reduce ambient-light variation.
- Repeatable white/neutral background and sample tray.
- Diffuse, controllable visible illumination.
- Cross-polarization as an optional experiment after baseline capture is stable.
- Load cell with suitable capacity and resolution, signal conditioning and known calibration weights.
- A simple controller for acquiring weight and triggering capture.
- Laptop/edge computer initially; defer a custom embedded compute board if it increases risk.

**First milestone:** repeatable RGB capture plus reliable sample weight. Do not make NIR a blocker for the first proof of concept.

## Priority 2 — Establish calibration dataset

For each pure class:
1. Define the class with a written annotation guide.
2. Prepare a clean sample.
3. Record tare and net mass.
4. Spread leaves consistently in a monolayer.
5. Capture multiple images with fixed settings.
6. Record lighting, camera distance, exposure, sample condition and operator.
7. Repeat with multiple independent samples.

Avoid data leakage: images from the same physical sample should not be split across training and test sets as if they were independent samples.

## Priority 3 — Baseline model and evaluation

Start with interpretable baselines:
- Colour and shape features.
- Segmentation quality checks.
- Simple classical ML classifier/regressor.
- Compare against the current HSV heuristic.

Evaluate:
- Per-class precision/recall or confusion matrix for classification.
- Per-class mass MAE/RMSE.
- Total mass reconstruction error.
- Repeatability across repeated captures.
- Performance under lighting and sample-condition variation.

Use a separate mixed-sample test set with reference class masses established independently.

## Priority 4 — End-to-end prototype

Connect:
- Camera capture.
- Load-cell reading.
- Processing/inference.
- Confirmed FLC calculation.
- Challenge Receipt.
- Factory-value comparison.

Measure actual scan time. The proposed target is under 60 seconds for the scan-and-inference step; report measured results rather than assumed performance.

## Priority 5 — NIR and additional features

Only after RGB baseline:
- Test whether 850/940 nm adds measurable classification value.
- Use appropriate illumination and sensor response.
- Compare RGB-only against RGB+NIR on held-out samples.
- Keep moisture detection experimental and separate unless a validated method is established.

## Suggested milestone gates

| Gate | Evidence required | Decision |
|---|---|---|
| G1: Protocol | Expert-confirmed FLC definition and class guide | Start final annotation |
| G2: Capture | Repeatable images and calibrated weight readings | Start dataset collection |
| G3: Dataset | Pure-class samples with traceable labels and masses | Train baseline |
| G4: Mixed validation | Independent mixed-sample reference measurements | Report performance |
| G5: Integrated demo | Sensor-to-receipt workflow | Prepare pilot |
| G6: Pilot readiness | Safety, usability, repeatability and documented limitations | Supervised grower testing |

## Risks and mitigations

- **Unclear FLC definition:** consult Tocklai/BLF experts before labelling.
- **Leaf overlap:** use controlled monolayer preparation and quality checks.
- **Lighting variation:** enclosed chamber, fixed settings and calibration references.
- **Moisture/condition variation:** record sample condition; do not silently treat it as a leaf-class signal.
- **Small dataset:** use careful sample-level splits and report uncertainty.
- **NIR complexity/cost:** make it an optional experiment after RGB baseline.
- **Overclaiming:** separate completed, experimental and planned components in every presentation.
