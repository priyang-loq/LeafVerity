/**
 * LeafVerity 2.0 – Persistent Storage & Data Layer
 * Uses localStorage with strict schema validation, duplicate Sample ID guards,
 * and clear separation between illustrative demo records and real user records.
 */

(function (global) {
  "use strict";

  const LV = (global.LeafVerity = global.LeafVerity || {});

  function tr(key, vars, fallback) {
    var I = global.LeafVerity && global.LeafVerity.I18n;
    if (I && typeof I.t === "function") return I.t(key, vars);
    return fallback || key;
  }

  const KEYS = {
    USER_SAMPLES: "lv2_user_samples_v1",
    CALIBRATION_SAMPLES: "lv2_calibration_samples_v1",
    CALIBRATION_MODEL: "lv2_calibration_model_v1",
    FLC_CONFIG: "lv2_flc_config_v1",
    REGIONAL_PROFILES: "lv2_regional_profiles_v1",
    LANGUAGE: "lv2_language_v1",
    ACTIVE_PROFILE_ID: "lv2_active_profile_v1"
  };

  const REFERENCE_CLASSES = [
    "Fine leaf",
    "Coarse leaf",
    "Single leaf",
    "Two leaves and a bud",
    "Coarse leaf and stem"
  ];

  // Clearly separated illustrative demonstration records (not real user or lab data)
  const DEMO_RECORDS = [
    {
      sampleId: "DEMO-ASM-001",
      growerName: "Anjan Baruah (Demo)",
      gardenLocation: "Jorhat Smallholding #4, Assam",
      harvestDate: "2026-12-08",
      sampleWeightG: 50.0,
      dominantClass: "Two leaves and a bud",
      classProportions: {
        "Fine leaf": 28.0,
        "Coarse leaf": 14.0,
        "Single leaf": 16.0,
        "Two leaves and a bud": 34.0,
        "Coarse leaf and stem": 8.0
      },
      proportionSource: "Illustrative Demo Preset",
      flcResult: {
        status: "Provisional",
        indexPct: 62.0,
        formula: "(Fine leaf + Two leaves and a bud) / Total mass × 100"
      },
      features: {
        avgR: 64,
        avgG: 118,
        avgB: 52,
        brightnessPct: 38.0,
        saturationPct: 56.0,
        greenPct: 71.4,
        brownPct: 9.2,
        backgroundPct: 19.4,
        regionCount: 18
      },
      notes: "Illustrative demonstration record only.",
      timestamp: "2026-12-08T09:15:00.000Z",
      isDemo: true
    },
    {
      sampleId: "DEMO-ASM-002",
      growerName: "Minati Devi (Demo)",
      gardenLocation: "Dibrugarh East Block, Assam",
      harvestDate: "2026-12-09",
      sampleWeightG: 45.0,
      dominantClass: "Coarse leaf",
      classProportions: {
        "Fine leaf": 18.0,
        "Coarse leaf": 31.0,
        "Single leaf": 20.0,
        "Two leaves and a bud": 21.0,
        "Coarse leaf and stem": 10.0
      },
      proportionSource: "Illustrative Demo Preset",
      flcResult: {
        status: "Provisional",
        indexPct: 39.0,
        formula: "(Fine leaf + Two leaves and a bud) / Total mass × 100"
      },
      features: {
        avgR: 84,
        avgG: 112,
        avgB: 58,
        brightnessPct: 39.2,
        saturationPct: 45.0,
        greenPct: 54.6,
        brownPct: 19.5,
        backgroundPct: 25.9,
        regionCount: 14
      },
      notes: "Illustrative demonstration record only.",
      timestamp: "2026-12-09T11:30:00.000Z",
      isDemo: true
    },
    {
      sampleId: "DEMO-ASM-003",
      growerName: "Suresh Gogoi (Demo)",
      gardenLocation: "Golaghat Cooperative #2, Assam",
      harvestDate: "2026-12-10",
      sampleWeightG: 60.0,
      dominantClass: "Fine leaf",
      classProportions: {
        "Fine leaf": 36.0,
        "Coarse leaf": 10.0,
        "Single leaf": 14.0,
        "Two leaves and a bud": 32.0,
        "Coarse leaf and stem": 8.0
      },
      proportionSource: "Illustrative Demo Preset",
      flcResult: {
        status: "Provisional",
        indexPct: 68.0,
        formula: "(Fine leaf + Two leaves and a bud) / Total mass × 100"
      },
      features: {
        avgR: 58,
        avgG: 124,
        avgB: 50,
        brightnessPct: 38.4,
        saturationPct: 59.0,
        greenPct: 75.8,
        brownPct: 7.4,
        backgroundPct: 16.8,
        regionCount: 22
      },
      notes: "Illustrative demonstration record only.",
      timestamp: "2026-12-10T14:10:00.000Z",
      isDemo: true
    }
  ];

  const DEFAULT_FLC_CONFIG = {
    confirmed: false,
    protocolName: "Pending Tocklai Reference Procedure Confirmation",
    confirmedBy: "",
    confirmedDate: "",
    includedClasses: {
      "Fine leaf": 1.0,
      "Two leaves and a bud": 1.0,
      "Single leaf": 0.0,
      "Coarse leaf": 0.0,
      "Coarse leaf and stem": 0.0
    },
    notes: "Default provisional weighting counts Fine leaf (1.0) and Two leaves and a bud (1.0). Confirm exact FLC protocol with Tocklai Tea Research Institute before treating outputs as standard FLC."
  };

  const DEFAULT_PROFILES = [
    {
      id: "profile-assam-v1",
      regionName: "Assam (Small Tea Growers)",
      referenceProcedure: "Pending Tocklai Consultation — Gravimetric + Multi-Frame Vision Draft",
      classMapping: "Fine leaf, Two leaves and a bud -> Provisional Fine Fraction; Single leaf, Coarse leaf, Coarse leaf and stem -> Non-Fine Fraction",
      assessmentParams: "Target sample tray mass: 40–60 g; Standard + Cross-Polarized RGB; Optional 850/940nm NIR experimental slot",
      benchmarkInfo: "No Tea Board benchmark price preloaded. Enter verified official benchmark rate with source and date manually.",
      benchmarkSource: "",
      benchmarkDate: "",
      version: "1.0-draft"
    }
  ];

  function safeRead(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return clone(fallback);
      return JSON.parse(raw);
    } catch (_err) {
      return clone(fallback);
    }
  }

  function safeWrite(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return { ok: true };
    } catch (err) {
      return {
        ok: false,
        error: err && err.name === "QuotaExceededError"
          ? tr("stErrQuota", null, "Browser storage quota exceeded. Export JSON and remove older image-heavy records.")
          : tr("stErrWrite", null, "Unable to write to browser localStorage.")
      };
    }
  }

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function getUserSamples() {
    const arr = safeRead(KEYS.USER_SAMPLES, []);
    return Array.isArray(arr) ? arr : [];
  }

  function getDemoSamples() {
    return clone(DEMO_RECORDS);
  }

  function getSampleById(sampleId) {
    const target = String(sampleId || "").trim();
    if (!target) return null;
    return (
      getUserSamples().find((s) => s.sampleId === target) ||
      DEMO_RECORDS.find((s) => s.sampleId === target) ||
      null
    );
  }

  function sampleIdExists(sampleId, excludeSampleId) {
    const id = String(sampleId || "").trim().toLowerCase();
    if (!id) return false;
    const all = [...getUserSamples(), ...DEMO_RECORDS];
    return all.some(
      (s) => s.sampleId.toLowerCase() === id && s.sampleId !== excludeSampleId
    );
  }

  function saveUserSample(record) {
    const samples = getUserSamples();
    if (sampleIdExists(record.sampleId)) {
      return {
        ok: false,
        error: tr("stErrDupSampleId", { id: record.sampleId }, `Duplicate Sample ID "${record.sampleId}". Please use a unique Sample ID.`)
      };
    }
    samples.unshift(record);
    const res = safeWrite(KEYS.USER_SAMPLES, samples);
    return res.ok ? { ok: true, data: record } : res;
  }

  function updateUserSample(sampleId, updater) {
    const samples = getUserSamples();
    const idx = samples.findIndex((s) => s.sampleId === sampleId);
    if (idx < 0) {
      return { ok: false, error: tr("stErrSampleNotFound", null, "Sample record not found in user dataset.") };
    }
    const updated = typeof updater === "function" ? updater(clone(samples[idx])) : { ...samples[idx], ...updater };
    samples[idx] = updated;
    const res = safeWrite(KEYS.USER_SAMPLES, samples);
    return res.ok ? { ok: true, data: updated } : res;
  }

  function deleteUserSample(sampleId) {
    const samples = getUserSamples();
    const next = samples.filter((s) => s.sampleId !== sampleId);
    if (next.length === samples.length) {
      return { ok: false, error: tr("stErrRecordNotFound", null, "Record not found.") };
    }
    return safeWrite(KEYS.USER_SAMPLES, next);
  }

  function getCalibrationSamples() {
    const arr = safeRead(KEYS.CALIBRATION_SAMPLES, []);
    return Array.isArray(arr) ? arr : [];
  }

  function saveCalibrationSample(calSample) {
    const list = getCalibrationSamples();
    const idLower = String(calSample.refId || "").trim().toLowerCase();
    if (list.some((c) => c.refId.toLowerCase() === idLower)) {
      return { ok: false, error: tr("stErrDupRefId", { id: calSample.refId }, `Duplicate Reference ID "${calSample.refId}".`) };
    }
    list.unshift(calSample);
    const res = safeWrite(KEYS.CALIBRATION_SAMPLES, list);
    return res.ok ? { ok: true, data: calSample } : res;
  }

  function deleteCalibrationSample(refId) {
    const list = getCalibrationSamples().filter((c) => c.refId !== refId);
    return safeWrite(KEYS.CALIBRATION_SAMPLES, list);
  }

  function clearCalibrationSamples() {
    return safeWrite(KEYS.CALIBRATION_SAMPLES, []);
  }

  function getCalibrationModel() {
    return safeRead(KEYS.CALIBRATION_MODEL, {
      isCalibrated: false,
      status: "Uncalibrated",
      statusKey: "calStatusUncalibrated",
      version: "none",
      sampleCount: 0,
      modelType: "None",
      modelTypeKey: "calModelNone",
      coefficients: null,
      metrics: null,
      trainedAt: null,
      warning: tr("calWarningEmpty", null, "No calibration model trained yet."),
      warningKey: "calWarningEmpty"
    });
  }

  function saveCalibrationModel(model) {
    return safeWrite(KEYS.CALIBRATION_MODEL, model);
  }

  function getFlcConfig() {
    return safeRead(KEYS.FLC_CONFIG, DEFAULT_FLC_CONFIG);
  }

  function saveFlcConfig(cfg) {
    return safeWrite(KEYS.FLC_CONFIG, cfg);
  }

  function getRegionalProfiles() {
    const list = safeRead(KEYS.REGIONAL_PROFILES, DEFAULT_PROFILES);
    return Array.isArray(list) && list.length ? list : clone(DEFAULT_PROFILES);
  }

  function saveRegionalProfiles(profiles) {
    return safeWrite(KEYS.REGIONAL_PROFILES, profiles);
  }

  function getActiveProfileId() {
    return safeRead(KEYS.ACTIVE_PROFILE_ID, DEFAULT_PROFILES[0].id);
  }

  function setActiveProfileId(id) {
    return safeWrite(KEYS.ACTIVE_PROFILE_ID, id);
  }

  function getLanguage() {
    const lang = safeRead(KEYS.LANGUAGE, "en");
    return lang === "as" ? "as" : "en";
  }

  function setLanguage(lang) {
    return safeWrite(KEYS.LANGUAGE, lang === "as" ? "as" : "en");
  }

  function exportDatasetJson() {
    return JSON.stringify(
      {
        exportedAt: new Date().toISOString(),
        schema: "LeafVerity-2.0-Dataset",
        samples: getUserSamples(),
        calibrationSamples: getCalibrationSamples()
      },
      null,
      2
    );
  }

  function importDatasetJson(rawText) {
    let parsed;
    try {
      parsed = JSON.parse(rawText);
    } catch (_e) {
      return { ok: false, error: tr("stErrInvalidJson", null, "Invalid JSON file. Please verify file formatting.") };
    }

    const incoming = Array.isArray(parsed)
      ? parsed
      : Array.isArray(parsed && parsed.samples)
      ? parsed.samples
      : null;

    if (!incoming) {
      return { ok: false, error: tr("stErrJsonShape", null, "JSON must contain an array of samples or a { samples: [...] } object.") };
    }

    const existing = getUserSamples();
    const existingIds = new Set(existing.map((s) => s.sampleId.toLowerCase()));
    const demoIds = new Set(DEMO_RECORDS.map((d) => d.sampleId.toLowerCase()));

    let added = 0;
    let skipped = 0;

    incoming.forEach((item) => {
      if (!item || typeof item !== "object" || !item.sampleId || !Number.isFinite(Number(item.sampleWeightG))) {
        skipped += 1;
        return;
      }
      const id = String(item.sampleId).trim();
      if (!id || existingIds.has(id.toLowerCase()) || demoIds.has(id.toLowerCase())) {
        skipped += 1;
        return;
      }
      existingIds.add(id.toLowerCase());
      existing.push({
        ...item,
        sampleId: id,
        sampleWeightG: Number(item.sampleWeightG),
        isDemo: false
      });
      added += 1;
    });

    if (added === 0 && skipped > 0) {
      return {
        ok: false,
        error: tr("stErrNoValidImport", { skipped }, `No new valid samples imported (${skipped} skipped due to missing fields or duplicate IDs).`)
      };
    }

    const saveRes = safeWrite(KEYS.USER_SAMPLES, existing);
    if (!saveRes.ok) return saveRes;
    return { ok: true, added, skipped };
  }

  function exportDatasetCsv() {
    const samples = getUserSamples();
    const headers = [
      "Sample ID",
      "Grower Name",
      "Garden Location",
      "Harvest Date",
      "Sample Weight (g)",
      "Dominant Class",
      "Fine leaf (%)",
      "Coarse leaf (%)",
      "Single leaf (%)",
      "Two leaves and a bud (%)",
      "Coarse leaf and stem (%)",
      "FLC Status",
      "FLC Value (%)",
      "Avg RGB",
      "Brightness (%)",
      "Saturation (%)",
      "Green (%)",
      "Brown/Yellow (%)",
      "Background (%)",
      "Timestamp"
    ];

    const rows = samples.map((s) => {
      const p = s.classProportions || {};
      const f = s.features || {};
      const flc = s.flcResult || {};
      return [
        s.sampleId,
        s.growerName,
        s.gardenLocation,
        s.harvestDate,
        Number(s.sampleWeightG || 0).toFixed(2),
        s.dominantClass || "",
        Number(p["Fine leaf"] || 0).toFixed(1),
        Number(p["Coarse leaf"] || 0).toFixed(1),
        Number(p["Single leaf"] || 0).toFixed(1),
        Number(p["Two leaves and a bud"] || 0).toFixed(1),
        Number(p["Coarse leaf and stem"] || 0).toFixed(1),
        flc.status || "Provisional",
        flc.indexPct !== null && flc.indexPct !== undefined ? Number(flc.indexPct).toFixed(1) : "N/A",
        f.avgR !== undefined ? `${f.avgR}/${f.avgG}/${f.avgB}` : "",
        f.brightnessPct !== undefined ? Number(f.brightnessPct).toFixed(1) : "",
        f.saturationPct !== undefined ? Number(f.saturationPct).toFixed(1) : "",
        f.greenPct !== undefined ? Number(f.greenPct).toFixed(1) : "",
        f.brownPct !== undefined ? Number(f.brownPct).toFixed(1) : "",
        f.backgroundPct !== undefined ? Number(f.backgroundPct).toFixed(1) : "",
        s.timestamp || ""
      ].map(csvEscape).join(",");
    });

    return [headers.map(csvEscape).join(","), ...rows].join("\r\n");
  }

  function csvEscape(val) {
    const str = String(val === null || val === undefined ? "" : val);
    if (/[",\n\r]/.test(str)) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  }

  LV.Storage = {
    REFERENCE_CLASSES,
    DEFAULT_FLC_CONFIG,
    getUserSamples,
    getDemoSamples,
    getSampleById,
    sampleIdExists,
    saveUserSample,
    updateUserSample,
    deleteUserSample,
    getCalibrationSamples,
    saveCalibrationSample,
    deleteCalibrationSample,
    clearCalibrationSamples,
    getCalibrationModel,
    saveCalibrationModel,
    getFlcConfig,
    saveFlcConfig,
    getRegionalProfiles,
    saveRegionalProfiles,
    getActiveProfileId,
    setActiveProfileId,
    getLanguage,
    setLanguage,
    exportDatasetJson,
    importDatasetJson,
    exportDatasetCsv
  };
})(window);

