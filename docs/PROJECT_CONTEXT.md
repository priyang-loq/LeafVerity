# LeafVerity — Complete Project Context

## 1. Project identity

- **Project:** LeafVerity — Affordable AI-Based Fine Leaf Count Scanner for Small Tea Growers
- **Team:** JECYantraRaiders
- **eYIC team ID:** eYIC#2056
- **Institution:** Jorhat Engineering College, Assam, India
- **Competition:** e-Yantra Innovation Challenge (eYIC) 2026–27, IIT Bombay
- **Track/theme:** Agriculture
- **Current stage:** Impulse Sprint 2 — Round 1 evaluation
- **Booked evaluation:** Monday, 21 December 2026, 14:00–14:30 IST
- **Mentor named in the submission:** RUP JYOTI BARUAH

## 2. One-minute explanation

Small tea growers sell freshly plucked green leaf to Bought-Leaf Factories (BLFs). The grade assigned to the delivered leaf affects the price they receive. Fine Leaf Count (FLC) assessment is often carried out through manual inspection, and growers may not have an independent measurement or retained record with which to question a grading difference.

LeafVerity proposes a portable, grower-operated gravimetric-vision device. A known-weight sample is imaged under controlled lighting. Image features are used to estimate the mass distribution among relevant leaf categories, with a calibration process based on separately weighed pure-class reference trays and later validation on mixed samples. The system produces a QR-coded, timestamped **Challenge Receipt** that preserves the grower's assessment and can be compared with the factory-stated grade.

Our core value is not a claim that we invented computer vision or FLC grading. It is a practical, grower-controlled counter-assessment and record-keeping workflow designed around affordability and small-grower access.

## 3. Problem statement

Green-leaf pricing for small tea growers in Assam depends partly on Fine Leaf Count (FLC). Bought-Leaf Factories assess leaf quality, often through subjective manual inspection. A grower may receive a grade and price without having an independent way to verify or contest the assessment. This happens repeatedly, at each delivery.

### Evidence included in the team's submitted proposal

The team's proposal cites:
- A peer-reviewed survey of 379 growers in Dibrugarh district by Phukan & Chakraborty (Indian Journal of Extension Education, 2026), reporting that 51.72% considered pricing unfair and 25.32% considered it highly unfair.
- A 2023 grower consultation involving AASTGA–ABSTGA/Solidaridad, reported in a 2025 status paper, in which growers called for a proper calculation machine for Fine Leaf percentage.
- Historical industry context concerning the limited priority given to developing such a device.

**For the evaluation:** carry the actual research dossier and exact citations. Be ready to explain the survey sample, geography, publication details and what the percentages measure. Do not present a source as independently verified unless the team can show the source.

## 4. Proposed solution and workflow

1. Take a representative green-leaf sample from a delivery.
2. Weigh the sample using a load cell.
3. Spread a sub-sample in a controlled, preferably monolayer arrangement to reduce overlap and occlusion.
4. Capture images under multiple conditions:
   - Standard RGB lighting.
   - Cross-polarized lighting.
   - Experimental NIR illumination, proposed at 850 nm and 940 nm.
5. Extract image features and estimate class-wise mass using a calibrated model.
6. Initially calibrate using separately weighed pure-class reference trays.
7. Validate the model using mixed samples whose class fractions have been independently established.
8. Calculate FLC only after confirming the accepted reference definition and calculation procedure with Tocklai/appropriate experts.
9. Generate a timestamped, QR-coded Challenge Receipt.
10. Compare the grower's result with the factory-stated grade and show the numerical difference.

### Why gravimetric-vision rather than pixel area alone?

Pixel area is not necessarily proportional to mass across different leaf classes. Leaf thickness, shape, overlap, moisture and orientation can change the relationship. The proposed approach uses sample weight and calibration against independently weighed reference material to estimate class-wise mass, rather than treating raw pixel area as the final mass fraction.

