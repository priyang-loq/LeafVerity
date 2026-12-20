/**
 * LeafVerity 2.0 – HiDPI Canvas Charting Module
 * Zero external network dependencies; renders crisp responsive charts offline.
 */

(function (global) {
  "use strict";

  const LV = (global.LeafVerity = global.LeafVerity || {});

  const CHART_FONT_FAMILY = "-apple-system, BlinkMacSystemFont, 'Segoe UI', 'Noto Sans Bengali', 'Nirmala UI', 'Kohinoor Bangla', sans-serif";

  function tr(key, vars, fallback) {
    var I = global.LeafVerity && global.LeafVerity.I18n;
    if (I && typeof I.t === "function") return I.t(key, vars);
    return fallback || key;
  }

  function getLang() {
    var I = global.LeafVerity && global.LeafVerity.I18n;
    if (I && typeof I.getLang === "function") return I.getLang();
    return "en";
  }

  function translateClass(cls) {
    var I = global.LeafVerity && global.LeafVerity.I18n;
    if (I && typeof I.translateClassName === "function") return I.translateClassName(cls);
    return cls;
  }

  function fmtNum(val, decimals) {
    var I = global.LeafVerity && global.LeafVerity.I18n;
    if (I && typeof I.formatNumber === "function") return I.formatNumber(val, decimals);
    if (val === null || val === undefined || val === "") return "";
    var num = Number(val);
    if (!Number.isFinite(num)) return "";
    return typeof decimals === "number" ? num.toFixed(decimals) : String(num);
  }

  function prepareCanvas(canvas) {
    if (!canvas || !canvas.parentElement) return null;
    const rect = canvas.parentElement.getBoundingClientRect();
    const width = Math.max(240, Math.floor(rect.width));
    const height = Math.max(180, Math.floor(rect.height));
    const dpr = global.devicePixelRatio || 1;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);
    return { ctx, width, height };
  }

  function roundedRect(ctx, x, y, w, h, r) {
    const rad = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.lineTo(x + w - rad, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
    ctx.lineTo(x + w, y + h - rad);
    ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
    ctx.lineTo(x + rad, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
    ctx.lineTo(x, y + rad);
    ctx.quadraticCurveTo(x, y, x + rad, y);
    ctx.closePath();
  }

  function drawEmptyMessage(canvas, message) {
    const prep = prepareCanvas(canvas);
    if (!prep) return;
    const { ctx, width, height } = prep;
    ctx.fillStyle = "#66756d";
    ctx.font = `500 13px ${CHART_FONT_FAMILY}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(message, width / 2, height / 2);
  }

  /**
   * 1. Horizontal bar chart for Class-Wise Mass Distribution (grams)
   */
  function drawClassMassChart(canvas, massMap, emptyLabel) {
    const classes = LV.Calibration ? LV.Calibration.CLASSES : Object.keys(massMap || {});
    const total = classes.reduce((acc, c) => acc + Number((massMap && massMap[c]) || 0), 0);

    if (total <= 0) {
      drawEmptyMessage(canvas, emptyLabel || tr("chartEmptyMass", null, "No sample mass data available yet."));
      return;
    }

    const prep = prepareCanvas(canvas);
    if (!prep) return;
    const { ctx, width, height } = prep;

    const colors = {
      "Fine leaf": "#1b4332",
      "Two leaves and a bud": "#2d6a4f",
      "Single leaf": "#52b788",
      "Coarse leaf": "#c77d24",
      "Coarse leaf and stem": "#9e2a2b"
    };

    const items = classes.map((c) => ({
      label: translateClass(c),
      val: Number((massMap[c] || 0).toFixed(2)),
      color: colors[c] || "#40916c"
    }));
    const maxVal = Math.max(1, ...items.map((i) => i.val));

    const padLeft = getLang() === "as" ? 176 : 152;
    const padRight = 64;
    const padTop = 16;
    const padBottom = 18;
    const plotW = Math.max(60, width - padLeft - padRight);
    const plotH = Math.max(60, height - padTop - padBottom);
    const rowH = plotH / items.length;
    const barH = Math.min(26, rowH * 0.6);

    items.forEach((item, idx) => {
      const cy = padTop + idx * rowH + rowH / 2;
      const by = cy - barH / 2;
      const bw = (item.val / maxVal) * plotW;

      ctx.fillStyle = "#3c4a42";
      ctx.font = `600 11.5px ${CHART_FONT_FAMILY}`;
      ctx.textAlign = "right";
      ctx.textBaseline = "middle";
      ctx.fillText(item.label, padLeft - 10, cy, padLeft - 14);

      ctx.fillStyle = "#f1efe7";
      roundedRect(ctx, padLeft, by, plotW, barH, 5);
      ctx.fill();

      if (bw > 0) {
        ctx.fillStyle = item.color;
        roundedRect(ctx, padLeft, by, Math.max(6, bw), barH, 5);
        ctx.fill();
      }

      ctx.fillStyle = "#1a241f";
      ctx.font = `700 11.5px ${CHART_FONT_FAMILY}`;
      ctx.textAlign = "left";
      ctx.fillText(`${fmtNum(item.val, 1)} g`, padLeft + plotW + 8, cy);
    });
  }

  /**
   * 2. Processing Activity / Recent Sample Weights & Provisional FLC Chart
   */
  function drawActivityChart(canvas, samples) {
    if (!samples || samples.length === 0) {
      drawEmptyMessage(canvas, tr("chartEmptyActivity", null, "Save samples in Sample Scanner to track processing activity."));
      return;
    }

    const prep = prepareCanvas(canvas);
    if (!prep) return;
    const { ctx, width, height } = prep;

    const recent = samples.slice(0, 8).reverse();
    const padLeft = 42;
    const padRight = 18;
    const padTop = 24;
    const padBottom = 42;
    const plotW = Math.max(80, width - padLeft - padRight);
    const plotH = Math.max(80, height - padTop - padBottom);
    const maxWeight = Math.max(50, ...recent.map((s) => Number(s.sampleWeightG || 0)));

    // Gridlines
    ctx.font = `500 10.5px ${CHART_FONT_FAMILY}`;
    ctx.textAlign = "right";
    ctx.textBaseline = "middle";
    [0, 0.25, 0.5, 0.75, 1].forEach((f) => {
      const y = padTop + plotH - f * plotH;
      ctx.strokeStyle = "#e7ebe5";
      ctx.beginPath();
      ctx.moveTo(padLeft, y);
      ctx.lineTo(padLeft + plotW, y);
      ctx.stroke();
      ctx.fillStyle = "#66756d";
      ctx.fillText(`${fmtNum(Math.round(maxWeight * f))}g`, padLeft - 6, y);
    });

    const slotW = plotW / recent.length;
    const barW = Math.min(42, slotW * 0.58);

    recent.forEach((s, i) => {
      const cx = padLeft + i * slotW + slotW / 2;
      const val = Number(s.sampleWeightG || 0);
      const bh = (val / maxWeight) * plotH;
      const bx = cx - barW / 2;
      const by = padTop + plotH - bh;

      ctx.fillStyle = s.isDemo ? "#9bb5a7" : "#2d6a4f";
      roundedRect(ctx, bx, by, barW, Math.max(4, bh), 5);
      ctx.fill();

      ctx.fillStyle = "#1a241f";
      ctx.font = `700 10.5px ${CHART_FONT_FAMILY}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "bottom";
      ctx.fillText(`${fmtNum(val, 0)}g`, cx, by - 4);

      ctx.fillStyle = "#3c4a42";
      ctx.font = `600 10px ${CHART_FONT_FAMILY}`;
      ctx.textBaseline = "top";
      const shortId = s.sampleId.length > 10 ? s.sampleId.slice(-7) : s.sampleId;
      ctx.fillText(shortId, cx, padTop + plotH + 8);
    });
  }

  /**
   * 3. Calibration Actual vs Predicted Mass Scatter Plot
   */
  function drawCalibrationScatter(canvas, predictionRows) {
    if (!predictionRows || predictionRows.length === 0) {
      drawEmptyMessage(canvas, tr("chartEmptyCalScatter", null, "Train a calibration fit (4+ reference samples) to view predictions."));
      return;
    }

    const prep = prepareCanvas(canvas);
    if (!prep) return;
    const { ctx, width, height } = prep;

    const vals = predictionRows.flatMap((r) => [r.actualG, r.predictedG]);
    const maxVal = Math.max(10, Math.ceil(Math.max(...vals) * 1.15));

    const padLeft = 48;
    const padRight = 24;
    const padTop = 20;
    const padBottom = 38;
    const plotW = Math.max(80, width - padLeft - padRight);
    const plotH = Math.max(80, height - padTop - padBottom);

    // Axes & grid
    ctx.font = `500 10.5px ${CHART_FONT_FAMILY}`;
    [0, 0.5, 1].forEach((f) => {
      const y = padTop + plotH - f * plotH;
      const x = padLeft + f * plotW;
      ctx.strokeStyle = "#e7ebe5";
      ctx.beginPath();
      ctx.moveTo(padLeft, y);
      ctx.lineTo(padLeft + plotW, y);
      ctx.stroke();

      ctx.fillStyle = "#66756d";
      ctx.textAlign = "right";
      ctx.textBaseline = "middle";
      ctx.fillText(`${fmtNum(Math.round(maxVal * f))}g`, padLeft - 6, y);

      ctx.textAlign = "center";
      ctx.textBaseline = "top";
      ctx.fillText(`${fmtNum(Math.round(maxVal * f))}g`, x, padTop + plotH + 8);
    });

    // Ideal y = x diagonal
    ctx.strokeStyle = "#b8c7be";
    ctx.setLineDash([5, 4]);
    ctx.beginPath();
    ctx.moveTo(padLeft, padTop + plotH);
    ctx.lineTo(padLeft + plotW, padTop);
    ctx.stroke();
    ctx.setLineDash([]);

    // Points
    predictionRows.forEach((r) => {
      const px = padLeft + (r.actualG / maxVal) * plotW;
      const py = padTop + plotH - (r.predictedG / maxVal) * plotH;
      ctx.fillStyle = r.split === "Validation" ? "#c77d24" : "#2d6a4f";
      ctx.beginPath();
      ctx.arc(px, py, 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 1.5;
      ctx.stroke();
    });
  }

  /**
   * 4. Factory Comparison Bar Chart
   */
  function drawComparisonChart(canvas, growerVal, factoryVal) {
    const prep = prepareCanvas(canvas);
    if (!prep) return;
    const { ctx, width, height } = prep;

    const padLeft = 46;
    const padRight = 24;
    const padTop = 26;
    const padBottom = 40;
    const plotW = Math.max(80, width - padLeft - padRight);
    const plotH = Math.max(80, height - padTop - padBottom);

    ctx.font = `500 11px ${CHART_FONT_FAMILY}`;
    ctx.textAlign = "right";
    ctx.textBaseline = "middle";
    [0, 25, 50, 75, 100].forEach((tick) => {
      const y = padTop + plotH - (tick / 100) * plotH;
      ctx.strokeStyle = "#e7ebe5";
      ctx.beginPath();
      ctx.moveTo(padLeft, y);
      ctx.lineTo(padLeft + plotW, y);
      ctx.stroke();
      ctx.fillStyle = "#66756d";
      ctx.fillText(`${fmtNum(tick)}%`, padLeft - 8, y);
    });

    const bars = [
      { label: tr("chartGrowerAssessment", null, "Grower Assessment"), value: growerVal, color: "#2d6a4f" },
      { label: tr("chartFactoryAssessment", null, "Factory Assessment"), value: factoryVal, color: "#c77d24" }
    ];

    const slotW = plotW / 2;
    const barW = Math.min(92, slotW * 0.48);

    bars.forEach((b, idx) => {
      const cx = padLeft + idx * slotW + slotW / 2;
      const bh = (b.value / 100) * plotH;
      const bx = cx - barW / 2;
      const by = padTop + plotH - bh;

      ctx.fillStyle = b.color;
      roundedRect(ctx, bx, by, barW, Math.max(4, bh), 6);
      ctx.fill();

      ctx.fillStyle = "#1a241f";
      ctx.font = `700 13px ${CHART_FONT_FAMILY}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "bottom";
      ctx.fillText(`${fmtNum(b.value, 1)}%`, cx, by - 6);

      ctx.fillStyle = "#3c4a42";
      ctx.font = `600 12px ${CHART_FONT_FAMILY}`;
      ctx.textBaseline = "top";
      ctx.fillText(b.label, cx, padTop + plotH + 10);
    });
  }

  LV.Charts = {
    drawClassMassChart,
    drawActivityChart,
    drawCalibrationScatter,
    drawComparisonChart,
    drawEmptyMessage
  };
})(window);

