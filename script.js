/**
 * LeafVerity 2.0 – Main Application Controller
 * Integrates Storage, I18n, Vision, Calibration/Gravimetric/FLC Engines,
 * QR Generation, Charts, Dataset Manager, Regional Profiles & Technical Monitoring.
 */

(function () {
  "use strict";

  const LV = window.LeafVerity;
  const { Storage, I18n, Vision, Calibration, QR, Charts } = LV;

  function fmtNum(val, decimals, lang) {
    return I18n.formatNumber(val, decimals, lang);
  }

  function fmtInt(val, lang) {
    if (val === null || val === undefined || (typeof val === "string" && val.trim() === "")) return "";
    const n = Number(val);
    if (!Number.isFinite(n)) return "";
    return I18n.formatNumber(Math.round(n), undefined, lang);
  }

  function fmtDigits(str, lang) {
    return I18n.localizeDigits(str, lang);
  }

  function fmtDate(iso, lang) {
    return I18n.formatDateDisplay(iso, lang);
  }

  function fmtSigned(val, decimals, lang) {
    const n = Number(val);
    if (!Number.isFinite(n)) return "";
    const absFixed = Math.abs(n).toFixed(typeof decimals === "number" ? decimals : 0);
    if (Number(absFixed) === 0) return fmtDigits(`+${absFixed}`, lang);
    return n > 0 ? fmtDigits(`+${absFixed}`, lang) : fmtDigits(`-${absFixed}`, lang);
  }

  function updateThresholdReadout(lang) {
    if (el["scan-threshold-val"] && el["scan-threshold"]) {
      el["scan-threshold-val"].textContent = `${fmtInt(el["scan-threshold"].value, lang)}%`;
    }
  }

  function updateCalImageStatus(lang) {
    if (!el["cal-img-status"]) return;
    if (!state.calImage || !state.calImage.img) {
      el["cal-img-status"].textContent = I18n.t("calImgNone", lang);
      return;
    }
    const { name, img } = state.calImage;
    const dims = fmtDigits(`${img.naturalWidth}×${img.naturalHeight}`, lang);
    el["cal-img-status"].textContent = `${name} (${dims} ${I18n.t("unitPx", lang)})`;
  }

  const VIEW_TITLE_KEYS = {
    dashboard: "navDashboard",
    scanner: "navScanner",
    multiframe: "navMultiframe",
    calibration: "navCalibration",
    receipt: "navReceipt",
    comparison: "navComparison",
    dataset: "navDataset",
    profiles: "navProfiles",
    monitoring: "navMonitoring"
  };

  const VIEW_SUBTITLE_KEYS = {
    dashboard: "dashHeroDesc",
    scanner: "scanSub",
    multiframe: "mfSub",
    calibration: "calSub",
    receipt: "rcptViewSub",
    comparison: "compSub",
    dataset: "dsSub",
    profiles: "profSub",
    monitoring: "monSub"
  };

  const MODEL_TYPE_KEY_MAP = {
    "None": "calModelNone",
    "OLS Failed (Zero Variance)": "calModelZeroVar",
    "1-Feature OLS: Mass ~ Intercept + LeafArea%": "calModel1F",
    "1-Feature OLS (Collinear Green%): Mass ~ Intercept + LeafArea%": "calModel1FCollinear",
    "2-Feature OLS: Mass ~ Intercept + LeafArea% + Green%": "calModel2F",
    "OLS Singular Matrix": "calModelSingular"
  };

  function updatePageHeader(view) {
    const titleKey = VIEW_TITLE_KEYS[view];
    el["page-title"].textContent = titleKey ? I18n.t(titleKey) : I18n.t("brandName");
    if (el["page-subtitle"]) {
      const subKey = VIEW_SUBTITLE_KEYS[view];
      el["page-subtitle"].textContent = subKey ? I18n.t(subKey) : "";
    }
  }

  function formatFormulaForDisplay(formula, lang) {
    if (!formula) return "";
    const active = I18n.getLang(lang);
    const str = String(formula);
    if (active === "en") return str;
    const direct = I18n.translateDemoText(str, active);
    if (direct !== str) return fmtDigits(direct, active);
    let out = str;
    const ordered = [...Storage.REFERENCE_CLASSES].sort((a, b) => b.length - a.length);
    ordered.forEach((cls) => {
      out = out.split(cls).join(I18n.translateClassName(cls, active));
    });
    return fmtDigits(out, active);
  }

  function formatModelWarning(model) {
    if (!model) return I18n.t("calWarningEmpty");
    if (model.warningKey && I18n.hasKey(model.warningKey)) {
      const vars = model.warningVars && typeof model.warningVars === "object"
        ? { ...model.warningVars }
        : model.warningVars;
      if (vars && vars.n !== undefined && Number.isFinite(Number(vars.n))) {
        vars.n = Number(vars.n);
      }
      return I18n.t(model.warningKey, vars);
    }
    if (!model.warning) return I18n.t("calWarningAddMore");
    const w = String(model.warning);
    if (w.startsWith("No calibration model trained yet")) return I18n.t("calWarningEmpty");
    if (w.startsWith("Calibration model reset")) return I18n.t("calWarningReset");
    if (w.startsWith("Add pure-class reference samples")) return I18n.t("calWarningAddMore");
    if (w.includes("identical area features")) return I18n.t("calWarnZeroVar");
    if (w.includes("lack distinct variation")) return I18n.t("calWarnSingular");
    if (w.includes("Validation R² is low")) return I18n.t("calWarnLowR2");
    if (w.includes("Prototype least-squares fit")) return I18n.t("calWarnPrototypeFit");
    const mLt4 = w.match(/^Only (\d+) reference sample/);
    if (mLt4) return I18n.t("calWarnLt4", { n: Number(mLt4[1]) });
    const mTiny = w.match(/^Dataset size \((\d+)\) is under 8/);
    if (mTiny) return I18n.t("calWarnTiny", { n: Number(mTiny[1]) });
    return w;
  }

  function formatModelType(model) {
    if (!model) return I18n.t("calModelNone");
    if (model.modelTypeKey && I18n.hasKey(model.modelTypeKey)) {
      return I18n.t(model.modelTypeKey);
    }
    const key = MODEL_TYPE_KEY_MAP[model.modelType];
    return key ? I18n.t(key) : (model.modelType || I18n.t("calModelNone"));
  }

  const state = {
    activeView: "dashboard",
    // Scanner state
    uploadedFrames: [], // { name, img, dataUrl }
    activeFrameIdx: -1,
    visionOutput: null,
    classProportions: {
      "Fine leaf": 30,
      "Coarse leaf": 15,
      "Single leaf": 15,
      "Two leaves and a bud": 30,
      "Coarse leaf and stem": 10
    },
    gravimetricOutput: null,
    flcOutput: null,
    // Multi-frame state
    multiFrames: {
      std: null,
      pol: null,
      nir: null
    },
    // Calibration image state
    calImage: null,
    // Receipt state
    currentReceiptId: null,
    // Comparison state
    lastComparison: null
  };

  const el = {};

  function cacheDom() {
    const ids = [
      "sidebar", "sidebar-backdrop", "mobile-nav-toggle", "lang-select", "mobile-lang-select",
      "sidebar-active-profile", "page-title", "page-subtitle", "top-new-scan-btn", "top-verify-btn",
      // Dashboard
      "dash-user-count", "dash-demo-count-note", "dash-cal-count", "dash-class-count",
      "dash-avg-weight", "dash-cal-status", "dash-cal-meta", "dash-mass-chart",
      "dash-mass-chart-sub", "dash-mass-source-tag", "dash-activity-chart",
      "dash-user-empty", "dash-user-table-wrap", "dash-user-tbody", "dash-demo-tbody",
      // Scanner
      "scanner-form", "scanner-upload-zone", "scanner-file-input", "scanner-upload-prompt",
      "scanner-thumbs-strip", "scanner-browse-btn", "scanner-synth-fine-btn", "scanner-synth-coarse-btn",
      "scan-sample-id", "scan-auto-id-btn", "scan-weight", "scan-grower", "scan-location",
      "scan-date", "scan-ref-class", "scan-threshold", "scan-threshold-val", "scan-notes",
      "scanner-error", "scan-clear-btn", "scan-vision-empty", "scan-vision-results",
      "scan-orig-res", "scan-orig-img", "scan-proc-thresh", "scan-proc-img",
      "scan-quality-checks", "scan-rgb-swatch", "scan-avg-rgb", "scan-bright-sat",
      "scan-regions", "scan-green-pct", "scan-brown-pct", "scan-bg-pct",
      "scan-downstream-grid", "scan-prop-source", "scan-class-inputs",
      "scan-normalize-props-btn", "scan-recalc-heuristic-btn", "scan-prop-sum",
      "grav-mass-tbody", "grav-total-mass", "grav-input-mass", "grav-balance-error",
      "grav-cal-prediction-box", "grav-cal-prediction",
      "scan-flc-card", "flc-status-badge", "scan-flc-status-text", "scan-flc-protocol",
      "scan-flc-value", "scan-flc-fine-mass", "scan-flc-formula", "scan-flc-methodology",
      "scan-save-receipt-btn",
      // Multi-frame
      "mf-comparison-tbody",
      // Calibration
      "cal-form", "cal-file-input", "cal-upload-btn", "cal-synth-btn", "cal-img-status",
      "cal-ref-id", "cal-auto-id-btn", "cal-ref-class", "cal-actual-mass", "cal-leaf-count",
      "cal-lighting", "cal-method", "cal-notes", "cal-error", "cal-train-btn", "cal-reset-btn",
      "cal-model-badge", "cal-model-warning", "cal-model-warning-text",
      "cal-stat-counts", "cal-stat-mae", "cal-stat-r2", "cal-coef-box", "cal-scatter-chart",
      "cal-table-empty", "cal-table-wrap", "cal-samples-tbody",
      // Receipt
      "rcpt-select-sample", "rcpt-open-verify-btn", "rcpt-export-json-btn", "rcpt-export-html-btn",
      "rcpt-print-btn", "rcpt-pdf-btn", "rcpt-empty", "printable-receipt",
      "rcpt-id", "rcpt-ts", "rcpt-grower", "rcpt-location", "rcpt-date", "rcpt-weight",
      "rcpt-model-ver", "rcpt-rgb", "rcpt-bright-sat", "rcpt-pcts", "rcpt-mass-tbody",
      "rcpt-flc-status", "rcpt-flc-index", "rcpt-methodology", "rcpt-orig-img", "rcpt-proc-img",
      "rcpt-qr-svg", "rcpt-factory-section", "rcpt-comp-factory-info", "rcpt-comp-values", "rcpt-comp-diff",
      // Comparison
      "comp-form", "comp-sample-select", "comp-grower-flc", "comp-grower-grade",
      "comp-factory-flc", "comp-factory-grade", "comp-date", "comp-factory-name",
      "comp-error", "comp-attach-btn", "comp-empty", "comp-output",
      "comp-res-signed", "comp-res-abs", "comp-res-agree", "comp-res-status", "comp-bar-chart",
      // Dataset
      "ds-import-input", "ds-import-btn", "ds-export-json-btn", "ds-export-csv-btn",
      "ds-search-id", "ds-filter-class", "ds-filter-date", "ds-clear-filters-btn",
      "ds-empty", "ds-table-wrap", "ds-tbody",
      // Profiles & FLC config
      "prof-active-select", "prof-active-details", "prof-form", "prof-name", "prof-version",
      "prof-proc", "prof-mapping", "prof-bench-info", "prof-bench-src", "prof-params", "prof-error",
      "flc-config-form", "cfg-flc-badge", "cfg-protocol-name", "cfg-confirmed-select",
      "cfg-confirmed-date", "cfg-class-weights", "cfg-notes",
      // Monitoring
      "monitoring-grid",
      // Modal & Toast
      "app-modal", "modal-title", "modal-body", "modal-footer", "modal-close-btn", "toast-container"
    ];

    ids.forEach((id) => {
      el[id] = document.getElementById(id);
    });
  }

  /* ------------------------------------------------------------
     Initialization
  ------------------------------------------------------------ */
  function init() {
    cacheDom();
    populateClassDropdowns();
    initDefaultDatesAndIds();
    buildClassProportionInputs();
    bindEvents();

    const lang = Storage.getLanguage();
    el["lang-select"].value = lang;
    el["mobile-lang-select"].value = lang;
    I18n.applyTranslations(lang);
    updatePageHeader(state.activeView);
    updateThresholdReadout(lang);

    populateClassDropdowns();
    buildClassProportionInputs();
    renderDashboard();
    renderMultiFrameUi();
    updateCalImageStatus(lang);
    renderCalibrationLab();
    renderProfilesAndFlcConfig();
    renderMonitoring();
    refreshReceiptSelector();
    refreshComparisonSelector();
    renderDatasetManager();
  }

  function populateClassDropdowns() {
    const classes = Storage.REFERENCE_CLASSES;
    const lang = I18n.getLang();
    [el["scan-ref-class"], el["cal-ref-class"]].forEach((sel) => {
      const prev = sel.value;
      sel.innerHTML = "";
      classes.forEach((c) => {
        const opt = document.createElement("option");
        opt.value = c;
        opt.textContent = I18n.translateClassName(c, lang);
        sel.appendChild(opt);
      });
      if (prev && classes.includes(prev)) sel.value = prev;
    });

    const prevFilter = el["ds-filter-class"].value;
    el["ds-filter-class"].innerHTML = "";
    const allOpt = document.createElement("option");
    allOpt.value = "";
    allOpt.textContent = I18n.t("dsAllClasses", lang);
    el["ds-filter-class"].appendChild(allOpt);
    classes.forEach((c) => {
      const opt = document.createElement("option");
      opt.value = c;
      opt.textContent = I18n.translateClassName(c, lang);
      el["ds-filter-class"].appendChild(opt);
    });
    if (prevFilter && classes.includes(prevFilter)) el["ds-filter-class"].value = prevFilter;
  }

  function initDefaultDatesAndIds() {
    const today = new Date().toISOString().slice(0, 10);
    el["scan-date"].value = today;
    el["comp-date"].value = today;
    el["scan-sample-id"].value = nextSampleId();
    el["cal-ref-id"].value = nextCalId();
  }

  function nextSampleId() {
    const count = Storage.getUserSamples().length + 1;
    const rand = Math.floor(100 + Math.random() * 900);
    return `LV-2026-${String(count).padStart(2, "0")}${rand}`;
  }

  function nextCalId() {
    const count = Storage.getCalibrationSamples().length + 1;
    return `REF-2026-${String(count).padStart(3, "0")}`;
  }

  /* ------------------------------------------------------------
     Events & Navigation
  ------------------------------------------------------------ */
  function bindEvents() {
    document.querySelectorAll(".nav-item").forEach((btn) => {
      btn.addEventListener("click", () => {
        switchView(btn.dataset.view);
        closeMobileNav();
      });
    });

    document.querySelectorAll("[data-nav-view]").forEach((btn) => {
      btn.addEventListener("click", () => switchView(btn.dataset.navView));
    });

    el["top-new-scan-btn"].addEventListener("click", () => switchView("scanner"));
    el["top-verify-btn"].addEventListener("click", () => openVerifyPage(state.currentReceiptId));
    el["mobile-nav-toggle"].addEventListener("click", toggleMobileNav);
    el["sidebar-backdrop"].addEventListener("click", closeMobileNav);

    // Language switchers
    const onLangChange = (val) => {
      Storage.setLanguage(val);
      el["lang-select"].value = val;
      el["mobile-lang-select"].value = val;
      I18n.applyTranslations(val);
      updatePageHeader(state.activeView);
      populateClassDropdowns();
      buildClassProportionInputs();
      updateThresholdReadout(val);
      if (state.visionOutput) renderVisionResults();
      if (state.gravimetricOutput) updateGravimetricAndFlc();
      renderDashboard();
      renderMultiFrameUi();
      updateCalImageStatus(val);
      renderCalibrationLab();
      refreshReceiptSelector();
      if (state.currentReceiptId) {
        renderReceipt(Storage.getSampleById(state.currentReceiptId));
      }
      refreshComparisonSelector();
      if (state.lastComparison) {
        renderComparisonResult();
      }
      renderDatasetManager();
      renderProfilesAndFlcConfig(true);
      renderMonitoring();
      showToast(I18n.t("toastLangSwitched", val));
    };
    el["lang-select"].addEventListener("change", (e) => onLangChange(e.target.value));
    el["mobile-lang-select"].addEventListener("change", (e) => onLangChange(e.target.value));

    // Scanner uploads & actions
    el["scanner-browse-btn"].addEventListener("click", () => el["scanner-file-input"].click());
    el["scanner-upload-zone"].addEventListener("click", (e) => {
      if (!e.target.closest(".thumb-chip")) el["scanner-file-input"].click();
    });
    el["scanner-upload-zone"].addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        el["scanner-file-input"].click();
      }
    });
    el["scanner-file-input"].addEventListener("change", (e) => handleScannerFiles(e.target.files));
    el["scanner-upload-zone"].addEventListener("dragover", (e) => {
      e.preventDefault();
      el["scanner-upload-zone"].classList.add("is-dragover");
    });
    el["scanner-upload-zone"].addEventListener("dragleave", () => {
      el["scanner-upload-zone"].classList.remove("is-dragover");
    });
    el["scanner-upload-zone"].addEventListener("drop", (e) => {
      e.preventDefault();
      el["scanner-upload-zone"].classList.remove("is-dragover");
      handleScannerFiles(e.dataTransfer.files);
    });

    el["scanner-synth-fine-btn"].addEventListener("click", () => loadSyntheticScannerTray("mixed"));
    el["scanner-synth-coarse-btn"].addEventListener("click", () => loadSyntheticScannerTray("coarse"));
    el["scan-auto-id-btn"].addEventListener("click", () => {
      el["scan-sample-id"].value = nextSampleId();
    });

    el["scan-threshold"].addEventListener("input", () => {
      updateThresholdReadout();
      if (state.activeFrameIdx >= 0 && state.uploadedFrames[state.activeFrameIdx]) {
        runScannerVisionPipeline(false);
      }
    });

    el["scan-weight"].addEventListener("input", () => {
      if (state.visionOutput) updateGravimetricAndFlc();
    });
    el["scan-prop-source"].addEventListener("change", () => {
      if (state.visionOutput) updateGravimetricAndFlc();
    });
    el["scan-normalize-props-btn"].addEventListener("click", () => {
      state.classProportions = Calibration.normalizeProportions(state.classProportions);
      buildClassProportionInputs();
      updateGravimetricAndFlc();
    });
    el["scan-recalc-heuristic-btn"].addEventListener("click", () => {
      if (!state.visionOutput) return;
      state.classProportions = Vision.suggestExperimentalClassProportions(state.visionOutput.features);
      el["scan-prop-source"].value = "Experimental Feature Algorithm (Untrained)";
      buildClassProportionInputs();
      updateGravimetricAndFlc();
    });

    el["scanner-form"].addEventListener("submit", (e) => {
      e.preventDefault();
      runScannerVisionPipeline(true);
    });
    el["scan-clear-btn"].addEventListener("click", clearScannerWorkspace);
    el["scan-save-receipt-btn"].addEventListener("click", saveScannedSampleAndOpenReceipt);

    // Multi-frame channels
    ["std", "pol", "nir"].forEach((ch) => {
      document.getElementById(`mf-btn-${ch}`).addEventListener("click", () => {
        document.getElementById(`mf-input-${ch}`).click();
      });
      document.getElementById(`mf-input-${ch}`).addEventListener("change", (e) => {
        const f = e.target.files && e.target.files[0];
        if (f) handleMultiFrameUpload(ch, f);
      });
      document.getElementById(`mf-clear-${ch}`).addEventListener("click", () => {
        state.multiFrames[ch] = null;
        document.getElementById(`mf-input-${ch}`).value = "";
        renderMultiFrameUi();
      });
    });

    // Calibration Lab
    el["cal-upload-btn"].addEventListener("click", () => el["cal-file-input"].click());
    el["cal-file-input"].addEventListener("change", (e) => {
      const f = e.target.files && e.target.files[0];
      if (f) handleCalibrationImage(f);
    });
    el["cal-synth-btn"].addEventListener("click", loadSyntheticCalImage);
    el["cal-auto-id-btn"].addEventListener("click", () => {
      el["cal-ref-id"].value = nextCalId();
    });
    el["cal-form"].addEventListener("submit", handleAddCalibrationSample);
    el["cal-train-btn"].addEventListener("click", handleTrainCalibration);
    el["cal-reset-btn"].addEventListener("click", handleResetCalibration);

    // Receipt
    el["rcpt-select-sample"].addEventListener("change", (e) => {
      const id = e.target.value;
      state.currentReceiptId = id;
      renderReceipt(Storage.getSampleById(id));
    });
    el["rcpt-print-btn"].addEventListener("click", () => window.print());
    el["rcpt-pdf-btn"].addEventListener("click", () => window.print());
    el["rcpt-export-json-btn"].addEventListener("click", exportCurrentReceiptJson);
    el["rcpt-export-html-btn"].addEventListener("click", exportCurrentReceiptHtml);
    el["rcpt-open-verify-btn"].addEventListener("click", () => openVerifyPage(state.currentReceiptId));

    // Comparison
    el["comp-sample-select"].addEventListener("change", (e) => {
      const rec = Storage.getSampleById(e.target.value);
      if (rec && rec.flcResult) {
        el["comp-grower-flc"].value = Number(rec.flcResult.indexPct).toFixed(1);
        el["comp-grower-grade"].value = gradeFromPct(rec.flcResult.indexPct);
      }
    });
    el["comp-form"].addEventListener("submit", handleComparisonSubmit);
    el["comp-attach-btn"].addEventListener("click", attachComparisonToReceipt);

    // Dataset Manager
    el["ds-search-id"].addEventListener("input", renderDatasetManager);
    el["ds-filter-class"].addEventListener("change", renderDatasetManager);
    el["ds-filter-date"].addEventListener("change", renderDatasetManager);
    el["ds-clear-filters-btn"].addEventListener("click", () => {
      el["ds-search-id"].value = "";
      el["ds-filter-class"].value = "";
      el["ds-filter-date"].value = "";
      renderDatasetManager();
    });
    el["ds-export-csv-btn"].addEventListener("click", handleExportCsv);
    el["ds-export-json-btn"].addEventListener("click", handleExportDatasetJson);
    el["ds-import-btn"].addEventListener("click", () => el["ds-import-input"].click());
    el["ds-import-input"].addEventListener("change", handleImportDatasetJson);

    // Profiles & FLC config
    el["prof-active-select"].addEventListener("change", (e) => {
      Storage.setActiveProfileId(e.target.value);
      renderProfilesAndFlcConfig(true);
      showToast(I18n.t("toastProfileUpdated"));
    });
    el["prof-form"].addEventListener("submit", handleCreateProfile);
    el["flc-config-form"].addEventListener("submit", handleSaveFlcConfig);

    // Modal close
    el["modal-close-btn"].addEventListener("click", closeModal);
    el["app-modal"].addEventListener("click", (e) => {
      if (e.target === el["app-modal"]) closeModal();
    });

    // Resize charts
    let resizeTimer = null;
    window.addEventListener("resize", () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        if (state.activeView === "dashboard") renderDashboard();
        if (state.activeView === "calibration") renderCalibrationLab();
        if (state.activeView === "comparison" && state.lastComparison) {
          Charts.drawComparisonChart(el["comp-bar-chart"], state.lastComparison.growerFlc, state.lastComparison.factoryFlc);
        }
      }, 120);
    });
  }

  function switchView(view) {
    if (!VIEW_TITLE_KEYS[view]) return;
    state.activeView = view;

    document.querySelectorAll(".nav-item").forEach((b) => {
      b.classList.toggle("is-active", b.dataset.view === view);
    });
    document.querySelectorAll(".view-section").forEach((s) => {
      s.classList.toggle("is-active", s.id === `view-${view}`);
    });

    updatePageHeader(view);

    if (view === "dashboard") renderDashboard();
    if (view === "calibration") renderCalibrationLab();
    if (view === "receipt") {
      refreshReceiptSelector();
      renderReceipt(Storage.getSampleById(state.currentReceiptId || el["rcpt-select-sample"].value));
    }
    if (view === "comparison") {
      refreshComparisonSelector();
      if (state.lastComparison) {
        Charts.drawComparisonChart(el["comp-bar-chart"], state.lastComparison.growerFlc, state.lastComparison.factoryFlc);
      }
    }
    if (view === "dataset") renderDatasetManager();
  }

  function toggleMobileNav() {
    const open = el["sidebar"].classList.toggle("is-open");
    el["sidebar-backdrop"].classList.toggle("is-open", open);
    el["mobile-nav-toggle"].setAttribute("aria-expanded", String(open));
  }

  function closeMobileNav() {
    el["sidebar"].classList.remove("is-open");
    el["sidebar-backdrop"].classList.remove("is-open");
    el["mobile-nav-toggle"].setAttribute("aria-expanded", "false");
  }

  /* ------------------------------------------------------------
     Dashboard
  ------------------------------------------------------------ */
  function renderDashboard() {
    const userSamples = Storage.getUserSamples();
    const demoSamples = Storage.getDemoSamples();
    const calSamples = Storage.getCalibrationSamples();
    const model = Storage.getCalibrationModel();

    el["dash-user-count"].textContent = fmtInt(userSamples.length);
    el["dash-demo-count-note"].textContent = I18n.t("dashDemoCountNote", { count: demoSamples.length });
    el["dash-cal-count"].textContent = fmtInt(calSamples.length);
    el["dash-class-count"].textContent = fmtInt(Storage.REFERENCE_CLASSES.length);

    if (userSamples.length > 0) {
      const avgWt = userSamples.reduce((a, s) => a + Number(s.sampleWeightG || 0), 0) / userSamples.length;
      el["dash-avg-weight"].textContent = `${fmtNum(avgWt, 1)} ${I18n.t("unitG")}`;
    } else {
      el["dash-avg-weight"].textContent = I18n.t("commonDash");
    }

    el["dash-cal-status"].textContent = I18n.translateModelStatus(model.status || "Uncalibrated");
    el["dash-cal-meta"].textContent = model.sampleCount > 0
      ? I18n.t("dashCalMetaCount", { count: Number(model.sampleCount) })
      : I18n.t("dashCalMetaEmpty");

    // Class-wise mass distribution: real user data if available, otherwise clearly labeled demo preview
    const massTotals = {};
    Storage.REFERENCE_CLASSES.forEach((c) => { massTotals[c] = 0; });
    const sourceRecords = userSamples.length > 0 ? userSamples : demoSamples;
    sourceRecords.forEach((rec) => {
      const masses = rec.gravimetric ? rec.gravimetric.masses : null;
      Storage.REFERENCE_CLASSES.forEach((c) => {
        if (masses && masses[c] !== undefined) {
          massTotals[c] += Number(masses[c]);
        } else if (rec.classProportions && rec.sampleWeightG) {
          massTotals[c] += (Number(rec.sampleWeightG) * Number(rec.classProportions[c] || 0)) / 100;
        }
      });
    });

    if (userSamples.length > 0) {
      el["dash-mass-chart-sub"].textContent = I18n.t("dashMassChartSubUser");
      el["dash-mass-source-tag"].textContent = I18n.t("commonUserData");
      el["dash-mass-source-tag"].className = "tag tag-active";
    } else {
      el["dash-mass-chart-sub"].textContent = I18n.t("dashMassChartSubDemo");
      el["dash-mass-source-tag"].textContent = I18n.t("commonDemoPreview");
      el["dash-mass-source-tag"].className = "tag tag-warning";
    }

    requestAnimationFrame(() => {
      Charts.drawClassMassChart(el["dash-mass-chart"], massTotals);
      Charts.drawActivityChart(el["dash-activity-chart"], userSamples.length ? userSamples : demoSamples);
    });

    // User table
    if (userSamples.length === 0) {
      el["dash-user-empty"].classList.remove("is-hidden");
      el["dash-user-table-wrap"].classList.add("is-hidden");
    } else {
      el["dash-user-empty"].classList.add("is-hidden");
      el["dash-user-table-wrap"].classList.remove("is-hidden");
      el["dash-user-tbody"].innerHTML = "";
      userSamples.slice(0, 8).forEach((s) => {
        const tr = document.createElement("tr");
        const statusLabel = s.flcResult && s.flcResult.confirmed
          ? I18n.t("commonConfigured")
          : I18n.t("commonProvisional");
        const flcText = s.flcResult
          ? `${fmtNum(s.flcResult.indexPct, 1)}% (${statusLabel})`
          : I18n.t("commonProvisional");
        const domClassText = s.dominantClass
          ? I18n.translateClassName(s.dominantClass)
          : I18n.t("commonDash");
        tr.innerHTML = `
          <td><strong>${esc(s.sampleId)}</strong></td>
          <td>${esc(s.growerName)}</td>
          <td>${fmtNum(s.sampleWeightG, 1)} ${esc(I18n.t("unitG"))}</td>
          <td>${esc(domClassText)}</td>
          <td>${esc(flcText)}</td>
          <td>${esc(fmtDate(s.harvestDate))}</td>
          <td>
            <div class="table-actions">
              <button type="button" class="btn btn-secondary btn-sm btn-open-rcpt">${esc(I18n.t("btnReceipt"))}</button>
              <button type="button" class="btn btn-ghost btn-sm btn-open-comp">${esc(I18n.t("btnCompare"))}</button>
            </div>
          </td>
        `;
        tr.querySelector(".btn-open-rcpt").addEventListener("click", () => {
          state.currentReceiptId = s.sampleId;
          switchView("receipt");
        });
        tr.querySelector(".btn-open-comp").addEventListener("click", () => {
          preloadComparison(s);
          switchView("comparison");
        });
        el["dash-user-tbody"].appendChild(tr);
      });
    }

    // Separated Demo table
    el["dash-demo-tbody"].innerHTML = "";
    demoSamples.forEach((d) => {
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td><strong>${esc(d.sampleId)}</strong></td>
        <td>${esc(I18n.translateDemoText(d.growerName))}</td>
        <td>${esc(I18n.translateDemoText(d.gardenLocation))}</td>
        <td>${fmtNum(d.sampleWeightG, 1)} ${esc(I18n.t("unitG"))}</td>
        <td>${esc(I18n.translateClassName(d.dominantClass))}</td>
        <td>${esc(I18n.t("dashDemoProvIndexCell", { pct: fmtNum(d.flcResult.indexPct, 1) }))}</td>
        <td>
          <div class="table-actions">
            <button type="button" class="btn btn-secondary btn-sm btn-demo-rcpt">${esc(I18n.t("btnPreviewReceipt"))}</button>
          </div>
        </td>
      `;
      tr.querySelector(".btn-demo-rcpt").addEventListener("click", () => {
        state.currentReceiptId = d.sampleId;
        switchView("receipt");
      });
      el["dash-demo-tbody"].appendChild(tr);
    });
  }

  /* ------------------------------------------------------------
     Sample Scanner + Multi-Class + Gravimetric + FLC
  ------------------------------------------------------------ */
  async function handleScannerFiles(fileList) {
    if (!fileList || fileList.length === 0) return;
    hideError(el["scanner-error"]);

    const loaded = [];
    for (let i = 0; i < fileList.length; i++) {
      try {
        const res = await Vision.decodeFileToImage(fileList[i]);
        loaded.push(res);
      } catch (err) {
        showError(el["scanner-error"], err.message);
      }
    }

    if (loaded.length > 0) {
      state.uploadedFrames = loaded;
      state.activeFrameIdx = 0;
      renderFrameThumbStrip();
      showToast(I18n.t("toastFramesLoaded", { count: loaded.length }));
    }
  }

  async function loadSyntheticScannerTray(variant) {
    hideError(el["scanner-error"]);
    const dataUrl = Vision.createSyntheticTrayDataUrl(variant);
    const img = await Vision.loadDataUrlToImage(dataUrl);
    state.uploadedFrames = [{
      name: `synthetic-${variant}-tray.png`,
      img,
      dataUrl
    }];
    state.activeFrameIdx = 0;
    renderFrameThumbStrip();
    if (!el["scan-grower"].value.trim()) {
      el["scan-grower"].value = I18n.translateDemoText("B. Kalita (Demo Test)");
    }
    if (!el["scan-location"].value.trim()) {
      el["scan-location"].value = I18n.translateDemoText("Jorhat Block 3, Assam");
    }
    runScannerVisionPipeline(true);
    showToast(I18n.t("toastFramesLoaded", { count: 1 }));
  }

  function renderFrameThumbStrip() {
    const strip = el["scanner-thumbs-strip"];
    if (state.uploadedFrames.length === 0) {
      strip.classList.add("is-hidden");
      el["scanner-upload-prompt"].classList.remove("is-hidden");
      return;
    }

    el["scanner-upload-prompt"].classList.add("is-hidden");
    strip.classList.remove("is-hidden");
    strip.innerHTML = "";

    state.uploadedFrames.forEach((frame, idx) => {
      const chip = document.createElement("button");
      chip.type = "button";
      chip.className = `thumb-chip ${idx === state.activeFrameIdx ? "is-selected" : ""}`;
      chip.title = frame.name;
      chip.innerHTML = `<img src="${frame.dataUrl}" alt="${esc(frame.name)}">`;
      chip.addEventListener("click", (e) => {
        e.stopPropagation();
        state.activeFrameIdx = idx;
        renderFrameThumbStrip();
        runScannerVisionPipeline(true);
      });
      strip.appendChild(chip);
    });
  }

  function renderVisionResults() {
    const visionOut = state.visionOutput;
    if (!visionOut) return;
    const threshold = parseInt(el["scan-threshold"].value, 10) || 22;

    // Render Side-by-Side Images
    el["scan-vision-empty"].classList.add("is-hidden");
    el["scan-vision-results"].classList.remove("is-hidden");
    el["scan-orig-img"].src = visionOut.originalDataUrl;
    el["scan-proc-img"].src = visionOut.processedDataUrl;

    const origCap = el["scan-orig-img"].previousElementSibling;
    if (origCap) {
      origCap.textContent = I18n.t("scanCapOriginal", { res: fmtDigits(visionOut.features.originalResolution) });
    } else if (el["scan-orig-res"]) {
      el["scan-orig-res"].textContent = fmtDigits(visionOut.features.originalResolution);
    }

    const procCap = el["scan-proc-img"].previousElementSibling;
    if (procCap) {
      procCap.textContent = I18n.t("scanCapOverlay", { thresh: fmtInt(threshold) });
    } else if (el["scan-proc-thresh"]) {
      el["scan-proc-thresh"].textContent = fmtInt(threshold);
    }

    // Quality Checks (re-renderable via key/vars with fallback to label/detail)
    el["scan-quality-checks"].innerHTML = visionOut.qualityChecks
      .map((qc) => {
        const label = qc.labelKey && I18n.hasKey(qc.labelKey)
          ? I18n.t(qc.labelKey)
          : qc.label;
        const detail = qc.detailKey && I18n.hasKey(qc.detailKey)
          ? I18n.t(qc.detailKey, qc.detailVars)
          : qc.detail;
        return `<div class="qc-item qc-${qc.status}"><strong>${esc(label)}</strong><span>${esc(detail)}</span></div>`;
      })
      .join("");

    // Extracted Features
    const f = visionOut.features;
    el["scan-rgb-swatch"].style.backgroundColor = `rgb(${f.avgR}, ${f.avgG}, ${f.avgB})`;
    el["scan-avg-rgb"].textContent = `${fmtInt(f.avgR)}, ${fmtInt(f.avgG)}, ${fmtInt(f.avgB)}`;
    el["scan-bright-sat"].textContent = `${fmtNum(f.brightnessPct)}% / ${fmtNum(f.saturationPct)}%`;
    el["scan-regions"].textContent = I18n.t("scanRegionsVal", {
      count: Number(f.regionCount),
      area: Number(f.meanRegionAreaPx)
    });
    el["scan-green-pct"].textContent = `${fmtNum(f.greenPct, 1)}%`;
    el["scan-brown-pct"].textContent = `${fmtNum(f.brownPct, 1)}%`;
    el["scan-bg-pct"].textContent = `${fmtNum(f.backgroundPct, 1)}%`;
  }

  function runScannerVisionPipeline(resetProportions) {
    hideError(el["scanner-error"]);

    if (state.activeFrameIdx < 0 || !state.uploadedFrames[state.activeFrameIdx]) {
      showError(el["scanner-error"], I18n.t("errUploadLeafImage"));
      return;
    }

    const weightVal = parseFloat(el["scan-weight"].value);
    if (!Number.isFinite(weightVal) || weightVal <= 0 || weightVal > 5000) {
      showError(el["scanner-error"], I18n.t("errInvalidWeight"));
      return;
    }

    const threshold = parseInt(el["scan-threshold"].value, 10) || 22;
    const frame = state.uploadedFrames[state.activeFrameIdx];
    const visionOut = Vision.processImage(frame.img, threshold);
    state.visionOutput = visionOut;

    renderVisionResults();

    if (resetProportions) {
      state.classProportions = Vision.suggestExperimentalClassProportions(visionOut.features);
      el["scan-prop-source"].value = "Experimental Feature Algorithm (Untrained)";
      buildClassProportionInputs();
    }

    el["scan-downstream-grid"].classList.remove("is-hidden");
    el["scan-flc-card"].classList.remove("is-hidden");
    updateGravimetricAndFlc();
  }

  function buildClassProportionInputs() {
    const container = el["scan-class-inputs"];
    container.innerHTML = "";
    const lang = Storage.getLanguage();

    Storage.REFERENCE_CLASSES.forEach((cls) => {
      const val = Number(state.classProportions[cls] || 0).toFixed(1);
      const row = document.createElement("div");
      row.className = "class-prop-row";
      row.innerHTML = `
        <span>${esc(I18n.translateClassName(cls, lang))}</span>
        <input type="range" min="0" max="100" step="0.5" value="${val}">
        <input type="number" min="0" max="100" step="0.1" value="${val}">
      `;
      const range = row.querySelector('input[type="range"]');
      const num = row.querySelector('input[type="number"]');

      const syncVal = (raw) => {
        const v = Math.max(0, Math.min(100, parseFloat(raw) || 0));
        state.classProportions[cls] = v;
        range.value = v;
        num.value = v;
        el["scan-prop-source"].value = "Manual Annotation / Visual Correction";
        updateGravimetricAndFlc();
      };

      range.addEventListener("input", (e) => syncVal(e.target.value));
      num.addEventListener("input", (e) => syncVal(e.target.value));
      container.appendChild(row);
    });

    updatePropSumPill();
  }

  function updatePropSumPill() {
    const sum = Storage.REFERENCE_CLASSES.reduce(
      (acc, c) => acc + Number(state.classProportions[c] || 0),
      0
    );
    el["scan-prop-sum"].textContent = I18n.t("scanPropSum", { sum: fmtNum(sum, 1) });
  }

  function updateGravimetricAndFlc() {
    updatePropSumPill();
    const weightVal = parseFloat(el["scan-weight"].value);
    if (!Number.isFinite(weightVal) || weightVal <= 0) return;

    const grav = Calibration.computeGravimetricAllocation(
      weightVal,
      state.classProportions,
      el["scan-prop-source"].value
    );
    state.gravimetricOutput = grav;

    el["grav-mass-tbody"].innerHTML = "";
    Storage.REFERENCE_CLASSES.forEach((cls) => {
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td>${esc(I18n.translateClassName(cls))}</td>
        <td>${fmtNum(grav.proportions[cls], 1)}%</td>
        <td><strong>${fmtNum(grav.masses[cls], 2)} ${esc(I18n.t("unitG"))}</strong></td>
      `;
      el["grav-mass-tbody"].appendChild(tr);
    });

    el["grav-total-mass"].textContent = `${fmtNum(grav.totalEstimatedMassG, 2)} ${I18n.t("unitG")}`;
    el["grav-input-mass"].textContent = `${fmtNum(grav.totalInputMassG, 2)} ${I18n.t("unitG")}`;
    el["grav-balance-error"].textContent = `${fmtNum(grav.massBalanceErrorG, 4)} ${I18n.t("unitG")}`;

    // Show calibration OLS prediction if model exists
    const calModel = Storage.getCalibrationModel();
    if (calModel && calModel.coefficients && state.visionOutput) {
      const predG = Calibration.predictMassWithModel(calModel, state.visionOutput.features);
      if (predG !== null) {
        el["grav-cal-prediction-box"].classList.remove("is-hidden");
        el["grav-cal-prediction"].textContent = `${fmtNum(predG, 2)} ${I18n.t("unitG")} (${calModel.version})`;
      }
    } else {
      el["grav-cal-prediction-box"].classList.add("is-hidden");
    }

    // Evaluate Experimental FLC Engine
    const flcCfg = Storage.getFlcConfig();
    const flc = Calibration.evaluateExperimentalFlc(grav, flcCfg);
    state.flcOutput = flc;

    const protoDisplay = I18n.translateDemoText(flc.protocolName);
    el["flc-status-badge"].textContent = flc.confirmed
      ? I18n.t("flcBadgeConfigured")
      : I18n.t("flcBadgeProvisional");
    el["scan-flc-status-text"].textContent = I18n.translateFlcStatus(flc.status);
    el["scan-flc-protocol"].textContent = I18n.t("scanFlcProtocol", { name: protoDisplay });
    el["scan-flc-value"].textContent = `${fmtNum(flc.indexPct, 1)}%`;
    el["scan-flc-fine-mass"].textContent = I18n.t("scanFlcFineMass", {
      fine: fmtNum(flc.weightedFineMassG, 2),
      total: fmtNum(flc.totalMassG, 2)
    });
    el["scan-flc-formula"].textContent = formatFormulaForDisplay(flc.formula);
    const flcNoteText = flc.confirmed
      ? I18n.t("flcNoteConfigured", { name: protoDisplay })
      : I18n.t("flcNoteProvisional");
    el["scan-flc-methodology"].innerHTML = `<strong>${esc(I18n.t("scanFlcMethodologyLabel"))}</strong> ${esc(flcNoteText)}`;
  }

  function saveScannedSampleAndOpenReceipt() {
    hideError(el["scanner-error"]);
    if (!state.visionOutput || !state.gravimetricOutput || !state.flcOutput) {
      showError(el["scanner-error"], I18n.t("errRunAnalysisFirst"));
      return;
    }

    const sampleId = el["scan-sample-id"].value.trim();
    const growerName = el["scan-grower"].value.trim();
    const gardenLocation = el["scan-location"].value.trim();
    const harvestDate = el["scan-date"].value;
    const weightVal = parseFloat(el["scan-weight"].value);

    if (!sampleId || !growerName || !gardenLocation || !harvestDate) {
      showError(el["scanner-error"], I18n.t("errRequiredSampleFields"));
      return;
    }

    if (Storage.sampleIdExists(sampleId)) {
      showError(el["scanner-error"], I18n.t("errDuplicateSampleId", { id: sampleId }));
      return;
    }

    // Find dominant class
    let dominantClass = Storage.REFERENCE_CLASSES[0];
    let bestPct = -1;
    Storage.REFERENCE_CLASSES.forEach((c) => {
      if (state.gravimetricOutput.proportions[c] > bestPct) {
        bestPct = state.gravimetricOutput.proportions[c];
        dominantClass = c;
      }
    });

    const calModel = Storage.getCalibrationModel();
    const activeProfile = Storage.getRegionalProfiles().find((p) => p.id === Storage.getActiveProfileId());

    const record = {
      sampleId,
      growerName,
      gardenLocation,
      harvestDate,
      sampleWeightG: Number(weightVal.toFixed(2)),
      annotatedClass: el["scan-ref-class"].value,
      dominantClass,
      classProportions: state.gravimetricOutput.proportions,
      gravimetric: state.gravimetricOutput,
      proportionSource: state.gravimetricOutput.proportionSource,
      flcResult: state.flcOutput,
      features: state.visionOutput.features,
      qualityChecks: state.visionOutput.qualityChecks,
      originalImage: state.visionOutput.originalDataUrl,
      processedImage: state.visionOutput.processedDataUrl,
      frameCount: state.uploadedFrames.length,
      modelVersion: "Experimental-HSV-Heuristic-v2",
      calibrationVersion: calModel ? calModel.version : "uncalibrated",
      profileVersion: activeProfile ? `${activeProfile.regionName} (${activeProfile.version})` : "Assam (1.0-draft)",
      notes: el["scan-notes"].value.trim(),
      factoryComparison: null,
      timestamp: new Date().toISOString(),
      isDemo: false
    };

    const res = Storage.saveUserSample(record);
    if (!res.ok) {
      showError(el["scanner-error"], res.error);
      showToast(res.error, true);
      return;
    }

    state.currentReceiptId = record.sampleId;
    el["scan-sample-id"].value = nextSampleId();
    refreshReceiptSelector();
    refreshComparisonSelector();
    showToast(I18n.t("toastSampleSaved", { id: record.sampleId }));
    switchView("receipt");
  }

  function clearScannerWorkspace() {
    state.uploadedFrames = [];
    state.activeFrameIdx = -1;
    state.visionOutput = null;
    state.gravimetricOutput = null;
    state.flcOutput = null;
    el["scanner-file-input"].value = "";
    renderFrameThumbStrip();
    el["scan-vision-results"].classList.add("is-hidden");
    el["scan-vision-empty"].classList.remove("is-hidden");
    el["scan-downstream-grid"].classList.add("is-hidden");
    el["scan-flc-card"].classList.add("is-hidden");
    hideError(el["scanner-error"]);
  }

  /* ------------------------------------------------------------
     Multi-Frame Acquisition
  ------------------------------------------------------------ */
  async function handleMultiFrameUpload(channel, file) {
    try {
      const { img, dataUrl } = await Vision.decodeFileToImage(file);
      const processed = Vision.processImage(img, 22);
      state.multiFrames[channel] = {
        name: file.name,
        dataUrl,
        features: processed.features
      };

      renderMultiFrameUi();
      showToast(I18n.t("toastChannelLoaded", { channel: channel.toUpperCase() }));
    } catch (err) {
      showToast(err.message, true);
    }
  }

  function renderMultiFrameUi() {
    ["std", "pol", "nir"].forEach((ch) => {
      const data = state.multiFrames[ch];
      const imgEl = document.getElementById(`mf-img-${ch}`);
      const phEl = document.getElementById(`mf-ph-${ch}`);
      const tag = document.getElementById(`mf-status-${ch}`);
      const metricsEl = document.getElementById(`mf-metrics-${ch}`);

      if (!data) {
        imgEl.classList.add("is-hidden");
        phEl.classList.remove("is-hidden");
        tag.textContent = I18n.t("commonMissing");
        tag.className = ch === "nir" ? "tag tag-warning" : "tag tag-demo";
        metricsEl.textContent = ch === "nir" ? I18n.t("mfNirMissing") : I18n.t("mfAwaiting");
      } else {
        const f = data.features;
        imgEl.src = data.dataUrl;
        imgEl.classList.remove("is-hidden");
        phEl.classList.add("is-hidden");
        tag.textContent = I18n.t("commonAvailable");
        tag.className = "tag tag-active";
        metricsEl.textContent = I18n.t("mfMetricsLine", {
          rgb: `${fmtInt(f.avgR)}, ${fmtInt(f.avgG)}, ${fmtInt(f.avgB)}`,
          bright: fmtNum(f.brightnessPct),
          green: fmtNum(f.greenPct),
          edge: fmtNum(f.sharpnessScore)
        });
      }
    });

    renderMultiFrameTable();
  }

  function renderMultiFrameTable() {
    const channels = [
      { key: "std", label: I18n.t("mfStdChannelName") },
      { key: "pol", label: I18n.t("mfPolChannelName") },
      { key: "nir", label: I18n.t("mfNirChannelName") }
    ];
    const dash = I18n.t("commonDash");

    el["mf-comparison-tbody"].innerHTML = "";
    channels.forEach((ch) => {
      const data = state.multiFrames[ch.key];
      const tr = document.createElement("tr");
      if (!data) {
        tr.innerHTML = `
          <td><strong>${esc(ch.label)}</strong></td>
          <td><span class="tag ${ch.key === "nir" ? "tag-warning" : "tag-demo"}">${esc(I18n.t("commonMissing"))}</span></td>
          <td>${dash}</td><td>${dash}</td><td>${dash}</td><td>${dash}</td><td>${dash}</td><td>${dash}</td>
        `;
      } else {
        const f = data.features;
        tr.innerHTML = `
          <td><strong>${esc(ch.label)}</strong></td>
          <td><span class="tag tag-active">${esc(I18n.t("commonAvailable"))}</span></td>
          <td>${fmtInt(f.avgR)}, ${fmtInt(f.avgG)}, ${fmtInt(f.avgB)}</td>
          <td>${fmtNum(f.brightnessPct)}%</td>
          <td>${fmtNum(f.saturationPct)}%</td>
          <td>${fmtNum(f.greenPct)}%</td>
          <td>${fmtNum(f.brownPct)}%</td>
          <td>${fmtNum(f.sharpnessScore)}</td>
        `;
      }
      el["mf-comparison-tbody"].appendChild(tr);
    });
  }

  /* ------------------------------------------------------------
     Calibration Laboratory
  ------------------------------------------------------------ */
  async function handleCalibrationImage(file) {
    try {
      const { img, name } = await Vision.decodeFileToImage(file);
      state.calImage = { img, name };
      updateCalImageStatus();
    } catch (err) {
      showToast(err.message, true);
    }
  }

  async function loadSyntheticCalImage() {
    const dataUrl = Vision.createSyntheticTrayDataUrl("mixed");
    const img = await Vision.loadDataUrlToImage(dataUrl);
    state.calImage = { img, name: "synthetic-cal-tray.png" };
    updateCalImageStatus();
  }

  function handleAddCalibrationSample(e) {
    e.preventDefault();
    hideError(el["cal-error"]);

    if (!state.calImage) {
      showError(el["cal-error"], I18n.t("errUploadRefImage"));
      return;
    }

    const refId = el["cal-ref-id"].value.trim();
    const refClass = el["cal-ref-class"].value;
    const actualMassG = parseFloat(el["cal-actual-mass"].value);
    const leafCount = parseInt(el["cal-leaf-count"].value, 10);

    if (!refId || !Number.isFinite(actualMassG) || actualMassG <= 0 || !Number.isFinite(leafCount) || leafCount < 1) {
      showError(el["cal-error"], I18n.t("errInvalidRefFields"));
      return;
    }

    const processed = Vision.processImage(state.calImage.img, 22);
    const sample = {
      refId,
      refClass,
      actualMassG: Number(actualMassG.toFixed(2)),
      leafCount,
      lighting: el["cal-lighting"].value,
      captureMethod: el["cal-method"].value,
      notes: el["cal-notes"].value.trim(),
      features: processed.features,
      thumbnail: processed.originalDataUrl,
      createdAt: new Date().toISOString()
    };

    const res = Storage.saveCalibrationSample(sample);
    if (!res.ok) {
      showError(el["cal-error"], res.error);
      return;
    }

    el["cal-ref-id"].value = nextCalId();
    el["cal-actual-mass"].value = "";
    el["cal-leaf-count"].value = "";
    el["cal-notes"].value = "";
    renderCalibrationLab();
    showToast(I18n.t("toastRefAdded", { id: refId }));
  }

  function handleTrainCalibration() {
    const samples = Storage.getCalibrationSamples();
    const model = Calibration.trainCalibrationModel(samples);
    Storage.saveCalibrationModel(model);
    renderCalibrationLab();
    showToast(I18n.t("toastCalEvaluated", { status: I18n.translateModelStatus(model.status) }));
  }

  function handleResetCalibration() {
    Storage.saveCalibrationModel({
      status: "Uncalibrated",
      isCalibrated: false,
      version: "none",
      sampleCount: Storage.getCalibrationSamples().length,
      modelType: "None",
      modelTypeKey: "calModelNone",
      coefficients: null,
      metrics: null,
      trainedAt: null,
      warning: "Calibration model reset. Train when sufficient reference samples are available.",
      warningKey: "calWarningReset"
    });
    renderCalibrationLab();
    showToast(I18n.t("toastCalReset"));
  }

  function renderCalibrationLab() {
    const samples = Storage.getCalibrationSamples();
    const model = Storage.getCalibrationModel();
    const isCal = Boolean(model.isCalibrated || (model.status && model.status.startsWith("Calibrated")));

    el["cal-model-badge"].textContent = I18n.translateModelStatus(model.status || "Uncalibrated");
    el["cal-model-badge"].className = isCal ? "tag tag-active" : "tag tag-warning";
    el["cal-model-warning-text"].textContent = formatModelWarning(model);

    el["cal-stat-counts"].textContent = `${fmtInt(samples.length)} (${fmtInt(model.trainCount || 0)} / ${fmtInt(model.valCount || 0)})`;
    const m = model.metrics || {};
    el["cal-stat-mae"].textContent =
      m.valMae !== null && m.valMae !== undefined
        ? `${fmtNum(m.valMae)} ${I18n.t("unitG")}`
        : m.trainMae !== null && m.trainMae !== undefined
        ? I18n.t("calStatMaeTrain", { mae: fmtNum(m.trainMae) })
        : I18n.t("commonNA");
    el["cal-stat-r2"].textContent =
      m.valR2 !== null && m.valR2 !== undefined ? fmtNum(m.valR2) : I18n.t("commonNA");

    if (model.coefficients) {
      const c = model.coefficients;
      const terms = Object.keys(c)
        .map((k) => `${k}: ${fmtNum(c[k])}`)
        .join(" | ");
      el["cal-coef-box"].textContent = `${formatModelType(model)} — ${terms}`;
    } else {
      el["cal-coef-box"].textContent = I18n.t("calCoefNotFitted");
    }

    requestAnimationFrame(() => {
      Charts.drawCalibrationScatter(el["cal-scatter-chart"], model.predictions || []);
    });

    // Reference samples table
    if (samples.length === 0) {
      el["cal-table-empty"].classList.remove("is-hidden");
      el["cal-table-wrap"].classList.add("is-hidden");
    } else {
      el["cal-table-empty"].classList.add("is-hidden");
      el["cal-table-wrap"].classList.remove("is-hidden");
      el["cal-samples-tbody"].innerHTML = "";
      const predMap = {};
      (model.predictions || []).forEach((p) => { predMap[p.refId] = p; });

      samples.forEach((s) => {
        const pred = predMap[s.refId];
        const predStr = pred
          ? `${fmtNum(pred.predictedG, 2)} ${I18n.t("unitG")} (${fmtSigned(pred.errorG, 2)} ${I18n.t("unitG")}, ${I18n.translateSplit(pred.split)})`
          : I18n.t("calNotFitted");
        const regText = I18n.t("calRegCount", {
          leaves: Number(s.leafCount),
          regions: Number(s.features.regionCount)
        });
        const tr = document.createElement("tr");
        tr.innerHTML = `
          <td><strong>${esc(s.refId)}</strong></td>
          <td>${esc(I18n.translateClassName(s.refClass))}</td>
          <td>${fmtNum(s.actualMassG, 2)} ${esc(I18n.t("unitG"))}</td>
          <td>${fmtNum(s.features.leafAreaPct, 1)}%</td>
          <td>${fmtNum(s.features.greenPct, 1)}%</td>
          <td>${esc(regText)}</td>
          <td>${esc(predStr)}</td>
          <td><button type="button" class="btn btn-danger btn-sm btn-del-cal">${esc(I18n.t("btnDelete"))}</button></td>
        `;
        tr.querySelector(".btn-del-cal").addEventListener("click", () => {
          Storage.deleteCalibrationSample(s.refId);
          renderCalibrationLab();
          showToast(I18n.t("toastRefDeleted", { id: s.refId }));
        });
        el["cal-samples-tbody"].appendChild(tr);
      });
    }
  }

  /* ------------------------------------------------------------
     Challenge Receipt 2.0 & Real QR Code
  ------------------------------------------------------------ */
  function refreshReceiptSelector() {
    const all = [...Storage.getUserSamples(), ...Storage.getDemoSamples()];
    const sel = el["rcpt-select-sample"];
    sel.innerHTML = "";
    all.forEach((s) => {
      const opt = document.createElement("option");
      opt.value = s.sampleId;
      const growerDisplay = s.isDemo ? I18n.translateDemoText(s.growerName) : s.growerName;
      opt.textContent = I18n.t("rcptOptionFmt", {
        id: s.sampleId,
        grower: growerDisplay,
        weight: fmtNum(s.sampleWeightG, 1),
        demo: s.isDemo ? ` ${I18n.t("commonDemoTag")}` : ""
      });
      sel.appendChild(opt);
    });
    if (state.currentReceiptId && all.some((s) => s.sampleId === state.currentReceiptId)) {
      sel.value = state.currentReceiptId;
    } else if (all.length > 0) {
      state.currentReceiptId = all[0].sampleId;
      sel.value = state.currentReceiptId;
    }
  }

  function buildQrPayload(rec) {
    // Compact scannable payload encoding unique ID, weight, FLC status, and local verifier URL/hint
    const flc = rec.flcResult || { status: "Provisional", indexPct: 0 };
    const statusShort = flc.confirmed ? "CFG" : "PROV";
    const locBase = window.location.protocol.startsWith("http")
      ? `${window.location.href.replace(/[^/]*$/, "")}verify.html?id=${encodeURIComponent(rec.sampleId)}`
      : `verify.html?id=${rec.sampleId}`;
    return `LV2|ID:${rec.sampleId}|WT:${Number(rec.sampleWeightG).toFixed(1)}g|FLC:${Number(flc.indexPct).toFixed(1)}%(${statusShort})|DT:${rec.harvestDate}|URL:${locBase}`;
  }

  function renderReceipt(rec) {
    if (!rec) {
      el["rcpt-empty"].classList.remove("is-hidden");
      el["printable-receipt"].classList.add("is-hidden");
      return;
    }
    el["rcpt-empty"].classList.add("is-hidden");
    el["printable-receipt"].classList.remove("is-hidden");

    el["rcpt-id"].textContent = rec.sampleId;
    el["rcpt-ts"].textContent = I18n.formatDateTime(rec.timestamp);
    el["rcpt-grower"].textContent = rec.isDemo ? I18n.translateDemoText(rec.growerName) : rec.growerName;
    el["rcpt-location"].textContent = rec.isDemo ? I18n.translateDemoText(rec.gardenLocation) : rec.gardenLocation;
    el["rcpt-date"].textContent = fmtDate(rec.harvestDate);
    el["rcpt-weight"].textContent = `${fmtNum(rec.sampleWeightG, 2)} ${I18n.t("unitG")}`;
    el["rcpt-model-ver"].textContent = I18n.t("rcptModelVerFmt", {
      model: rec.modelVersion || "Experimental-HSV",
      cal: rec.calibrationVersion || "uncalibrated"
    });

    const f = rec.features || {};
    el["rcpt-rgb"].textContent = `${fmtInt(f.avgR ?? 0)}, ${fmtInt(f.avgG ?? 0)}, ${fmtInt(f.avgB ?? 0)}`;
    el["rcpt-bright-sat"].textContent = `${fmtNum(f.brightnessPct ?? 0)}% / ${fmtNum(f.saturationPct ?? 0)}%`;
    el["rcpt-pcts"].textContent = `${fmtNum(f.greenPct ?? 0)}% / ${fmtNum(f.brownPct ?? 0)}% / ${fmtNum(f.backgroundPct ?? 0)}%`;

    // Class-wise mass table
    const grav = rec.gravimetric || Calibration.computeGravimetricAllocation(rec.sampleWeightG, rec.classProportions || {}, rec.proportionSource);
    el["rcpt-mass-tbody"].innerHTML = "";
    Storage.REFERENCE_CLASSES.forEach((cls) => {
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td>${esc(I18n.translateClassName(cls))}</td>
        <td>${fmtNum(grav.proportions[cls], 1)}%</td>
        <td><strong>${fmtNum(grav.masses[cls], 2)} ${esc(I18n.t("unitG"))}</strong></td>
      `;
      el["rcpt-mass-tbody"].appendChild(tr);
    });

    const flc = rec.flcResult || { status: "Provisional", indexPct: 0, formula: "N/A" };
    el["rcpt-flc-status"].textContent = I18n.translateFlcStatus(flc.status || "Provisional");
    el["rcpt-flc-index"].textContent = `${fmtNum(flc.indexPct, 1)}%`;
    const rawSrc = rec.proportionSource || "Experimental Heuristic";
    const srcByMap = I18n.translatePropSource(rawSrc);
    const srcDisplay = srcByMap !== rawSrc ? srcByMap : I18n.translateDemoText(rawSrc);
    const formulaDisplay = formatFormulaForDisplay(flc.formula || "");
    el["rcpt-methodology"].textContent = formulaDisplay ? `${srcDisplay} | ${formulaDisplay}` : srcDisplay;

    // Images
    const fallbackImg = Vision.createSyntheticTrayDataUrl("mixed");
    el["rcpt-orig-img"].src = rec.originalImage || fallbackImg;
    el["rcpt-proc-img"].src = rec.processedImage || rec.originalImage || fallbackImg;

    // Real scannable QR code
    const qrPayload = buildQrPayload(rec);
    el["rcpt-qr-svg"].innerHTML = QR.toSvg(qrPayload, "#000000", 4);

    // Attached Factory Comparison
    if (rec.factoryComparison) {
      const fc = rec.factoryComparison;
      el["rcpt-factory-section"].classList.remove("is-hidden");
      el["rcpt-comp-factory-info"].textContent = `${fc.factoryName || I18n.translateDemoText("Manual Entry")} (${fmtDate(fc.assessmentDate)})`;
      el["rcpt-comp-values"].textContent = I18n.t("rcptCompValuesFmt", {
        grower: fmtNum(fc.growerFlc, 1),
        gGrade: I18n.translateGrade(fc.growerGrade),
        factory: fmtNum(fc.factoryFlc, 1),
        fGrade: I18n.translateGrade(fc.factoryGrade)
      });
      el["rcpt-comp-diff"].textContent = `${fmtSigned(fc.signedDiff, 1)} ${I18n.t("unitPp")} (${I18n.translateGrade(fc.gradeAgreement)})`;
    } else {
      el["rcpt-factory-section"].classList.add("is-hidden");
    }
  }

  function openVerifyPage(sampleId) {
    const target = sampleId ? `verify.html?id=${encodeURIComponent(sampleId)}` : "verify.html";
    window.open(target, "_blank", "noopener");
  }

  function exportCurrentReceiptJson() {
    const rec = Storage.getSampleById(state.currentReceiptId);
    if (!rec) return;
    downloadTextFile(
      `LeafVerity_Receipt_${safeFileName(rec.sampleId)}.json`,
      JSON.stringify(rec, null, 2),
      "application/json;charset=utf-8"
    );
    showToast(I18n.t("toastReceiptJsonExported"));
  }

  function exportCurrentReceiptHtml() {
    const rec = Storage.getSampleById(state.currentReceiptId);
    if (!rec) return;
    const activeLang = I18n.getLang();
    const qrSvg = QR.toSvg(buildQrPayload(rec), "#000000", 4);
    const receiptNode = el["printable-receipt"].cloneNode(true);
    const qrHolder = receiptNode.querySelector("#rcpt-qr-svg");
    if (qrHolder) qrHolder.innerHTML = qrSvg;

    const docHtml = `<!DOCTYPE html>
<html lang="${esc(activeLang)}">
<head>
<meta charset="UTF-8">
<title>${esc(I18n.t("rcptExportTitle", { id: rec.sampleId }))}</title>
<style>
  body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Noto Sans Bengali", sans-serif; background:#f6f3ea; margin:24px; color:#18231d; }
  .receipt-paper { max-width:860px; margin:0 auto; background:#fff; border:1px solid #dce2d9; border-top:6px solid #1b4332; border-radius:14px; padding:24px; }
  .receipt-header { display:flex; justify-content:space-between; border-bottom:2px solid #ebe6d7; padding-bottom:14px; }
  .receipt-brand { display:flex; gap:12px; align-items:center; }
  .receipt-logo-mark { width:44px; height:44px; border-radius:10px; background:#1b4332; color:#fff; display:flex; align-items:center; justify-content:center; }
  .receipt-brand-name { font-size:20px; font-weight:800; color:#143326; }
  .receipt-brand-sub { font-size:12px; color:#617068; }
  .receipt-id-block { text-align:right; }
  .receipt-grid-2 { display:grid; grid-template-columns:1fr 1fr; gap:20px; padding:16px 0; }
  .receipt-block-title { font-size:12px; text-transform:uppercase; color:#2d6a4f; margin:0 0 8px; }
  .receipt-dl div { display:flex; justify-content:space-between; border-bottom:1px dashed #dce2d9; padding:4px 0; font-size:13px; }
  .rcpt-mini-table { width:100%; border-collapse:collapse; font-size:12px; }
  .rcpt-mini-table th, .rcpt-mini-table td { padding:5px; border-bottom:1px solid #dce2d9; text-align:left; }
  .receipt-flc-summary { background:#f2f8f4; border:1px solid #bdd7c8; padding:10px; border-radius:8px; font-size:12px; }
  .receipt-flc-summary div { display:flex; justify-content:space-between; margin:3px 0; }
  .receipt-images-row { display:grid; grid-template-columns:1fr 1fr 200px; gap:14px; padding-top:12px; border-top:1px solid #dce2d9; }
  .receipt-img-card, .receipt-qr-box { border:1px solid #dce2d9; padding:8px; border-radius:8px; text-align:center; background:#fcfbf7; }
  .receipt-img-card img { max-width:100%; max-height:140px; }
  .qr-svg-wrap { width:124px; height:124px; margin:0 auto; }
  .qr-caption { font-size:11px; color:#617068; margin-top:6px; }
  .receipt-factory-box { margin-top:14px; padding:10px; background:#fbf4e2; border:1px solid #e7d19d; border-radius:8px; font-size:12px; }
  .rcpt-comp-grid { display:grid; grid-template-columns:1fr 1fr 1fr; gap:10px; }
  .receipt-disclaimer { margin-top:14px; padding:10px; background:#fef3e2; border:1px solid #f0d2a8; border-radius:8px; font-size:12px; color:#6b3d07; }
  .is-hidden { display:none; }
  @media print { body { background:#fff; margin:0; } }
</style>
</head>
<body>${receiptNode.outerHTML}</body>
</html>`;

    downloadTextFile(
      `LeafVerity_Receipt_${safeFileName(rec.sampleId)}.html`,
      docHtml,
      "text/html;charset=utf-8"
    );
    showToast(I18n.t("toastReceiptHtmlExported"));
  }

  /* ------------------------------------------------------------
     Factory Comparison Module
  ------------------------------------------------------------ */
  function refreshComparisonSelector() {
    const all = [...Storage.getUserSamples(), ...Storage.getDemoSamples()];
    const sel = el["comp-sample-select"];
    const prev = sel.value;
    sel.innerHTML = `<option value="">${esc(I18n.t("compManualOption"))}</option>`;
    all.forEach((s) => {
      const opt = document.createElement("option");
      opt.value = s.sampleId;
      const growerDisplay = s.isDemo ? I18n.translateDemoText(s.growerName) : s.growerName;
      opt.textContent = `${s.sampleId} — ${growerDisplay} (${fmtNum(s.flcResult ? s.flcResult.indexPct : 0, 1)}%)`;
      sel.appendChild(opt);
    });
    if (prev && all.some((s) => s.sampleId === prev)) sel.value = prev;
  }

  function preloadComparison(rec) {
    refreshComparisonSelector();
    el["comp-sample-select"].value = rec.sampleId;
    if (rec.flcResult) {
      el["comp-grower-flc"].value = Number(rec.flcResult.indexPct).toFixed(1);
      el["comp-grower-grade"].value = gradeFromPct(rec.flcResult.indexPct);
    }
  }

  function gradeFromPct(pct) {
    if (pct >= 65) return "Fine (A)";
    if (pct >= 45) return "Standard (B)";
    return "Coarse (C)";
  }

  function getComparisonStatusText(absDiff) {
    const diffStr = fmtNum(absDiff, 1);
    if (absDiff > 6) return I18n.t("compStatusNotable", { diff: diffStr });
    if (absDiff > 2) return I18n.t("compStatusModerate", { diff: diffStr });
    return I18n.t("compStatusWithin", { diff: diffStr });
  }

  function renderComparisonResult() {
    const comp = state.lastComparison;
    if (!comp) return;

    el["comp-empty"].classList.add("is-hidden");
    el["comp-output"].classList.remove("is-hidden");

    const pp = I18n.t("unitPp");
    el["comp-res-signed"].textContent = `${fmtSigned(comp.signedDiff, 1)} ${pp}`;
    el["comp-res-abs"].textContent = `${fmtNum(comp.absDiff, 1)} ${pp}`;
    el["comp-res-agree"].textContent = I18n.translateGrade(comp.gradeAgreement);
    el["comp-res-status"].textContent = getComparisonStatusText(comp.absDiff);

    const selectedSample = el["comp-sample-select"].value
      ? Storage.getSampleById(el["comp-sample-select"].value)
      : null;
    el["comp-attach-btn"].classList.toggle("is-hidden", !selectedSample || selectedSample.isDemo);

    requestAnimationFrame(() => {
      Charts.drawComparisonChart(el["comp-bar-chart"], comp.growerFlc, comp.factoryFlc);
    });
  }

  function handleComparisonSubmit(e) {
    e.preventDefault();
    hideError(el["comp-error"]);

    const growerFlc = parseFloat(el["comp-grower-flc"].value);
    const factoryFlc = parseFloat(el["comp-factory-flc"].value);
    const date = el["comp-date"].value;

    if (!Number.isFinite(growerFlc) || growerFlc < 0 || growerFlc > 100) {
      showError(el["comp-error"], I18n.t("errGrowerFlcRange"));
      return;
    }
    if (!Number.isFinite(factoryFlc) || factoryFlc < 0 || factoryFlc > 100) {
      showError(el["comp-error"], I18n.t("errFactoryFlcRange"));
      return;
    }
    if (!date) {
      showError(el["comp-error"], I18n.t("errSelectDate"));
      return;
    }

    const growerGrade = el["comp-grower-grade"].value;
    const factoryGrade = el["comp-factory-grade"].value;
    const signedDiff = Number((growerFlc - factoryFlc).toFixed(1));
    const absDiff = Number(Math.abs(signedDiff).toFixed(1));
    const gradeAgreement = growerGrade === factoryGrade ? "Grade Match" : "Grade Difference";
    const statusText = getComparisonStatusText(absDiff);

    state.lastComparison = {
      sampleId: el["comp-sample-select"].value || null,
      growerFlc,
      factoryFlc,
      growerGrade,
      factoryGrade,
      signedDiff,
      absDiff,
      gradeAgreement,
      statusText,
      assessmentDate: date,
      factoryName: el["comp-factory-name"].value.trim()
    };

    renderComparisonResult();
  }

  function attachComparisonToReceipt() {
    if (!state.lastComparison || !state.lastComparison.sampleId) return;
    const res = Storage.updateUserSample(state.lastComparison.sampleId, (rec) => ({
      ...rec,
      factoryComparison: state.lastComparison
    }));
    if (!res.ok) {
      showToast(res.error, true);
      return;
    }
    state.currentReceiptId = state.lastComparison.sampleId;
    showToast(I18n.t("toastCompAttached"));
    switchView("receipt");
  }

  /* ------------------------------------------------------------
     Dataset Manager + Modals
  ------------------------------------------------------------ */
  function renderDatasetManager() {
    const query = el["ds-search-id"].value.trim().toLowerCase();
    const clsFilter = el["ds-filter-class"].value;
    const dateFilter = el["ds-filter-date"].value;

    const filtered = Storage.getUserSamples().filter((s) => {
      const matchQuery =
        !query ||
        s.sampleId.toLowerCase().includes(query) ||
        s.growerName.toLowerCase().includes(query);
      const matchClass = !clsFilter || s.dominantClass === clsFilter || s.annotatedClass === clsFilter;
      const matchDate = !dateFilter || s.harvestDate === dateFilter;
      return matchQuery && matchClass && matchDate;
    });

    if (filtered.length === 0) {
      el["ds-empty"].classList.remove("is-hidden");
      el["ds-table-wrap"].classList.add("is-hidden");
      return;
    }

    el["ds-empty"].classList.add("is-hidden");
    el["ds-table-wrap"].classList.remove("is-hidden");
    el["ds-tbody"].innerHTML = "";

    filtered.forEach((s) => {
      const tr = document.createElement("tr");
      const domClassText = s.dominantClass
        ? I18n.translateClassName(s.dominantClass)
        : I18n.t("commonDash");
      tr.innerHTML = `
        <td><strong>${esc(s.sampleId)}</strong></td>
        <td>${esc(s.growerName)}</td>
        <td>${esc(fmtDate(s.harvestDate))}</td>
        <td>${fmtNum(s.sampleWeightG, 1)} ${esc(I18n.t("unitG"))}</td>
        <td>${esc(domClassText)}</td>
        <td>${s.flcResult ? `${fmtNum(s.flcResult.indexPct, 1)}%` : esc(I18n.t("commonDash"))}</td>
        <td>
          <div class="table-actions">
            <button type="button" class="btn btn-secondary btn-sm btn-ds-view">${esc(I18n.t("btnDetails"))}</button>
            <button type="button" class="btn btn-ghost btn-sm btn-ds-edit">${esc(I18n.t("btnEdit"))}</button>
            <button type="button" class="btn btn-ghost btn-sm btn-ds-rcpt">${esc(I18n.t("btnReceipt"))}</button>
            <button type="button" class="btn btn-danger btn-sm btn-ds-del">${esc(I18n.t("btnDelete"))}</button>
          </div>
        </td>
      `;

      tr.querySelector(".btn-ds-view").addEventListener("click", () => openSampleDetailsModal(s));
      tr.querySelector(".btn-ds-edit").addEventListener("click", () => openEditAnnotationsModal(s));
      tr.querySelector(".btn-ds-rcpt").addEventListener("click", () => {
        state.currentReceiptId = s.sampleId;
        switchView("receipt");
      });
      tr.querySelector(".btn-ds-del").addEventListener("click", () => openDeleteConfirmModal(s));

      el["ds-tbody"].appendChild(tr);
    });
  }

  function openSampleDetailsModal(s) {
    const f = s.features || {};
    const grav = s.gravimetric || Calibration.computeGravimetricAllocation(s.sampleWeightG, s.classProportions || {}, s.proportionSource);
    const propSrcText = s.proportionSource ? I18n.translatePropSource(s.proportionSource) : I18n.t("commonDash");
    const body = `
      <dl class="receipt-dl">
        <div><dt>${esc(I18n.t("lblSampleId"))}</dt><dd>${esc(s.sampleId)}</dd></div>
        <div><dt>${esc(I18n.t("modalLblGrowerLoc"))}</dt><dd>${esc(s.growerName)} (${esc(s.gardenLocation)})</dd></div>
        <div><dt>${esc(I18n.t("modalLblDateWeight"))}</dt><dd>${esc(fmtDate(s.harvestDate))} • ${fmtNum(s.sampleWeightG, 2)} ${esc(I18n.t("unitG"))}</dd></div>
        <div><dt>${esc(I18n.t("modalLblPropSource"))}</dt><dd>${esc(propSrcText)}</dd></div>
        <div><dt>${esc(I18n.t("modalLblFeatures"))}</dt><dd>${fmtInt(f.avgR)}/${fmtInt(f.avgG)}/${fmtInt(f.avgB)} • ${fmtNum(f.greenPct)}% / ${fmtNum(f.brownPct)}% / ${fmtNum(f.backgroundPct)}%</dd></div>
        <div><dt>${esc(I18n.t("modalLblNotes"))}</dt><dd>${esc(s.notes || I18n.t("commonNone"))}</dd></div>
      </dl>
      <h3 class="sub-heading">${esc(I18n.t("rcptClassMass"))}</h3>
      <table class="rcpt-mini-table">
        <thead><tr><th>${esc(I18n.t("rcptThClass"))}</th><th>${esc(I18n.t("rcptThPct"))}</th><th>${esc(I18n.t("rcptThMassG"))}</th></tr></thead>
        <tbody>
          ${Storage.REFERENCE_CLASSES.map(
            (c) => `<tr><td>${esc(I18n.translateClassName(c))}</td><td>${fmtNum(grav.proportions[c], 1)}%</td><td>${fmtNum(grav.masses[c], 2)} ${esc(I18n.t("unitG"))}</td></tr>`
          ).join("")}
        </tbody>
      </table>
    `;
    openModal(I18n.t("modalDetailsTitle", { id: s.sampleId }), body, [
      { label: I18n.t("btnClose"), cls: "btn-secondary", onClick: closeModal }
    ]);
  }

  function openEditAnnotationsModal(s) {
    const props = s.classProportions || {};
    const body = `
      <div class="form-group" style="margin-bottom:0.75rem;">
        <label for="edit-notes">${esc(I18n.t("modalLblNotes"))}</label>
        <input type="text" id="edit-notes" value="${esc(s.notes || "")}">
      </div>
      <div class="form-group" style="margin-bottom:0.75rem;">
        <label for="edit-annotated-cls">${esc(I18n.t("modalLblAnnotatedPrimary"))}</label>
        <select id="edit-annotated-cls">
          ${Storage.REFERENCE_CLASSES.map(
            (c) => `<option value="${esc(c)}" ${s.annotatedClass === c ? "selected" : ""}>${esc(I18n.translateClassName(c))}</option>`
          ).join("")}
        </select>
      </div>
      <h3 class="sub-heading">${esc(I18n.t("modalLblManualProps"))}</h3>
      <div class="form-grid">
        ${Storage.REFERENCE_CLASSES.map(
          (c, i) => `
          <div class="form-group">
            <label for="edit-prop-${i}">${esc(I18n.t("modalClassPctFmt", { cls: I18n.translateClassName(c) }))}</label>
            <input type="number" id="edit-prop-${i}" min="0" max="100" step="0.1" value="${Number(props[c] || 0).toFixed(1)}">
          </div>`
        ).join("")}
      </div>
    `;

    openModal(I18n.t("modalEditTitle", { id: s.sampleId }), body, [
      { label: I18n.t("btnCancel"), cls: "btn-ghost", onClick: closeModal },
      {
        label: I18n.t("btnSaveChanges"),
        cls: "btn-primary",
        onClick: () => {
          const newProps = {};
          Storage.REFERENCE_CLASSES.forEach((c, i) => {
            newProps[c] = Math.max(0, parseFloat(document.getElementById(`edit-prop-${i}`).value) || 0);
          });
          const grav = Calibration.computeGravimetricAllocation(
            s.sampleWeightG,
            newProps,
            "Manual Annotation / Visual Correction"
          );
          const flc = Calibration.evaluateExperimentalFlc(grav, Storage.getFlcConfig());
          let dom = Storage.REFERENCE_CLASSES[0];
          let maxP = -1;
          Storage.REFERENCE_CLASSES.forEach((c) => {
            if (grav.proportions[c] > maxP) { maxP = grav.proportions[c]; dom = c; }
          });

          const res = Storage.updateUserSample(s.sampleId, (prev) => ({
            ...prev,
            notes: document.getElementById("edit-notes").value.trim(),
            annotatedClass: document.getElementById("edit-annotated-cls").value,
            dominantClass: dom,
            classProportions: grav.proportions,
            gravimetric: grav,
            proportionSource: grav.proportionSource,
            flcResult: flc
          }));

          if (!res.ok) {
            showToast(res.error, true);
            return;
          }
          closeModal();
          renderDatasetManager();
          renderDashboard();
          showToast(I18n.t("toastAnnotationsUpdated", { id: s.sampleId }));
        }
      }
    ]);
  }

  function openDeleteConfirmModal(s) {
    const confirmHtml = esc(
      I18n.t("modalDeleteConfirmText", { id: "__LV_ID__", grower: "__LV_GROWER__" })
    )
      .replace("__LV_ID__", `<strong>${esc(s.sampleId)}</strong>`)
      .replace("__LV_GROWER__", esc(s.growerName));
    openModal(
      I18n.t("modalDeleteTitle"),
      `<p>${confirmHtml}</p>`,
      [
        { label: I18n.t("btnCancel"), cls: "btn-ghost", onClick: closeModal },
        {
          label: I18n.t("btnDeleteRecord"),
          cls: "btn-danger",
          onClick: () => {
            Storage.deleteUserSample(s.sampleId);
            closeModal();
            renderDatasetManager();
            renderDashboard();
            refreshReceiptSelector();
            refreshComparisonSelector();
            showToast(I18n.t("toastSampleDeleted", { id: s.sampleId }));
          }
        }
      ]
    );
  }

  function handleExportCsv() {
    const samples = Storage.getUserSamples();
    if (samples.length === 0) {
      showToast(I18n.t("toastNoCsvSamples"), true);
      return;
    }
    downloadTextFile(
      `LeafVerity_Dataset_${new Date().toISOString().slice(0, 10)}.csv`,
      Storage.exportDatasetCsv(),
      "text/csv;charset=utf-8"
    );
    showToast(I18n.t("toastCsvExported"));
  }

  function handleExportDatasetJson() {
    downloadTextFile(
      `LeafVerity_Dataset_${new Date().toISOString().slice(0, 10)}.json`,
      Storage.exportDatasetJson(),
      "application/json;charset=utf-8"
    );
    showToast(I18n.t("toastDatasetJsonExported"));
  }

  function handleImportDatasetJson(e) {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const res = Storage.importDatasetJson(ev.target.result);
      e.target.value = "";
      if (!res.ok) {
        showToast(res.error, true);
        return;
      }
      renderDatasetManager();
      renderDashboard();
      refreshReceiptSelector();
      refreshComparisonSelector();
      showToast(
        res.skipped
          ? I18n.t("toastImportedSkipped", { added: Number(res.added), skipped: Number(res.skipped) })
          : I18n.t("toastImported", { added: Number(res.added) })
      );
    };
    reader.onerror = () => showToast(I18n.t("toastImportReadFailed"), true);
    reader.readAsText(file);
  }

  /* ------------------------------------------------------------
     Regional Profiles & FLC Reference Config
  ------------------------------------------------------------ */
  function renderProfilesAndFlcConfig(preserveFormInputs = false) {
    const profiles = Storage.getRegionalProfiles();
    const activeId = Storage.getActiveProfileId();
    const sel = el["prof-active-select"];
    sel.innerHTML = "";
    profiles.forEach((p) => {
      const opt = document.createElement("option");
      opt.value = p.id;
      opt.textContent = `${I18n.translateDemoText(p.regionName)} (v${p.version})`;
      sel.appendChild(opt);
    });
    sel.value = profiles.some((p) => p.id === activeId) ? activeId : profiles[0].id;

    const active = profiles.find((p) => p.id === sel.value) || profiles[0];
    const regionDisplay = I18n.translateDemoText(active.regionName);
    el["sidebar-active-profile"].textContent = I18n.t("sidebarActiveRegion", { region: regionDisplay });
    el["prof-active-details"].innerHTML = `
      <div><strong>${esc(I18n.t("profLblRegion"))}</strong> ${esc(regionDisplay)} (${esc(I18n.t("profLblVersion"))} ${esc(active.version)})</div>
      <div><strong>${esc(I18n.t("profLblRefProc"))}</strong> ${esc(I18n.translateDemoText(active.referenceProcedure))}</div>
      <div><strong>${esc(I18n.t("profLblClassMap"))}</strong> ${esc(I18n.translateDemoText(active.classMapping))}</div>
      <div><strong>${esc(I18n.t("profLblParams"))}</strong> ${esc(I18n.translateDemoText(active.assessmentParams))}</div>
      <div><strong>${esc(I18n.t("profLblBenchInfo"))}</strong> ${esc(I18n.translateDemoText(active.benchmarkInfo))} ${active.benchmarkSource ? `<em>(${esc(I18n.t("profLblSource"))} ${esc(active.benchmarkSource)})</em>` : ""}</div>
    `;

    // FLC Config
    const cfg = Storage.getFlcConfig();
    if (!preserveFormInputs) {
      el["cfg-protocol-name"].value = cfg.protocolName || "";
      el["cfg-confirmed-select"].value = String(Boolean(cfg.confirmed));
      el["cfg-confirmed-date"].value = cfg.confirmedDate || "";
      el["cfg-notes"].value = cfg.notes || "";
    }
    el["cfg-flc-badge"].textContent = cfg.confirmed
      ? I18n.t("flcBadgeConfigured")
      : I18n.t("flcBadgeProvisional");

    const wBox = el["cfg-class-weights"];
    const prevWeights = {};
    if (preserveFormInputs) {
      Storage.REFERENCE_CLASSES.forEach((cls, idx) => {
        const existing = document.getElementById(`cfg-w-${idx}`);
        if (existing) prevWeights[cls] = existing.value;
      });
    }
    wBox.innerHTML = "";
    Storage.REFERENCE_CLASSES.forEach((cls, idx) => {
      const wVal = preserveFormInputs && prevWeights[cls] !== undefined
        ? prevWeights[cls]
        : (cfg.includedClasses && cfg.includedClasses[cls] !== undefined ? cfg.includedClasses[cls] : 0);
      const div = document.createElement("div");
      div.className = "form-group";
      div.innerHTML = `
        <label for="cfg-w-${idx}">${esc(I18n.t("cfgClassWeightFmt", { cls: I18n.translateClassName(cls) }))}</label>
        <input type="number" id="cfg-w-${idx}" min="0" max="1" step="0.1" value="${esc(wVal)}">
      `;
      wBox.appendChild(div);
    });
  }

  function handleCreateProfile(e) {
    e.preventDefault();
    hideError(el["prof-error"]);
    const name = el["prof-name"].value.trim();
    const version = el["prof-version"].value.trim();
    if (!name || !version) {
      showError(el["prof-error"], I18n.t("errProfileRequired"));
      return;
    }

    const profiles = Storage.getRegionalProfiles();
    const newProf = {
      id: `profile-${Date.now()}`,
      regionName: name,
      version,
      referenceProcedure: el["prof-proc"].value.trim() || "Custom regional draft procedure",
      classMapping: el["prof-mapping"].value.trim() || "Standard 5-class gravimetric schema",
      assessmentParams: el["prof-params"].value.trim() || "Manual sample tray mass entry",
      benchmarkInfo: el["prof-bench-info"].value.trim() || "No manual benchmark entered.",
      benchmarkSource: el["prof-bench-src"].value.trim(),
      benchmarkDate: ""
    };

    profiles.push(newProf);
    Storage.saveRegionalProfiles(profiles);
    Storage.setActiveProfileId(newProf.id);
    el["prof-form"].reset();
    el["prof-version"].value = "1.0-draft";
    renderProfilesAndFlcConfig(true);
    showToast(I18n.t("toastProfileCreated", { name }));
  }

  function handleSaveFlcConfig(e) {
    e.preventDefault();
    const weights = {};
    Storage.REFERENCE_CLASSES.forEach((cls, idx) => {
      const raw = parseFloat(document.getElementById(`cfg-w-${idx}`).value);
      weights[cls] = Number.isFinite(raw) ? Math.max(0, Math.min(1, raw)) : 0;
    });

    const cfg = {
      confirmed: el["cfg-confirmed-select"].value === "true",
      protocolName: el["cfg-protocol-name"].value.trim() || "Pending Tocklai Consultation",
      confirmedDate: el["cfg-confirmed-date"].value,
      includedClasses: weights,
      notes: el["cfg-notes"].value.trim()
    };

    Storage.saveFlcConfig(cfg);
    renderProfilesAndFlcConfig();
    if (state.gravimetricOutput) updateGravimetricAndFlc();
    showToast(I18n.t("toastFlcConfigSaved"));
  }

  /* ------------------------------------------------------------
     Technical Monitoring
  ------------------------------------------------------------ */
  function renderMonitoring() {
    const model = Storage.getCalibrationModel();
    const modelStatusLabel = I18n.translateModelStatus(model.status || "Uncalibrated");
    const components = [
      {
        name: I18n.t("monCard1Title"),
        status: "PROTOTYPE",
        detail: I18n.t("monCard1Desc")
      },
      {
        name: I18n.t("monCard2Title"),
        status: "EXPERIMENTAL",
        detail: I18n.t("monCard2Desc")
      },
      {
        name: I18n.t("monCard3Title"),
        status: "PROTOTYPE",
        detail: I18n.t("monCard3Desc")
      },
      {
        name: I18n.t("monCard4Title"),
        status: "EXPERIMENTAL",
        detail: I18n.t("monCard4Desc", { status: modelStatusLabel })
      },
      {
        name: I18n.t("monCard5Title"),
        status: "PROTOTYPE",
        detail: I18n.t("monCard5Desc")
      },
      {
        name: I18n.t("monCard6Title"),
        status: "EXPERIMENTAL",
        detail: I18n.t("monCard6Desc")
      },
      {
        name: I18n.t("monCard7Title"),
        status: "PROTOTYPE",
        detail: I18n.t("monCard7Desc")
      },
      {
        name: I18n.t("monCard8Title"),
        status: "PROTOTYPE",
        detail: I18n.t("monCard8Desc")
      },
      {
        name: I18n.t("monCard9Title"),
        status: "NOT_IMPLEMENTED",
        detail: I18n.t("monCard9Desc")
      },
      {
        name: I18n.t("monCard10Title"),
        status: "DESIGNED",
        detail: I18n.t("monCard10Desc")
      }
    ];

    el["monitoring-grid"].innerHTML = components
      .map(
        (c) => `
      <div class="monitor-card">
        <span class="status-pill st-${c.status}">${esc(I18n.translateMonitorStatus(c.status))}</span>
        <h3>${esc(c.name)}</h3>
        <p>${esc(c.detail)}</p>
      </div>`
      )
      .join("");
  }

  /* ------------------------------------------------------------
     Modal, Toast & File Helpers
  ------------------------------------------------------------ */
  function openModal(title, bodyHtml, actions) {
    el["modal-title"].textContent = title;
    el["modal-body"].innerHTML = bodyHtml;
    el["modal-footer"].innerHTML = "";
    actions.forEach((act) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `btn ${act.cls}`;
      btn.textContent = act.label;
      btn.addEventListener("click", act.onClick);
      el["modal-footer"].appendChild(btn);
    });
    el["app-modal"].classList.remove("is-hidden");
  }

  function closeModal() {
    el["app-modal"].classList.add("is-hidden");
  }

  function showToast(message, isError = false) {
    const t = document.createElement("div");
    t.className = `toast ${isError ? "toast-error" : ""}`;
    t.textContent = message;
    el["toast-container"].appendChild(t);
    setTimeout(() => {
      t.remove();
    }, 3600);
  }

  function showError(node, msg) {
    node.textContent = msg;
    node.classList.remove("is-hidden");
  }

  function hideError(node) {
    node.textContent = "";
    node.classList.add("is-hidden");
  }

  function downloadTextFile(filename, content, mimeType) {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  function safeFileName(str) {
    return String(str || "sample").replace(/[^a-zA-Z0-9_-]/g, "_");
  }

  function esc(str) {
    return String(str === null || str === undefined ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  document.addEventListener("DOMContentLoaded", init);
})();