## 5. Challenge Receipt — central differentiator

The receipt is intended to preserve:
- Sample ID and timestamp.
- Grower/sample metadata as appropriate.
- Sample weight.
- Class-wise estimated mass/fractions.
- FLC result and the method/version used.
- Images or image references where feasible.
- Factory-stated grade, when entered.
- Difference between the grower's assessment and the factory-stated grade.
- Published Tea Board benchmark price context, only when a valid current source and applicable benchmark are available.

The receipt is a supporting record. Do not claim that it legally compels a factory to change a grade, guarantees a higher price, or proves fraud.

## 6. Target users and deployment model

- **Primary:** small tea growers near Jorhat, Assam.
- **Initial deployment concept:** shared access through a self-help group (SHG), grower group or collection point.
- **Secondary potential users:** grower associations such as AASTGA and Tea Board monitoring committees, particularly for aggregated, consent-based evidence.

Prototype-stage goals:
- Work towards a scan-and-inference step under 60 seconds.
- Generate a pilot dataset of timestamped Challenge Receipts.
- Measure accuracy, repeatability and agreement against a suitable expert/reference method.

Do not claim income gains, universal adoption or forced factory compliance as demonstrated outcomes.

## 7. Novelty and competitor positioning

The team researched:
- **AgNext / TragNext:** computer-vision FLC grading, including deployments with tea-sector institutions. The team is aware that a grower/intermediary-facing app has existed historically; therefore, do not claim to be the first grower-facing FLC tool.
- **Demetrix Infotech / Ballotronix:** another FLC grading solution. The team's research notes Tea Board annual-report evaluation at approximately 85% accuracy against manual grading and an indicative third-party price lead around ₹1,95,000 plus GST and installation. Re-check the original sources before quoting either figure.
- **TeaAI/Pekoe:** appears more directly associated with made/dried tea grading for auctions, so it is an indirect comparator rather than a direct fresh green-leaf FLC competitor.

### Safe USP statement

“LeafVerity focuses on a low-cost, grower-controlled counter-assessment workflow. It aims to let an individual or small grower retain an independent reading, supporting images and method information, and compare that record with the factory-stated grade. Our differentiation is the intended user, access model and retained challenge record—not a claim to have invented the underlying imaging science.”

## 8. Technical architecture proposed

### Hardware blocks
- Camera and lens.
- Sample tray / controlled imaging chamber.
- Controlled LED illumination.
- Cross-polarization components.
- Experimental 850/940 nm NIR illumination and suitable camera/sensor configuration.
- Load cell and signal-conditioning electronics.
- Microcontroller for sensor acquisition and control.
- Edge-compute device for image processing/inference.
- Display or connected phone/laptop interface.

### Software blocks
- Image acquisition and preprocessing.
- Segmentation and feature extraction.
- Leaf-category classification.
- Calibration and class-wise mass estimation.
- FLC calculation according to a confirmed reference procedure.
- Receipt generation and QR verification.
- Factory comparison.
- Dataset storage/export and regional configuration.

### Model development strategy
- Collect and label pure-class reference samples.
- Weigh each class independently.
- Capture images under controlled, repeatable conditions.
- Extract candidate image features.
- Train/calibrate a model to estimate class-wise mass.
- Test on mixed samples with independently known class composition.
- Report class-wise error, total-mass consistency, repeatability and agreement with expert reference assessment.

### NIR scope limitation
NIR at 850/940 nm is an experimental imaging channel for exploring useful optical differences. Do not claim it directly measures lignin or moisture. Direct chemical/moisture claims would require appropriate validated methods and potentially different spectral hardware. Moisture detection is explicitly phased/experimental and not part of the core MVP.

## 9. Key scientific and protocol question

Before labelling the dataset or reporting FLC accuracy, confirm the exact FLC reference procedure with Tocklai Tea Research Institute or an appropriate domain expert. The team has identified that weight-based and ballometric/count-based approaches may differ. Do not mix definitions or compare outputs calculated using different procedures.

