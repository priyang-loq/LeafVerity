/**
 * LeafVerity 2.0 – Genuine ISO/IEC 18004 QR Code Generator (Pure JavaScript)
 * Supports Byte mode (UTF-8), Error Correction Level M, Versions 1–12,
 * GF(256) Reed-Solomon error correction, and all 8 mask pattern evaluations.
 * No decorative patterns: produces real, scannable QR matrices.
 */

(function (global) {
  "use strict";

  const LV = (global.LeafVerity = global.LeafVerity || {});

  // ISO/IEC 18004 Table for ECC Level M: [totalCodewords, ecCodewordsPerBlock, group1Blocks, group1DataCW, group2Blocks, group2DataCW]
  const ECC_M_TABLE = {
    1:  [26,  10, 1, 16, 0, 0],
    2:  [44,  16, 1, 28, 0, 0],
    3:  [70,  26, 1, 44, 0, 0],
    4:  [100, 18, 2, 32, 0, 0],
    5:  [134, 24, 2, 43, 0, 0],
    6:  [172, 16, 4, 27, 0, 0],
    7:  [196, 18, 4, 31, 0, 0],
    8:  [242, 22, 2, 38, 2, 39],
    9:  [292, 22, 3, 36, 2, 37],
    10: [346, 26, 4, 43, 1, 44],
    11: [404, 30, 1, 50, 4, 51],
    12: [466, 22, 6, 36, 2, 37]
  };

  // Alignment pattern center coordinates per version (Versions 2–12)
  const ALIGNMENT_COORDS = {
    1: [],
    2: [6, 18],
    3: [6, 22],
    4: [6, 26],
    5: [6, 30],
    6: [6, 34],
    7: [6, 22, 38],
    8: [6, 24, 42],
    9: [6, 26, 46],
    10: [6, 28, 50],
    11: [6, 30, 54],
    12: [6, 32, 58]
  };

  // GF(256) log / antilog tables using primitive polynomial 0x11D
  const GF_EXP = new Uint8Array(512);
  const GF_LOG = new Uint8Array(256);
  (function initGF() {
    let x = 1;
    for (let i = 0; i < 255; i++) {
      GF_EXP[i] = x;
      GF_LOG[x] = i;
      x <<= 1;
      if (x & 0x100) x ^= 0x11d;
    }
    for (let i = 255; i < 512; i++) {
      GF_EXP[i] = GF_EXP[i - 255];
    }
  })();

  function gfMul(a, b) {
    if (a === 0 || b === 0) return 0;
    return GF_EXP[GF_LOG[a] + GF_LOG[b]];
  }

  function rsGeneratorPoly(degree) {
    let poly = [1];
    for (let i = 0; i < degree; i++) {
      const next = new Array(poly.length + 1).fill(0);
      const factor = GF_EXP[i];
      for (let j = 0; j < poly.length; j++) {
        next[j] ^= poly[j];
        next[j + 1] ^= gfMul(poly[j], factor);
      }
      poly = next;
    }
    return poly;
  }

  function rsComputeRemainder(data, ecCount) {
    const gen = rsGeneratorPoly(ecCount);
    const res = new Uint8Array(data.length + ecCount);
    res.set(data);
    for (let i = 0; i < data.length; i++) {
      const coef = res[i];
      if (coef !== 0) {
        for (let j = 0; j < gen.length; j++) {
          res[i + j] ^= gfMul(gen[j], coef);
        }
      }
    }
    return res.slice(data.length);
  }

  function utf8Bytes(str) {
    if (typeof TextEncoder !== "undefined") {
      return Array.from(new TextEncoder().encode(str));
    }
    const bytes = [];
    for (let i = 0; i < str.length; i++) {
      const code = str.charCodeAt(i);
      if (code < 0x80) bytes.push(code);
      else if (code < 0x800) bytes.push(0xc0 | (code >> 6), 0x80 | (code & 0x3f));
      else bytes.push(0xe0 | (code >> 12), 0x80 | ((code >> 6) & 0x3f), 0x80 | (code & 0x3f));
    }
    return bytes;
  }

  function selectVersion(byteLen) {
    for (let v = 1; v <= 12; v++) {
      const [, , g1b, g1d, g2b, g2d] = ECC_M_TABLE[v];
      const totalDataCW = g1b * g1d + g2b * g2d;
      const ccBits = v <= 9 ? 8 : 16;
      const totalDataBits = totalDataCW * 8;
      const neededBits = 4 + ccBits + byteLen * 8;
      if (neededBits <= totalDataBits) {
        return v;
      }
    }
    return -1;
  }

  function encodeDataCodewords(bytes, version) {
    const [, , g1b, g1d, g2b, g2d] = ECC_M_TABLE[version];
    const totalDataCW = g1b * g1d + g2b * g2d;
    const totalBits = totalDataCW * 8;
    const ccBits = version <= 9 ? 8 : 16;

    const bits = [];
    const pushBits = (val, len) => {
      for (let i = len - 1; i >= 0; i--) {
        bits.push((val >> i) & 1);
      }
    };

    // Byte mode indicator: 0100
    pushBits(0b0100, 4);
    pushBits(bytes.length, ccBits);
    bytes.forEach((b) => pushBits(b, 8));

    // Terminator up to 4 bits
    const rem = totalBits - bits.length;
    pushBits(0, Math.min(4, rem));

    // Pad to byte boundary
    while (bits.length % 8 !== 0) bits.push(0);

    // Convert to bytes
    const cw = [];
    for (let i = 0; i < bits.length; i += 8) {
      let byte = 0;
      for (let b = 0; b < 8; b++) byte = (byte << 1) | bits[i + b];
      cw.push(byte);
    }

    // Pad codewords alternating 0xEC, 0x11
    let padToggle = 0;
    while (cw.length < totalDataCW) {
      cw.push(padToggle % 2 === 0 ? 0xec : 0x11);
      padToggle += 1;
    }
    return cw;
  }

  function interleaveBlocks(dataCW, version) {
    const [, ecPerBlock, g1b, g1d, g2b, g2d] = ECC_M_TABLE[version];
    const dataBlocks = [];
    const ecBlocks = [];
    let offset = 0;

    for (let i = 0; i < g1b; i++) {
      const slice = dataCW.slice(offset, offset + g1d);
      offset += g1d;
      dataBlocks.push(slice);
      ecBlocks.push(Array.from(rsComputeRemainder(slice, ecPerBlock)));
    }
    for (let i = 0; i < g2b; i++) {
      const slice = dataCW.slice(offset, offset + g2d);
      offset += g2d;
      dataBlocks.push(slice);
      ecBlocks.push(Array.from(rsComputeRemainder(slice, ecPerBlock)));
    }

    const finalBytes = [];
    const maxDataLen = Math.max(g1d, g2d || 0);
    for (let i = 0; i < maxDataLen; i++) {
      for (let b = 0; b < dataBlocks.length; b++) {
        if (i < dataBlocks[b].length) finalBytes.push(dataBlocks[b][i]);
      }
    }
    for (let i = 0; i < ecPerBlock; i++) {
      for (let b = 0; b < ecBlocks.length; b++) {
        finalBytes.push(ecBlocks[b][i]);
      }
    }
    return finalBytes;
  }

  function buildBaseMatrix(version) {
    const size = version * 4 + 17;
    // matrix[r][c]: null = unassigned, 0 = light, 1 = dark; isFunc[r][c] = true if reserved function module
    const matrix = Array.from({ length: size }, () => new Array(size).fill(null));
    const isFunc = Array.from({ length: size }, () => new Array(size).fill(false));

    function setMod(r, c, val, func = true) {
      if (r < 0 || r >= size || c < 0 || c >= size) return;
      matrix[r][c] = val ? 1 : 0;
      if (func) isFunc[r][c] = true;
    }

    // Finder patterns + 1px white separators
    function placeFinder(top, left) {
      for (let r = -1; r <= 7; r++) {
        for (let c = -1; c <= 7; c++) {
          const rr = top + r;
          const cc = left + c;
          if (rr < 0 || rr >= size || cc < 0 || cc >= size) continue;
          if (r === -1 || r === 7 || c === -1 || c === 7) {
            setMod(rr, cc, 0, true);
          } else {
            const onBorder = r === 0 || r === 6 || c === 0 || c === 6;
            const inCenter = r >= 2 && r <= 4 && c >= 2 && c <= 4;
            setMod(rr, cc, onBorder || inCenter ? 1 : 0, true);
          }
        }
      }
    }

    placeFinder(0, 0);
    placeFinder(0, size - 7);
    placeFinder(size - 7, 0);

    // Alignment patterns
    const coords = ALIGNMENT_COORDS[version] || [];
    for (let i = 0; i < coords.length; i++) {
      for (let j = 0; j < coords.length; j++) {
        const cr = coords[i];
        const cc = coords[j];
        if (matrix[cr][cc] !== null) continue; // Overlaps finder
        for (let dr = -2; dr <= 2; dr++) {
          for (let dc = -2; dc <= 2; dc++) {
            const onEdge = Math.abs(dr) === 2 || Math.abs(dc) === 2;
            const isMid = dr === 0 && dc === 0;
            setMod(cr + dr, cc + dc, onEdge || isMid ? 1 : 0, true);
          }
        }
      }
    }

    // Timing patterns
    for (let i = 8; i < size - 8; i++) {
      const bit = i % 2 === 0 ? 1 : 0;
      if (!isFunc[6][i]) setMod(6, i, bit, true);
      if (!isFunc[i][6]) setMod(i, 6, bit, true);
    }

    // Dark module
    setMod(4 * version + 9, 8, 1, true);

    // Reserve format info zones
    for (let i = 0; i < 9; i++) {
      if (!isFunc[8][i]) setMod(8, i, 0, true);
      if (!isFunc[i][8]) setMod(i, 8, 0, true);
    }
    for (let i = 0; i < 8; i++) {
      setMod(8, size - 1 - i, 0, true);
      if (i < 7) setMod(size - 1 - i, 8, 0, true);
    }

    // Reserve version info zones (version >= 7)
    if (version >= 7) {
      for (let r = 0; r < 6; r++) {
        for (let c = 0; c < 3; c++) {
          setMod(size - 11 + c, r, 0, true);
          setMod(r, size - 11 + c, 0, true);
        }
      }
    }

    return { matrix, isFunc, size };
  }

  function placeDataBits(base, finalBytes) {
    const { size, isFunc } = base;
    const matrix = base.matrix.map((row) => row.slice());
    const bits = [];
    finalBytes.forEach((b) => {
      for (let i = 7; i >= 0; i--) bits.push((b >> i) & 1);
    });

    let bitIdx = 0;
    let upward = true;

    for (let right = size - 1; right >= 1; right -= 2) {
      if (right === 6) right = 5; // Skip timing column
      for (let step = 0; step < size; step++) {
        const r = upward ? size - 1 - step : step;
        for (let dx = 0; dx < 2; dx++) {
          const c = right - dx;
          if (!isFunc[r][c]) {
            matrix[r][c] = bitIdx < bits.length ? bits[bitIdx++] : 0;
          }
        }
      }
      upward = !upward;
    }

    return matrix;
  }

  function maskCondition(maskId, r, c) {
    switch (maskId) {
      case 0: return (r + c) % 2 === 0;
      case 1: return r % 2 === 0;
      case 2: return c % 3 === 0;
      case 3: return (r + c) % 3 === 0;
      case 4: return (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0;
      case 5: return ((r * c) % 2) + ((r * c) % 3) === 0;
      case 6: return (((r * c) % 2) + ((r * c) % 3)) % 2 === 0;
      case 7: return (((r + c) % 2) + ((r * c) % 3)) % 2 === 0;
      default: return false;
    }
  }

  function applyMask(dataMatrix, isFunc, maskId) {
    const size = dataMatrix.length;
    const masked = dataMatrix.map((row) => row.slice());
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        if (!isFunc[r][c] && maskCondition(maskId, r, c)) {
          masked[r][c] ^= 1;
        }
      }
    }
    return masked;
  }

  function computeFormatBits(maskId) {
    // ECC Level M = 00
    const data = (0b00 << 3) | maskId;
    let rem = data << 10;
    const poly = 0x537;
    for (let i = 14; i >= 10; i--) {
      if ((rem >> i) & 1) rem ^= poly << (i - 10);
    }
    return ((data << 10) | rem) ^ 0x5412;
  }

  function computeVersionBits(version) {
    let rem = version << 12;
    const poly = 0x1f25;
    for (let i = 17; i >= 12; i--) {
      if ((rem >> i) & 1) rem ^= poly << (i - 12);
    }
    return (version << 12) | rem;
  }

  function writeFormatAndVersion(matrix, version, maskId) {
    const size = matrix.length;
    const fmt = computeFormatBits(maskId);

    for (let i = 0; i < 15; i++) {
      const bit = (fmt >> i) & 1;
      // Vertical copy (top-left & bottom-left)
      if (i < 6) matrix[i][8] = bit;
      else if (i < 8) matrix[i + 1][8] = bit;
      else matrix[size - 15 + i][8] = bit;

      // Horizontal copy (top-right & top-left)
      if (i < 8) matrix[8][size - 1 - i] = bit;
      else if (i < 9) matrix[8][15 - i] = bit;
      else matrix[8][14 - i] = bit;
    }

    if (version >= 7) {
      const ver = computeVersionBits(version);
      for (let i = 0; i < 18; i++) {
        const bit = (ver >> i) & 1;
        const a = Math.floor(i / 3);
        const b = i % 3;
        matrix[a][size - 11 + b] = bit;
        matrix[size - 11 + b][a] = bit;
      }
    }
  }

  function penaltyScore(matrix) {
    const size = matrix.length;
    let score = 0;

    // N1: 5+ consecutive same-color modules in row/col
    for (let r = 0; r < size; r++) {
      let runLen = 1;
      for (let c = 1; c < size; c++) {
        if (matrix[r][c] === matrix[r][c - 1]) {
          runLen += 1;
        } else {
          if (runLen >= 5) score += 3 + (runLen - 5);
          runLen = 1;
        }
      }
      if (runLen >= 5) score += 3 + (runLen - 5);
    }
    for (let c = 0; c < size; c++) {
      let runLen = 1;
      for (let r = 1; r < size; r++) {
        if (matrix[r][c] === matrix[r - 1][c]) {
          runLen += 1;
        } else {
          if (runLen >= 5) score += 3 + (runLen - 5);
          runLen = 1;
        }
      }
      if (runLen >= 5) score += 3 + (runLen - 5);
    }

    // N2: 2x2 blocks of same color
    for (let r = 0; r < size - 1; r++) {
      for (let c = 0; c < size - 1; c++) {
        const v = matrix[r][c];
        if (v === matrix[r][c + 1] && v === matrix[r + 1][c] && v === matrix[r + 1][c + 1]) {
          score += 3;
        }
      }
    }

    // N3: finder-like patterns 1011101 with 4 light modules
    const checkLine = (arr) => {
      for (let i = 0; i <= arr.length - 11; i++) {
        const p1 = arr[i] === 1 && arr[i + 1] === 0 && arr[i + 2] === 1 && arr[i + 3] === 1 && arr[i + 4] === 1 && arr[i + 5] === 0 && arr[i + 6] === 1 && arr[i + 7] === 0 && arr[i + 8] === 0 && arr[i + 9] === 0 && arr[i + 10] === 0;
        const p2 = arr[i] === 0 && arr[i + 1] === 0 && arr[i + 2] === 0 && arr[i + 3] === 0 && arr[i + 4] === 1 && arr[i + 5] === 0 && arr[i + 6] === 1 && arr[i + 7] === 1 && arr[i + 8] === 1 && arr[i + 9] === 0 && arr[i + 10] === 1;
        if (p1 || p2) score += 40;
      }
    };
    for (let r = 0; r < size; r++) checkLine(matrix[r]);
    for (let c = 0; c < size; c++) {
      const col = [];
      for (let r = 0; r < size; r++) col.push(matrix[r][c]);
      checkLine(col);
    }

    // N4: dark module ratio
    let dark = 0;
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) dark += matrix[r][c];
    }
    const pct = (dark * 100) / (size * size);
    const k = Math.floor(Math.abs(pct - 50) / 5);
    score += k * 10;

    return score;
  }

  /**
   * Generates a QR matrix for arbitrary UTF-8 text (up to ~365 bytes at ECC-M).
   */
  function generateMatrix(text) {
    let bytes = utf8Bytes(String(text || ""));
    let version = selectVersion(bytes.length);
    if (version < 0) {
      // Truncate cleanly if payload exceeds Version 12 ECC-M limit (367 bytes)
      bytes = bytes.slice(0, 360);
      version = 12;
    }

    const dataCW = encodeDataCodewords(bytes, version);
    const finalBytes = interleaveBlocks(dataCW, version);
    const base = buildBaseMatrix(version);
    const unmasked = placeDataBits(base, finalBytes);

    let bestMask = 0;
    let bestScore = Infinity;
    let bestMatrix = null;

    for (let mask = 0; mask < 8; mask++) {
      const candidate = applyMask(unmasked, base.isFunc, mask);
      writeFormatAndVersion(candidate, version, mask);
      const s = penaltyScore(candidate);
      if (s < bestScore) {
        bestScore = s;
        bestMask = mask;
        bestMatrix = candidate;
      }
    }

    return {
      version,
      mask: bestMask,
      size: base.size,
      matrix: bestMatrix
    };
  }

  function toSvg(text, darkColor = "#143326", quiet = 4) {
    const qr = generateMatrix(text);
    const dim = qr.size + quiet * 2;
    const rects = [];
    for (let r = 0; r < qr.size; r++) {
      for (let c = 0; c < qr.size; c++) {
        if (qr.matrix[r][c] === 1) {
          rects.push(`<rect x="${c + quiet}" y="${r + quiet}" width="1" height="1" fill="${darkColor}"/>`);
        }
      }
    }
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${dim} ${dim}" width="100%" height="100%" shape-rendering="crispEdges" role="img" aria-label="Scannable QR Code (Version ${qr.version}, ECC-M)">
      <rect width="${dim}" height="${dim}" fill="#ffffff"/>
      ${rects.join("")}
    </svg>`;
  }

  LV.QR = {
    generateMatrix,
    toSvg
  };
})(window);

