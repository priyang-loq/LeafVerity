/**
 * LeafVerity 2.0 – Bilingual Localization Module (English & অসমীয়া / Assamese)
 *
 * Style policy:
 * - Display numbers render in Assamese numerals (০–৯) when lang === "as".
 * - IDs, version tokens, QR payloads, URLs, filenames, CSV headers, and <input>/.value
 *   values remain strictly ASCII (0-9).
 * - Brand name (LeafVerity) and technical acronyms (FLC, QR, RGB, HSV, NIR,
 *   OLS, BLF, MAE, R², CSV, JSON, HTML, PDF, PNG, JPG, WEBP, LED, Canvas API, localStorage)
 *   stay in Latin script inside Assamese prose.
 * - IDs, codes, stored option values, units, and machine status enums are never mutated.
 */

(function (global) {
  "use strict";

  const LV = (global.LeafVerity = global.LeafVerity || {});

  const DICT = {
    en: {
      /* ---------------- Shell, Brand, Titles & Navigation ---------------- */
      appTitle: "LeafVerity 2.0 – Affordable AI-Based Fine Leaf Count Scanner",
      verifyTitle: "LeafVerity 2.0 – Local Receipt Verification",
      brandName: "LeafVerity 2.0",
      brandTagline: "Affordable AI-Based Fine Leaf Count Scanner",
      protoPill: "Software Prototype • Assam Workflow",
      lblLanguage: "Language / ভাষা",
      sidebarActiveRegion: "Region: {region}",
      sidebarDefaultRegion: "Region: Assam",
      sidebarFooterTitle: "Honest Research Prototype:",
      sidebarFooterBody: "Does not control physical load cells or NIR sensors, and does not contain a trained or validated tea-quality AI model.",
      ariaLangSelector: "Language selector",
      ariaToggleNav: "Toggle navigation",
      ariaMainNav: "Main navigation",
      ariaUploadImages: "Upload tea leaf images",
      ariaCloseModal: "Close modal",
      topVerifyBtn: "Local QR Verifier",

      navDashboard: "Dashboard",
      navScanner: "Sample Scanner",
      navMultiframe: "Multi-Frame Capture",
      navCalibration: "Calibration Lab",
      navReceipt: "Challenge Receipt",
      navComparison: "Factory Comparison",
      navDataset: "Dataset Manager",
      navProfiles: "Regional Profiles",
      navMonitoring: "Technical Monitor",

      /* ---------------- Shared Actions, Buttons & Common Labels ---------------- */
      btnNewScan: "New Sample Scan",
      btnAnalyse: "Run Preprocessing & Analysis",
      btnSaveSample: "Save & Generate Receipt",
      btnPrintReceipt: "Print Receipt",
      btnDownloadPdf: "Download PDF (Print)",
      btnExportJson: "Export JSON",
      btnExportHtml: "Export HTML",
      btnExportCsv: "Export CSV",
      btnImportJson: "Import JSON",
      btnCalcComparison: "Calculate Comparison",
      btnAttachReceipt: "Attach to Receipt",
      btnTrainCal: "Train Calibration Model",
      btnResetCal: "Reset Calibration",
      btnManageDataset: "Manage Dataset",
      btnAuto: "Auto",
      btnClear: "Clear",
      btnClose: "Close",
      btnCancel: "Cancel",
      btnSaveChanges: "Save Changes",
      btnDelete: "Delete",
      btnDeleteRecord: "Delete Record",
      btnDetails: "Details",
      btnEdit: "Edit",
      btnReceipt: "Receipt",
      btnCompare: "Compare",
      btnPreviewReceipt: "Preview Receipt",
      btnClearFilters: "Clear Filters",

      lblSampleId: "Sample ID",
      lblGrowerName: "Grower Name",
      lblGardenLocation: "Garden Location",
      lblHarvestDate: "Harvest Date",
      lblSampleWeight: "Sample Weight (g)",
      lblRefClass: "Primary / Annotated Class",
      lblThreshold: "Segmentation Threshold (HSV Saturation Sensitivity)",

      commonNA: "N/A",
      commonNone: "None",
      commonDash: "—",
      commonUnknown: "Unknown",
      commonUserData: "User Data",
      commonDemoPreview: "Demo Preview",
      commonDemoTag: "[Demo]",
      commonDemoOnly: "Demo Only",
      commonProvisional: "Provisional",
      commonConfigured: "Configured",
      commonResearchConfigured: "Research-Configured",
      commonAvailable: "Available",
      commonMissing: "Missing",
      commonModal: "Modal",
      unitG: "g",
      unitPct: "%",
      unitPp: "pp",
      unitPx: "px",
      unitNm: "nm",

      /* ---------------- Leaf Classes (Canonical Assam 5-Class Schema) ---------------- */
      classFine: "Fine leaf",
      classCoarse: "Coarse leaf",
      classSingle: "Single leaf",
      classTwoBud: "Two leaves and a bud",
      classStem: "Coarse leaf and stem",

      /* ---------------- View 1: Dashboard ---------------- */
      dashHeroDesc: "Agricultural gravimetric-vision intelligence overview. Real user-entered records are stored separately from illustrative demonstration samples.",
      dashKpiProcessed: "User Samples Processed",
      dashKpiCal: "Calibration Samples",
      dashKpiClasses: "Reference Classes",
      dashKpiAvgWeight: "Avg. User Sample Weight",
      dashKpiCalStatus: "Model Calibration Status",
      dashDemoCountNote: "+ {count} illustrative demo records (separated)",
      dashDemoCountNoteShort: "+ {count} illustrative demo records",
      dashCalMetaCount: "{count} reference sample(s)",
      dashCalMetaEmpty: "Requires reference tray samples",
      dashKpiCalMeta: "Pure-class reference trays",
      dashKpiClassMeta: "Configurable Assam schema",
      dashKpiAvgWeightMeta: "Calculated from saved user samples",

      dashMassChartTitle: "Class-Wise Mass Distribution (g)",
      dashMassChartSubUser: "Aggregated from saved user-entered samples",
      dashMassChartSubDemo: "No user samples yet — showing illustrative demo distribution",
      dashActivityChartTitle: "Processing Activity & Sample Weights",
      dashActivityChartSub: "Recent saved sample weights (forest green) vs. illustrative demo baseline (sage)",
      dashActivityTag: "Activity Log",

      dashUserCardTitle: "Recent User-Entered Assessments (Persistent Storage)",
      dashUserCardSub: "Real samples scanned and saved in this browser profile",
      dashUserEmpty: "No user-entered samples saved yet. Go to Sample Scanner to upload leaf images, enter sample mass, and generate a Challenge Receipt.",
      dashThSampleId: "Sample ID",
      dashThGrower: "Grower",
      dashThWeight: "Weight (g)",
      dashThDominantClass: "Dominant Class",
      dashThFlcStatus: "FLC Status / Index",
      dashThHarvestDate: "Harvest Date",
      dashThActions: "Actions",

      dashDemoCardTitle: "Illustrative Demonstration Records (Separated)",
      dashDemoCardSub: "Sample demonstration records to preview Challenge Receipts & Factory Comparison without mixing into real user statistics",
      dashThDemoId: "Demo ID",
      dashThDemoGrower: "Grower (Demo)",
      dashThLocation: "Location",
      dashThProvIndex: "Provisional Index",
      dashDemoProvIndexCell: "{pct}% (Provisional)",

      /* ---------------- View 2: Sample Scanner ---------------- */
      scanSub: "Upload tea leaf images, inspect experimental HSV segmentation, allocate class-wise mass, and compute FLC.",
      scanBannerTitle: "Experimental Computer Vision & Gravimetric Prototype:",
      scanBannerBody: "Green/HSV segmentation highlights candidate pixel regions only—it is not a validated leaf classifier. Sample weight is entered manually (no physical load cell connected).",

      scanStep1Title: "1. Sample Acquisition & Metadata",
      scanStep1Sub: "Drag-and-drop single or multiple leaf images + enter gravimetric sample mass",
      scanStep1Tag: "Canvas Pipeline",
      scanDropPrompt: "Drag & drop one or more tea leaf images, or click to browse",
      scanDropHint: "Supports multiple JPG, PNG, WEBP frames (processed locally in browser)",
      scanBtnUpload: "Upload Images",
      scanBtnSynthFine: "Load Synthetic Fine Tray",
      scanBtnSynthCoarse: "Load Synthetic Coarse Tray",
      scanPhSampleId: "LV-2026-001",
      scanPhGrower: "e.g., R. Gogoi",
      scanPhLocation: "e.g., Jorhat Block B, Assam",
      scanThreshHint: "Adjust threshold to inspect experimental candidate green/amber pixel segmentation live.",
      scanLblNotes: "Sample / Field Notes",
      scanPhNotes: "Optional weather, plucking round, or tray observations",

      scanStep2Title: "2. Preprocessing & Experimental Segmentation",
      scanStep2Sub: "Experimental Computer Vision — HSV Pixel Segmentation (Not a Validated Leaf Classifier)",
      scanStep2Tag: "Experimental CV",
      scanVisionEmpty: "Upload one or more images and click Run Preprocessing & Analysis to inspect quality checks, side-by-side segmentation, and HSV features.",
      scanCapOriginal: "Original Image ({res})",
      scanCapOverlay: "Experimental Segmentation Overlay (Threshold {thresh}%)",
      scanAltOriginal: "Original uploaded tea leaf sample",
      scanAltOverlay: "Experimental segmentation overlay highlighting candidate leaf regions",
      scanLegendGreen: "Candidate Green Region",
      scanLegendBrown: "Brown / Yellow Region",
      scanLegendBg: "Estimated Background",
      scanSubQc: "Image Quality Checks",
      scanSubFeatures: "Extracted Image Features (Canvas API)",
      scanMetricAvgRgb: "Average RGB",
      scanMetricBrightSat: "Brightness / Saturation",
      scanMetricRegions: "Candidate Regions",
      scanMetricGreenPct: "Approx. Green %",
      scanMetricBrownPct: "Approx. Brown/Yellow %",
      scanMetricBgPct: "Est. Background %",
      scanRegionsVal: "{count} (~{area} px²)",

      scanStep3Title: "3. Multi-Class Leaf Analysis (Experimental & Manual)",
      scanStep3Sub: "No trained AI model exists; review transparent feature-based initialization or enter manual annotations",
      scanStep3Tag: "Untrained Heuristic",
      scanWarnHeuristicTitle: "Experimental Feature-Based Proportions:",
      scanWarnHeuristicBody: "Initial percentages below are derived from HSV/area heuristics—NOT a trained AI classifier. Adjust values manually to reflect visual/physical sorting.",
      scanLblPropSource: "Proportion Source Attribution",
      propSrcExperimental: "Experimental Feature Algorithm (Untrained)",
      propSrcManual: "Manual Annotation / Visual Correction",
      propSrcCalibrated: "Calibrated Lab Model (Prototype OLS)",
      propSrcDemo: "Illustrative Demo Preset",
      scanBtnNormalize: "Normalize to 100%",
      scanBtnResetHeuristic: "Reset to Feature Heuristic",
      scanPropSum: "Sum: {sum}%",

      scanStep4Title: "4. Gravimetric Assessment Engine",
      scanStep4Sub: "Per-class mass allocation: Total Mass (g) × Class Proportion (%) / 100",
      scanStep4Tag: "Mass Balance",
      scanThLeafClass: "Leaf Class",
      scanThProportion: "Proportion (%)",
      scanThEstMass: "Estimated Mass (g)",
      scanTotalEstMass: "Total Estimated Mass",
      scanGravTotalPct: "100.0%",
      scanInputSampleMass: "Input Sample Mass:",
      scanMassBalanceErr: "Mass Balance Error:",
      scanCalPrediction: "Lab OLS Tray Prediction:",
      scanGravHonesty: "Software gravimetric allocation based on user-entered sample weight and class proportions—not physical load-cell hardware telemetry.",

      scanStep5Title: "5. Experimental FLC Assessment Engine",
      scanStep5Sub: "Computed from class-wise estimated mass (not raw green-pixel percentages)",
      scanFlcStatusLabel: "FLC Status",
      scanFlcIndexLabel: "Experimental FLC Index",
      scanFlcFormulaLabel: "Formula & Inputs",
      scanFlcFineMassDefault: "Fine Fraction: —",
      scanFlcFineMass: "Weighted Fine Mass: {fine} g / {total} g",
      scanFlcProtocol: "Protocol: {name}",
      scanFlcMethodologyLabel: "Methodology Explanation:",
      scanFlcMethodologyDefault: "Until Tocklai Tea Research Institute confirms the official gravimetric-vision FLC weighting definition, this output is marked Provisional and demonstrates how per-class estimated masses feed into a configurable FLC equation. You can adjust the FLC class mapping in Regional Profiles & FLC Config.",
      scanBtnConfigureFlc: "Configure FLC Formula",

      /* ---------------- View 3: Multi-Frame Capture ---------------- */
      mfSub: "Manage standard, cross-polarized, and experimental 850/940nm NIR illumination frames side by side.",
      mfBannerTitle: "Hardware Honesty Notice:",
      mfBannerBody: "Ordinary smartphone or webcam RGB sensors do not capture 850/940nm NIR bands. Only upload genuine NIR sensor captures into the experimental NIR slot.",
      mfStdTitle: "1. Standard Illumination",
      mfStdSub: "Diffused white LED RGB frame",
      mfStdPh: "No frame loaded",
      mfStdBtn: "Upload Standard Frame",
      mfStdAlt: "Standard illumination frame",
      mfStdChannelName: "Standard Illumination (RGB)",
      mfPolTitle: "2. Cross-Polarized Illumination",
      mfPolSub: "Glare-suppressed RGB frame",
      mfPolPh: "No frame loaded",
      mfPolBtn: "Upload Cross-Polarized",
      mfPolAlt: "Cross-polarized illumination frame",
      mfPolChannelName: "Cross-Polarized Illumination (RGB)",
      mfNirTitle: "3. NIR Imaging (850/940nm)",
      mfNirSub: "Experimental input slot only (hardware pending)",
      mfNirPh: "No NIR capture loaded",
      mfNirBtn: "Upload NIR Capture",
      mfNirAlt: "Experimental NIR capture",
      mfNirChannelName: "NIR Imaging (850/940nm – Experimental Input)",
      mfAwaiting: "Awaiting image...",
      mfNirMissing: "Channel missing — external NIR sensor required.",
      mfMetricsLine: "RGB ({rgb}) • Bright {bright}% • Green {green}% • Edge {edge}",
      mfCompTitle: "Channel Availability & Feature Comparison",
      mfCompSub: "Side-by-side comparison across loaded acquisition channels",
      mfThChannel: "Capture Channel",
      mfThStatus: "Status",
      mfThAvgRgb: "Avg RGB / Intensity",
      mfThBrightness: "Brightness",
      mfThSaturation: "Saturation",
      mfThGreen: "Green %",
      mfThBrown: "Brown/Yellow %",
      mfThEdge: "Edge Contrast",

      /* ---------------- View 4: Calibration Lab ---------------- */
      calSub: "Log pure-class reference trays with known mass (g) and evaluate transparent OLS regression fits.",
      calBannerTitle: "Pure-Class Reference Tray Calibration:",
      calBannerBody: "Create genuine reference tray samples with known measured mass (g). No calibration data is fabricated. Least-squares regression reports MAE and R² only when enough independent samples exist (n ≥ 8 for validation split).",
      calPanelATitle: "A. Create Reference Tray Sample",
      calPanelASub: "Log known-mass pure-class tray capture for regression calibration",
      calPanelATag: "Feature Extraction",
      calBtnUploadTray: "Upload Tray Image",
      calBtnSynthTray: "Load Synthetic Tray Image",
      calImgNone: "No image selected",
      calLblRefId: "Reference Sample ID",
      calPhRefId: "REF-2026-001",
      calLblRefClass: "Reference Class",
      calLblActualMass: "Actual Measured Mass (g)",
      calPhActualMass: "e.g., 25.4",
      calLblLeafCount: "Annotated Leaves / Regions",
      calPhLeafCount: "e.g., 18",
      calLblLighting: "Lighting Condition",
      calLightStdLed: "Standard Lab LED",
      calLightCrossPol: "Cross-Polarized Rig",
      calLightDaylight: "Natural Daylight",
      calLightShade: "Field Shade",
      calLblMethod: "Capture Method",
      calMethodStdRgb: "Standard RGB",
      calMethodCrossPolRgb: "Cross-Polarized RGB",
      calMethodNir: "Experimental NIR Tray",
      calLblNotes: "Calibration Notes",
      calPhNotes: "Scale model, tray distance, moisture notes",
      calBtnSubmitRef: "Extract Features & Add Reference Sample",

      calPanelBTitle: "B. Least-Squares Calibration Model",
      calPanelBSub: "Transparent JavaScript OLS regression with honest small-sample checks",
      calWarningEmpty: "No calibration model trained yet. Add reference samples to begin.",
      calWarningAddMore: "Add pure-class reference samples and click Train Calibration Model.",
      calWarningReset: "Calibration model reset. Train when sufficient reference samples are available.",
      calStatCountsLabel: "Samples (Train / Val)",
      calStatMaeLabel: "Validation MAE",
      calStatR2Label: "Validation R²",
      calStatMaeTrain: "{mae} g (Train)",
      calCoefNotFitted: "Coefficients: Not fitted yet.",
      calCoefSummary: "Coefficients — Intercept: {intercept} | LeafArea%: {area} | Green%: {green}",
      calCoefSummary1F: "Coefficients — Intercept: {intercept} | LeafArea%: {area}",
      calNotFitted: "Not fitted",

      calLogTitle: "Reference Samples & Regression Error Log",
      calLogSub: "Extracted HSV/area features and per-sample regression residuals",
      calTableEmpty: "No reference samples stored yet. Add pure-class tray samples above.",
      calThRefId: "Ref ID",
      calThClass: "Class",
      calThActualMass: "Actual Mass",
      calThLeafArea: "Leaf Area %",
      calThGreen: "Green %",
      calThRegionsLeaves: "Regions / Leaves",
      calThPredErr: "Predicted / Error",
      calThAction: "Action",
      calRegCount: "{leaves} / {regions} reg",

      /* ---------------- Calibration Engine Statuses & Warnings ---------------- */
      calStatusUncalibrated: "Uncalibrated",
      calStatusInsufficient: "Insufficient Data",
      calStatusExploratory: "Exploratory Fit (Tiny Dataset)",
      calStatusCalibrated: "Calibrated (Lab Prototype OLS)",
      calSplitTrain: "Train",
      calSplitVal: "Validation",
      calSplitTrainExp: "Train (Exploratory)",
      calModelNone: "None",
      calModelZeroVar: "OLS Failed (Zero Variance)",
      calModel1F: "1-Feature OLS: Mass ~ Intercept + LeafArea%",
      calModel1FCollinear: "1-Feature OLS (Collinear Green%): Mass ~ Intercept + LeafArea%",
      calModel2F: "2-Feature OLS: Mass ~ Intercept + LeafArea% + Green%",
      calModelSingular: "OLS Singular Matrix",
      calWarnLt4: "Only {n} reference sample(s) available. At least 4 samples are required for an exploratory fit and 8+ independent samples for a validation split with MAE and R².",
      calWarnZeroVar: "Reference samples have identical area features, preventing least-squares inversion. Add diverse tray weights/coverage.",
      calWarnTiny: "Dataset size ({n}) is under 8 samples. Only exploratory in-sample MAE is shown; validation R² is omitted because tiny datasets cannot verify generalization.",
      calWarnSingular: "Training features lack distinct variation (identical images/coverage). Capture varied reference tray samples.",
      calWarnLowR2: "Validation R² is low (< 0.50). Add more controlled reference tray samples across lighting conditions.",
      calWarnPrototypeFit: "Prototype least-squares fit computed on user-provided tray samples. Physical field validation still required.",
      calErrMassPositive: "Total sample mass must be a positive number in grams.",

      /* ---------------- FLC Engine Strings ---------------- */
      flcBadgeProvisional: "Provisional",
      flcBadgeConfigured: "Research-Configured",
      flcStatusProvisional: "Provisional (Pending Tocklai Confirmation)",
      flcStatusConfigured: "Research-Configured (Experimental)",
      flcProtoFallbackPending: "Pending Tocklai Consultation",
      flcProtoFallbackConfigured: "Research-Configured Protocol",
      flcNoteProvisional: "FLC is marked PROVISIONAL. Class-wise mass estimates are active, but official Tocklai reference weighting/definition has not yet been confirmed.",
      flcNoteConfigured: "Computed from class-wise estimated mass under configured protocol ({name}). Pending real-world factory & lab validation.",
      flcFormulaEmpty: "No fine-leaf classes selected in FLC configuration.",

      /* ---------------- View 5: Challenge Receipt 2.0 ---------------- */
      rcptViewSub: "Inspect, print, verify locally, and export Challenge Receipt 2.0 quality records.",
      rcptSelectLabel: "Select Saved or Demo Sample for Receipt",
      rcptOpenVerifyBtn: "Open Local Verification Page",
      rcptEmpty: "Select a sample or scan a new tea leaf sample to generate Challenge Receipt 2.0.",
      rcptTitle: "CHALLENGE RECEIPT 2.0",
      rcptSubtitle: "LeafVerity Gravimetric-Vision Quality Record",
      rcptExportTitle: "LeafVerity Challenge Receipt 2.0 - {id}",
      rcptGrowerInfo: "Grower & Sample Details",
      rcptWeight: "Sample Weight",
      rcptClassMass: "Class-Wise Estimated Mass",
      rcptFlcStatus: "FLC Result / Provisional Status",
      rcptMethodology: "Calculation Methodology",
      rcptModelVer: "Model / Calibration Version",
      rcptFactoryComp: "Factory Comparison",
      rcptQrTitle: "Scannable QR Verification",
      rcptQrNote: "Scan QR or open local verification page (same browser profile only).",
      rcptDisclaimer: "Prototype Disclaimer: Image features and gravimetric estimates are software prototype outputs. Not validated physical load-cell, NIR, or Tocklai laboratory measurements.",
      rcptImgFeatures: "Image Features (Canvas API)",
      rcptDtAvgRgb: "Avg RGB",
      rcptDtBrightSat: "Brightness / Saturation",
      rcptDtPcts: "Green / Brown / BG %",
      rcptThClass: "Class",
      rcptThPct: "%",
      rcptThMassG: "Mass (g)",
      rcptLblStatus: "Status",
      rcptLblComputedIndex: "Computed Index",
      rcptCapOrig: "Original Sample Image",
      rcptCapProc: "Processed Segmentation Image",
      rcptAltOrig: "Original sample image",
      rcptAltProc: "Processed segmentation image",
      rcptCompFactoryInfo: "Factory Name / Date",
      rcptCompValues: "Grower vs. Factory FLC",
      rcptCompDiff: "Difference & Grade Agreement",
      rcptCompValuesFmt: "Grower {grower}% ({gGrade}) vs. Factory {factory}% ({fGrade})",
      rcptModelVerFmt: "{model} / Cal: {cal}",
      rcptOptionFmt: "{id} — {grower} ({weight} g){demo}",

      /* ---------------- View 6: Factory Comparison ---------------- */
      compSub: "Compare grower FLC estimates against Bought-Leaf Factory assessments neutrally.",
      compBannerTitle: "Manual Factory Comparison:",
      compBannerBody: "Enter hypothetical or observed Bought-Leaf Factory grading values manually. Differences are reported neutrally for transparent discussion without automated judgement.",
      compEntryTitle: "Grower vs. Factory Entry",
      compEntrySub: "Load a saved sample or enter Grower and Factory figures manually",
      compEntryTag: "Manual Input",
      compLblSelectSample: "Attach to Sample (Optional)",
      compManualOption: "-- Manual standalone comparison --",
      compLblGrowerFlc: "Grower FLC Assessment (%)",
      compLblGrowerGrade: "Grower Grade",
      compLblFactoryFlc: "Factory FLC Assessment (%)",
      compPhFactoryFlc: "e.g., 54.5",
      compLblFactoryGrade: "Factory Grade",
      compLblDate: "Assessment Date",
      compLblFactoryName: "Factory Name (Optional)",
      compPhFactoryName: "e.g., Upper Assam BLF #3",
      gradeFine: "Fine (A)",
      gradeStandard: "Standard (B)",
      gradeCoarse: "Coarse (C)",
      compGradeMatch: "Grade Match",
      compGradeDiff: "Grade Difference",
      compAnalysisTitle: "Comparison Analysis",
      compAnalysisSub: "Neutral mathematical variance & grade agreement check",
      compEmpty: "Enter a Factory FLC (%) and click Calculate Comparison.",
      compMetricSigned: "Signed Difference",
      compMetricAbs: "Absolute / pp Gap",
      compMetricAgree: "Grade Agreement",
      compStatusWithin: "Within ±2.0 pp tolerance ({diff} pp difference).",
      compStatusModerate: "Moderate variance ({diff} pp difference).",
      compStatusNotable: "Notable variance ({diff} pp difference). Review sample sorting & factory calibration notes together.",

      /* ---------------- View 7: Dataset Manager ---------------- */
      dsSub: "Search, filter, annotate, delete, or import/export persistent user samples.",
      dsTitle: "Saved Sample Dataset Manager",
      dsCardSub: "Search, filter, annotate, delete, or import/export persistent user samples",
      dsLblSearch: "Search Sample ID / Grower",
      dsPhSearch: "Type Sample ID or grower name...",
      dsLblFilterClass: "Filter by Class",
      dsAllClasses: "All Classes",
      dsLblFilterDate: "Filter by Harvest Date",
      dsEmpty: "No matching saved user samples found.",
      dsThSampleId: "Sample ID",
      dsThGrower: "Grower",
      dsThHarvestDate: "Harvest Date",
      dsThWeight: "Weight (g)",
      dsThDominantClass: "Dominant Class",
      dsThFlcIndex: "FLC Index",
      dsThActions: "Actions",

      /* ---------------- View 8: Regional Profiles & FLC Config ---------------- */
      profSub: "Configure regional assessment profiles, verified benchmarks, and provisional FLC weighting.",
      profCardTitle: "Regional Profile System",
      profCardSub: "Initial Assam profile + create custom regional profiles and verified benchmark references",
      profCardTag: "Configurable",
      profLblActive: "Active Regional Profile",
      profLblRegion: "Region:",
      profLblVersion: "Version",
      profLblRefProc: "Reference Procedure:",
      profLblClassMap: "Class Mapping:",
      profLblParams: "Parameters:",
      profLblBenchInfo: "Benchmark Info:",
      profLblSource: "Source:",
      profCreateHeading: "Create New Regional Profile",
      profLblName: "Region Name",
      profPhName: "e.g., North Bengal / Dooars",
      profLblProfVer: "Profile Version",
      profLblProc: "Reference Procedure",
      profPhProc: "e.g., Regional Cooperative Gravimetric Protocol",
      profLblMapping: "Class Mapping",
      profPhMapping: "e.g., Fine + Two Leaves & Bud -> Fine",
      profLblBench: "Verified Benchmark Info (Manual Entry)",
      profPhBench: "Only enter verified official data; do not invent prices",
      profLblBenchSrc: "Benchmark Source & Date",
      profPhBenchSrc: "e.g., Tea Board Circular YYYY-MM-DD",
      profLblAssessParams: "Assessment Parameters",
      profPhAssessParams: "Tray weight range, lighting setup",
      profBtnSave: "Save Regional Profile",

      cfgTitle: "FLC Reference Definition Configuration",
      cfgSub: "Research configuration panel pending Tocklai Tea Research Institute confirmation",
      cfgLblProtoName: "Reference Protocol Name",
      cfgPhProtoName: "e.g., Tocklai Standard FLC Protocol",
      cfgLblConfirmed: "Protocol Confirmation Status",
      cfgOptUnconfirmed: "Unconfirmed (Mark FLC as Provisional)",
      cfgOptConfirmed: "Confirmed by Research Team (Experimental)",
      cfgLblConfirmDate: "Confirmation / Review Date",
      cfgSubWeights: "Class Weights in FLC Numerator (0.0 to 1.0)",
      cfgClassWeightFmt: "{cls} Weight",
      cfgLblNotes: "Tocklai Consultation / Methodology Notes",
      cfgBtnSave: "Save FLC Configuration",

      /* ---------------- View 9: Technical Monitor ---------------- */
      monSub: "Honest implementation status of every software and hardware module in LeafVerity 2.0.",
      monBannerTitle: "Truthful Engineering Status:",
      monBannerBody: "Every module status below reflects its actual implementation state. No component is marked VALIDATED until physical field trials, laboratory ground-truthing, and Tocklai benchmarking are completed.",
      monMatrixTitle: "System Component Status Matrix",
      monMatrixSub: "Allowed States: DESIGNED • PROTOTYPE • EXPERIMENTAL • NOT IMPLEMENTED • VALIDATED",
      monWfTitle: "LeafVerity 2.0 Gravimetric-Vision System Workflow",
      monWfSub: "Proposed portable hardware + software architecture from field tray to QR Challenge Receipt",
      monWf1Title: "1. Sample Weighing",
      monWf1Sub: "Load cell (Hardware Pending; Manual input in prototype)",
      monWf2Title: "2. Multi-Frame Acquisition",
      monWf2Sub: "Standard + Cross-Polarized + Experimental 850/940nm NIR",
      monWf3Title: "3. CV Preprocessing",
      monWf3Sub: "Canvas RGB/HSV, quality checks & experimental segmentation",
      monWf4Title: "4. Multi-Class & Mass Allocation",
      monWf4Sub: "Manual / experimental class % → Per-class gram mass",
      monWf5Title: "5. FLC Engine & QR Receipt",
      monWf5Sub: "Configurable provisional FLC + Scannable QR Challenge Receipt 2.0",

      monStatusDesigned: "DESIGNED",
      monStatusPrototype: "PROTOTYPE",
      monStatusExperimental: "EXPERIMENTAL",
      monStatusNotImplemented: "NOT IMPLEMENTED",
      monStatusValidated: "VALIDATED",

      monCard1Title: "Image Processing Module",
      monCard1Desc: "Canvas API aspect-preserving resize, RGB→HSV extraction, quality & sharpness checks implemented.",
      monCard2Title: "Segmentation Module",
      monCard2Desc: "Threshold-adjustable HSV pixel segmentation & connected-region count; not a trained instance classifier.",
      monCard3Title: "Calibration Module",
      monCard3Desc: "Pure-class reference tray form & feature extraction pipeline persistent in localStorage.",
      monCard4Title: "Regression Model",
      monCard4Desc: "JavaScript OLS least-squares trainer ({status}); requires real multi-tray field datasets.",
      monCard5Title: "FLC Configuration",
      monCard5Desc: "Mass-based provisional FLC engine awaiting official Tocklai reference weighting confirmation.",
      monCard6Title: "Multi-Frame Input",
      monCard6Desc: "Software slots for Standard, Cross-Polarized & 850/940nm NIR frames; optical hardware pending.",
      monCard7Title: "QR Receipt Generation",
      monCard7Desc: "ISO-compliant pure-JS QR encoder, Challenge Receipt 2.0 export & local profile verifier (verify.html).",
      monCard8Title: "Regional Profiles",
      monCard8Desc: "Assam default profile + custom profile creation & manual verified benchmark logging.",
      monCard9Title: "Load Cell & NIR Hardware",
      monCard9Desc: "Physical load-cell telemetry, controlled LED rig, and 850/940nm NIR camera integration pending.",
      monCard10Title: "Trained Tea Quality ML",
      monCard10Desc: "Supervised leaf/bud segmentation & mass model architecture designed; training dataset collection pending.",

      /* ---------------- Local Verification Page (verify.html) ---------------- */
      verifyHeading: "LeafVerity 2.0 – Local Receipt Verification",
      verifySub: "Retrieves saved Challenge Receipt records from local browser storage",
      verifyBackLink: "← Back to LeafVerity 2.0",
      verifyBannerTitle: "Local Browser Profile Verification Only:",
      verifyBannerBody: "Because no remote verification server is deployed in this prototype, looking up a full receipt record by ID only works in the same browser profile where the sample was saved. If scanned on another device, the QR payload itself carries the summary fields (ID, WT, FLC, DT), which you can also paste below.",
      verifyLblInput: "Sample ID or Scanned QR Payload String",
      verifyPhInput: "e.g., LV-2026-01123 or LV2|ID:LV-2026-...",
      verifyBtnSubmit: "Verify Receipt",
      verifyDefaultTitle: "Receipt Found",
      verifyDefaultBadge: "Local Match",
      verifyDisclaimerTitle: "Prototype Verification Notice:",
      verifyDisclaimerBody: "Confirms local browser storage match or decoded QR summary only. Not a cryptographic server signature or laboratory certification.",
      verifyNotFound: "No matching receipt found in this browser profile's local storage. Confirm the Sample ID or paste the full scanned QR text above.",
      verifyLocalTitle: "Verified Local Record: {id}",
      verifySubDemo: "Illustrative Demonstration Record (localStorage/built-in)",
      verifySubUser: "Saved User Record • Timestamp: {ts}",
      verifyBadgeDemo: "Demo Record",
      verifyBadgeLocal: "Verified in Local Storage",
      verifyDtGrower: "Grower Name",
      verifyDtLocation: "Garden Location",
      verifyDtDate: "Harvest Date",
      verifyDtWeight: "Sample Weight",
      verifyDtDominant: "Dominant Class",
      verifyDtFlc: "FLC Status / Index",
      verifyDtModel: "Model / Calibration",
      verifyDtFactory: "Attached Factory Comparison",
      verifyFactoryFmt: "Factory {pct}% ({diff} pp)",
      verifyQrTitle: "Decoded QR Payload Summary: {id}",
      verifyQrSub: "Full record not found in this browser profile; displaying data decoded directly from QR string.",
      verifyQrBadge: "QR Payload Only",

      /* ---------------- Vision Module (js/vision.js) ---------------- */
      visErrUnsupported: "Unsupported file type ({name}). Please select PNG, JPG, or WEBP.",
      visErrReadFailed: "Failed to read file \"{name}\".",
      visErrCorruptZero: "Image \"{name}\" appears corrupted (0×0 dimensions).",
      visErrCorruptUnreadable: "Corrupted or unreadable image file: \"{name}\".",
      visErrDecodeData: "Could not decode image data.",
      visQcResolution: "Resolution",
      visQcResAdequate: "{w}×{h} px (Adequate)",
      visQcResLow: "{w}×{h} px (Low; >=640×480 preferred)",
      visQcResSmall: "{w}×{h} px (Too small)",
      visQcIllumination: "Illumination",
      visQcIllumBalanced: "{pct}% brightness (Balanced)",
      visQcIllumUnder: "{pct}% brightness (Underexposed)",
      visQcIllumOver: "{pct}% brightness (Overexposed)",
      visQcLeafSignal: "Candidate Leaf Signal",
      visQcLeafOk: "{pct}% foreground detected",
      visQcLeafAdjust: "{pct}% foreground (Adjust threshold or framing)",
      visQcEdgeContrast: "Edge Contrast",
      visQcEdgeClear: "Score {score} (Clear edges)",
      visQcEdgeSoft: "Score {score} (Soft focus / low contrast)",

      /* ---------------- Charts Module (js/charts.js) ---------------- */
      chartEmptyMass: "No sample mass data available yet.",
      chartEmptyActivity: "Save samples in Sample Scanner to track processing activity.",
      chartEmptyCalScatter: "Train a calibration fit (4+ reference samples) to view predictions.",
      chartGrowerAssessment: "Grower Assessment",
      chartFactoryAssessment: "Factory Assessment",

      /* ---------------- Storage Module (js/storage.js) ---------------- */
      stErrQuota: "Browser storage quota exceeded. Export JSON and remove older image-heavy records.",
      stErrWrite: "Unable to write to browser localStorage.",
      stErrDupSampleId: "Duplicate Sample ID \"{id}\". Please use a unique Sample ID.",
      stErrSampleNotFound: "Sample record not found in user dataset.",
      stErrRecordNotFound: "Record not found.",
      stErrDupRefId: "Duplicate Reference ID \"{id}\".",
      stErrInvalidJson: "Invalid JSON file. Please verify file formatting.",
      stErrJsonShape: "JSON must contain an array of samples or a { samples: [...] } object.",
      stErrNoValidImport: "No new valid samples imported ({skipped} skipped due to missing fields or duplicate IDs).",

      /* ---------------- Validation Errors & Toasts (script.js) ---------------- */
      errUploadLeafImage: "Please upload at least one tea leaf image (or load a synthetic tray).",
      errInvalidWeight: "Please enter a valid positive sample weight in grams (0.5 – 5000 g).",
      errRunAnalysisFirst: "Run preprocessing and analysis before saving.",
      errRequiredSampleFields: "Please fill in Sample ID, Grower Name, Garden Location, and Harvest Date.",
      errDuplicateSampleId: "Sample ID \"{id}\" already exists. Click Auto or enter a unique ID.",
      errUploadRefImage: "Please upload a reference tray image (or load a synthetic tray image).",
      errInvalidRefFields: "Enter valid Reference ID, positive Actual Mass (g), and Leaf/Region Count (≥ 1).",
      errGrowerFlcRange: "Grower FLC (%) must be between 0 and 100.",
      errFactoryFlcRange: "Factory FLC (%) must be between 0 and 100.",
      errSelectDate: "Please select an assessment date.",
      errProfileRequired: "Region Name and Profile Version are required.",

      toastLangSwitched: "Language switched to English.",
      toastProfileUpdated: "Active regional profile updated.",
      toastFramesLoaded: "{count} image frame(s) loaded for preprocessing.",
      toastSampleSaved: "Saved \"{id}\" and generated Challenge Receipt 2.0.",
      toastChannelLoaded: "Loaded {channel} capture channel.",
      toastRefAdded: "Reference sample \"{id}\" added with extracted HSV & region features.",
      toastCalEvaluated: "Calibration evaluated: {status}",
      toastCalReset: "Calibration model reset.",
      toastRefDeleted: "Deleted reference sample \"{id}\".",
      toastReceiptJsonExported: "Receipt exported as JSON.",
      toastReceiptHtmlExported: "Challenge Receipt exported as standalone HTML.",
      toastCompAttached: "Factory comparison attached to Challenge Receipt 2.0.",
      toastAnnotationsUpdated: "Updated annotations for \"{id}\".",
      toastSampleDeleted: "Deleted \"{id}\".",
      toastNoCsvSamples: "No saved user samples to export as CSV.",
      toastCsvExported: "Dataset exported as CSV.",
      toastDatasetJsonExported: "Dataset exported as JSON.",
      toastImported: "Imported {added} sample(s).",
      toastImportedSkipped: "Imported {added} sample(s) ({skipped} skipped).",
      toastImportReadFailed: "Failed to read JSON file.",
      toastProfileCreated: "Created and activated regional profile \"{name}\".",
      toastFlcConfigSaved: "FLC reference definition configuration saved.",

      /* ---------------- Dataset Modals (script.js) ---------------- */
      modalDetailsTitle: "Sample Details: {id}",
      modalLblGrowerLoc: "Grower / Location",
      modalLblDateWeight: "Harvest Date / Weight",
      modalLblPropSource: "Proportion Source",
      modalLblFeatures: "Features (RGB / Green / Brown / BG)",
      modalLblNotes: "Notes",
      modalEditTitle: "Edit Annotations: {id}",
      modalLblAnnotatedPrimary: "Annotated Primary Class",
      modalLblManualProps: "Manual Class Proportions (%) — Auto-normalized on save",
      modalClassPctFmt: "{cls} (%)",
      modalDeleteTitle: "Confirm Delete",
      modalDeleteConfirmText: "Are you sure you want to permanently delete sample {id} ({grower}) from browser storage?"
    },

    as: {
      /* ---------------- Shell, Brand, Titles & Navigation ---------------- */
      appTitle: "LeafVerity ২.০ – সুলভ AI-ভিত্তিক কোমল পাত গণনা স্কেনাৰ",
      verifyTitle: "LeafVerity ২.০ – স্থানীয় ৰচিদ সত্যাপন",
      brandName: "LeafVerity ২.০",
      brandTagline: "সুলভ AI-ভিত্তিক কোমল পাত গণনা স্কেনাৰ",
      protoPill: "চফ্টৱেৰ প্ৰট'টাইপ • অসম কৰ্মপ্ৰবাহ",
      lblLanguage: "Language / ভাষা",
      sidebarActiveRegion: "অঞ্চল: {region}",
      sidebarDefaultRegion: "অঞ্চল: অসম",
      sidebarFooterTitle: "সত্যনিষ্ঠ গৱেষণা প্ৰট'টাইপ:",
      sidebarFooterBody: "ই ভৌতিক লোড-চেল বা NIR চেন্সৰ নিয়ন্ত্ৰণ নকৰে, আৰু ইয়াত কোনো প্ৰশিক্ষিত বা প্ৰমাণিত চাহ-গুণমান AI মডেল নাই।",
      ariaLangSelector: "ভাষা নিৰ্বাচক",
      ariaToggleNav: "নেভিগেশ্যন খোলক বা বন্ধ কৰক",
      ariaMainNav: "মুখ্য নেভিগেশ্যন",
      ariaUploadImages: "চাহ পাতৰ ছবি আপলোড কৰক",
      ariaCloseModal: "মডেল বন্ধ কৰক",
      topVerifyBtn: "স্থানীয় QR সত্যাপনকাৰী",

      navDashboard: "ডেশ্বব'ৰ্ড",
      navScanner: "নমুনা স্কেনাৰ",
      navMultiframe: "মাল্টি-ফ্ৰেম গ্ৰহণ",
      navCalibration: "কেলিব্ৰেচন লেব",
      navReceipt: "চেলেঞ্জ ৰচিদ",
      navComparison: "কাৰখানাৰ সৈতে তুলনা",
      navDataset: "ডাটাছেট মেনেজাৰ",
      navProfiles: "আঞ্চলিক প্ৰ'ফাইল",
      navMonitoring: "কাৰিকৰী নিৰীক্ষণ",

      /* ---------------- Shared Actions, Buttons & Common Labels ---------------- */
      btnNewScan: "নতুন নমুনা স্কেন",
      btnAnalyse: "প্ৰাক-প্ৰক্ৰিয়াকৰণ আৰু বিশ্লেষণ কৰক",
      btnSaveSample: "সংৰক্ষণ আৰু ৰচিদ তৈয়াৰ কৰক",
      btnPrintReceipt: "ৰচিদ প্ৰিণ্ট কৰক",
      btnDownloadPdf: "PDF ডাউনলোড (প্ৰিণ্ট)",
      btnExportJson: "JSON ৰপ্তানি",
      btnExportHtml: "HTML ৰপ্তানি",
      btnExportCsv: "CSV ৰপ্তানি",
      btnImportJson: "JSON আমদানি",
      btnCalcComparison: "তুলনা গণনা কৰক",
      btnAttachReceipt: "ৰচিদত সংলগ্ন কৰক",
      btnTrainCal: "কেলিব্ৰেচন মডেল প্ৰশিক্ষণ",
      btnResetCal: "কেলিব্ৰেচন ৰিছেট",
      btnManageDataset: "ডাটাছেট পৰিচালনা",
      btnAuto: "স্বয়ংক্ৰিয়",
      btnClear: "মচক",
      btnClose: "বন্ধ কৰক",
      btnCancel: "বাতিল কৰক",
      btnSaveChanges: "পৰিৱৰ্তন সংৰক্ষণ কৰক",
      btnDelete: "মচি পেলাওক",
      btnDeleteRecord: "নথি মচি পেলাওক",
      btnDetails: "বিৱৰণ",
      btnEdit: "সম্পাদনা",
      btnReceipt: "ৰচিদ",
      btnCompare: "তুলনা",
      btnPreviewReceipt: "ৰচিদ পূৰ্বদৰ্শন",
      btnClearFilters: "ফিল্টাৰ মচক",

      lblSampleId: "নমুনা নম্বৰ (ID)",
      lblGrowerName: "খেতিয়কৰ নাম",
      lblGardenLocation: "বাগিচাৰ স্থান",
      lblHarvestDate: "পাত তোলা তাৰিখ",
      lblSampleWeight: "নমুনাৰ ওজন (g)",
      lblRefClass: "প্ৰাথমিক / চিহ্নিত শ্ৰেণী",
      lblThreshold: "বিভাজন সীমা (HSV চেচুৰেশ্যন সংবেদনশীলতা)",

      commonNA: "প্ৰযোজ্য নহয়",
      commonNone: "নাই",
      commonDash: "—",
      commonUnknown: "অজ্ঞাত",
      commonUserData: "ব্যৱহাৰকাৰীৰ তথ্য",
      commonDemoPreview: "ডেম' পূৰ্বদৰ্শন",
      commonDemoTag: "[ডেম']",
      commonDemoOnly: "কেৱল ডেম'",
      commonProvisional: "অস্থায়ী",
      commonConfigured: "সমন্বিত",
      commonResearchConfigured: "গৱেষণা-সমন্বিত",
      commonAvailable: "উপলব্ধ",
      commonMissing: "অনুপস্থিত",
      commonModal: "মডেল",
      unitG: "g",
      unitPct: "%",
      unitPp: "pp",
      unitPx: "px",
      unitNm: "nm",

      /* ---------------- Leaf Classes (Canonical Assam 5-Class Schema) ---------------- */
      classFine: "কোমল পাত",
      classCoarse: "খহটা পাত",
      classSingle: "এটা পাত",
      classTwoBud: "দুটা পাত আৰু এটা কলি",
      classStem: "খহটা পাত আৰু ঠাৰি",

      /* ---------------- View 1: Dashboard ---------------- */
      dashHeroDesc: "কৃষি গ্ৰেভিমেট্ৰিক-ভিজন তথ্যৰ সামগ্ৰিক ছবি। ব্যৱহাৰকাৰীৰ প্ৰকৃত নমুনা আৰু উদাহৰণমূলক ডেম' নমুনা পৃথককৈ সংৰক্ষণ কৰা হৈছে।",
      dashKpiProcessed: "প্ৰক্ৰিয়াকৃত ব্যৱহাৰকাৰী নমুনা",
      dashKpiCal: "কেলিব্ৰেচন নমুনা",
      dashKpiClasses: "প্ৰসংগ শ্ৰেণী",
      dashKpiAvgWeight: "গড় ব্যৱহাৰকাৰী নমুনা ওজন",
      dashKpiCalStatus: "মডেল কেলিব্ৰেচন স্থিতি",
      dashDemoCountNote: "+ {count} টা উদাহৰণমূলক ডেম' নথি (পৃথক)",
      dashDemoCountNoteShort: "+ {count} টা উদাহৰণমূলক ডেম' নথি",
      dashCalMetaCount: "{count} টা প্ৰসংগ নমুনা",
      dashCalMetaEmpty: "প্ৰসংগ ট্ৰে নমুনাৰ প্ৰয়োজন",
      dashKpiCalMeta: "একক-শ্ৰেণীৰ প্ৰসংগ ট্ৰে",
      dashKpiClassMeta: "সমন্বয়যোগ্য অসম আঁচনি",
      dashKpiAvgWeightMeta: "সংৰক্ষিত ব্যৱহাৰকাৰী নমুনাৰ পৰা গণনা কৰা",

      dashMassChartTitle: "শ্ৰেণী অনুসৰি ভৰ বিভাজন (g)",
      dashMassChartSubUser: "সংৰক্ষিত ব্যৱহাৰকাৰী নমুনাৰ পৰা একত্ৰিত",
      dashMassChartSubDemo: "এতিয়ালৈ কোনো ব্যৱহাৰকাৰী নমুনা নাই — উদাহৰণমূলক ডেম' বিভাজন দেখুওৱা হৈছে",
      dashActivityChartTitle: "প্ৰক্ৰিয়াকৰণ কাৰ্যকলাপ আৰু নমুনাৰ ওজন",
      dashActivityChartSub: "শেহতীয়াকৈ সংৰক্ষিত নমুনাৰ ওজন (গাঢ় সেউজীয়া) বনাম উদাহৰণমূলক ডেম' আধাৰ (পাতল সেউজীয়া)",
      dashActivityTag: "কাৰ্যকলাপ লগ",

      dashUserCardTitle: "শেহতীয়া ব্যৱহাৰকাৰী মূল্যায়ন (স্থায়ী সংৰক্ষণ)",
      dashUserCardSub: "এই ব্ৰাউজাৰ প্ৰ'ফাইলত স্কেন কৰি সংৰক্ষণ কৰা প্ৰকৃত নমুনা",
      dashUserEmpty: "এতিয়ালৈ কোনো ব্যৱহাৰকাৰী নমুনা সংৰক্ষণ কৰা হোৱা নাই। পাতৰ ছবি আপলোড কৰিবলৈ, নমুনাৰ ভৰ দিবলৈ আৰু চেলেঞ্জ ৰচিদ তৈয়াৰ কৰিবলৈ নমুনা স্কেনাৰলৈ যাওক।",
      dashThSampleId: "নমুনা ID",
      dashThGrower: "খেতিয়ক",
      dashThWeight: "ওজন (g)",
      dashThDominantClass: "মুখ্য শ্ৰেণী",
      dashThFlcStatus: "FLC স্থিতি / সূচকাংক",
      dashThHarvestDate: "পাত তোলা তাৰিখ",
      dashThActions: "কাৰ্য",

      dashDemoCardTitle: "উদাহৰণমূলক প্ৰদৰ্শন নথি (পৃথক)",
      dashDemoCardSub: "ব্যৱহাৰকাৰীৰ প্ৰকৃত পৰিসংখ্যাৰ সৈতে নমিশ্ৰকৈ চেলেঞ্জ ৰচিদ আৰু কাৰখানা তুলনা পূৰ্বদৰ্শন কৰাৰ বাবে ডেম' নথি",
      dashThDemoId: "ডেম' ID",
      dashThDemoGrower: "খেতিয়ক (ডেম')",
      dashThLocation: "স্থান",
      dashThProvIndex: "অস্থায়ী সূচকাংক",
      dashDemoProvIndexCell: "{pct}% (অস্থায়ী)",

      /* ---------------- View 2: Sample Scanner ---------------- */
      scanSub: "চাহ পাতৰ ছবি আপলোড কৰক, পৰীক্ষামূলক HSV বিভাজন চাওক, শ্ৰেণী অনুসৰি ভৰ নিৰ্ধাৰণ কৰক আৰু FLC গণনা কৰক।",
      scanBannerTitle: "পৰীক্ষামূলক কম্পিউটাৰ ভিজন আৰু গ্ৰেভিমেট্ৰিক প্ৰট'টাইপ:",
      scanBannerBody: "সেউজীয়া/HSV বিভাজনে কেৱল সম্ভাব্য পিক্সেল অঞ্চল দেখুৱায়—ই প্ৰমাণিত পাত শ্ৰেণীবিভাজক নহয়। নমুনাৰ ওজন মেনুৱেলভাৱে দিয়া হয় (কোনো ভৌতিক লোড-চেল সংযুক্ত নহয়)।",

      scanStep1Title: "১. নমুনা সংগ্ৰহ আৰু বিৱৰণ",
      scanStep1Sub: "এটা বা একাধিক পাতৰ ছবি টানি আনক + গ্ৰেভিমেট্ৰিক নমুনাৰ ভৰ দিয়ক",
      scanStep1Tag: "Canvas পাইপলাইন",
      scanDropPrompt: "এটা বা একাধিক চাহ পাতৰ ছবি ইয়ালৈ টানি আনক, বা বাছনি কৰিবলৈ ক্লিক কৰক",
      scanDropHint: "একাধিক JPG, PNG, WEBP ফ্ৰেম সমৰ্থন কৰে (স্থানীয়ভাৱে ব্ৰাউজাৰত প্ৰক্ৰিয়াকৰণ হয়)",
      scanBtnUpload: "ছবি আপলোড কৰক",
      scanBtnSynthFine: "কৃত্ৰিম কোমল পাতৰ ট্ৰে ল'ড কৰক",
      scanBtnSynthCoarse: "কৃত্ৰিম খহটা পাতৰ ট্ৰে ল'ড কৰক",
      scanPhSampleId: "LV-2026-001",
      scanPhGrower: "যেনে: R. Gogoi",
      scanPhLocation: "যেনে: যোৰহাট ব্লক B, অসম",
      scanThreshHint: "পৰীক্ষামূলক সম্ভাব্য সেউজীয়া/হালধীয়া-বাদামী পিক্সেল বিভাজন লগে লগে চাবলৈ সীমা সলনি কৰক।",
      scanLblNotes: "নমুনা / পথাৰৰ টোকা",
      scanPhNotes: "ঐচ্ছিক বতৰ, পাত তোলা পৰ্যায় বা ট্ৰে পৰ্যবেক্ষণ",

      scanStep2Title: "২. প্ৰাক-প্ৰক্ৰিয়াকৰণ আৰু পৰীক্ষামূলক বিভাজন",
      scanStep2Sub: "পৰীক্ষামূলক কম্পিউটাৰ ভিজন — HSV পিক্সেল বিভাজন (প্ৰমাণিত পাত শ্ৰেণীবিভাজক নহয়)",
      scanStep2Tag: "পৰীক্ষামূলক CV",
      scanVisionEmpty: "গুণমান পৰীক্ষা, ওচৰা-ওচৰি বিভাজন আৰু HSV বৈশিষ্ট্য চাবলৈ ছবি আপলোড কৰি প্ৰাক-প্ৰক্ৰিয়াকৰণ আৰু বিশ্লেষণ কৰক বুটামত ক্লিক কৰক।",
      scanCapOriginal: "মূল ছবি ({res})",
      scanCapOverlay: "পৰীক্ষামূলক বিভাজন আৱৰণ (সীমা {thresh}%)",
      scanAltOriginal: "আপলোড কৰা মূল চাহ পাতৰ নমুনা",
      scanAltOverlay: "সম্ভাব্য পাত অঞ্চল দেখুওৱা পৰীক্ষামূলক বিভাজন আৱৰণ",
      scanLegendGreen: "সম্ভাব্য সেউজীয়া অঞ্চল",
      scanLegendBrown: "বাদামী / হালধীয়া অঞ্চল",
      scanLegendBg: "আনুমানিক পটভূমি",
      scanSubQc: "ছবিৰ গুণমান পৰীক্ষা",
      scanSubFeatures: "আহৰিত ছবি বৈশিষ্ট্য (Canvas API)",
      scanMetricAvgRgb: "গড় RGB",
      scanMetricBrightSat: "উজ্জ্বলতা / চেচুৰেশ্যন",
      scanMetricRegions: "সম্ভাব্য অঞ্চল",
      scanMetricGreenPct: "আনুমানিক সেউজীয়া %",
      scanMetricBrownPct: "আনুমানিক বাদামী/হালধীয়া %",
      scanMetricBgPct: "আনুমানিক পটভূমি %",
      scanRegionsVal: "{count} (~{area} px²)",

      scanStep3Title: "৩. বহু-শ্ৰেণী পাত বিশ্লেষণ (পৰীক্ষামূলক আৰু মেনুৱেল)",
      scanStep3Sub: "কোনো প্ৰশিক্ষিত AI মডেল নাই; স্বচ্ছ বৈশিষ্ট্য-ভিত্তিক আৰম্ভণি পৰ্যালোচনা কৰক বা মেনুৱেলভাৱে সংশোধন কৰক",
      scanStep3Tag: "অপ্ৰশিক্ষিত হিউৰিষ্টিক",
      scanWarnHeuristicTitle: "পৰীক্ষামূলক বৈশিষ্ট্য-ভিত্তিক অনুপাত:",
      scanWarnHeuristicBody: "তলৰ আৰম্ভণি শতাংশ HSV/ক্ষেত্ৰফল হিউৰিষ্টিকৰ পৰা উলিওৱা হৈছে—ই প্ৰশিক্ষিত AI শ্ৰেণীবিভাজক নহয়। চাক্ষুষ বা ভৌতিক বাছনি অনুসৰি মানসমূহ হাতেৰে সংশোধন কৰক।",
      scanLblPropSource: "অনুপাতৰ উৎস",
      propSrcExperimental: "পৰীক্ষামূলক বৈশিষ্ট্য এলগৰিথম (অপ্ৰশিক্ষিত)",
      propSrcManual: "মেনুৱেল টীকা / চাক্ষুষ সংশোধন",
      propSrcCalibrated: "কেলিব্ৰেটেড লেব মডেল (প্ৰট'টাইপ OLS)",
      propSrcDemo: "উদাহৰণমূলক ডেম' প্ৰিছেট",
      scanBtnNormalize: "১০০% লৈ সৰলীকৰণ",
      scanBtnResetHeuristic: "বৈশিষ্ট্য হিউৰিষ্টিকলৈ ঘূৰাই নিয়ক",
      scanPropSum: "মুঠ: {sum}%",

      scanStep4Title: "৪. গ্ৰেভিমেট্ৰিক মূল্যায়ন ইঞ্জিন",
      scanStep4Sub: "শ্ৰেণী অনুসৰি ভৰ বিভাজন: মুঠ ভৰ (g) × শ্ৰেণী অনুপাত (%) / ১০০",
      scanStep4Tag: "ভৰ সমতা",
      scanThLeafClass: "পাতৰ শ্ৰেণী",
      scanThProportion: "অনুপাত (%)",
      scanThEstMass: "আনুমানিক ভৰ (g)",
      scanTotalEstMass: "মুঠ আনুমানিক ভৰ",
      scanGravTotalPct: "১০০.০%",
      scanInputSampleMass: "দিয়া নমুনাৰ ভৰ:",
      scanMassBalanceErr: "ভৰ সমতাৰ ত্ৰুটি:",
      scanCalPrediction: "লেব OLS ট্ৰে পূৰ্বানুমান:",
      scanGravHonesty: "ব্যৱহাৰকাৰীয়ে দিয়া নমুনাৰ ওজন আৰু শ্ৰেণী অনুপাতৰ ওপৰত ভিত্তি কৰি চফ্টৱেৰ গ্ৰেভিমেট্ৰিক বিভাজন—ই ভৌতিক লোড-চেল হাৰ্ডৱেৰ জোখ নহয়।",

      scanStep5Title: "৫. পৰীক্ষামূলক FLC মূল্যায়ন ইঞ্জিন",
      scanStep5Sub: "শ্ৰেণী অনুসৰি আনুমানিক ভৰৰ পৰা গণনা কৰা (কেৱল সেউজীয়া পিক্সেল শতাংশ নহয়)",
      scanFlcStatusLabel: "FLC স্থিতি",
      scanFlcIndexLabel: "পৰীক্ষামূলক FLC (কোমল পাতৰ হাৰ) সূচকাংক",
      scanFlcFormulaLabel: "সূত্ৰ আৰু ইনপুট",
      scanFlcFineMassDefault: "কোমল অংশ: —",
      scanFlcFineMass: "ওজনযুক্ত কোমল ভৰ: {fine} g / {total} g",
      scanFlcProtocol: "প্ৰট'কল: {name}",
      scanFlcMethodologyLabel: "পদ্ধতিৰ ব্যাখ্যা:",
      scanFlcMethodologyDefault: "টোকলাই চাহ গৱেষণা প্ৰতিষ্ঠানে চৰকাৰী গ্ৰেভিমেট্ৰিক-ভিজন FLC ওজন সংজ্ঞা নিশ্চিত নকৰালৈকে এই ফলাফল অস্থায়ী হিচাপে চিহ্নিত থাকিব। আঞ্চলিক প্ৰ'ফাইল আৰু FLC কনফিগত গৈ আপুনি শ্ৰেণী বিভাজন সলনি কৰিব পাৰে।",
      scanBtnConfigureFlc: "FLC সূত্ৰ কনফিগাৰ কৰক",

      /* ---------------- View 3: Multi-Frame Capture ---------------- */
      mfSub: "মানক, ক্ৰছ-প'লাৰাইজড আৰু পৰীক্ষামূলক ৮৫০/৯৪০nm NIR ফ্ৰেম ওচৰা-ওচৰিকৈ পৰিচালনা কৰক।",
      mfBannerTitle: "হাৰ্ডৱেৰ সততা জাননী:",
      mfBannerBody: "সাধাৰণ স্মাৰ্টফোন বা ৱেবকেম RGB চেন্সৰে ৮৫০/৯৪০nm NIR বেণ্ড ধৰিব নোৱাৰে। পৰীক্ষামূলক NIR স্লটত কেৱল প্ৰকৃত NIR চেন্সৰৰ ছবিহে আপলোড কৰক।",
      mfStdTitle: "১. মানক আলোকসজ্জা",
      mfStdSub: "বিস্তাৰিত বগা LED RGB ফ্ৰেম",
      mfStdPh: "কোনো ফ্ৰেম ল'ড হোৱা নাই",
      mfStdBtn: "মানক ফ্ৰেম আপলোড কৰক",
      mfStdAlt: "মানক আলোকসজ্জা ফ্ৰেম",
      mfStdChannelName: "মানক আলোকসজ্জা (RGB)",
      mfPolTitle: "২. ক্ৰছ-প'লাৰাইজড আলোকসজ্জা",
      mfPolSub: "চকমকনি কমোৱা RGB ফ্ৰেম",
      mfPolPh: "কোনো ফ্ৰেম ল'ড হোৱা নাই",
      mfPolBtn: "ক্ৰছ-প'লাৰাইজড আপলোড কৰক",
      mfPolAlt: "ক্ৰছ-প'লাৰাইজড আলোকসজ্জা ফ্ৰেম",
      mfPolChannelName: "ক্ৰছ-প'লাৰাইজড আলোকসজ্জা (RGB)",
      mfNirTitle: "৩. NIR ছবি (৮৫০/৯৪০nm)",
      mfNirSub: "কেৱল পৰীক্ষামূলক ইনপুট স্লট (হাৰ্ডৱেৰ বাকী আছে)",
      mfNirPh: "কোনো NIR ছবি ল'ড হোৱা নাই",
      mfNirBtn: "NIR ছবি আপলোড কৰক",
      mfNirAlt: "পৰীক্ষামূলক NIR ছবি",
      mfNirChannelName: "NIR ছবি (৮৫০/৯৪০nm – পৰীক্ষামূলক ইনপুট)",
      mfAwaiting: "ছবিৰ বাবে অপেক্ষা কৰা হৈছে...",
      mfNirMissing: "চেনেল অনুপস্থিত — বাহ্যিক NIR চেন্সৰৰ প্ৰয়োজন।",
      mfMetricsLine: "RGB ({rgb}) • উজ্জ্বলতা {bright}% • সেউজীয়া {green}% • ধাৰ {edge}",
      mfCompTitle: "চেনেল উপলব্ধতা আৰু বৈশিষ্ট্য তুলনা",
      mfCompSub: "ল'ড কৰা গ্ৰহণ চেনেলসমূহৰ ওচৰা-ওচৰি তুলনা",
      mfThChannel: "গ্ৰহণ চেনেল",
      mfThStatus: "স্থিতি",
      mfThAvgRgb: "গড় RGB / তীব্ৰতা",
      mfThBrightness: "উজ্জ্বলতা",
      mfThSaturation: "চেচুৰেশ্যন",
      mfThGreen: "সেউজীয়া %",
      mfThBrown: "বাদামী/হালধীয়া %",
      mfThEdge: "ধাৰ বৈপৰীত্য",

      /* ---------------- View 4: Calibration Lab ---------------- */
      calSub: "জ্ঞাত ভৰ (g) থকা একক-শ্ৰেণীৰ প্ৰসংগ ট্ৰে লগ কৰক আৰু স্বচ্ছ OLS ৰিগ্ৰেশ্যন মূল্যায়ন কৰক।",
      calBannerTitle: "একক-শ্ৰেণীৰ প্ৰসংগ ট্ৰে কেলিব্ৰেচন:",
      calBannerBody: "জ্ঞাত জোখা ভৰ (g) থকা প্ৰকৃত প্ৰসংগ ট্ৰে নমুনা তৈয়াৰ কৰক। কোনো কেলিব্ৰেচন তথ্য কৃত্ৰিমভাৱে বনোৱা নহয়। যথেষ্ট স্বতন্ত্ৰ নমুনা (বৈধতা বিভাজনৰ বাবে n ≥ ৮) থাকিলেহে MAE আৰু R² দেখুওৱা হয়।",
      calPanelATitle: "A. প্ৰসংগ ট্ৰে নমুনা তৈয়াৰ কৰক",
      calPanelASub: "ৰিগ্ৰেশ্যন কেলিব্ৰেচনৰ বাবে জ্ঞাত ভৰৰ একক-শ্ৰেণীৰ ট্ৰে ছবি লগ কৰক",
      calPanelATag: "বৈশিষ্ট্য আহৰণ",
      calBtnUploadTray: "ট্ৰেৰ ছবি আপলোড কৰক",
      calBtnSynthTray: "কৃত্ৰিম ট্ৰেৰ ছবি ল'ড কৰক",
      calImgNone: "কোনো ছবি নিৰ্বাচন কৰা হোৱা নাই",
      calLblRefId: "প্ৰসংগ নমুনা ID",
      calPhRefId: "REF-2026-001",
      calLblRefClass: "প্ৰসংগ শ্ৰেণী",
      calLblActualMass: "প্ৰকৃত জোখা ভৰ (g)",
      calPhActualMass: "যেনে: ২৫.৪",
      calLblLeafCount: "চিহ্নিত পাত / অঞ্চল",
      calPhLeafCount: "যেনে: ১৮",
      calLblLighting: "পোহৰৰ অৱস্থা",
      calLightStdLed: "মানক লেব LED",
      calLightCrossPol: "ক্ৰছ-প'লাৰাইজড ৰিগ",
      calLightDaylight: "প্ৰাকৃতিক দিনৰ পোহৰ",
      calLightShade: "পথাৰৰ ছাঁ",
      calLblMethod: "গ্ৰহণ পদ্ধতি",
      calMethodStdRgb: "মানক RGB",
      calMethodCrossPolRgb: "ক্ৰছ-প'লাৰাইজড RGB",
      calMethodNir: "পৰীক্ষামূলক NIR ট্ৰে",
      calLblNotes: "কেলিব্ৰেচন টোকা",
      calPhNotes: "ওজন যন্ত্ৰৰ মডেল, ট্ৰেৰ দূৰত্ব, আৰ্দ্ৰতাৰ টোকা",
      calBtnSubmitRef: "বৈশিষ্ট্য আহৰণ কৰি প্ৰসংগ নমুনা যোগ কৰক",

      calPanelBTitle: "B. লঘুতম বৰ্গ কেলিব্ৰেচন মডেল (OLS)",
      calPanelBSub: "সৰু নমুনাৰ সত্যনিষ্ঠ পৰীক্ষাসহ স্বচ্ছ JavaScript OLS ৰিগ্ৰেশ্যন",
      calWarningEmpty: "এতিয়ালৈ কোনো কেলিব্ৰেচন মডেল প্ৰশিক্ষণ দিয়া হোৱা নাই। আৰম্ভ কৰিবলৈ প্ৰসংগ নমুনা যোগ কৰক।",
      calWarningAddMore: "একক-শ্ৰেণীৰ প্ৰসংগ নমুনা যোগ কৰক আৰু কেলিব্ৰেচন মডেল প্ৰশিক্ষণ বুটামত ক্লিক কৰক।",
      calWarningReset: "কেলিব্ৰেচন মডেল ৰিছেট কৰা হ'ল। যথেষ্ট প্ৰসংগ নমুনা উপলব্ধ হ'লে পুনৰ প্ৰশিক্ষণ দিয়ক।",
      calStatCountsLabel: "নমুনা (প্ৰশিক্ষণ / বৈধতা)",
      calStatMaeLabel: "বৈধতা MAE",
      calStatR2Label: "বৈধতা R²",
      calStatMaeTrain: "{mae} g (প্ৰশিক্ষণ)",
      calCoefNotFitted: "গুণাংক: এতিয়ালৈ ফিট কৰা হোৱা নাই।",
      calCoefSummary: "গুণাংক — Intercept: {intercept} | LeafArea%: {area} | Green%: {green}",
      calCoefSummary1F: "গুণাংক — Intercept: {intercept} | LeafArea%: {area}",
      calNotFitted: "ফিট হোৱা নাই",

      calLogTitle: "প্ৰসংগ নমুনা আৰু ৰিগ্ৰেশ্যন ত্ৰুটি লগ",
      calLogSub: "আহৰিত HSV/ক্ষেত্ৰফল বৈশিষ্ট্য আৰু প্ৰতি নমুনাৰ ৰিগ্ৰেশ্যন অৱশিষ্ট",
      calTableEmpty: "এতিয়ালৈ কোনো প্ৰসংগ নমুনা সংৰক্ষণ কৰা হোৱা নাই। ওপৰত একক-শ্ৰেণীৰ ট্ৰে নমুনা যোগ কৰক।",
      calThRefId: "প্ৰসংগ ID",
      calThClass: "শ্ৰেণী",
      calThActualMass: "প্ৰকৃত ভৰ",
      calThLeafArea: "পাতৰ ক্ষেত্ৰফল %",
      calThGreen: "সেউজীয়া %",
      calThRegionsLeaves: "অঞ্চল / পাত",
      calThPredErr: "পূৰ্বানুমান / ত্ৰুটি",
      calThAction: "কাৰ্য",
      calRegCount: "{leaves} / {regions} অঞ্চল",

      /* ---------------- Calibration Engine Statuses & Warnings ---------------- */
      calStatusUncalibrated: "কেলিব্ৰেচন নোহোৱা",
      calStatusInsufficient: "অপৰ্যাপ্ত তথ্য",
      calStatusExploratory: "অনুসন্ধানমূলক ফিট (সৰু ডাটাছেট)",
      calStatusCalibrated: "কেলিব্ৰেটেড (লেব প্ৰট'টাইপ OLS)",
      calSplitTrain: "প্ৰশিক্ষণ",
      calSplitVal: "বৈধতা",
      calSplitTrainExp: "প্ৰশিক্ষণ (অনুসন্ধানমূলক)",
      calModelNone: "নাই",
      calModelZeroVar: "OLS বিফল (শূন্য পাৰ্থক্য)",
      calModel1F: "১-বৈশিষ্ট্য OLS: Mass ~ Intercept + LeafArea%",
      calModel1FCollinear: "১-বৈশিষ্ট্য OLS (সহ-ৰৈখিক Green%): Mass ~ Intercept + LeafArea%",
      calModel2F: "২-বৈশিষ্ট্য OLS: Mass ~ Intercept + LeafArea% + Green%",
      calModelSingular: "OLS একক মেট্ৰিক্স",
      calWarnLt4: "কেৱল {n} টা প্ৰসংগ নমুনা উপলব্ধ। অনুসন্ধানমূলক ফিটৰ বাবে কমেও ৪ টা নমুনা আৰু MAE ও R² সহ বৈধতা বিভাজনৰ বাবে ৮+ স্বতন্ত্ৰ নমুনা প্ৰয়োজন।",
      calWarnZeroVar: "প্ৰসংগ নমুনাবোৰৰ ক্ষেত্ৰফল বৈশিষ্ট্য একে হোৱা বাবে লঘুতম বৰ্গ গণনা সম্ভৱ নহয়। বিভিন্ন ওজন/আৱৰণৰ ট্ৰে নমুনা যোগ কৰক।",
      calWarnTiny: "ডাটাছেটৰ আকাৰ ({n}) ৮ টা নমুনাতকৈ কম। কেৱল অনুসন্ধানমূলক ইন-চেম্পল MAE দেখুওৱা হৈছে; সৰু ডাটাছেটত সাধাৰণীকৰণ প্ৰমাণ কৰিব নোৱাৰি বাবে বৈধতা R² বাদ দিয়া হৈছে।",
      calWarnSingular: "প্ৰশিক্ষণ বৈশিষ্ট্যত যথেষ্ট পাৰ্থক্য নাই (একে ছবি/আৱৰণ)। বিভিন্ন ধৰণৰ প্ৰসংগ ট্ৰে নমুনা সংগ্ৰহ কৰক।",
      calWarnLowR2: "বৈধতা R² কম (< ০.৫০)। বিভিন্ন পোহৰৰ অৱস্থাত অধিক নিয়ন্ত্ৰিত প্ৰসংগ ট্ৰে নমুনা যোগ কৰক।",
      calWarnPrototypeFit: "ব্যৱহাৰকাৰীয়ে দিয়া ট্ৰে নমুনাৰ ওপৰত প্ৰট'টাইপ OLS ফিট গণনা কৰা হৈছে। ভৌতিক পথাৰ বৈধতা এতিয়াও প্ৰয়োজন।",
      calErrMassPositive: "মুঠ নমুনাৰ ভৰ গ্ৰামত (g) এটা ধনাত্মক সংখ্যা হ'ব লাগিব।",

      /* ---------------- FLC Engine Strings ---------------- */
      flcBadgeProvisional: "অস্থায়ী",
      flcBadgeConfigured: "গৱেষণা-সমন্বিত",
      flcStatusProvisional: "অস্থায়ী (টোকলাই নিশ্চিতকৰণ বাকী আছে)",
      flcStatusConfigured: "গৱেষণা-সমন্বিত (পৰীক্ষামূলক)",
      flcProtoFallbackPending: "টোকলাই আলোচনা বাকী আছে",
      flcProtoFallbackConfigured: "গৱেষণা-সমন্বিত প্ৰট'কল",
      flcNoteProvisional: "FLC অস্থায়ী হিচাপে চিহ্নিত। শ্ৰেণী অনুসৰি ভৰ অনুমান সক্ৰিয় আছে, কিন্তু চৰকাৰী টোকলাই ওজন সংজ্ঞা এতিয়ালৈ নিশ্চিত হোৱা নাই।",
      flcNoteConfigured: "সমন্বিত প্ৰট'কল ({name}) অনুসৰি শ্ৰেণীভিত্তিক আনুমানিক ভৰৰ পৰা গণনা কৰা হৈছে। বাস্তৱ কাৰখানা আৰু পৰীক্ষাগাৰৰ বৈধতা বাকী আছে।",
      flcFormulaEmpty: "FLC কনফিগাৰেশ্যনত কোনো কোমল পাতৰ শ্ৰেণী নিৰ্বাচন কৰা হোৱা নাই।",

      /* ---------------- View 5: Challenge Receipt 2.0 ---------------- */
      rcptViewSub: "চেলেঞ্জ ৰচিদ ২.০ গুণমান নথিসমূহ চাওক, প্ৰিণ্ট কৰক, স্থানীয়ভাৱে সত্যাপন কৰক আৰু ৰপ্তানি কৰক।",
      rcptSelectLabel: "ৰচিদৰ বাবে সংৰক্ষিত বা ডেম' নমুনা বাছনি কৰক",
      rcptOpenVerifyBtn: "স্থানীয় সত্যাপন পৃষ্ঠা খোলক",
      rcptEmpty: "চেলেঞ্জ ৰচিদ ২.০ তৈয়াৰ কৰিবলৈ এটা নমুনা বাছনি কৰক বা নতুন চাহ পাতৰ নমুনা স্কেন কৰক।",
      rcptTitle: "চেলেঞ্জ ৰচিদ ২.০",
      rcptSubtitle: "LeafVerity গ্ৰেভিমেট্ৰিক-ভিজন গুণমান নথি",
      rcptExportTitle: "LeafVerity চেলেঞ্জ ৰচিদ ২.০ - {id}",
      rcptGrowerInfo: "খেতিয়ক আৰু নমুনাৰ বিৱৰণ",
      rcptWeight: "নমুনাৰ ওজন",
      rcptClassMass: "শ্ৰেণী অনুসৰি আনুমানিক ভৰ",
      rcptFlcStatus: "FLC ফলাফল / অস্থায়ী স্থিতি",
      rcptMethodology: "গণনা পদ্ধতি",
      rcptModelVer: "মডেল / কেলিব্ৰেচন সংস্কৰণ",
      rcptFactoryComp: "কাৰখানাৰ মূল্যায়ন তুলনা",
      rcptQrTitle: "স্কেনযোগ্য QR সত্যাপন",
      rcptQrNote: "QR স্কেন কৰক বা স্থানীয় সত্যাপন পৃষ্ঠা খোলক (কেৱল একে ব্ৰাউজাৰ প্ৰ'ফাইলত)।",
      rcptDisclaimer: "প্ৰট'টাইপ সতৰ্কবাণী: ছবিৰ বৈশিষ্ট্য আৰু গ্ৰেভিমেট্ৰিক অনুমান চফ্টৱেৰ প্ৰট'টাইপৰ ফলাফল। ই প্ৰকৃত লোড-চেল, NIR বা টোকলাই পৰীক্ষাগাৰৰ প্ৰমাণিত জোখ নহয়।",
      rcptImgFeatures: "ছবিৰ বৈশিষ্ট্য (Canvas API)",
      rcptDtAvgRgb: "গড় RGB",
      rcptDtBrightSat: "উজ্জ্বলতা / চেচুৰেশ্যন",
      rcptDtPcts: "সেউজীয়া / বাদামী / পটভূমি %",
      rcptThClass: "শ্ৰেণী",
      rcptThPct: "%",
      rcptThMassG: "ভৰ (g)",
      rcptLblStatus: "স্থিতি",
      rcptLblComputedIndex: "গণনা কৰা সূচকাংক",
      rcptCapOrig: "মূল নমুনাৰ ছবি",
      rcptCapProc: "প্ৰক্ৰিয়াকৃত বিভাজন ছবি",
      rcptAltOrig: "মূল নমুনাৰ ছবি",
      rcptAltProc: "প্ৰক্ৰিয়াকৃত বিভাজন ছবি",
      rcptCompFactoryInfo: "কাৰখানাৰ নাম / তাৰিখ",
      rcptCompValues: "খেতিয়ক বনাম কাৰখানাৰ FLC",
      rcptCompDiff: "পাৰ্থক্য আৰু গ্ৰেড মিল",
      rcptCompValuesFmt: "খেতিয়ক {grower}% ({gGrade}) বনাম কাৰখানা {factory}% ({fGrade})",
      rcptModelVerFmt: "{model} / কেলিব্ৰেচন: {cal}",
      rcptOptionFmt: "{id} — {grower} ({weight} g){demo}",

      /* ---------------- View 6: Factory Comparison ---------------- */
      compSub: "খেতিয়কৰ FLC অনুমান বট-লিফ কাৰখানাৰ (BLF) মূল্যায়নৰ সৈতে নিৰপেক্ষভাৱে তুলনা কৰক।",
      compBannerTitle: "মেনুৱেল কাৰখানা তুলনা:",
      compBannerBody: "বট-লিফ কাৰখানাৰ (BLF) আনুমানিক বা পৰ্যবেক্ষণ কৰা গ্ৰেডিং মান মেনুৱেলভাৱে দিয়ক। স্বচ্ছ আলোচনাৰ বাবে কোনো স্বয়ংক্ৰিয় বিচাৰ নোহোৱাকৈ পাৰ্থক্য নিৰপেক্ষভাৱে দেখুওৱা হয়।",
      compEntryTitle: "খেতিয়ক বনাম কাৰখানাৰ প্ৰৱেশ",
      compEntrySub: "সংৰক্ষিত নমুনা ল'ড কৰক বা খেতিয়ক আৰু কাৰখানাৰ মান মেনুৱেলভাৱে দিয়ক",
      compEntryTag: "মেনুৱেল ইনপুট",
      compLblSelectSample: "নমুনাৰ সৈতে সংলগ্ন কৰক (ঐচ্ছিক)",
      compManualOption: "-- মেনুৱেল স্বতন্ত্ৰ তুলনা --",
      compLblGrowerFlc: "খেতিয়কৰ FLC মূল্যায়ন (%)",
      compLblGrowerGrade: "খেতিয়কৰ গ্ৰেড",
      compLblFactoryFlc: "কাৰখানাৰ FLC মূল্যায়ন (%)",
      compPhFactoryFlc: "যেনে: ৫৪.৫",
      compLblFactoryGrade: "কাৰখানাৰ গ্ৰেড",
      compLblDate: "মূল্যায়নৰ তাৰিখ",
      compLblFactoryName: "কাৰখানাৰ নাম (ঐচ্ছিক)",
      compPhFactoryName: "যেনে: উজনি অসম BLF #৩",
      gradeFine: "কোমল (A)",
      gradeStandard: "সাধাৰণ (B)",
      gradeCoarse: "খহটা (C)",
      compGradeMatch: "গ্ৰেড মিলিছে",
      compGradeDiff: "গ্ৰেডৰ পাৰ্থক্য",
      compAnalysisTitle: "তুলনা বিশ্লেষণ",
      compAnalysisSub: "নিৰপেক্ষ গাণিতিক পাৰ্থক্য আৰু গ্ৰেড মিল পৰীক্ষা",
      compEmpty: "কাৰখানাৰ FLC (%) দিয়ক আৰু তুলনা গণনা কৰক বুটামত ক্লিক কৰক।",
      compMetricSigned: "চিহ্নযুক্ত পাৰ্থক্য",
      compMetricAbs: "পৰম / pp পাৰ্থক্য",
      compMetricAgree: "গ্ৰেড মিল",
      compStatusWithin: "±২.০ pp সহনশীলতাৰ ভিতৰত ({diff} pp পাৰ্থক্য)।",
      compStatusModerate: "মজলীয়া পাৰ্থক্য ({diff} pp পাৰ্থক্য)।",
      compStatusNotable: "উল্লেখযোগ্য পাৰ্থক্য ({diff} pp পাৰ্থক্য)। নমুনা বাছনি আৰু কাৰখানাৰ কেলিব্ৰেচন টোকা একলগে পৰ্যালোচনা কৰক।",

      /* ---------------- View 7: Dataset Manager ---------------- */
      dsSub: "সংৰক্ষিত ব্যৱহাৰকাৰী নমুনাসমূহ বিচাৰক, ফিল্টাৰ কৰক, টীকা দিয়ক, মচক বা আমদানি/ৰপ্তানি কৰক।",
      dsTitle: "সংৰক্ষিত নমুনা ডাটাছেট মেনেজাৰ",
      dsCardSub: "সংৰক্ষিত ব্যৱহাৰকাৰী নমুনাসমূহ বিচাৰক, ফিল্টাৰ কৰক, টীকা দিয়ক, মচক বা আমদানি/ৰপ্তানি কৰক",
      dsLblSearch: "নমুনা ID / খেতিয়ক বিচাৰক",
      dsPhSearch: "নমুনা ID বা খেতিয়কৰ নাম লিখক...",
      dsLblFilterClass: "শ্ৰেণী অনুসৰি ফিল্টাৰ",
      dsAllClasses: "সকলো শ্ৰেণী",
      dsLblFilterDate: "পাত তোলা তাৰিখ অনুসৰি ফিল্টাৰ",
      dsEmpty: "মিল থকা কোনো সংৰক্ষিত ব্যৱহাৰকাৰী নমুনা পোৱা নগ'ল।",
      dsThSampleId: "নমুনা ID",
      dsThGrower: "খেতিয়ক",
      dsThHarvestDate: "পাত তোলা তাৰিখ",
      dsThWeight: "ওজন (g)",
      dsThDominantClass: "মুখ্য শ্ৰেণী",
      dsThFlcIndex: "FLC সূচকাংক",
      dsThActions: "কাৰ্য",

      /* ---------------- View 8: Regional Profiles & FLC Config ---------------- */
      profSub: "আঞ্চলিক মূল্যায়ন প্ৰ'ফাইল, প্ৰমাণিত মানদণ্ড আৰু অস্থায়ী FLC ওজন কনফিগাৰ কৰক।",
      profCardTitle: "আঞ্চলিক প্ৰ'ফাইল ব্যৱস্থা",
      profCardSub: "প্ৰাৰম্ভিক অসম প্ৰ'ফাইল + নতুন আঞ্চলিক প্ৰ'ফাইল আৰু প্ৰমাণিত মানদণ্ড সংৰক্ষণ",
      profCardTag: "সমন্বয়যোগ্য",
      profLblActive: "সক্ৰিয় আঞ্চলিক প্ৰ'ফাইল",
      profLblRegion: "অঞ্চল:",
      profLblVersion: "সংস্কৰণ",
      profLblRefProc: "প্ৰসংগ পদ্ধতি:",
      profLblClassMap: "শ্ৰেণী মেপিং:",
      profLblParams: "পেৰামিটাৰ:",
      profLblBenchInfo: "মানদণ্ড তথ্য:",
      profLblSource: "উৎস:",
      profCreateHeading: "নতুন আঞ্চলিক প্ৰ'ফাইল তৈয়াৰ কৰক",
      profLblName: "অঞ্চলৰ নাম",
      profPhName: "যেনে: উত্তৰ বংগ / ডুৱাৰ্ছ",
      profLblProfVer: "প্ৰ'ফাইল সংস্কৰণ",
      profLblProc: "প্ৰসংগ পদ্ধতি",
      profPhProc: "যেনে: আঞ্চলিক সমবায় গ্ৰেভিমেট্ৰিক প্ৰট'কল",
      profLblMapping: "শ্ৰেণী মেপিং",
      profPhMapping: "যেনে: কোমল পাত + দুটা পাত আৰু এটা কলি -> কোমল",
      profLblBench: "প্ৰমাণিত মানদণ্ড তথ্য (মেনুৱেল প্ৰৱেশ)",
      profPhBench: "কেৱল প্ৰমাণিত চৰকাৰী তথ্য দিয়ক; কাল্পনিক মূল্য নিদিব",
      profLblBenchSrc: "মানদণ্ডৰ উৎস আৰু তাৰিখ",
      profPhBenchSrc: "যেনে: চাহ ব'ৰ্ড বিজ্ঞপ্তি YYYY-MM-DD",
      profLblAssessParams: "মূল্যায়ন পেৰামিটাৰ",
      profPhAssessParams: "ট্ৰে ওজনৰ পৰিসৰ, পোহৰৰ ব্যৱস্থা",
      profBtnSave: "আঞ্চলিক প্ৰ'ফাইল সংৰক্ষণ কৰক",

      cfgTitle: "FLC প্ৰসংগ সংজ্ঞা কনফিগাৰেশ্যন",
      cfgSub: "টোকলাই চাহ গৱেষণা প্ৰতিষ্ঠানৰ নিশ্চিতকৰণ বাকী থকা গৱেষণা কনফিগাৰেশ্যন পেনেল",
      cfgLblProtoName: "প্ৰসংগ প্ৰট'কলৰ নাম",
      cfgPhProtoName: "যেনে: টোকলাই মানক FLC প্ৰট'কল",
      cfgLblConfirmed: "প্ৰট'কল নিশ্চিতকৰণ স্থিতি",
      cfgOptUnconfirmed: "অনিশ্চিত (FLC অস্থায়ী হিচাপে চিহ্নিত কৰক)",
      cfgOptConfirmed: "গৱেষণা দলে নিশ্চিত কৰিছে (পৰীক্ষামূলক)",
      cfgLblConfirmDate: "নিশ্চিতকৰণ / পৰ্যালোচনাৰ তাৰিখ",
      cfgSubWeights: "FLC লৱত শ্ৰেণীৰ ওজন (০.০ ৰ পৰা ১.০ লৈ)",
      cfgClassWeightFmt: "{cls} ওজন",
      cfgLblNotes: "টোকলাই আলোচনা / পদ্ধতিৰ টোকা",
      cfgBtnSave: "FLC কনফিগাৰেশ্যন সংৰক্ষণ কৰক",

      /* ---------------- View 9: Technical Monitor ---------------- */
      monSub: "LeafVerity ২.০ ৰ প্ৰতিটো চফ্টৱেৰ আৰু হাৰ্ডৱেৰ মডিউলৰ বাস্তৱ কাৰ্যকৰীকৰণ স্থিতি।",
      monBannerTitle: "সত্যনিষ্ঠ অভিযান্ত্ৰিক স্থিতি:",
      monBannerBody: "তলৰ প্ৰতিটো মডিউলৰ স্থিতিয়ে তাৰ প্ৰকৃত কাৰ্যকৰীকৰণ অৱস্থা দেখুৱায়। ভৌতিক পথাৰ পৰীক্ষা, পৰীক্ষাগাৰৰ প্ৰমাণীকৰণ আৰু টোকলাই মানদণ্ড সম্পূৰ্ণ নোহোৱালৈকে কোনো উপাদান প্ৰমাণিত (VALIDATED) বুলি চিহ্নিত কৰা নহয়।",
      monMatrixTitle: "প্ৰণালী উপাদান স্থিতি মেট্ৰিক্স",
      monMatrixSub: "অনুমোদিত স্থিতি: পৰিকল্পিত (DESIGNED) • প্ৰট'টাইপ (PROTOTYPE) • পৰীক্ষামূলক (EXPERIMENTAL) • কাৰ্যকৰী নহয় (NOT IMPLEMENTED) • প্ৰমাণিত (VALIDATED)",
      monWfTitle: "LeafVerity ২.০ গ্ৰেভিমেট্ৰিক-ভিজন প্ৰণালী কৰ্মপ্ৰবাহ",
      monWfSub: "পথাৰৰ ট্ৰেৰ পৰা QR চেলেঞ্জ ৰচিদলৈ প্ৰস্তাৱিত বহনযোগ্য হাৰ্ডৱেৰ + চফ্টৱেৰ স্থাপত্য",
      monWf1Title: "১. নমুনা ওজন",
      monWf1Sub: "লোড-চেল (হাৰ্ডৱেৰ বাকী; প্ৰট'টাইপত মেনুৱেল ইনপুট)",
      monWf2Title: "২. মাল্টি-ফ্ৰেম গ্ৰহণ",
      monWf2Sub: "মানক + ক্ৰছ-প'লাৰাইজড + পৰীক্ষামূলক ৮৫০/৯৪০nm NIR",
      monWf3Title: "৩. CV প্ৰাক-প্ৰক্ৰিয়াকৰণ",
      monWf3Sub: "Canvas RGB/HSV, গুণমান পৰীক্ষা আৰু পৰীক্ষামূলক বিভাজন",
      monWf4Title: "৪. বহু-শ্ৰেণী আৰু ভৰ বিভাজন",
      monWf4Sub: "মেনুৱেল / পৰীক্ষামূলক শ্ৰেণী % → প্ৰতি শ্ৰেণীৰ গ্ৰাম ভৰ",
      monWf5Title: "৫. FLC ইঞ্জিন আৰু QR ৰচিদ",
      monWf5Sub: "সমন্বয়যোগ্য অস্থায়ী FLC + স্কেনযোগ্য QR চেলেঞ্জ ৰচিদ ২.০",

      monStatusDesigned: "পৰিকল্পিত",
      monStatusPrototype: "প্ৰট'টাইপ",
      monStatusExperimental: "পৰীক্ষামূলক",
      monStatusNotImplemented: "কাৰ্যকৰী নহয়",
      monStatusValidated: "প্ৰমাণিত",

      monCard1Title: "ছবি প্ৰক্ৰিয়াকৰণ মডিউল",
      monCard1Desc: "Canvas API অনুপাত-সংৰক্ষিত ৰিচাইজ, RGB→HSV আহৰণ, গুণমান আৰু স্পষ্টতা পৰীক্ষা কাৰ্যকৰী কৰা হৈছে।",
      monCard2Title: "বিভাজন মডিউল",
      monCard2Desc: "সীমা-সমন্বয়যোগ্য HSV পিক্সেল বিভাজন আৰু সংযুক্ত-অঞ্চল গণনা; ই প্ৰশিক্ষিত ইনষ্টেন্স শ্ৰেণীবিভাজক নহয়।",
      monCard3Title: "কেলিব্ৰেচন মডিউল",
      monCard3Desc: "একক-শ্ৰেণীৰ প্ৰসংগ ট্ৰে ফৰ্ম আৰু বৈশিষ্ট্য আহৰণ পাইপলাইন localStorage ত সংৰক্ষিত।",
      monCard4Title: "ৰিগ্ৰেশ্যন মডেল",
      monCard4Desc: "JavaScript OLS লঘুতম বৰ্গ প্ৰশিক্ষক ({status}); প্ৰকৃত বহু-ট্ৰে পথাৰ ডাটাছেটৰ প্ৰয়োজন।",
      monCard5Title: "FLC কনফিগাৰেশ্যন",
      monCard5Desc: "ভৰ-ভিত্তিক অস্থায়ী FLC ইঞ্জিন; চৰকাৰী টোকলাই ওজন নিশ্চিতকৰণৰ অপেক্ষাত।",
      monCard6Title: "মাল্টি-ফ্ৰেম ইনপুট",
      monCard6Desc: "মানক, ক্ৰছ-প'লাৰাইজড আৰু ৮৫০/৯৪০nm NIR ফ্ৰেমৰ বাবে চফ্টৱেৰ স্লট; অপটিকেল হাৰ্ডৱেৰ বাকী আছে।",
      monCard7Title: "QR ৰচিদ তৈয়াৰ",
      monCard7Desc: "ISO-অনুগামী বিশুদ্ধ-JS QR এনকোডাৰ, চেলেঞ্জ ৰচিদ ২.০ ৰপ্তানি আৰু স্থানীয় সত্যাপন পৃষ্ঠা (verify.html)।",
      monCard8Title: "আঞ্চলিক প্ৰ'ফাইল",
      monCard8Desc: "অসম অবিকল্পিত প্ৰ'ফাইল + নতুন প্ৰ'ফাইল তৈয়াৰ আৰু মেনুৱেল প্ৰমাণিত মানদণ্ড লগিং।",
      monCard9Title: "লোড-চেল আৰু NIR হাৰ্ডৱেৰ",
      monCard9Desc: "ভৌতিক লোড-চেল টেলিমেট্ৰি, নিয়ন্ত্ৰিত LED ৰিগ আৰু ৮৫০/৯৪০nm NIR কেমেৰা সংযোগ বাকী আছে।",
      monCard10Title: "প্ৰশিক্ষিত চাহ-গুণমান ML",
      monCard10Desc: "তত্ত্বাৱধানাধীন পাত/কলি বিভাজন আৰু ভৰ মডেলৰ স্থাপত্য পৰিকল্পিত; প্ৰশিক্ষণ ডাটাছেট সংগ্ৰহ বাকী আছে।",

      /* ---------------- Local Verification Page (verify.html) ---------------- */
      verifyHeading: "LeafVerity ২.০ – স্থানীয় ৰচিদ সত্যাপন",
      verifySub: "স্থানীয় ব্ৰাউজাৰ সংৰক্ষণৰ পৰা সংৰক্ষিত চেলেঞ্জ ৰচিদ নথি উদ্ধাৰ কৰে",
      verifyBackLink: "← LeafVerity ২.০ লৈ ঘূৰি যাওক",
      verifyBannerTitle: "কেৱল স্থানীয় ব্ৰাউজাৰ প্ৰ'ফাইল সত্যাপন:",
      verifyBannerBody: "এই প্ৰট'টাইপত কোনো দূৰৱৰ্তী সত্যাপন ছাৰ্ভাৰ স্থাপন কৰা হোৱা নাই বাবে ID ৰে সম্পূৰ্ণ ৰচিদ চোৱাটো কেৱল একে ব্ৰাউজাৰ প্ৰ'ফাইলতেই কাম কৰে য'ত নমুনা সংৰক্ষণ কৰা হৈছিল। অন্য ডিভাইচত স্কেন কৰিলে QR পেল'ডত সাৰাংশ তথ্য (ID, WT, FLC, DT) থাকে, যিটো তলত পেষ্ট কৰিব পাৰে।",
      verifyLblInput: "নমুনা ID বা স্কেন কৰা QR পেল'ড ষ্ট্ৰিং",
      verifyPhInput: "যেনে: LV-2026-01123 বা LV2|ID:LV-2026-...",
      verifyBtnSubmit: "ৰচিদ সত্যাপন কৰক",
      verifyDefaultTitle: "ৰচিদ পোৱা গ'ল",
      verifyDefaultBadge: "স্থানীয় মিল",
      verifyDisclaimerTitle: "প্ৰট'টাইপ সত্যাপন জাননী:",
      verifyDisclaimerBody: "ই কেৱল স্থানীয় ব্ৰাউজাৰ সংৰক্ষণ মিল বা ডিকোড কৰা QR সাৰাংশ নিশ্চিত কৰে। ই কোনো ক্ৰিপ্টোগ্ৰাফিক ছাৰ্ভাৰ স্বাক্ষৰ বা পৰীক্ষাগাৰৰ প্ৰমাণপত্ৰ নহয়।",
      verifyNotFound: "এই ব্ৰাউজাৰ প্ৰ'ফাইলৰ স্থানীয় সংৰক্ষণত মিল থকা কোনো ৰচিদ পোৱা নগ'ল। নমুনা ID নিশ্চিত কৰক বা ওপৰত সম্পূৰ্ণ স্কেন কৰা QR লিখন পেষ্ট কৰক।",
      verifyLocalTitle: "সত্যাপিত স্থানীয় নথি: {id}",
      verifySubDemo: "উদাহৰণমূলক প্ৰদৰ্শন নথি (localStorage/অন্তৰ্নিৰ্মিত)",
      verifySubUser: "সংৰক্ষিত ব্যৱহাৰকাৰী নথি • সময়: {ts}",
      verifyBadgeDemo: "ডেম' নথি",
      verifyBadgeLocal: "স্থানীয় সংৰক্ষণত সত্যাপিত",
      verifyDtGrower: "খেতিয়কৰ নাম",
      verifyDtLocation: "বাগিচাৰ স্থান",
      verifyDtDate: "পাত তোলা তাৰিখ",
      verifyDtWeight: "নমুনাৰ ওজন",
      verifyDtDominant: "মুখ্য শ্ৰেণী",
      verifyDtFlc: "FLC স্থিতি / সূচকাংক",
      verifyDtModel: "মডেল / কেলিব্ৰেচন",
      verifyDtFactory: "সংলগ্ন কাৰখানা তুলনা",
      verifyFactoryFmt: "কাৰখানা {pct}% ({diff} pp)",
      verifyQrTitle: "ডিকোড কৰা QR পেল'ড সাৰাংশ: {id}",
      verifyQrSub: "এই ব্ৰাউজাৰ প্ৰ'ফাইলত সম্পূৰ্ণ নথি পোৱা নগ'ল; QR ষ্ট্ৰিঙৰ পৰা পোনে পোনে ডিকোড কৰা তথ্য দেখুওৱা হৈছে।",
      verifyQrBadge: "কেৱল QR পেল'ড",

      /* ---------------- Vision Module (js/vision.js) ---------------- */
      visErrUnsupported: "অসমৰ্থিত ফাইল প্ৰকাৰ ({name})। অনুগ্ৰহ কৰি PNG, JPG, বা WEBP বাছনি কৰক।",
      visErrReadFailed: "\"{name}\" ফাইলটো পঢ়িব পৰা নগ'ল।",
      visErrCorruptZero: "\"{name}\" ছবিখন ক্ষতিগ্ৰস্ত যেন লাগিছে (০×০ আকাৰ)।",
      visErrCorruptUnreadable: "ক্ষতিগ্ৰস্ত বা পঢ়িব নোৱাৰা ছবি ফাইল: \"{name}\"।",
      visErrDecodeData: "ছবিৰ তথ্য ডিকোড কৰিব পৰা নগ'ল।",
      visQcResolution: "ৰিজলিউশ্যন",
      visQcResAdequate: "{w}×{h} px (পৰ্যাপ্ত)",
      visQcResLow: "{w}×{h} px (কম; >=৬৪০×৪৮০ উত্তম)",
      visQcResSmall: "{w}×{h} px (অতি সৰু)",
      visQcIllumination: "আলোকসজ্জা",
      visQcIllumBalanced: "{pct}% উজ্জ্বলতা (সুষম)",
      visQcIllumUnder: "{pct}% উজ্জ্বলতা (কম পোহৰ)",
      visQcIllumOver: "{pct}% উজ্জ্বলতা (অতি বেছি পোহৰ)",
      visQcLeafSignal: "সম্ভাব্য পাতৰ সংকেত",
      visQcLeafOk: "{pct}% অগ্ৰভূমি ধৰা পৰিছে",
      visQcLeafAdjust: "{pct}% অগ্ৰভূমি (সীমা বা ফ্ৰেমিং মিলাওক)",
      visQcEdgeContrast: "ধাৰ বৈপৰীত্য",
      visQcEdgeClear: "স্ক'ৰ {score} (স্পষ্ট ধাৰ)",
      visQcEdgeSoft: "স্ক'ৰ {score} (কম ফ'কাছ / কম বৈপৰীত্য)",

      /* ---------------- Charts Module (js/charts.js) ---------------- */
      chartEmptyMass: "এতিয়ালৈ কোনো নমুনা ভৰৰ তথ্য উপলব্ধ নহয়।",
      chartEmptyActivity: "প্ৰক্ৰিয়াকৰণ কাৰ্যকলাপ চাবলৈ নমুনা স্কেনাৰত নমুনা সংৰক্ষণ কৰক।",
      chartEmptyCalScatter: "পূৰ্বানুমান চাবলৈ কেলিব্ৰেচন ফিট (৪+ প্ৰসংগ নমুনা) প্ৰশিক্ষণ দিয়ক।",
      chartGrowerAssessment: "খেতিয়কৰ মূল্যায়ন",
      chartFactoryAssessment: "কাৰখানাৰ মূল্যায়ন",

      /* ---------------- Storage Module (js/storage.js) ---------------- */
      stErrQuota: "ব্ৰাউজাৰৰ সংৰক্ষণ সীমা পূৰ্ণ হৈছে। JSON ৰপ্তানি কৰক আৰু পুৰণি ডাঙৰ ছবিযুক্ত নথিসমূহ মচি পেলাওক।",
      stErrWrite: "ব্ৰাউজাৰৰ localStorage ত লিখিব পৰা নগ'ল।",
      stErrDupSampleId: "নকল নমুনা ID \"{id}\"। অনুগ্ৰহ কৰি এটা অনন্য নমুনা ID ব্যৱহাৰ কৰক।",
      stErrSampleNotFound: "ব্যৱহাৰকাৰীৰ ডাটাছেটত নমুনা নথি পোৱা নগ'ল।",
      stErrRecordNotFound: "নথি পোৱা নগ'ল।",
      stErrDupRefId: "নকল প্ৰসংগ ID \"{id}\"।",
      stErrInvalidJson: "অবৈধ JSON ফাইল। অনুগ্ৰহ কৰি ফাইলৰ ফৰ্মেট পৰীক্ষা কৰক।",
      stErrJsonShape: "JSON ত নমুনাৰ তালিকা (array) বা { samples: [...] } অবজেক্ট থাকিব লাগিব।",
      stErrNoValidImport: "কোনো নতুন বৈধ নমুনা আমদানি হোৱা নাই (অনুপস্থিত ক্ষেত্ৰ বা নকল ID ৰ বাবে {skipped} টা এৰা হৈছে)।",

      /* ---------------- Validation Errors & Toasts (script.js) ---------------- */
      errUploadLeafImage: "অনুগ্ৰহ কৰি কমেও এখন চাহ পাতৰ ছবি আপলোড কৰক (বা কৃত্ৰিম ট্ৰে ল'ড কৰক)।",
      errInvalidWeight: "অনুগ্ৰহ কৰি গ্ৰামত (০.৫ – ৫০০০ g) এটা বৈধ ধনাত্মক নমুনাৰ ওজন দিয়ক।",
      errRunAnalysisFirst: "সংৰক্ষণ কৰাৰ আগতে প্ৰাক-প্ৰক্ৰিয়াকৰণ আৰু বিশ্লেষণ চলাওক।",
      errRequiredSampleFields: "অনুগ্ৰহ কৰি নমুনা ID, খেতিয়কৰ নাম, বাগিচাৰ স্থান আৰু পাত তোলা তাৰিখ পূৰণ কৰক।",
      errDuplicateSampleId: "নমুনা ID \"{id}\" ইতিমধ্যে আছে। স্বয়ংক্ৰিয়ত ক্লিক কৰক বা এটা অনন্য ID দিয়ক।",
      errUploadRefImage: "অনুগ্ৰহ কৰি এটা প্ৰসংগ ট্ৰেৰ ছবি আপলোড কৰক (বা কৃত্ৰিম ট্ৰেৰ ছবি ল'ড কৰক)।",
      errInvalidRefFields: "বৈধ প্ৰসংগ ID, ধনাত্মক প্ৰকৃত ভৰ (g) আৰু পাত/অঞ্চলৰ সংখ্যা (≥ ১) দিয়ক।",
      errGrowerFlcRange: "খেতিয়কৰ FLC (%) ০ ৰ পৰা ১০০ ৰ ভিতৰত হ'ব লাগিব।",
      errFactoryFlcRange: "কাৰখানাৰ FLC (%) ০ ৰ পৰা ১০০ ৰ ভিতৰত হ'ব লাগিব।",
      errSelectDate: "অনুগ্ৰহ কৰি মূল্যায়নৰ তাৰিখ বাছনি কৰক।",
      errProfileRequired: "অঞ্চলৰ নাম আৰু প্ৰ'ফাইল সংস্কৰণ আৱশ্যকীয়।",

      toastLangSwitched: "ভাষা অসমীয়ালৈ সলনি কৰা হ'ল।",
      toastProfileUpdated: "সক্ৰিয় আঞ্চলিক প্ৰ'ফাইল উন্নীত কৰা হ'ল।",
      toastFramesLoaded: "প্ৰাক-প্ৰক্ৰিয়াকৰণৰ বাবে {count} খন ছবি ফ্ৰেম ল'ড কৰা হ'ল।",
      toastSampleSaved: "\"{id}\" সংৰক্ষণ কৰা হ'ল আৰু চেলেঞ্জ ৰচিদ ২.০ তৈয়াৰ কৰা হ'ল।",
      toastChannelLoaded: "{channel} গ্ৰহণ চেনেল ল'ড কৰা হ'ল।",
      toastRefAdded: "আহৰিত HSV আৰু অঞ্চল বৈশিষ্ট্যসহ প্ৰসংগ নমুনা \"{id}\" যোগ কৰা হ'ল।",
      toastCalEvaluated: "কেলিব্ৰেচন মূল্যায়ন সম্পূৰ্ণ: {status}",
      toastCalReset: "কেলিব্ৰেচন মডেল ৰিছেট কৰা হ'ল।",
      toastRefDeleted: "প্ৰসংগ নমুনা \"{id}\" মচি পেলোৱা হ'ল।",
      toastReceiptJsonExported: "ৰচিদ JSON হিচাপে ৰপ্তানি কৰা হ'ল।",
      toastReceiptHtmlExported: "চেলেঞ্জ ৰচিদ স্বতন্ত্ৰ HTML হিচাপে ৰপ্তানি কৰা হ'ল।",
      toastCompAttached: "চেলেঞ্জ ৰচিদ ২.০ ত কাৰখানা তুলনা সংলগ্ন কৰা হ'ল।",
      toastAnnotationsUpdated: "\"{id}\" ৰ টীকা উন্নীত কৰা হ'ল।",
      toastSampleDeleted: "\"{id}\" মচি পেলোৱা হ'ল।",
      toastNoCsvSamples: "CSV হিচাপে ৰপ্তানি কৰিবলৈ কোনো সংৰক্ষিত ব্যৱহাৰকাৰী নমুনা নাই।",
      toastCsvExported: "ডাটাছেট CSV হিচাপে ৰপ্তানি কৰা হ'ল।",
      toastDatasetJsonExported: "ডাটাছেট JSON হিচাপে ৰপ্তানি কৰা হ'ল।",
      toastImported: "{added} টা নমুনা আমদানি কৰা হ'ল।",
      toastImportedSkipped: "{added} টা নমুনা আমদানি কৰা হ'ল ({skipped} টা এৰা হৈছে)।",
      toastImportReadFailed: "JSON ফাইল পঢ়িব পৰা নগ'ল।",
      toastProfileCreated: "আঞ্চলিক প্ৰ'ফাইল \"{name}\" তৈয়াৰ কৰি সক্ৰিয় কৰা হ'ল।",
      toastFlcConfigSaved: "FLC প্ৰসংগ সংজ্ঞা কনফিগাৰেশ্যন সংৰক্ষণ কৰা হ'ল।",

      /* ---------------- Dataset Modals (script.js) ---------------- */
      modalDetailsTitle: "নমুনাৰ বিৱৰণ: {id}",
      modalLblGrowerLoc: "খেতিয়ক / স্থান",
      modalLblDateWeight: "পাত তোলা তাৰিখ / ওজন",
      modalLblPropSource: "অনুপাতৰ উৎস",
      modalLblFeatures: "বৈশিষ্ট্য (RGB / সেউজীয়া / বাদামী / পটভূমি)",
      modalLblNotes: "টোকা",
      modalEditTitle: "টীকা সম্পাদনা: {id}",
      modalLblAnnotatedPrimary: "চিহ্নিত প্ৰাথমিক শ্ৰেণী",
      modalLblManualProps: "মেনুৱেল শ্ৰেণী অনুপাত (%) — সংৰক্ষণত স্বয়ংক্ৰিয়ভাৱে সৰলীকৃত হ'ব",
      modalClassPctFmt: "{cls} (%)",
      modalDeleteTitle: "মচি পেলোৱা নিশ্চিত কৰক",
      modalDeleteConfirmText: "আপুনি নিশ্চিতনে যে ব্ৰাউজাৰ সংৰক্ষণৰ পৰা নমুনা {id} ({grower}) স্থায়ীভাৱে মচি পেলাব বিচাৰে?"
    }
  };

  const CLASS_KEY_MAP = {
    "Fine leaf": "classFine",
    "Coarse leaf": "classCoarse",
    "Single leaf": "classSingle",
    "Two leaves and a bud": "classTwoBud",
    "Coarse leaf and stem": "classStem"
  };

  const PROP_SOURCE_KEY_MAP = {
    "Experimental Feature Algorithm (Untrained)": "propSrcExperimental",
    "Manual Annotation / Visual Correction": "propSrcManual",
    "Calibrated Lab Model (Prototype OLS)": "propSrcCalibrated",
    "Illustrative Demo Preset": "propSrcDemo"
  };

  const GRADE_KEY_MAP = {
    "Fine (A)": "gradeFine",
    "Standard (B)": "gradeStandard",
    "Coarse (C)": "gradeCoarse",
    "Grade Match": "compGradeMatch",
    "Grade Difference": "compGradeDiff"
  };

  const MODEL_STATUS_KEY_MAP = {
    "Uncalibrated": "calStatusUncalibrated",
    "Insufficient Data": "calStatusInsufficient",
    "Exploratory Fit (Tiny Dataset)": "calStatusExploratory",
    "Calibrated (Lab Prototype OLS)": "calStatusCalibrated"
  };

  const FLC_STATUS_KEY_MAP = {
    "Provisional": "flcBadgeProvisional",
    "Configured": "commonConfigured",
    "Research-Configured": "flcBadgeConfigured",
    "Provisional (Pending Tocklai Confirmation)": "flcStatusProvisional",
    "Research-Configured (Experimental)": "flcStatusConfigured"
  };

  const MONITOR_STATUS_KEY_MAP = {
    "DESIGNED": "monStatusDesigned",
    "PROTOTYPE": "monStatusPrototype",
    "EXPERIMENTAL": "monStatusExperimental",
    "NOT_IMPLEMENTED": "monStatusNotImplemented",
    "NOT IMPLEMENTED": "monStatusNotImplemented",
    "VALIDATED": "monStatusValidated"
  };

  const SPLIT_KEY_MAP = {
    "Train": "calSplitTrain",
    "Validation": "calSplitVal",
    "Train (Exploratory)": "calSplitTrainExp",
    "Not fitted": "calNotFitted"
  };

  const DEMO_TEXT_AS_MAP = {
    /* DEMO_RECORDS */
    "Anjan Baruah (Demo)": "অঞ্জন বৰুৱা (ডেম')",
    "Minati Devi (Demo)": "মিনতি দেৱী (ডেম')",
    "Suresh Gogoi (Demo)": "সুৰেশ গগৈ (ডেম')",
    "Jorhat Smallholding #4, Assam": "যোৰহাট ক্ষুদ্ৰ বাগিচা #৪, অসম",
    "Dibrugarh East Block, Assam": "ডিব্ৰুগড় পূব ব্লক, অসম",
    "Golaghat Cooperative #2, Assam": "গোলাঘাট সমবায় #২, অসম",
    "Illustrative Demo Preset": "উদাহৰণমূলক ডেম' প্ৰিছেট",
    "Provisional": "অস্থায়ী",
    "(Fine leaf + Two leaves and a bud) / Total mass × 100": "(কোমল পাত + দুটা পাত আৰু এটা কলি) / মুঠ ভৰ × ১০০",
    "Illustrative demonstration record only.": "কেৱল উদাহৰণমূলক প্ৰদৰ্শন নথি।",
    "B. Kalita (Demo Test)": "B. Kalita (ডেম' পৰীক্ষা)",
    "Jorhat Block 3, Assam": "যোৰহাট ব্লক ৩, অসম",

    /* DEFAULT_FLC_CONFIG */
    "Pending Tocklai Reference Procedure Confirmation": "টোকলাই প্ৰসংগ পদ্ধতি নিশ্চিতকৰণ বাকী আছে",
    "Pending Tocklai Consultation": "টোকলাই আলোচনা বাকী আছে",
    "Default provisional weighting counts Fine leaf (1.0) and Two leaves and a bud (1.0). Confirm exact FLC protocol with Tocklai Tea Research Institute before treating outputs as standard FLC.":
      "অবিকল্পিত অস্থায়ী ওজনত কোমল পাত (১.০) আৰু দুটা পাত আৰু এটা কলি (১.০) গণনা কৰা হয়। ফলাফলক মানক FLC হিচাপে গণ্য কৰাৰ আগতে টোকলাই চাহ গৱেষণা প্ৰতিষ্ঠানৰ সৈতে সঠিক FLC পদ্ধতি নিশ্চিত কৰক।",

    /* DEFAULT_PROFILES */
    "Assam (Small Tea Growers)": "অসম (ক্ষুদ্ৰ চাহ খেতিয়ক)",
    "Pending Tocklai Consultation — Gravimetric + Multi-Frame Vision Draft":
      "টোকলাই আলোচনা বাকী আছে — গ্ৰেভিমেট্ৰিক + মাল্টি-ফ্ৰেম ভিজন খচৰা",
    "Fine leaf, Two leaves and a bud -> Provisional Fine Fraction; Single leaf, Coarse leaf, Coarse leaf and stem -> Non-Fine Fraction":
      "কোমল পাত, দুটা পাত আৰু এটা কলি -> অস্থায়ী কোমল অংশ; এটা পাত, খহটা পাত, খহটা পাত আৰু ঠাৰি -> অ-কোমল অংশ",
    "Target sample tray mass: 40–60 g; Standard + Cross-Polarized RGB; Optional 850/940nm NIR experimental slot":
      "লক্ষ্য নমুনা ট্ৰে ভৰ: ৪০–৬০ g; মানক + ক্ৰছ-প'লাৰাইজড RGB; ঐচ্ছিক ৮৫০/৯৪০nm NIR পৰীক্ষামূলক স্লট",
    "No Tea Board benchmark price preloaded. Enter verified official benchmark rate with source and date manually.":
      "চাহ ব'ৰ্ডৰ কোনো মানদণ্ড মূল্য পূৰ্ব-সংৰক্ষিত নাই। উৎস আৰু তাৰিখসহ প্ৰমাণিত চৰকাৰী মানদণ্ড দৰ মেনুৱেলভাৱে দিয়ক।",

    /* Fallback profile / protocol / receipt strings */
    "Custom regional draft procedure": "কাষ্টম আঞ্চলিক খচৰা পদ্ধতি",
    "Standard 5-class gravimetric schema": "মানক ৫-শ্ৰেণীৰ গ্ৰেভিমেট্ৰিক আঁচনি",
    "Manual sample tray mass entry": "মেনুৱেল নমুনা ট্ৰে ভৰ প্ৰৱেশ",
    "No manual benchmark entered.": "কোনো মেনুৱেল মানদণ্ড দিয়া হোৱা নাই।",
    "Research-Configured Protocol": "গৱেষণা-সমন্বিত প্ৰট'কল",
    "Experimental Heuristic": "পৰীক্ষামূলক হিউৰিষ্টিক",
    "Manual Entry": "মেনুৱেল প্ৰৱেশ",
    "None": "নাই",
    "N/A": "প্ৰযোজ্য নহয়",
    "No fine-leaf classes selected in FLC configuration.": "FLC কনফিগাৰেশ্যনত কোনো কোমল পাতৰ শ্ৰেণী নিৰ্বাচন কৰা হোৱা নাই।"
  };

  function getLang(lang) {
    if (lang === "as" || lang === "en") return lang;
    try {
      const stored = LV.Storage && typeof LV.Storage.getLanguage === "function"
        ? LV.Storage.getLanguage()
        : "en";
      return stored === "as" ? "as" : "en";
    } catch (e) {
      return "en";
    }
  }

  const AS_DIGITS = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];

  function localizeDigits(val, lang) {
    if (val === null || val === undefined) return "";
    const str = String(val);
    if (getLang(lang) !== "as") return str;
    return str.replace(/[0-9]/g, (d) => AS_DIGITS[d.charCodeAt(0) - 48]);
  }

  function formatNumber(val, decimals, lang) {
    if (val === null || val === undefined || (typeof val === "string" && val.trim() === "")) return "";
    const num = Number(val);
    if (!Number.isFinite(num)) return "";
    const formatted = typeof decimals === "number" ? num.toFixed(decimals) : String(num);
    return localizeDigits(formatted, lang);
  }

  function formatDateDisplay(isoDate, lang) {
    return localizeDigits(isoDate || "", lang);
  }

  function t(key, varsOrLang, maybeLang) {
    let vars = null;
    let langArg = undefined;

    if (typeof varsOrLang === "string") {
      langArg = varsOrLang;
    } else if (varsOrLang && typeof varsOrLang === "object") {
      vars = varsOrLang;
      langArg = maybeLang;
    } else if (typeof maybeLang === "string") {
      langArg = maybeLang;
    }

    const active = getLang(langArg);
    const raw = (DICT[active] && DICT[active][key]) || DICT.en[key] || key;

    if (!vars || typeof raw !== "string") return raw;
    return raw.replace(/\{([a-zA-Z0-9_]+)\}/g, (match, name) => {
      if (Object.prototype.hasOwnProperty.call(vars, name) && vars[name] !== undefined && vars[name] !== null) {
        const val = vars[name];
        if (active === "as" && typeof val === "number") {
          return localizeDigits(val, active);
        }
        return String(val);
      }
      return match;
    });
  }

  function mapOrFallback(map, value, lang) {
    if (value === null || value === undefined) return "";
    const str = String(value);
    const key = map[str];
    return key ? t(key, lang) : str;
  }

  function translateClassName(cls, lang) {
    return mapOrFallback(CLASS_KEY_MAP, cls, lang);
  }

  function translatePropSource(source, lang) {
    return mapOrFallback(PROP_SOURCE_KEY_MAP, source, lang);
  }

  function translateGrade(grade, lang) {
    return mapOrFallback(GRADE_KEY_MAP, grade, lang);
  }

  function translateModelStatus(status, lang) {
    return mapOrFallback(MODEL_STATUS_KEY_MAP, status, lang);
  }

  function translateFlcStatus(status, lang) {
    return mapOrFallback(FLC_STATUS_KEY_MAP, status, lang);
  }

  function translateMonitorStatus(status, lang) {
    if (status === null || status === undefined) return "";
    const normalized = String(status).trim().toUpperCase();
    const key = MONITOR_STATUS_KEY_MAP[normalized];
    return key ? t(key, lang) : String(status);
  }

  function translateSplit(split, lang) {
    return mapOrFallback(SPLIT_KEY_MAP, split, lang);
  }

  function translateDemoText(text, lang) {
    if (text === null || text === undefined) return "";
    const str = String(text);
    const active = getLang(lang);
    if (active === "en") return str;
    if (Object.prototype.hasOwnProperty.call(DEMO_TEXT_AS_MAP, str)) {
      return DEMO_TEXT_AS_MAP[str];
    }
    if (Object.prototype.hasOwnProperty.call(CLASS_KEY_MAP, str)) {
      return t(CLASS_KEY_MAP[str], active);
    }
    return str;
  }

  function formatDateTime(iso, lang) {
    if (!iso) return t("commonDash", lang);
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return localizeDigits(String(iso), lang);
    const active = getLang(lang);
    const preferred = active === "as" ? "as-IN" : "en-IN";
    let out;
    try {
      out = d.toLocaleString(preferred);
    } catch (e) {
      out = d.toLocaleString();
    }
    return active === "as" ? localizeDigits(out, active) : out;
  }

  function applyTranslations(lang) {
    const active = getLang(lang);
    if (typeof document === "undefined") return active;

    if (document.documentElement) {
      document.documentElement.lang = active;
    }
    if (document.body && document.body.classList) {
      document.body.classList.toggle("lang-as", active === "as");
    }

    document.querySelectorAll("[data-i18n]").forEach((node) => {
      const key = node.getAttribute("data-i18n");
      if (key) {
        node.textContent = t(key, active);
      }
    });

    const attrBindings = [
      ["data-i18n-placeholder", "placeholder"],
      ["data-i18n-aria-label", "aria-label"],
      ["data-i18n-title", "title"],
      ["data-i18n-alt", "alt"]
    ];

    attrBindings.forEach(([dataAttr, targetAttr]) => {
      document.querySelectorAll(`[${dataAttr}]`).forEach((node) => {
        const key = node.getAttribute(dataAttr);
        if (key) {
          node.setAttribute(targetAttr, t(key, active));
        }
      });
    });

    return active;
  }

  function hasKey(key) {
    return Object.prototype.hasOwnProperty.call(DICT.en, key)
      && Object.prototype.hasOwnProperty.call(DICT.as, key);
  }

  function getKeys() {
    return Object.keys(DICT.en);
  }

  LV.I18n = {
    t,
    getLang,
    localizeDigits,
    formatNumber,
    formatDateDisplay,
    translateClassName,
    translatePropSource,
    translateGrade,
    translateModelStatus,
    translateFlcStatus,
    translateMonitorStatus,
    translateSplit,
    translateDemoText,
    formatDateTime,
    applyTranslations,
    hasKey,
    getKeys
  };
})(window);
