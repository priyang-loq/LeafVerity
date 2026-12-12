/**
 * LeafVerity 2.0 – Main Application Controller
 * Integrates Storage, I18n, Vision, Calibration/Gravimetric/FLC Engines,
 * QR Generation, Charts, Dataset Manager, Regional Profiles & Technical Monitoring.
 */

(function () {
  "use strict";

  const LV = window.LeafVerity;
  const { Storage, I18n, Vision, Calibration, QR, Charts } = LV;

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

  function updatePageHeaderTitle(view) {
    const key = VIEW_TITLE_KEYS[view];
    el["page-title"].textContent = key ? I18n.t(key) : "LeafVerity 2.0";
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
    updatePageHeaderTitle(state.activeView);

    renderDashboard();
    renderMultiFrameTable();
    renderCalibrationLab();
    renderProfilesAndFlcConfig();
    renderMonitoring();
    refreshReceiptSelector();
    refreshComparisonSelector();
    renderDatasetManager();
  }

  function populateClassDropdowns() {
    const classes = Storage.REFERENCE_CLASSES;
    [el["scan-ref-class"], el["cal-ref-class"]].forEach((sel) => {
      sel.innerHTML = "";
      classes.forEach((c) => {
        const opt = document.createElement("option");
        opt.value = c;
        opt.textContent = c;
        sel.appendChild(opt);
      });
    });

    el["ds-filter-class"].innerHTML = `<option value="">All Classes</option>`;
    classes.forEach((c) => {
      const opt = document.createElement("option");
      opt.value = c;
      opt.textContent = c;
      el["ds-filter-class"].appendChild(opt);
    });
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
      updatePageHeaderTitle(state.activeView);
      buildClassProportionInputs();
      if (state.gravimetricOutput) updateGravimetricAndFlc();
      if (state.currentReceiptId) renderReceipt(Storage.getSampleById(state.currentReceiptId));
      showToast(val === "as" ? "ভাষা অসমীয়ালৈ সলনি কৰা হ'ল।" : "Language switched to English.");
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
      el["scan-threshold-val"].textContent = `${el["scan-threshold"].value}%`;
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
        document.getElementById(`mf-img-${ch}`).classList.add("is-hidden");
        document.getElementById(`mf-ph-${ch}`).classList.remove("is-hidden");
        const st = document.getElementById(`mf-status-${ch}`);
        st.textContent = "Missing";
        st.className = ch === "nir" ? "tag tag-warning" : "tag tag-demo";
        document.getElementById(`mf-metrics-${ch}`).textContent =
          ch === "nir" ? "Channel missing — external NIR sensor required." : "Awaiting image...";
        renderMultiFrameTable();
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
      renderProfilesAndFlcConfig();
      showToast("Active regional profile updated.");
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

    updatePageHeaderTitle(view);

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

    el["dash-user-count"].textContent = String(userSamples.length);
    el["dash-demo-count-note"].textContent = `+ ${demoSamples.length} illustrative demo records (separated)`;
    el["dash-cal-count"].textContent = String(calSamples.length);
    el["dash-class-count"].textContent = String(Storage.REFERENCE_CLASSES.length);

    if (userSamples.length > 0) {
      const avgWt = userSamples.reduce((a, s) => a + Number(s.sampleWeightG || 0), 0) / userSamples.length;
      el["dash-avg-weight"].textContent = `${avgWt.toFixed(1)} g`;
    } else {
      el["dash-avg-weight"].textContent = "—";
    }

    el["dash-cal-status"].textContent = model.status || "Uncalibrated";
    el["dash-cal-meta"].textContent = model.sampleCount > 0 ? `${model.sampleCount} reference sample(s)` : "Requires reference tray samples";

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
      el["dash-mass-chart-sub"].textContent = "Aggregated from saved user-entered samples";
      el["dash-mass-source-tag"].textContent = "User Data";
      el["dash-mass-source-tag"].className = "tag tag-active";
    } else {
      el["dash-mass-chart-sub"].textContent = "No user samples yet — showing illustrative demo distribution";
      el["dash-mass-source-tag"].textContent = "Demo Preview";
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
        const flcText = s.flcResult ? `${s.flcResult.indexPct.toFixed(1)}% (${s.flcResult.confirmed ? "Configured" : "Provisional"})` : "Provisional";
        tr.innerHTML = `
          <td><strong>${esc(s.sampleId)}</strong></td>
          <td>${esc(s.growerName)}</td>
          <td>${Number(s.sampleWeightG).toFixed(1)} g</td>
          <td>${esc(s.dominantClass || "—")}</td>
          <td>${esc(flcText)}</td>
          <td>${esc(s.harvestDate)}</td>
          <td>
            <div class="table-actions">
              <button type="button" class="btn btn-secondary btn-sm btn-open-rcpt">Receipt</button>
              <button type="button" class="btn btn-ghost btn-sm btn-open-comp">Compare</button>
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
        <td>${esc(d.growerName)}</td>
        <td>${esc(d.gardenLocation)}</td>
        <td>${Number(d.sampleWeightG).toFixed(1)} g</td>
        <td>${esc(d.dominantClass)}</td>
        <td>${Number(d.flcResult.indexPct).toFixed(1)}% (Provisional)</td>
        <td>
          <div class="table-actions">
            <button type="button" class="btn btn-secondary btn-sm btn-demo-rcpt">Preview Receipt</button>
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
      showToast(`${loaded.length} image frame(s) loaded for preprocessing.`);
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
    if (!el["scan-grower"].value.trim()) el["scan-grower"].value = "B. Kalita (Demo Test)";
    if (!el["scan-location"].value.trim()) el["scan-location"].value = "Jorhat Block 3, Assam";
    runScannerVisionPipeline(true);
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

  function runScannerVisionPipeline(resetProportions) {
    hideError(el["scanner-error"]);

    if (state.activeFrameIdx < 0 || !state.uploadedFrames[state.activeFrameIdx]) {
      showError(el["scanner-error"], "Please upload at least one tea leaf image (or load a synthetic tray).");
      return;
    }

    const weightVal = parseFloat(el["scan-weight"].value);
    if (!Number.isFinite(weightVal) || weightVal <= 0 || weightVal > 5000) {
      showError(el["scanner-error"], "Please enter a valid positive sample weight in grams (0.5 – 5000 g).");
      return;
    }

    const threshold = parseInt(el["scan-threshold"].value, 10) || 22;
    const frame = state.uploadedFrames[state.activeFrameIdx];
    const visionOut = Vision.processImage(frame.img, threshold);
    state.visionOutput = visionOut;

    // Render Side-by-Side Images
    el["scan-vision-empty"].classList.add("is-hidden");
    el["scan-vision-results"].classList.remove("is-hidden");
    el["scan-orig-res"].textContent = visionOut.features.originalResolution;
    el["scan-orig-img"].src = visionOut.originalDataUrl;
    el["scan-proc-thresh"].textContent = String(threshold);
    el["scan-proc-img"].src = visionOut.processedDataUrl;

    // Quality Checks
    el["scan-quality-checks"].innerHTML = visionOut.qualityChecks
      .map(
        (qc) =>
          `<div class="qc-item qc-${qc.status}"><strong>${esc(qc.label)}</strong><span>${esc(qc.detail)}</span></div>`
      )
      .join("");

    // Extracted Features
    const f = visionOut.features;
    el["scan-rgb-swatch"].style.backgroundColor = `rgb(${f.avgR}, ${f.avgG}, ${f.avgB})`;
    el["scan-avg-rgb"].textContent = `${f.avgR}, ${f.avgG}, ${f.avgB}`;
    el["scan-bright-sat"].textContent = `${f.brightnessPct}% / ${f.saturationPct}%`;
    el["scan-regions"].textContent = `${f.regionCount} (~${f.meanRegionAreaPx} px²)`;
    el["scan-green-pct"].textContent = `${f.greenPct.toFixed(1)}%`;
    el["scan-brown-pct"].textContent = `${f.brownPct.toFixed(1)}%`;
    el["scan-bg-pct"].textContent = `${f.backgroundPct.toFixed(1)}%`;

    if (resetProportions) {
      state.classProportions = Vision.suggestExperimentalClassProportions(f);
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
    el["scan-prop-sum"].textContent = `Sum: ${sum.toFixed(1)}%`;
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
        <td>${esc(cls)}</td>
        <td>${grav.proportions[cls].toFixed(1)}%</td>
        <td><strong>${grav.masses[cls].toFixed(2)} g</strong></td>
      `;
      el["grav-mass-tbody"].appendChild(tr);
    });

    el["grav-total-mass"].textContent = `${grav.totalEstimatedMassG.toFixed(2)} g`;
    el["grav-input-mass"].textContent = `${grav.totalInputMassG.toFixed(2)} g`;
    el["grav-balance-error"].textContent = `${grav.massBalanceErrorG.toFixed(4)} g`;

    // Show calibration OLS prediction if model exists
    const calModel = Storage.getCalibrationModel();
    if (calModel && calModel.coefficients && state.visionOutput) {
      const predG = Calibration.predictMassWithModel(calModel, state.visionOutput.features);
      if (predG !== null) {
        el["grav-cal-prediction-box"].classList.remove("is-hidden");
        el["grav-cal-prediction"].textContent = `${predG.toFixed(2)} g (${calModel.version})`;
      }
    } else {
      el["grav-cal-prediction-box"].classList.add("is-hidden");
    }

    // Evaluate Experimental FLC Engine
    const flcCfg = Storage.getFlcConfig();
    const flc = Calibration.evaluateExperimentalFlc(grav, flcCfg);
    state.flcOutput = flc;

    el["flc-status-badge"].textContent = flc.confirmed ? "Research-Configured" : "Provisional";
    el["scan-flc-status-text"].textContent = flc.status;
    el["scan-flc-protocol"].textContent = `Protocol: ${flc.protocolName}`;
    el["scan-flc-value"].textContent = `${flc.indexPct.toFixed(1)}%`;
    el["scan-flc-fine-mass"].textContent = `Weighted Fine Mass: ${flc.weightedFineMassG.toFixed(2)} g / ${flc.totalMassG.toFixed(2)} g`;
    el["scan-flc-formula"].textContent = flc.formula;
    el["scan-flc-methodology"].innerHTML = `<strong>Methodology Explanation:</strong> ${esc(flc.note)}`;
  }

  function saveScannedSampleAndOpenReceipt() {
    hideError(el["scanner-error"]);
    if (!state.visionOutput || !state.gravimetricOutput || !state.flcOutput) {
      showError(el["scanner-error"], "Run preprocessing and analysis before saving.");
      return;
    }

    const sampleId = el["scan-sample-id"].value.trim();
    const growerName = el["scan-grower"].value.trim();
    const gardenLocation = el["scan-location"].value.trim();
    const harvestDate = el["scan-date"].value;
    const weightVal = parseFloat(el["scan-weight"].value);

    if (!sampleId || !growerName || !gardenLocation || !harvestDate) {
      showError(el["scanner-error"], "Please fill in Sample ID, Grower Name, Garden Location, and Harvest Date.");
      return;
    }

    if (Storage.sampleIdExists(sampleId)) {
      showError(el["scanner-error"], `Sample ID "${sampleId}" already exists. Click Auto or enter a unique ID.`);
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
    showToast(`Saved "${record.sampleId}" and generated Challenge Receipt 2.0.`);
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

      const imgEl = document.getElementById(`mf-img-${channel}`);
      imgEl.src = dataUrl;
      imgEl.classList.remove("is-hidden");
      document.getElementById(`mf-ph-${channel}`).classList.add("is-hidden");

      const tag = document.getElementById(`mf-status-${channel}`);
      tag.textContent = "Available";
      tag.className = "tag tag-active";

      const f = processed.features;
      document.getElementById(`mf-metrics-${channel}`).textContent =
        `RGB (${f.avgR}, ${f.avgG}, ${f.avgB}) • Bright ${f.brightnessPct}% • Green ${f.greenPct}% • Edge ${f.sharpnessScore}`;

      renderMultiFrameTable();
      showToast(`Loaded ${channel.toUpperCase()} capture channel.`);
    } catch (err) {
      showToast(err.message, true);
    }
  }

  function renderMultiFrameTable() {
    const channels = [
      { key: "std", label: "Standard Illumination (RGB)" },
      { key: "pol", label: "Cross-Polarized Illumination (RGB)" },
      { key: "nir", label: "NIR Imaging (850/940nm – Experimental Input)" }
    ];

    el["mf-comparison-tbody"].innerHTML = "";
    channels.forEach((ch) => {
      const data = state.multiFrames[ch.key];
      const tr = document.createElement("tr");
      if (!data) {
        tr.innerHTML = `
          <td><strong>${ch.label}</strong></td>
          <td><span class="tag ${ch.key === "nir" ? "tag-warning" : "tag-demo"}">Missing</span></td>
          <td>—</td><td>—</td><td>—</td><td>—</td><td>—</td><td>—</td>
        `;
      } else {
        const f = data.features;
        tr.innerHTML = `
          <td><strong>${ch.label}</strong></td>
          <td><span class="tag tag-active">Available</span></td>
          <td>${f.avgR}, ${f.avgG}, ${f.avgB}</td>
          <td>${f.brightnessPct}%</td>
          <td>${f.saturationPct}%</td>
          <td>${f.greenPct}%</td>
          <td>${f.brownPct}%</td>
          <td>${f.sharpnessScore}</td>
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
      el["cal-img-status"].textContent = `${name} (${img.naturalWidth}×${img.naturalHeight} px)`;
    } catch (err) {
      showToast(err.message, true);
    }
  }

  async function loadSyntheticCalImage() {
    const dataUrl = Vision.createSyntheticTrayDataUrl("mixed");
    const img = await Vision.loadDataUrlToImage(dataUrl);
    state.calImage = { img, name: "synthetic-cal-tray.png" };
    el["cal-img-status"].textContent = "synthetic-cal-tray.png (560×380 px)";
  }

  function handleAddCalibrationSample(e) {
    e.preventDefault();
    hideError(el["cal-error"]);

    if (!state.calImage) {
      showError(el["cal-error"], "Please upload a reference tray image (or load a synthetic tray image).");
      return;
    }

    const refId = el["cal-ref-id"].value.trim();
    const refClass = el["cal-ref-class"].value;
    const actualMassG = parseFloat(el["cal-actual-mass"].value);
    const leafCount = parseInt(el["cal-leaf-count"].value, 10);

    if (!refId || !Number.isFinite(actualMassG) || actualMassG <= 0 || !Number.isFinite(leafCount) || leafCount < 1) {
      showError(el["cal-error"], "Enter valid Reference ID, positive Actual Mass (g), and Leaf/Region Count (≥ 1).");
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
    showToast(`Reference sample "${refId}" added with extracted HSV & region features.`);
  }

  function handleTrainCalibration() {
    const samples = Storage.getCalibrationSamples();
    const model = Calibration.trainCalibrationModel(samples);
    Storage.saveCalibrationModel(model);
    renderCalibrationLab();
    showToast(`Calibration evaluated: ${model.status}`);
  }

  function handleResetCalibration() {
    Storage.saveCalibrationModel({
      status: "Uncalibrated",
      version: "none",
      sampleCount: Storage.getCalibrationSamples().length,
      modelType: "None",
      coefficients: null,
      metrics: null,
      trainedAt: null,
      warning: "Calibration model reset. Train when sufficient reference samples are available."
    });
    renderCalibrationLab();
    showToast("Calibration model reset.");
  }

  function renderCalibrationLab() {
    const samples = Storage.getCalibrationSamples();
    const model = Storage.getCalibrationModel();

    el["cal-model-badge"].textContent = model.status || "Uncalibrated";
    el["cal-model-badge"].className =
      model.status && model.status.startsWith("Calibrated") ? "tag tag-active" : "tag tag-warning";
    el["cal-model-warning-text"].textContent =
      model.warning || "Add pure-class reference samples and click Train Calibration Model.";

    el["cal-stat-counts"].textContent = `${samples.length} (${model.trainCount || 0} / ${model.valCount || 0})`;
    const m = model.metrics || {};
    el["cal-stat-mae"].textContent =
      m.valMae !== null && m.valMae !== undefined
        ? `${m.valMae} g`
        : m.trainMae !== null && m.trainMae !== undefined
        ? `${m.trainMae} g (Train)`
        : "N/A";
    el["cal-stat-r2"].textContent = m.valR2 !== null && m.valR2 !== undefined ? String(m.valR2) : "N/A";

    if (model.coefficients) {
      const c = model.coefficients;
      const terms = Object.keys(c)
        .map((k) => `${k}: ${c[k]}`)
        .join(" | ");
      el["cal-coef-box"].textContent = `${model.modelType} — ${terms}`;
    } else {
      el["cal-coef-box"].textContent = "Coefficients: Not fitted yet.";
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
          ? `${pred.predictedG.toFixed(2)} g (${pred.errorG >= 0 ? "+" : ""}${pred.errorG.toFixed(2)} g, ${pred.split})`
          : "Not fitted";
        const tr = document.createElement("tr");
        tr.innerHTML = `
          <td><strong>${esc(s.refId)}</strong></td>
          <td>${esc(s.refClass)}</td>
          <td>${Number(s.actualMassG).toFixed(2)} g</td>
          <td>${Number(s.features.leafAreaPct).toFixed(1)}%</td>
          <td>${Number(s.features.greenPct).toFixed(1)}%</td>
          <td>${s.leafCount} / ${s.features.regionCount} reg</td>
          <td>${esc(predStr)}</td>
          <td><button type="button" class="btn btn-danger btn-sm btn-del-cal">Delete</button></td>
        `;
        tr.querySelector(".btn-del-cal").addEventListener("click", () => {
          Storage.deleteCalibrationSample(s.refId);
          renderCalibrationLab();
          showToast(`Deleted reference sample "${s.refId}".`);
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
      opt.textContent = `${s.sampleId} — ${s.growerName} (${Number(s.sampleWeightG).toFixed(1)} g)${s.isDemo ? " [Demo]" : ""}`;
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
    el["rcpt-ts"].textContent = new Date(rec.timestamp).toLocaleString();
    el["rcpt-grower"].textContent = rec.growerName;
    el["rcpt-location"].textContent = rec.gardenLocation;
    el["rcpt-date"].textContent = rec.harvestDate;
    el["rcpt-weight"].textContent = `${Number(rec.sampleWeightG).toFixed(2)} g`;
    el["rcpt-model-ver"].textContent = `${rec.modelVersion || "Experimental-HSV"} / Cal: ${rec.calibrationVersion || "uncalibrated"}`;

    const f = rec.features || {};
    el["rcpt-rgb"].textContent = `${f.avgR ?? 0}, ${f.avgG ?? 0}, ${f.avgB ?? 0}`;
    el["rcpt-bright-sat"].textContent = `${f.brightnessPct ?? 0}% / ${f.saturationPct ?? 0}%`;
    el["rcpt-pcts"].textContent = `${f.greenPct ?? 0}% / ${f.brownPct ?? 0}% / ${f.backgroundPct ?? 0}%`;

    // Class-wise mass table
    const grav = rec.gravimetric || Calibration.computeGravimetricAllocation(rec.sampleWeightG, rec.classProportions || {}, rec.proportionSource);
    el["rcpt-mass-tbody"].innerHTML = "";
    Storage.REFERENCE_CLASSES.forEach((cls) => {
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td>${esc(cls)}</td>
        <td>${grav.proportions[cls].toFixed(1)}%</td>
        <td><strong>${grav.masses[cls].toFixed(2)} g</strong></td>
      `;
      el["rcpt-mass-tbody"].appendChild(tr);
    });

    const flc = rec.flcResult || { status: "Provisional", indexPct: 0, formula: "N/A" };
    el["rcpt-flc-status"].textContent = flc.status;
    el["rcpt-flc-index"].textContent = `${Number(flc.indexPct).toFixed(1)}%`;
    el["rcpt-methodology"].textContent = `${rec.proportionSource || "Experimental Heuristic"} | ${flc.formula || ""}`;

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
      el["rcpt-comp-factory-info"].textContent = `${fc.factoryName || "Manual Entry"} (${fc.assessmentDate})`;
      el["rcpt-comp-values"].textContent = `Grower ${fc.growerFlc.toFixed(1)}% (${fc.growerGrade}) vs. Factory ${fc.factoryFlc.toFixed(1)}% (${fc.factoryGrade})`;
      el["rcpt-comp-diff"].textContent = `${fc.signedDiff >= 0 ? "+" : ""}${fc.signedDiff.toFixed(1)} pp (${fc.gradeAgreement})`;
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
    showToast("Receipt exported as JSON.");
  }

  function exportCurrentReceiptHtml() {
    const rec = Storage.getSampleById(state.currentReceiptId);
    if (!rec) return;
    const qrSvg = QR.toSvg(buildQrPayload(rec), "#000000", 4);
    const receiptNode = el["printable-receipt"].cloneNode(true);
    const qrHolder = receiptNode.querySelector("#rcpt-qr-svg");
    if (qrHolder) qrHolder.innerHTML = qrSvg;

    const docHtml = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<title>LeafVerity Challenge Receipt 2.0 - ${esc(rec.sampleId)}</title>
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
    showToast("Challenge Receipt exported as standalone HTML.");
  }

  /* ------------------------------------------------------------
     Factory Comparison Module
  ------------------------------------------------------------ */
  function refreshComparisonSelector() {
    const all = [...Storage.getUserSamples(), ...Storage.getDemoSamples()];
    const sel = el["comp-sample-select"];
    const prev = sel.value;
    sel.innerHTML = `<option value="">-- Manual standalone comparison --</option>`;
    all.forEach((s) => {
      const opt = document.createElement("option");
      opt.value = s.sampleId;
      opt.textContent = `${s.sampleId} — ${s.growerName} (${Number(s.flcResult ? s.flcResult.indexPct : 0).toFixed(1)}%)`;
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

  function handleComparisonSubmit(e) {
    e.preventDefault();
    hideError(el["comp-error"]);

    const growerFlc = parseFloat(el["comp-grower-flc"].value);
    const factoryFlc = parseFloat(el["comp-factory-flc"].value);
    const date = el["comp-date"].value;

    if (!Number.isFinite(growerFlc) || growerFlc < 0 || growerFlc > 100) {
      showError(el["comp-error"], "Grower FLC (%) must be between 0 and 100.");
      return;
    }
    if (!Number.isFinite(factoryFlc) || factoryFlc < 0 || factoryFlc > 100) {
      showError(el["comp-error"], "Factory FLC (%) must be between 0 and 100.");
      return;
    }
    if (!date) {
      showError(el["comp-error"], "Please select an assessment date.");
      return;
    }

    const growerGrade = el["comp-grower-grade"].value;
    const factoryGrade = el["comp-factory-grade"].value;
    const signedDiff = Number((growerFlc - factoryFlc).toFixed(1));
    const absDiff = Number(Math.abs(signedDiff).toFixed(1));
    const gradeAgreement = growerGrade === factoryGrade ? "Grade Match" : "Grade Difference";

    let statusText = `Within ±2.0 pp tolerance (${absDiff.toFixed(1)} pp difference).`;
    if (absDiff > 6) {
      statusText = `Notable variance (${absDiff.toFixed(1)} pp difference). Review sample sorting & factory calibration notes together.`;
    } else if (absDiff > 2) {
      statusText = `Moderate variance (${absDiff.toFixed(1)} pp difference).`;
    }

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

    el["comp-empty"].classList.add("is-hidden");
    el["comp-output"].classList.remove("is-hidden");

    el["comp-res-signed"].textContent = `${signedDiff >= 0 ? "+" : ""}${signedDiff.toFixed(1)} pp`;
    el["comp-res-abs"].textContent = `${absDiff.toFixed(1)} pp`;
    el["comp-res-agree"].textContent = gradeAgreement;
    el["comp-res-status"].textContent = statusText;

    const selectedSample = el["comp-sample-select"].value
      ? Storage.getSampleById(el["comp-sample-select"].value)
      : null;
    el["comp-attach-btn"].classList.toggle("is-hidden", !selectedSample || selectedSample.isDemo);

    requestAnimationFrame(() => {
      Charts.drawComparisonChart(el["comp-bar-chart"], growerFlc, factoryFlc);
    });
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
    showToast("Factory comparison attached to Challenge Receipt 2.0.");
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
      tr.innerHTML = `
        <td><strong>${esc(s.sampleId)}</strong></td>
        <td>${esc(s.growerName)}</td>
        <td>${esc(s.harvestDate)}</td>
        <td>${Number(s.sampleWeightG).toFixed(1)} g</td>
        <td>${esc(s.dominantClass || "—")}</td>
        <td>${s.flcResult ? `${s.flcResult.indexPct.toFixed(1)}%` : "—"}</td>
        <td>
          <div class="table-actions">
            <button type="button" class="btn btn-secondary btn-sm btn-ds-view">Details</button>
            <button type="button" class="btn btn-ghost btn-sm btn-ds-edit">Edit</button>
            <button type="button" class="btn btn-ghost btn-sm btn-ds-rcpt">Receipt</button>
            <button type="button" class="btn btn-danger btn-sm btn-ds-del">Delete</button>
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
    const body = `
      <dl class="receipt-dl">
        <div><dt>Sample ID</dt><dd>${esc(s.sampleId)}</dd></div>
        <div><dt>Grower / Location</dt><dd>${esc(s.growerName)} (${esc(s.gardenLocation)})</dd></div>
        <div><dt>Harvest Date / Weight</dt><dd>${esc(s.harvestDate)} • ${Number(s.sampleWeightG).toFixed(2)} g</dd></div>
        <div><dt>Proportion Source</dt><dd>${esc(s.proportionSource || "—")}</dd></div>
        <div><dt>Features (RGB / Green / Brown / BG)</dt><dd>${f.avgR}/${f.avgG}/${f.avgB} • ${f.greenPct}% / ${f.brownPct}% / ${f.backgroundPct}%</dd></div>
        <div><dt>Notes</dt><dd>${esc(s.notes || "None")}</dd></div>
      </dl>
      <h3 class="sub-heading">Class-Wise Estimated Mass</h3>
      <table class="rcpt-mini-table">
        <thead><tr><th>Class</th><th>%</th><th>Mass (g)</th></tr></thead>
        <tbody>
          ${Storage.REFERENCE_CLASSES.map(
            (c) => `<tr><td>${esc(c)}</td><td>${grav.proportions[c].toFixed(1)}%</td><td>${grav.masses[c].toFixed(2)} g</td></tr>`
          ).join("")}
        </tbody>
      </table>
    `;
    openModal(`Sample Details: ${s.sampleId}`, body, [
      { label: "Close", cls: "btn-secondary", onClick: closeModal }
    ]);
  }

  function openEditAnnotationsModal(s) {
    const props = s.classProportions || {};
    const body = `
      <div class="form-group" style="margin-bottom:0.75rem;">
        <label for="edit-notes">Notes</label>
        <input type="text" id="edit-notes" value="${esc(s.notes || "")}">
      </div>
      <div class="form-group" style="margin-bottom:0.75rem;">
        <label for="edit-annotated-cls">Annotated Primary Class</label>
        <select id="edit-annotated-cls">
          ${Storage.REFERENCE_CLASSES.map(
            (c) => `<option value="${esc(c)}" ${s.annotatedClass === c ? "selected" : ""}>${esc(c)}</option>`
          ).join("")}
        </select>
      </div>
      <h3 class="sub-heading">Manual Class Proportions (%) — Auto-normalized on save</h3>
      <div class="form-grid">
        ${Storage.REFERENCE_CLASSES.map(
          (c, i) => `
          <div class="form-group">
            <label for="edit-prop-${i}">${esc(c)} (%)</label>
            <input type="number" id="edit-prop-${i}" min="0" max="100" step="0.1" value="${Number(props[c] || 0).toFixed(1)}">
          </div>`
        ).join("")}
      </div>
    `;

    openModal(`Edit Annotations: ${s.sampleId}`, body, [
      { label: "Cancel", cls: "btn-ghost", onClick: closeModal },
      {
        label: "Save Changes",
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
          showToast(`Updated annotations for "${s.sampleId}".`);
        }
      }
    ]);
  }

  function openDeleteConfirmModal(s) {
    openModal(
      "Confirm Delete",
      `<p>Are you sure you want to permanently delete sample <strong>${esc(s.sampleId)}</strong> (${esc(s.growerName)}) from browser storage?</p>`,
      [
        { label: "Cancel", cls: "btn-ghost", onClick: closeModal },
        {
          label: "Delete Record",
          cls: "btn-danger",
          onClick: () => {
            Storage.deleteUserSample(s.sampleId);
            closeModal();
            renderDatasetManager();
            renderDashboard();
            refreshReceiptSelector();
            refreshComparisonSelector();
            showToast(`Deleted "${s.sampleId}".`);
          }
        }
      ]
    );
  }

  function handleExportCsv() {
    const samples = Storage.getUserSamples();
    if (samples.length === 0) {
      showToast("No saved user samples to export as CSV.", true);
      return;
    }
    downloadTextFile(
      `LeafVerity_Dataset_${new Date().toISOString().slice(0, 10)}.csv`,
      Storage.exportDatasetCsv(),
      "text/csv;charset=utf-8"
    );
    showToast("Dataset exported as CSV.");
  }

  function handleExportDatasetJson() {
    downloadTextFile(
      `LeafVerity_Dataset_${new Date().toISOString().slice(0, 10)}.json`,
      Storage.exportDatasetJson(),
      "application/json;charset=utf-8"
    );
    showToast("Dataset exported as JSON.");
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
      showToast(`Imported ${res.added} sample(s)${res.skipped ? ` (${res.skipped} skipped)` : ""}.`);
    };
    reader.onerror = () => showToast("Failed to read JSON file.", true);
    reader.readAsText(file);
  }

  /* ------------------------------------------------------------
     Regional Profiles & FLC Reference Config
  ------------------------------------------------------------ */
  function renderProfilesAndFlcConfig() {
    const profiles = Storage.getRegionalProfiles();
    const activeId = Storage.getActiveProfileId();
    const sel = el["prof-active-select"];
    sel.innerHTML = "";
    profiles.forEach((p) => {
      const opt = document.createElement("option");
      opt.value = p.id;
      opt.textContent = `${p.regionName} (v${p.version})`;
      sel.appendChild(opt);
    });
    sel.value = profiles.some((p) => p.id === activeId) ? activeId : profiles[0].id;

    const active = profiles.find((p) => p.id === sel.value) || profiles[0];
    el["sidebar-active-profile"].textContent = `Region: ${active.regionName}`;
    el["prof-active-details"].innerHTML = `
      <div><strong>Region:</strong> ${esc(active.regionName)} (Version ${esc(active.version)})</div>
      <div><strong>Reference Procedure:</strong> ${esc(active.referenceProcedure)}</div>
      <div><strong>Class Mapping:</strong> ${esc(active.classMapping)}</div>
      <div><strong>Parameters:</strong> ${esc(active.assessmentParams)}</div>
      <div><strong>Benchmark Info:</strong> ${esc(active.benchmarkInfo)} ${active.benchmarkSource ? `<em>(Source: ${esc(active.benchmarkSource)})</em>` : ""}</div>
    `;

    // FLC Config
    const cfg = Storage.getFlcConfig();
    el["cfg-protocol-name"].value = cfg.protocolName || "";
    el["cfg-confirmed-select"].value = String(Boolean(cfg.confirmed));
    el["cfg-confirmed-date"].value = cfg.confirmedDate || "";
    el["cfg-notes"].value = cfg.notes || "";
    el["cfg-flc-badge"].textContent = cfg.confirmed ? "Research-Configured" : "Provisional";

    const wBox = el["cfg-class-weights"];
    wBox.innerHTML = "";
    Storage.REFERENCE_CLASSES.forEach((cls, idx) => {
      const wVal = cfg.includedClasses && cfg.includedClasses[cls] !== undefined ? cfg.includedClasses[cls] : 0;
      const div = document.createElement("div");
      div.className = "form-group";
      div.innerHTML = `
        <label for="cfg-w-${idx}">${esc(cls)} Weight</label>
        <input type="number" id="cfg-w-${idx}" min="0" max="1" step="0.1" value="${wVal}">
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
      showError(el["prof-error"], "Region Name and Profile Version are required.");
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
    renderProfilesAndFlcConfig();
    showToast(`Created and activated regional profile "${name}".`);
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
    showToast("FLC reference definition configuration saved.");
  }

  /* ------------------------------------------------------------
     Technical Monitoring
  ------------------------------------------------------------ */
  function renderMonitoring() {
    const model = Storage.getCalibrationModel();
    const components = [
      {
        name: "Image Processing Module",
        status: "PROTOTYPE",
        detail: "Canvas API aspect-preserving resize, RGB→HSV extraction, quality & sharpness checks implemented."
      },
      {
        name: "Segmentation Module",
        status: "EXPERIMENTAL",
        detail: "Threshold-adjustable HSV pixel segmentation & connected-region count; not a trained instance classifier."
      },
      {
        name: "Calibration Module",
        status: "PROTOTYPE",
        detail: "Pure-class reference tray form & feature extraction pipeline persistent in localStorage."
      },
      {
        name: "Regression Model",
        status: "EXPERIMENTAL",
        detail: `JavaScript OLS least-squares trainer (${model.status}); requires real multi-tray field datasets.`
      },
      {
        name: "FLC Configuration",
        status: "PROTOTYPE",
        detail: "Mass-based provisional FLC engine awaiting official Tocklai reference weighting confirmation."
      },
      {
        name: "Multi-Frame Input",
        status: "EXPERIMENTAL",
        detail: "Software slots for Standard, Cross-Polarized & 850/940nm NIR frames; optical hardware pending."
      },
      {
        name: "QR Receipt Generation",
        status: "PROTOTYPE",
        detail: "ISO-compliant pure-JS QR encoder, Challenge Receipt 2.0 export & local profile verifier (verify.html)."
      },
      {
        name: "Regional Profiles",
        status: "PROTOTYPE",
        detail: "Assam default profile + custom profile creation & manual verified benchmark logging."
      },
      {
        name: "Load Cell & NIR Hardware",
        status: "NOT_IMPLEMENTED",
        detail: "Physical load-cell telemetry, controlled LED rig, and 850/940nm NIR camera integration pending."
      },
      {
        name: "Trained Tea Quality ML",
        status: "DESIGNED",
        detail: "Supervised leaf/bud segmentation & mass model architecture designed; training dataset collection pending."
      }
    ];

    el["monitoring-grid"].innerHTML = components
      .map(
        (c) => `
      <div class="monitor-card">
        <span class="status-pill st-${c.status}">${c.status.replace("_", " ")}</span>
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
