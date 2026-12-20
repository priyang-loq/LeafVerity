/**
 * LeafVerity 2.0 – Gravimetric Engine, Calibration Regression & Experimental FLC Engine
 *
 * Honesty Principles:
 * - Never manufactures calibration data or claims accuracy on tiny datasets.
 * - Reports MAE and R² only when dataset size permits a validation split (n >= 8).
 * - FLC assessment uses class-wise estimated mass and clearly marks results as
 *   Provisional until Tocklai reference procedure is confirmed.
 */

(function (global) {
  "use strict";

  const LV = (global.LeafVerity = global.LeafVerity || {});

  function tr(key, vars, fallback) {
    var I = global.LeafVerity && global.LeafVerity.I18n;
    if (I && typeof I.t === "function") return I.t(key, vars);
    return fallback || key;
  }

  const CLASSES = [
    "Fine leaf",
    "Coarse leaf",
    "Single leaf",
    "Two leaves and a bud",
    "Coarse leaf and stem"
  ];

  /* ------------------------------------------------------------
     1. Gravimetric Assessment Engine
  ------------------------------------------------------------ */
  function normalizeProportions(rawMap) {
    const cleaned = {};
    let sum = 0;
    CLASSES.forEach((cls) => {
      const v = Math.max(0, Number(rawMap && rawMap[cls]) || 0);
      cleaned[cls] = v;
      sum += v;
    });

    if (sum <= 0) {
      CLASSES.forEach((cls) => {
        cleaned[cls] = 20.0;
      });
      return cleaned;
    }

    const out = {};
    let acc = 0;
    CLASSES.forEach((cls, idx) => {
      if (idx === CLASSES.length - 1) {
        out[cls] = Number(Math.max(0, 100 - acc).toFixed(1));
      } else {
        const pct = Number(((cleaned[cls] / sum) * 100).toFixed(1));
        out[cls] = pct;
        acc += pct;
      }
    });
    return out;
  }

  /**
   * Allocates total sample mass (g) across all 5 classes so class masses sum
   * strictly to totalSampleMassG (mass balance error = 0.00 g).
   */
  function computeGravimetricAllocation(totalSampleMassG, rawProportions, proportionSource) {
    const totalMass = Number(totalSampleMassG);
    if (!Number.isFinite(totalMass) || totalMass <= 0) {
      throw new Error(tr("calErrMassPositive", null, "Total sample mass must be a positive number in grams."));
    }

    const proportions = normalizeProportions(rawProportions);
    const masses = {};
    let sumMass = 0;
    let maxClass = CLASSES[0];
    let maxProp = -1;

    CLASSES.forEach((cls) => {
      const p = proportions[cls];
      if (p > maxProp) {
        maxProp = p;
        maxClass = cls;
      }
      const m = Number(((totalMass * p) / 100).toFixed(2));
      masses[cls] = m;
      sumMass += m;
    });

    // Reconcile 0.01g rounding residual onto largest proportion class
    const residual = Number((totalMass - sumMass).toFixed(2));
    if (Math.abs(residual) > 0 && Math.abs(residual) <= 0.05) {
      masses[maxClass] = Number(Math.max(0, masses[maxClass] + residual).toFixed(2));
    }

    const reconciledTotal = Number(
      CLASSES.reduce((acc, cls) => acc + masses[cls], 0).toFixed(2)
    );
    const massBalanceError = Number((reconciledTotal - totalMass).toFixed(4));

    return {
      totalInputMassG: Number(totalMass.toFixed(2)),
      proportions,
      masses,
      totalEstimatedMassG: reconciledTotal,
      massBalanceErrorG: massBalanceError,
      proportionSource: proportionSource || "Experimental Feature Algorithm (Untrained)"
    };
  }

  /* ------------------------------------------------------------
     2. Calibration Laboratory – Least-Squares Regression
  ------------------------------------------------------------ */
  function solveLinearSystem(A, b) {
    const n = b.length;
    const M = A.map((row, i) => [...row, b[i]]);

    for (let col = 0; col < n; col++) {
      let pivotRow = col;
      for (let r = col + 1; r < n; r++) {
        if (Math.abs(M[r][col]) > Math.abs(M[pivotRow][col])) {
          pivotRow = r;
        }
      }
      if (Math.abs(M[pivotRow][col]) < 1e-9) {
        return null; // Singular / collinear matrix
      }
      const tmp = M[col];
      M[col] = M[pivotRow];
      M[pivotRow] = tmp;

      const pivotVal = M[col][col];
      for (let j = col; j <= n; j++) M[col][j] /= pivotVal;

      for (let r = 0; r < n; r++) {
        if (r === col) continue;
        const factor = M[r][col];
        for (let j = col; j <= n; j++) {
          M[r][j] -= factor * M[col][j];
        }
      }
    }

    return M.map((row) => row[n]);
  }

  function fitOLS(X, y) {
    const m = X.length;
    const k = X[0].length;
    const XtX = Array.from({ length: k }, () => new Array(k).fill(0));
    const Xty = new Array(k).fill(0);

    for (let i = 0; i < m; i++) {
      for (let a = 0; a < k; a++) {
        Xty[a] += X[i][a] * y[i];
        for (let b = 0; b < k; b++) {
          XtX[a][b] += X[i][a] * X[i][b];
        }
      }
    }

    return solveLinearSystem(XtX, Xty);
  }

  function predictRow(coef, xRow) {
    let val = 0;
    for (let i = 0; i < coef.length; i++) val += coef[i] * xRow[i];
    return Math.max(0, val);
  }

  function computeMetrics(actuals, preds) {
    const n = actuals.length;
    if (n === 0) return { mae: null, r2: null };
    const absErrSum = actuals.reduce((acc, y, i) => acc + Math.abs(y - preds[i]), 0);
    const mae = Number((absErrSum / n).toFixed(3));

    const meanY = actuals.reduce((a, b) => a + b, 0) / n;
    const ssTot = actuals.reduce((acc, y) => acc + Math.pow(y - meanY, 2), 0);
    const ssRes = actuals.reduce((acc, y, i) => acc + Math.pow(y - preds[i], 2), 0);
    const r2 = ssTot > 1e-9 ? Number((1 - ssRes / ssTot).toFixed(3)) : null;

    return { mae, r2 };
  }

  /**
   * Trains a transparent OLS mass calibration model from Calibration Lab reference samples.
   */
  function trainCalibrationModel(calSamples) {
    const n = Array.isArray(calSamples) ? calSamples.length : 0;

    if (n < 4) {
      return {
        isCalibrated: false,
        status: "Insufficient Data",
        statusKey: "calStatusInsufficient",
        version: "uncalibrated",
        sampleCount: n,
        trainCount: 0,
        valCount: 0,
        modelType: "None",
        modelTypeKey: "calModelNone",
        coefficients: null,
        metrics: { trainMae: null, valMae: null, valR2: null },
        predictions: [],
        trainedAt: new Date().toISOString(),
        warning: `Only ${n} reference sample(s) available. At least 4 samples are required for an exploratory fit and 8+ independent samples for a validation split with MAE and R².`,
        warningKey: "calWarnLt4",
        warningVars: { n }
      };
    }

    // Exploratory 1-feature OLS when 4 <= n < 8 (no fake R² or validation claims)
    if (n < 8) {
      const X = calSamples.map((s) => [1, Number(s.features.leafAreaPct || 0)]);
      const y = calSamples.map((s) => Number(s.actualMassG));
      const coef = fitOLS(X, y);
      if (!coef) {
        return {
          isCalibrated: false,
          status: "Insufficient Data",
          statusKey: "calStatusInsufficient",
          version: "uncalibrated",
          sampleCount: n,
          trainCount: n,
          valCount: 0,
          modelType: "OLS Failed (Zero Variance)",
          modelTypeKey: "calModelZeroVar",
          coefficients: null,
          metrics: { trainMae: null, valMae: null, valR2: null },
          predictions: [],
          trainedAt: new Date().toISOString(),
          warning: "Reference samples have identical area features, preventing least-squares inversion. Add diverse tray weights/coverage.",
          warningKey: "calWarnZeroVar",
          warningVars: {}
        };
      }

      const preds = X.map((row) => Number(predictRow(coef, row).toFixed(2)));
      const { mae } = computeMetrics(y, preds);
      const predictionRows = calSamples.map((s, idx) => ({
        refId: s.refId,
        refClass: s.refClass,
        split: "Train (Exploratory)",
        splitKey: "calSplitTrainExp",
        actualG: Number(s.actualMassG.toFixed(2)),
        predictedG: preds[idx],
        errorG: Number((preds[idx] - s.actualMassG).toFixed(2))
      }));

      return {
        isCalibrated: false,
        status: "Exploratory Fit (Tiny Dataset)",
        statusKey: "calStatusExploratory",
        version: `exp-ols-n${n}`,
        sampleCount: n,
        trainCount: n,
        valCount: 0,
        modelType: "1-Feature OLS: Mass ~ Intercept + LeafArea%",
        modelTypeKey: "calModel1F",
        coefficients: {
          intercept: Number(coef[0].toFixed(4)),
          leafAreaPct: Number(coef[1].toFixed(4))
        },
        metrics: { trainMae: mae, valMae: null, valR2: null },
        predictions: predictionRows,
        trainedAt: new Date().toISOString(),
        warning: `Dataset size (${n}) is under 8 samples. Only exploratory in-sample MAE is shown; validation R² is omitted because tiny datasets cannot verify generalization.`,
        warningKey: "calWarnTiny",
        warningVars: { n }
      };
    }

    // n >= 8: Perform deterministic 75/25 train/validation split
    const trainSet = [];
    const valSet = [];
    calSamples.forEach((s, idx) => {
      if (idx % 4 === 3) valSet.push(s);
      else trainSet.push(s);
    });

    const buildX2 = (arr) =>
      arr.map((s) => [
        1,
        Number(s.features.leafAreaPct || 0),
        Number(s.features.greenPct || 0)
      ]);
    const buildX1 = (arr) =>
      arr.map((s) => [
        1,
        Number(s.features.leafAreaPct || 0)
      ]);

    const yTrain = trainSet.map((s) => Number(s.actualMassG));
    let useTwoFeatures = true;
    let XTrain = buildX2(trainSet);
    let coef = fitOLS(XTrain, yTrain);

    if (!coef) {
      useTwoFeatures = false;
      XTrain = buildX1(trainSet);
      coef = fitOLS(XTrain, yTrain);
    }

    if (!coef) {
      return {
        isCalibrated: false,
        status: "Insufficient Data",
        statusKey: "calStatusInsufficient",
        version: "uncalibrated",
        sampleCount: n,
        trainCount: trainSet.length,
        valCount: valSet.length,
        modelType: "OLS Singular Matrix",
        modelTypeKey: "calModelSingular",
        coefficients: null,
        metrics: { trainMae: null, valMae: null, valR2: null },
        predictions: [],
        trainedAt: new Date().toISOString(),
        warning: "Training features lack distinct variation (identical images/coverage). Capture varied reference tray samples.",
        warningKey: "calWarnSingular",
        warningVars: {}
      };
    }

    const trainPreds = XTrain.map((r) => Number(predictRow(coef, r).toFixed(2)));
    const XVal = useTwoFeatures ? buildX2(valSet) : buildX1(valSet);
    const yVal = valSet.map((s) => Number(s.actualMassG));
    const valPreds = XVal.map((r) => Number(predictRow(coef, r).toFixed(2)));

    const trainMetrics = computeMetrics(yTrain, trainPreds);
    const valMetrics = computeMetrics(yVal, valPreds);

    const predictionRows = [
      ...valSet.map((s, i) => ({
        refId: s.refId,
        refClass: s.refClass,
        split: "Validation",
        splitKey: "calSplitVal",
        actualG: Number(s.actualMassG.toFixed(2)),
        predictedG: valPreds[i],
        errorG: Number((valPreds[i] - s.actualMassG).toFixed(2))
      })),
      ...trainSet.map((s, i) => ({
        refId: s.refId,
        refClass: s.refClass,
        split: "Train",
        splitKey: "calSplitTrain",
        actualG: Number(s.actualMassG.toFixed(2)),
        predictedG: trainPreds[i],
        errorG: Number((trainPreds[i] - s.actualMassG).toFixed(2))
      }))
    ];

    const coefObj = useTwoFeatures
      ? {
          intercept: Number(coef[0].toFixed(4)),
          leafAreaPct: Number(coef[1].toFixed(4)),
          greenPct: Number(coef[2].toFixed(4))
        }
      : {
          intercept: Number(coef[0].toFixed(4)),
          leafAreaPct: Number(coef[1].toFixed(4))
        };

    const isLowR2 = valMetrics.r2 !== null && valMetrics.r2 < 0.5;

    return {
      isCalibrated: true,
      status: "Calibrated (Lab Prototype OLS)",
      statusKey: "calStatusCalibrated",
      version: `ols-v1-n${n}`,
      sampleCount: n,
      trainCount: trainSet.length,
      valCount: valSet.length,
      modelType: useTwoFeatures
        ? "2-Feature OLS: Mass ~ Intercept + LeafArea% + Green%"
        : "1-Feature OLS (Collinear Green%): Mass ~ Intercept + LeafArea%",
      modelTypeKey: useTwoFeatures ? "calModel2F" : "calModel1FCollinear",
      coefficients: coefObj,
      metrics: {
        trainMae: trainMetrics.mae,
        valMae: valMetrics.mae,
        valR2: valMetrics.r2
      },
      predictions: predictionRows,
      trainedAt: new Date().toISOString(),
      warning: isLowR2
        ? "Validation R² is low (< 0.50). Add more controlled reference tray samples across lighting conditions."
        : "Prototype least-squares fit computed on user-provided tray samples. Physical field validation still required.",
      warningKey: isLowR2 ? "calWarnLowR2" : "calWarnPrototypeFit",
      warningVars: {}
    };
  }

  function predictMassWithModel(model, features) {
    if (!model || !model.coefficients || !features) return null;
    const c = model.coefficients;
    const est =
      (c.intercept || 0) +
      (c.leafAreaPct || 0) * Number(features.leafAreaPct || 0) +
      (c.greenPct || 0) * Number(features.greenPct || 0);
    return Number(Math.max(0, est).toFixed(2));
  }

  /* ------------------------------------------------------------
     3. Experimental FLC Assessment Engine
  ------------------------------------------------------------ */
  function evaluateExperimentalFlc(gravimetricResult, flcConfig) {
    const cfg = flcConfig || LV.Storage.DEFAULT_FLC_CONFIG;
    const weights = cfg.includedClasses || {};
    const totalMass = gravimetricResult.totalEstimatedMassG;

    let weightedFineMass = 0;
    const activeTerms = [];

    CLASSES.forEach((cls) => {
      const w = Number(weights[cls] || 0);
      if (w > 0) {
        const classMass = Number(gravimetricResult.masses[cls] || 0);
        weightedFineMass += classMass * w;
        activeTerms.push(w === 1 ? `${cls} (${classMass.toFixed(2)}g)` : `${w}×${cls} (${classMass.toFixed(2)}g)`);
      }
    });

    const computedIndex = totalMass > 0
      ? Number(Math.min(100, (weightedFineMass / totalMass) * 100).toFixed(1))
      : 0;

    const formulaText = activeTerms.length
      ? `[ ${activeTerms.join(" + ")} ] / ${totalMass.toFixed(2)}g × 100`
      : "No fine-leaf classes selected in FLC configuration.";
    const formulaKey = activeTerms.length ? null : "flcFormulaEmpty";

    if (!cfg.confirmed) {
      return {
        status: "Provisional (Pending Tocklai Confirmation)",
        statusKey: "flcStatusProvisional",
        confirmed: false,
        indexPct: computedIndex,
        weightedFineMassG: Number(weightedFineMass.toFixed(2)),
        totalMassG: totalMass,
        formula: formulaText,
        formulaKey,
        protocolName: cfg.protocolName || "Pending Tocklai Consultation",
        protocolKey: cfg.protocolName ? null : "flcProtoFallbackPending",
        note: "FLC is marked PROVISIONAL. Class-wise mass estimates are active, but official Tocklai reference weighting/definition has not yet been confirmed.",
        noteKey: "flcNoteProvisional",
        noteVars: {}
      };
    }

    return {
      status: "Research-Configured (Experimental)",
      statusKey: "flcStatusConfigured",
      confirmed: true,
      indexPct: computedIndex,
      weightedFineMassG: Number(weightedFineMass.toFixed(2)),
      totalMassG: totalMass,
      formula: formulaText,
      formulaKey,
      protocolName: cfg.protocolName || "Research-Configured Protocol",
      protocolKey: cfg.protocolName ? null : "flcProtoFallbackConfigured",
      note: `Computed from class-wise estimated mass under configured protocol (${cfg.protocolName}). Pending real-world factory & lab validation.`,
      noteKey: "flcNoteConfigured",
      noteVars: { name: cfg.protocolName || "Research-Configured Protocol" }
    };
  }

  LV.Calibration = {
    CLASSES,
    normalizeProportions,
    computeGravimetricAllocation,
    trainCalibrationModel,
    predictMassWithModel,
    evaluateExperimentalFlc
  };
})(window);

