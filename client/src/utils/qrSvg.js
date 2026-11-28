// Pure-JS ISO/IEC 18004 Byte-Mode QR Code SVG Generator (Versions 1-10, ECC Level M)
// Zero external dependencies and CSP-safe (renders inline <svg> with no external image URLs).

const VERSIONS = [
  // [version, totalCodewords, ecPerBlock, g1Blocks, g1Data, g2Blocks, g2Data, alignCoords]
  [1, 26, 10, 1, 16, 0, 0, []],
  [2, 44, 16, 1, 28, 0, 0, [6, 18]],
  [3, 70, 26, 1, 44, 0, 0, [6, 22]],
  [4, 100, 18, 2, 32, 0, 0, [6, 26]],
  [5, 134, 24, 2, 43, 0, 0, [6, 30]],
  [6, 172, 16, 4, 27, 0, 0, [6, 34]],
  [7, 196, 18, 4, 31, 0, 0, [6, 22, 38]],
  [8, 242, 22, 2, 38, 2, 39, [6, 24, 42]],
  [9, 292, 22, 3, 36, 2, 37, [6, 26, 46]],
  [10, 346, 26, 4, 43, 1, 44, [6, 28, 50]],
];

const GF_EXP = new Uint8Array(512);
const GF_LOG = new Uint8Array(256);
(() => {
  let x = 1;
  for (let i = 0; i < 255; i += 1) {
    GF_EXP[i] = x;
    GF_LOG[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x11d;
  }
  for (let i = 255; i < 512; i += 1) {
    GF_EXP[i] = GF_EXP[i - 255];
  }
})();

function gfMul(a, b) {
  if (a === 0 || b === 0) return 0;
  return GF_EXP[GF_LOG[a] + GF_LOG[b]];
}

function rsGenerator(degree) {
  let poly = [1];
  for (let i = 0; i < degree; i += 1) {
    const next = new Array(poly.length + 1).fill(0);
    for (let j = 0; j < poly.length; j += 1) {
      next[j] ^= poly[j];
      next[j + 1] ^= gfMul(poly[j], GF_EXP[i]);
    }
    poly = next;
  }
  return poly;
}

function rsComputeEc(data, ecCount) {
  const gen = rsGenerator(ecCount);
  const res = new Uint8Array(data.length + ecCount);
  res.set(data);
  for (let i = 0; i < data.length; i += 1) {
    const coef = res[i];
    if (coef !== 0) {
      for (let j = 0; j < gen.length; j += 1) {
        res[i + j] ^= gfMul(gen[j], coef);
      }
    }
  }
  return Array.from(res.slice(data.length));
}

function encodeBytesToCodewords(bytes, versionSpec) {
  const [version, , , g1Blocks, g1Data, g2Blocks, g2Data] = versionSpec;
  const totalDataBytes = g1Blocks * g1Data + g2Blocks * g2Data;
  const maxDataBits = totalDataBytes * 8;
  const ccBits = version <= 9 ? 8 : 16;

  const bits = [];
  const pushBits = (val, len) => {
    for (let i = len - 1; i >= 0; i -= 1) {
      bits.push((val >> i) & 1);
    }
  };

  pushBits(0b0100, 4); // Byte mode
  pushBits(bytes.length, ccBits);
  for (const b of bytes) pushBits(b, 8);

  const termLen = Math.min(4, maxDataBits - bits.length);
  for (let i = 0; i < termLen; i += 1) bits.push(0);
  while (bits.length % 8 !== 0) bits.push(0);

  const codewords = [];
  for (let i = 0; i < bits.length; i += 8) {
    let byte = 0;
    for (let b = 0; b < 8; b += 1) byte = (byte << 1) | bits[i + b];
    codewords.push(byte);
  }

  let padToggle = 0;
  while (codewords.length < totalDataBytes) {
    codewords.push(padToggle === 0 ? 0xec : 0x11);
    padToggle ^= 1;
  }
  return codewords;
}

function buildFinalBitStream(bytes, versionSpec) {
  const [, , ecPerBlock, g1Blocks, g1Data, g2Blocks, g2Data] = versionSpec;
  const dataCodewords = encodeBytesToCodewords(bytes, versionSpec);

  const dataBlocks = [];
  const ecBlocks = [];
  let offset = 0;

  for (let i = 0; i < g1Blocks; i += 1) {
    const block = dataCodewords.slice(offset, offset + g1Data);
    offset += g1Data;
    dataBlocks.push(block);
    ecBlocks.push(rsComputeEc(block, ecPerBlock));
  }
  for (let i = 0; i < g2Blocks; i += 1) {
    const block = dataCodewords.slice(offset, offset + g2Data);
    offset += g2Data;
    dataBlocks.push(block);
    ecBlocks.push(rsComputeEc(block, ecPerBlock));
  }

  const interleaved = [];
  const maxDataLen = Math.max(g1Data, g2Data);
  for (let col = 0; col < maxDataLen; col += 1) {
    for (const block of dataBlocks) {
      if (col < block.length) interleaved.push(block[col]);
    }
  }
  for (let col = 0; col < ecPerBlock; col += 1) {
    for (const ec of ecBlocks) {
      interleaved.push(ec[col]);
    }
  }

  const bits = [];
  for (const cw of interleaved) {
    for (let b = 7; b >= 0; b -= 1) bits.push((cw >> b) & 1);
  }
  return bits;
}

function bchFormatInfo(mask) {
  const data = (0b00 << 3) | mask; // ECC M = 00
  let d = data << 10;
  const poly = 0x537;
  for (let i = 14; i >= 10; i -= 1) {
    if ((d >> i) & 1) d ^= poly << (i - 10);
  }
  return ((data << 10) | d) ^ 0x5412;
}

function bchVersionInfo(version) {
  let d = version << 12;
  const poly = 0x1f25;
  for (let i = 17; i >= 12; i -= 1) {
    if ((d >> i) & 1) d ^= poly << (i - 12);
  }
  return (version << 12) | d;
}

function createMatrix(versionSpec) {
  const [version, , , , , , , alignCoords] = versionSpec;
  const size = version * 4 + 17;
  const grid = Array.from({ length: size }, () => new Uint8Array(size));
  const reserved = Array.from({ length: size }, () => new Uint8Array(size));

  const setModule = (r, c, dark) => {
    if (r >= 0 && r < size && c >= 0 && c < size) {
      grid[r][c] = dark ? 1 : 0;
      reserved[r][c] = 1;
    }
  };

  const drawFinder = (top, left) => {
    for (let dr = -1; dr <= 7; dr += 1) {
      for (let dc = -1; dc <= 7; dc += 1) {
        const r = top + dr;
        const c = left + dc;
        if (r < 0 || r >= size || c < 0 || c >= size) continue;
        const inBox = dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6;
        const dark = inBox && (dr === 0 || dr === 6 || dc === 0 || dc === 6 || (dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4));
        setModule(r, c, dark);
      }
    }
  };

  drawFinder(0, 0);
  drawFinder(0, size - 7);
  drawFinder(size - 7, 0);

  // Timing patterns
  for (let i = 8; i < size - 8; i += 1) {
    const dark = i % 2 === 0;
    if (!reserved[6][i]) setModule(6, i, dark);
    if (!reserved[i][6]) setModule(i, 6, dark);
  }

  // Dark module
  setModule(size - 8, 8, true);

  // Alignment patterns
  for (const rCenter of alignCoords) {
    for (const cCenter of alignCoords) {
      if (reserved[rCenter][cCenter]) continue;
      for (let dr = -2; dr <= 2; dr += 1) {
        for (let dc = -2; dc <= 2; dc += 1) {
          const dark = Math.abs(dr) === 2 || Math.abs(dc) === 2 || (dr === 0 && dc === 0);
          setModule(rCenter + dr, cCenter + dc, dark);
        }
      }
    }
  }

  // Reserve format info
  for (let i = 0; i <= 8; i += 1) {
    if (i !== 6) {
      reserved[8][i] = 1;
      reserved[i][8] = 1;
    }
  }
  for (let i = size - 8; i < size; i += 1) {
    reserved[8][i] = 1;
    if (i > size - 8) reserved[i][8] = 1;
  }

  // Reserve & write version info for V7+
  if (version >= 7) {
    const verBits = bchVersionInfo(version);
    for (let i = 0; i < 18; i += 1) {
      const bit = (verBits >> i) & 1;
      const a = Math.floor(i / 3);
      const b = size - 11 + (i % 3);
      setModule(a, b, bit === 1);
      setModule(b, a, bit === 1);
    }
  }

  return { size, grid, reserved };
}

function applyMask(baseGrid, reserved, size, maskId, bitStream) {
  const grid = baseGrid.map(row => new Uint8Array(row));
  const maskFns = [
    (r, c) => (r + c) % 2 === 0,
    (r) => r % 2 === 0,
    (_r, c) => c % 3 === 0,
    (r, c) => (r + c) % 3 === 0,
    (r, c) => (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0,
    (r, c) => ((r * c) % 2) + ((r * c) % 3) === 0,
    (r, c) => (((r * c) % 2) + ((r * c) % 3)) % 2 === 0,
    (r, c) => (((r + c) % 2) + ((r * c) % 3)) % 2 === 0,
  ];
  const maskFn = maskFns[maskId];

  let bitIdx = 0;
  let upward = true;
  for (let col = size - 1; col > 0; col -= 2) {
    if (col === 6) col -= 1;
    for (let step = 0; step < size; step += 1) {
      const r = upward ? size - 1 - step : step;
      for (let dc = 0; dc < 2; dc += 1) {
        const c = col - dc;
        if (!reserved[r][c]) {
          const bit = bitIdx < bitStream.length ? bitStream[bitIdx] : 0;
          bitIdx += 1;
          grid[r][c] = maskFn(r, c) ? bit ^ 1 : bit;
        }
      }
    }
    upward = !upward;
  }

  // Write format info
  const fmt = bchFormatInfo(maskId);
  const fmtBit = pos => (fmt >> pos) & 1;
  for (let i = 0; i <= 5; i += 1) grid[8][i] = fmtBit(14 - i);
  grid[8][7] = fmtBit(8);
  grid[8][8] = fmtBit(7);
  grid[7][8] = fmtBit(6);
  for (let i = 0; i <= 5; i += 1) grid[5 - i][8] = fmtBit(5 - i);

  for (let i = 0; i < 7; i += 1) grid[size - 1 - i][8] = fmtBit(14 - i);
  for (let i = 0; i < 8; i += 1) grid[8][size - 8 + i] = fmtBit(7 - i);

  return grid;
}

function penaltyScore(grid, size) {
  let score = 0;
  let darkCount = 0;

  for (let r = 0; r < size; r += 1) {
    let runColor = grid[r][0];
    let runLen = 1;
    darkCount += runColor;
    for (let c = 1; c < size; c += 1) {
      darkCount += grid[r][c];
      if (grid[r][c] === runColor) {
        runLen += 1;
      } else {
        if (runLen >= 5) score += 3 + (runLen - 5);
        runColor = grid[r][c];
        runLen = 1;
      }
    }
    if (runLen >= 5) score += 3 + (runLen - 5);
  }

  for (let c = 0; c < size; c += 1) {
    let runColor = grid[0][c];
    let runLen = 1;
    for (let r = 1; r < size; r += 1) {
      if (grid[r][c] === runColor) {
        runLen += 1;
      } else {
        if (runLen >= 5) score += 3 + (runLen - 5);
        runColor = grid[r][c];
        runLen = 1;
      }
    }
    if (runLen >= 5) score += 3 + (runLen - 5);
  }

  for (let r = 0; r < size - 1; r += 1) {
    for (let c = 0; c < size - 1; c += 1) {
      const sum = grid[r][c] + grid[r][c + 1] + grid[r + 1][c] + grid[r + 1][c + 1];
      if (sum === 0 || sum === 4) score += 3;
    }
  }

  const ratioPct = (darkCount * 100) / (size * size);
  const diff = Math.abs(ratioPct - 50);
  score += Math.floor(diff / 5) * 10;
  return score;
}

export function encodeQrMatrix(text) {
  const bytes = Array.from(new TextEncoder().encode(String(text || '')));
  const versionSpec = VERSIONS.find(([v, , , g1b, g1d, g2b, g2d]) => {
    const capBits = (g1b * g1d + g2b * g2d) * 8 - 4 - (v <= 9 ? 8 : 16);
    return bytes.length * 8 <= capBits;
  });

  if (!versionSpec) return null;

  const bitStream = buildFinalBitStream(bytes, versionSpec);
  const { size, grid: baseGrid, reserved } = createMatrix(versionSpec);

  let bestGrid = null;
  let bestScore = Infinity;
  for (let mask = 0; mask < 8; mask += 1) {
    const candidate = applyMask(baseGrid, reserved, size, mask, bitStream);
    const s = penaltyScore(candidate, size);
    if (s < bestScore) {
      bestScore = s;
      bestGrid = candidate;
    }
  }

  return { size, modules: bestGrid };
}

export function buildQrSvgModel(text, quietZone = 4) {
  const encoded = encodeQrMatrix(text);
  if (!encoded) return null;
  const { size, modules } = encoded;
  const total = size + quietZone * 2;
  const parts = [];
  for (let r = 0; r < size; r += 1) {
    for (let c = 0; c < size; c += 1) {
      if (modules[r][c]) {
        parts.push(`M${c + quietZone},${r + quietZone}h1v1h-1z`);
      }
    }
  }
  return { viewBox: `0 0 ${total} ${total}`, pathData: parts.join(''), size: total };
}