The team should ask reviewers for:
- The accepted operational definition of FLC for the intended BLF context.
- The recommended reference sampling and sorting protocol.
- How to handle stems, damaged leaves, moisture variation and borderline categories.
- What expert agreement metric and tolerance would be meaningful.

## 10. Current project status

### Completed / demonstrated in the current software prototype
- Browser-based LeafVerity interface with nine major views.
- Dashboard and navigation.
- Sample image upload and preview.
- Image preprocessing and RGB/HSV feature analysis.
- HSV-based green-region/colour segmentation and threshold controls.
- Five-category interface and feature-based class estimates.
- Sample-weight input and class-wise mass allocation in the prototype workflow.
- Provisional FLC calculation.
- Multi-frame image-upload interface for RGB/cross-polarized/NIR slots.
- Calibration workflow interface and regression demonstration.
- Challenge Receipt generation with QR display.
- Factory comparison interface.
- Dataset table and CSV/JSON import-export.
- Regional profile interface, including Assam configuration.
- Technical Monitor/status view.
- Browser testing reported 18 checks with no JavaScript runtime/console errors.

### Important limitations — state these clearly
- The current image segmentation is HSV threshold-based; it is not robust leaf/bud instance segmentation.
- The class estimator is an untrained feature/heuristic approach and may require manual adjustment.
- The current synthetic tray is not a real tea-leaf validation dataset.
- The displayed FLC is provisional until the reference protocol is confirmed.
- Sample weight is currently entered manually; no physical load cell is integrated.
- Multi-frame slots do not yet provide hardware-triggered synchronized capture or automated image alignment.
- NIR and cross-polarized hardware are not yet integrated.
- The QR verification flow is currently local/prototype-level and should not be described as a deployed cloud verification service.
- Calibration demonstration data are synthetic; reported regression metrics are not evidence of real-world accuracy.
- No real tea-leaf performance, field reliability, price impact or factory acceptance has yet been demonstrated.

## 11. Why hardware is not complete yet

The team's end-semester examination schedule overlapped with Impulse Sprint 01, limiting the time available for physical prototyping. The team has completed a software demonstration and plans to prioritise hardware design, procurement, assembly and sensor integration after examinations.

The Round 1 evaluation is booked for 21 December 2026, 14:00–14:30 IST. Since the examination period may still be ongoing, the team should present an honest current status, a concrete hardware architecture, a bill-of-materials draft, a build sequence and a realistic timeline. Do not promise that unbuilt hardware will be ready by the evaluation unless it actually is.

## 12. Longer-term development milestones

1. Confirm FLC definition and reference protocol with Tocklai/domain experts.
2. Freeze MVP categories and annotation rules.
3. Build a controlled sample chamber and camera/lighting setup.
4. Integrate load cell and verify weight readings with known calibration weights.
5. Create a repeatable pure-class sample preparation and weighing protocol.
6. Collect images and labels with consent and documented conditions.
7. Build baseline segmentation/classification and class-wise mass estimation.
8. Validate on mixed samples against independently sorted/weighed references.
9. Measure repeatability and scan time.
10. Integrate receipt workflow with traceable method/version metadata.
11. Conduct supervised pilot testing with growers/collection points.
12. Reassess cost, usability and deployment model.

## 13. What success should mean

At prototype stage, success should be defined by measurable engineering evidence:
- Repeatable weight measurement.
- Reproducible image capture.
- Clearly defined class labels and reference procedure.
- Quantified class-wise mass estimation error.
- Agreement and repeatability against expert/reference assessment.
- End-to-end scan time.
- Receipt traceability and usability.
- Realistic estimated build cost.

A functioning demo alone is not proof of grading accuracy. The project should progress from interface demonstration to controlled experiments and then field validation.
