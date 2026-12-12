# Current Website Prototype — Demonstration and Limitations

## What exists

The current LeafVerity web app is located in the team's development workspace (previously reported as `D:\\Eyantra\\LeafVerity\\index.html`). It contains these nine views:

1. Dashboard
2. Sample Scanner
3. Multi-Frame Capture
4. Calibration Lab
5. Challenge Receipt
6. Factory Comparison
7. Dataset Manager
8. Regional Profiles
9. Technical Monitor

## Demonstrated workflow

### Sample Scanner
- Load a synthetic fine tray or upload an image.
- View preprocessing information and RGB/HSV analysis.
- Adjust segmentation threshold.
- View five category proportions.
- Enter sample weight and inspect estimated class-wise masses.
- View a provisional FLC index.
- Save and generate a receipt.

The synthetic demonstration previously showed a 50 g sample and a provisional FLC index of 44.7%. This is only a synthetic/prototype output, not a validated result and should not be presented as a real tea sample measurement.

### Multi-Frame Capture
- Upload images into Standard RGB, Cross-Polarized and NIR 850/940 nm slots.
- Values can update when different images are uploaded.
- This demonstrates the upload interface, not synchronized physical multi-camera capture.

### Calibration Lab
- Shows the intended pure-class reference tray and regression calibration workflow.
- Current demonstration uses synthetic data and does not establish real-world model performance.

### Challenge Receipt
- Generates a digital record and displays a QR code.
- Explain it as a prototype receipt workflow.
- Do not claim secure cloud-backed or independently accessible verification unless that functionality has since been implemented and tested.

### Factory Comparison
- Allows comparison with a factory-stated value entered into the interface.
- It demonstrates a comparison workflow, not a formal dispute-resolution mechanism.

### Dataset Manager and Regional Profiles
- Demonstrates dataset organisation and CSV/JSON import-export.
- Shows configurable regional settings, including an Assam profile.

### Technical Monitor
- Use this page to explain which components are implemented, experimental and pending.

## What the website does NOT prove

- It does not prove that a trained AI model exists.
- It does not prove accuracy on real Assam tea leaves.
- It does not prove official FLC compliance.
- It does not prove physical load-cell, controlled-lighting or NIR integration.
- It does not prove field usability, commercial affordability or income improvement.

## Recommended wording in the evaluation

“Our current deliverable is a functional software prototype. It demonstrates the intended user workflow and several image-processing and record-generation components. The current estimator is heuristic and the FLC output is provisional. We have not yet validated it on real tea-leaf samples. Our next engineering milestone is to build the controlled capture and weighing setup, confirm the reference protocol, and collect a properly labelled calibration dataset.”

## Before the evaluation

Run the website from a clean browser session and test:
- Upload a valid image.
- Reject an invalid/corrupt image.
- Change segmentation threshold.
- Adjust category proportions and normalize if available.
- Enter sample weight and check total mass consistency.
- Generate a receipt and verify its displayed fields.
- Test factory comparison.
- Export a dataset file.
- Check all nine views at presentation resolution.

Keep a short screen recording or screenshots as backup in case the live demo fails.
