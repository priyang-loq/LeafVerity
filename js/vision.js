/**
 * LeafVerity 2.0 – Computer Vision & Image Preprocessing Pipeline (Experimental)
 *
 * Uses HTML5 Canvas API to perform:
 * 1. Aspect-preserving resize & pixel extraction
 * 2. RGB -> HSV conversion
 * 3. Average RGB, Brightness, Saturation
 * 4. Adjustable-threshold experimental segmentation overlay (Green, Brown/Yellow, Background)
 * 5. Image quality checks (resolution, exposure, sharpness/edge-contrast, leaf signal)
 * 6. Connected-component region count & area features
 * 7. Transparent untrained feature-based heuristic for initial class proportions
 *
 * Honesty Notice:
 * Pixel/HSV segmentation is experimental computer vision — NOT a validated leaf classifier.
 */

(function (global) {
  "use strict";

  const LV = (global.LeafVerity = global.LeafVerity || {});

  function tr(key, vars, fallback) {
    var I = global.LeafVerity && global.LeafVerity.I18n;
    if (I && typeof I.t === "function") return I.t(key, vars);
    return fallback || key;
  }

  function rgbToHsv(r, g, b) {
    const rn = r / 255;
    const gn = g / 255;
    const bn = b / 255;
    const max = Math.max(rn, gn, bn);
    const min = Math.min(rn, gn, bn);
    const d = max - min;

    let h = 0;
    if (d !== 0) {
      if (max === rn) h = ((gn - bn) / d) % 6;
      else if (max === gn) h = (bn - rn) / d + 2;
      else h = (rn - gn) / d + 4;
      h *= 60;
      if (h < 0) h += 360;
    }

    const s = max === 0 ? 0 : d / max;
    const v = max;
    return { h, s, v };
  }

  function decodeFileToImage(file) {
    return new Promise((resolve, reject) => {
      if (!file || !file.type || !file.type.startsWith("image/")) {
        const displayName = file ? file.name : tr("commonUnknown", null, "unknown");
        reject(new Error(tr("visErrUnsupported", { name: displayName }, `Unsupported file type (${file ? file.name : "unknown"}). Please select PNG, JPG, or WEBP.`)));
        return;
      }
      const reader = new FileReader();
      reader.onerror = () => reject(new Error(tr("visErrReadFailed", { name: file.name }, `Failed to read file "${file.name}".`)));
      reader.onload = (e) => {
        const img = new Image();
        img.onload = () => {
          if (!img.naturalWidth || !img.naturalHeight) {
            reject(new Error(tr("visErrCorruptZero", { name: file.name }, `Image "${file.name}" appears corrupted (0×0 dimensions).`)));
            return;
          }
          resolve({ img, dataUrl: e.target.result, name: file.name, sizeBytes: file.size });
        };
        img.onerror = () => reject(new Error(tr("visErrCorruptUnreadable", { name: file.name }, `Corrupted or unreadable image file: "${file.name}".`)));
        img.src = e.target.result;
      };
      reader.readAsDataURL(file);
    });
  }

  function loadDataUrlToImage(dataUrl) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error(tr("visErrDecodeData", null, "Could not decode image data.")));
      img.src = dataUrl;
    });
  }

  /**
   * Executes the 10-step preprocessing & segmentation pipeline.
   * @param {HTMLImageElement} img
   * @param {number} thresholdSlider 10..80 (controls HSV saturation sensitivity; default 22)
   */
  function processImage(img, thresholdSlider = 22) {
    const natW = img.naturalWidth;
    const natH = img.naturalHeight;

    // 1. Resize while preserving aspect ratio
    const maxSide = 420;
    const scale = Math.min(1, maxSide / Math.max(natW, natH));
    const w = Math.max(1, Math.round(natW * scale));
    const h = Math.max(1, Math.round(natH * scale));

    const srcCanvas = document.createElement("canvas");
    srcCanvas.width = w;
    srcCanvas.height = h;
    const srcCtx = srcCanvas.getContext("2d", { willReadFrequently: true });
    srcCtx.drawImage(img, 0, 0, w, h);

    const originalDataUrl = srcCanvas.toDataURL("image/jpeg", 0.86);
    const srcImageData = srcCtx.getImageData(0, 0, w, h);
    const src = srcImageData.data;

    // Output segmentation overlay canvas
    const outCanvas = document.createElement("canvas");
    outCanvas.width = w;
    outCanvas.height = h;
    const outCtx = outCanvas.getContext("2d");
    const outImageData = outCtx.createImageData(w, h);
    const out = outImageData.data;

    // Threshold mapping: higher slider => stricter saturation/value requirement (fewer pixels selected)
    const minSat = Math.max(0.06, Math.min(0.65, thresholdSlider / 100));
    const minVal = 0.11;

    let sumR = 0;
    let sumG = 0;
    let sumB = 0;
    let sumLuma = 0;
    let sumSat = 0;
    let greenCount = 0;
    let brownCount = 0;
    let bgCount = 0;
    let validCount = 0;

    // HSV hue buckets
    const hueBuckets = { green: 0, yellowGreen: 0, brownAmber: 0, neutralOther: 0 };

    // Luminance array for sharpness check + binary mask for connected components
    const lumaGrid = new Float32Array(w * h);
    const fgMask = new Uint8Array(w * h);

    for (let idx = 0, p = 0; idx < src.length; idx += 4, p++) {
      const r = src[idx];
      const g = src[idx + 1];
      const b = src[idx + 2];
      const a = src[idx + 3];

      const luma = 0.299 * r + 0.587 * g + 0.114 * b;
      lumaGrid[p] = luma;

      if (a < 128) {
        out[idx] = 242;
        out[idx + 1] = 240;
        out[idx + 2] = 233;
        out[idx + 3] = 255;
        continue;
      }

      validCount += 1;
      sumR += r;
      sumG += g;
      sumB += b;
      sumLuma += luma;

      const { h: hue, s: sat, v: val } = rgbToHsv(r, g, b);
      sumSat += sat;

      const isGreen = hue >= 65 && hue <= 165 && sat >= minSat && val >= minVal && g >= r * 0.94 && g >= b * 0.94;
      const isBrown = !isGreen && hue >= 12 && hue < 65 && sat >= Math.max(0.12, minSat * 0.85) && val >= 0.09;

      if (isGreen) {
        greenCount += 1;
        fgMask[p] = 1;
        if (hue >= 85) hueBuckets.green += 1;
        else hueBuckets.yellowGreen += 1;

        // Blend original pixel with crisp emerald overlay
        out[idx] = Math.round(r * 0.45 + 32 * 0.55);
        out[idx + 1] = Math.round(g * 0.45 + 138 * 0.55);
        out[idx + 2] = Math.round(b * 0.45 + 88 * 0.55);
        out[idx + 3] = 255;
      } else if (isBrown) {
        brownCount += 1;
        fgMask[p] = 1;
        hueBuckets.brownAmber += 1;

        // Blend original pixel with amber overlay
        out[idx] = Math.round(r * 0.45 + 217 * 0.55);
        out[idx + 1] = Math.round(g * 0.45 + 119 * 0.55);
        out[idx + 2] = Math.round(b * 0.45 + 6 * 0.55);
        out[idx + 3] = 255;
      } else {
        bgCount += 1;
        hueBuckets.neutralOther += 1;

        // Desaturate & soften background for clear visual contrast
        const gray = Math.round(luma * 0.55 + 100 * 0.45);
        out[idx] = gray;
        out[idx + 1] = gray;
        out[idx + 2] = gray;
        out[idx + 3] = 255;
      }
    }

    outCtx.putImageData(outImageData, 0, 0);
    const processedDataUrl = outCanvas.toDataURL("image/jpeg", 0.86);

    const denom = Math.max(1, validCount);
    const avgR = Math.round(sumR / denom);
    const avgG = Math.round(sumG / denom);
    const avgB = Math.round(sumB / denom);
    const brightnessRaw = sumLuma / denom;
    const brightnessPct = Number(((brightnessRaw / 255) * 100).toFixed(1));
    const saturationPct = Number(((sumSat / denom) * 100).toFixed(1));
    const greenPct = Number(((greenCount / denom) * 100).toFixed(1));
    const brownPct = Number(((brownCount / denom) * 100).toFixed(1));
    const backgroundPct = Number(Math.max(0, 100 - greenPct - brownPct).toFixed(1));
    const leafAreaPct = Number((greenPct + brownPct).toFixed(1));

    // Connected component region estimate & edge sharpness
    const regionStats = estimateConnectedRegions(fgMask, w, h);
    const sharpnessScore = estimateEdgeContrast(lumaGrid, w, h);

    // Quality Checks
    const qualityChecks = runQualityChecks({
      natW,
      natH,
      brightnessPct,
      leafAreaPct,
      sharpnessScore
    });

    const features = {
      originalResolution: `${natW} × ${natH} px`,
      processedResolution: `${w} × ${h} px`,
      threshold: thresholdSlider,
      avgR,
      avgG,
      avgB,
      brightnessRaw: Number(brightnessRaw.toFixed(1)),
      brightnessPct,
      saturationPct,
      greenPct,
      brownPct,
      backgroundPct,
      leafAreaPct,
      regionCount: regionStats.regionCount,
      meanRegionAreaPx: regionStats.meanRegionAreaPx,
      sharpnessScore,
      hsvDistribution: {
        green: Number(((hueBuckets.green / denom) * 100).toFixed(1)),
        yellowGreen: Number(((hueBuckets.yellowGreen / denom) * 100).toFixed(1)),
        brownAmber: Number(((hueBuckets.brownAmber / denom) * 100).toFixed(1)),
        neutralOther: Number(((hueBuckets.neutralOther / denom) * 100).toFixed(1))
      }
    };

    return {
      originalDataUrl,
      processedDataUrl,
      features,
      qualityChecks
    };
  }

  /**
   * 4-connected component scan on downscaled mask to estimate approximate candidate leaf regions.
   */
  function estimateConnectedRegions(fgMask, w, h) {
    const step = Math.max(1, Math.floor(Math.max(w, h) / 140));
    const mw = Math.max(1, Math.floor(w / step));
    const mh = Math.max(1, Math.floor(h / step));
    const grid = new Uint8Array(mw * mh);

    for (let y = 0; y < mh; y++) {
      for (let x = 0; x < mw; x++) {
        grid[y * mw + x] = fgMask[(y * step) * w + (x * step)];
      }
    }

    const visited = new Uint8Array(mw * mh);
    let regionCount = 0;
    let totalArea = 0;
    const stack = [];

    for (let i = 0; i < grid.length; i++) {
      if (grid[i] === 1 && !visited[i]) {
        let area = 0;
        stack.push(i);
        visited[i] = 1;

        while (stack.length > 0) {
          const cur = stack.pop();
          area += 1;
          const cx = cur % mw;
          const cy = Math.floor(cur / mw);

          if (cx > 0) {
            const left = cur - 1;
            if (grid[left] === 1 && !visited[left]) { visited[left] = 1; stack.push(left); }
          }
          if (cx + 1 < mw) {
            const right = cur + 1;
            if (grid[right] === 1 && !visited[right]) { visited[right] = 1; stack.push(right); }
          }
          if (cy > 0) {
            const up = cur - mw;
            if (grid[up] === 1 && !visited[up]) { visited[up] = 1; stack.push(up); }
          }
          if (cy + 1 < mh) {
            const down = cur + mw;
            if (grid[down] === 1 && !visited[down]) { visited[down] = 1; stack.push(down); }
          }
        }

        // Ignore tiny isolated noise (< 4 sampled cells)
        if (area >= 4) {
          regionCount += 1;
          totalArea += area;
        }
      }
    }

    const meanRegionAreaPx = regionCount > 0 ? Math.round((totalArea * step * step) / regionCount) : 0;
    return { regionCount, meanRegionAreaPx };
  }

  function estimateEdgeContrast(lumaGrid, w, h) {
    if (w < 3 || h < 3) return 0;
    let sumSq = 0;
    let count = 0;
    for (let y = 1; y < h - 1; y += 2) {
      for (let x = 1; x < w - 1; x += 2) {
        const c = lumaGrid[y * w + x];
        const lap = Math.abs(
          4 * c -
          lumaGrid[y * w + (x - 1)] -
          lumaGrid[y * w + (x + 1)] -
          lumaGrid[(y - 1) * w + x] -
          lumaGrid[(y + 1) * w + x]
        );
        sumSq += lap;
        count += 1;
      }
    }
    return Number((sumSq / Math.max(1, count)).toFixed(1));
  }

  function runQualityChecks({ natW, natH, brightnessPct, leafAreaPct, sharpnessScore }) {
    const checks = [];

    if (natW >= 640 && natH >= 480) {
      checks.push({
        label: tr("visQcResolution", null, "Resolution"),
        labelKey: "visQcResolution",
        status: "pass",
        detail: tr("visQcResAdequate", { w: natW, h: natH }, `${natW}×${natH} px (Adequate)`),
        detailKey: "visQcResAdequate",
        detailVars: { w: natW, h: natH }
      });
    } else if (natW >= 300 && natH >= 200) {
      checks.push({
        label: tr("visQcResolution", null, "Resolution"),
        labelKey: "visQcResolution",
        status: "warn",
        detail: tr("visQcResLow", { w: natW, h: natH }, `${natW}×${natH} px (Low; >=640×480 preferred)`),
        detailKey: "visQcResLow",
        detailVars: { w: natW, h: natH }
      });
    } else {
      checks.push({
        label: tr("visQcResolution", null, "Resolution"),
        labelKey: "visQcResolution",
        status: "fail",
        detail: tr("visQcResSmall", { w: natW, h: natH }, `${natW}×${natH} px (Too small)`),
        detailKey: "visQcResSmall",
        detailVars: { w: natW, h: natH }
      });
    }

    if (brightnessPct >= 22 && brightnessPct <= 82) {
      checks.push({
        label: tr("visQcIllumination", null, "Illumination"),
        labelKey: "visQcIllumination",
        status: "pass",
        detail: tr("visQcIllumBalanced", { pct: brightnessPct }, `${brightnessPct}% brightness (Balanced)`),
        detailKey: "visQcIllumBalanced",
        detailVars: { pct: brightnessPct }
      });
    } else {
      const illumKey = brightnessPct < 22 ? "visQcIllumUnder" : "visQcIllumOver";
      checks.push({
        label: tr("visQcIllumination", null, "Illumination"),
        labelKey: "visQcIllumination",
        status: "warn",
        detail: tr(illumKey, { pct: brightnessPct }, `${brightnessPct}% brightness (${brightnessPct < 22 ? "Underexposed" : "Overexposed"})`),
        detailKey: illumKey,
        detailVars: { pct: brightnessPct }
      });
    }

    if (leafAreaPct >= 15) {
      checks.push({
        label: tr("visQcLeafSignal", null, "Candidate Leaf Signal"),
        labelKey: "visQcLeafSignal",
        status: "pass",
        detail: tr("visQcLeafOk", { pct: leafAreaPct }, `${leafAreaPct}% foreground detected`),
        detailKey: "visQcLeafOk",
        detailVars: { pct: leafAreaPct }
      });
    } else {
      checks.push({
        label: tr("visQcLeafSignal", null, "Candidate Leaf Signal"),
        labelKey: "visQcLeafSignal",
        status: "warn",
        detail: tr("visQcLeafAdjust", { pct: leafAreaPct }, `${leafAreaPct}% foreground (Adjust threshold or framing)`),
        detailKey: "visQcLeafAdjust",
        detailVars: { pct: leafAreaPct }
      });
    }

    if (sharpnessScore >= 8) {
      checks.push({
        label: tr("visQcEdgeContrast", null, "Edge Contrast"),
        labelKey: "visQcEdgeContrast",
        status: "pass",
        detail: tr("visQcEdgeClear", { score: sharpnessScore }, `Score ${sharpnessScore} (Clear edges)`),
        detailKey: "visQcEdgeClear",
        detailVars: { score: sharpnessScore }
      });
    } else {
      checks.push({
        label: tr("visQcEdgeContrast", null, "Edge Contrast"),
        labelKey: "visQcEdgeContrast",
        status: "warn",
        detail: tr("visQcEdgeSoft", { score: sharpnessScore }, `Score ${sharpnessScore} (Soft focus / low contrast)`),
        detailKey: "visQcEdgeSoft",
        detailVars: { score: sharpnessScore }
      });
    }

    return checks;
  }

  /**
   * Transparent, UNTRAINED experimental feature-based proportion suggestion.
   * Explicitly does NOT represent a trained ML classifier.
   */
  function suggestExperimentalClassProportions(features) {
    const greenRatio = features.greenPct / Math.max(1, features.leafAreaPct);
    const brownRatio = features.brownPct / Math.max(1, features.leafAreaPct);
    const satFactor = Math.min(1, features.saturationPct / 65);

    // Transparent heuristic weights solely to initialize editable sliders/inputs
    const wTwoBud = Math.max(8, 22 * greenRatio * satFactor + (features.regionCount >= 10 ? 8 : 2));
    const wFine = Math.max(8, 26 * greenRatio + (features.hsvDistribution.green * 0.25));
    const wSingle = Math.max(8, 18 + (features.hsvDistribution.yellowGreen * 0.2));
    const wCoarse = Math.max(6, 14 + brownRatio * 24);
    const wStem = Math.max(4, 6 + brownRatio * 18);

    const raw = {
      "Fine leaf": wFine,
      "Coarse leaf": wCoarse,
      "Single leaf": wSingle,
      "Two leaves and a bud": wTwoBud,
      "Coarse leaf and stem": wStem
    };

    const sum = Object.values(raw).reduce((a, b) => a + b, 0);
    const normalized = {};
    let running = 0;
    const keys = Object.keys(raw);
    keys.forEach((k, idx) => {
      if (idx === keys.length - 1) {
        normalized[k] = Number(Math.max(0, 100 - running).toFixed(1));
      } else {
        const val = Number(((raw[k] / sum) * 100).toFixed(1));
        normalized[k] = val;
        running += val;
      }
    });

    return normalized;
  }

  /**
   * Generates a synthetic test tray image (for quick demonstration without local files).
   */
  function createSyntheticTrayDataUrl(variant = "mixed") {
    const c = document.createElement("canvas");
    c.width = 560;
    c.height = 380;
    const ctx = c.getContext("2d");

    // Matte reference tray background
    ctx.fillStyle = "#ece9df";
    ctx.fillRect(0, 0, 560, 380);
    ctx.strokeStyle = "#d3cec0";
    ctx.lineWidth = 4;
    ctx.strokeRect(14, 14, 532, 352);

    const leaves = variant === "coarse"
      ? [
          { x: 140, y: 120, rx: 75, ry: 26, rot: 0.3, col: "#4c7a34" },
          { x: 270, y: 150, rx: 85, ry: 28, rot: -0.2, col: "#6b7d31" },
          { x: 400, y: 130, rx: 78, ry: 24, rot: 0.5, col: "#8d742c" },
          { x: 180, y: 255, rx: 88, ry: 27, rot: -0.4, col: "#5b7532" },
          { x: 350, y: 260, rx: 82, ry: 25, rot: 0.25, col: "#926e2d" }
        ]
      : [
          { x: 120, y: 110, rx: 52, ry: 17, rot: -0.4, col: "#2d6a4f" },
          { x: 215, y: 95, rx: 46, ry: 15, rot: 0.3, col: "#40916c" },
          { x: 320, y: 120, rx: 55, ry: 18, rot: -0.2, col: "#347d54" },
          { x: 430, y: 115, rx: 48, ry: 16, rot: 0.45, col: "#2b6e49" },
          { x: 145, y: 215, rx: 56, ry: 18, rot: 0.25, col: "#3b875d" },
          { x: 265, y: 225, rx: 60, ry: 19, rot: -0.35, col: "#2d6a4f" },
          { x: 390, y: 230, rx: 50, ry: 17, rot: 0.15, col: "#528c45" },
          { x: 205, y: 300, rx: 48, ry: 15, rot: -0.1, col: "#85963a" },
          { x: 335, y: 305, rx: 45, ry: 15, rot: 0.5, col: "#9a7b32" }
        ];

    leaves.forEach((lf) => {
      ctx.save();
      ctx.translate(lf.x, lf.y);
      ctx.rotate(lf.rot);
      ctx.fillStyle = lf.col;
      ctx.beginPath();
      ctx.ellipse(0, 0, lf.rx, lf.ry, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "rgba(255,255,255,0.28)";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-lf.rx * 0.8, 0);
      ctx.lineTo(lf.rx * 0.8, 0);
      ctx.stroke();
      ctx.restore();
    });

    return c.toDataURL("image/png");
  }

  LV.Vision = {
    decodeFileToImage,
    loadDataUrlToImage,
    processImage,
    suggestExperimentalClassProportions,
    createSyntheticTrayDataUrl
  };
})(window);

