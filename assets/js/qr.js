/* ---------- UPI QR code (byte mode, error correction M, versions 1-10) ---------- */
const qrMatrix = (text) => {
  const data = [...new TextEncoder().encode(text)];
  const ECC = [10, 16, 26, 18, 24, 16, 18, 22, 22, 26],
    BLK = [1, 1, 2, 2, 2, 4, 4, 4, 5, 5];
  const raw = (v) => {
    let r = (16 * v + 128) * v + 64;
    if (v >= 2) {
      const n = Math.floor(v / 7) + 2;
      r -= (25 * n - 10) * n - 55;
      if (v >= 7) r -= 36;
    }
    return r;
  };
  const cap = (v) => Math.floor(raw(v) / 8) - ECC[v - 1] * BLK[v - 1];
  let ver = 1;
  while (ver <= 10 && 4 + (ver < 10 ? 8 : 16) + data.length * 8 > cap(ver) * 8)
    ver++;
  if (ver > 10) throw new Error("QR text too long");

  const bits = [],
    put = (v, n) => {
      for (let i = n - 1; i >= 0; i--) bits.push((v >>> i) & 1);
    };
  put(4, 4);
  put(data.length, ver < 10 ? 8 : 16);
  data.forEach((b) => put(b, 8));
  const capBits = cap(ver) * 8;
  put(0, Math.min(4, capBits - bits.length));
  while (bits.length % 8) bits.push(0);
  for (let pad = 0xec; bits.length < capBits; pad ^= 0xec ^ 0x11) put(pad, 8);
  const cw = [];
  for (let i = 0; i < bits.length; i += 8)
    cw.push(parseInt(bits.slice(i, i + 8).join(""), 2));

  const mul = (x, y) => {
    let z = 0;
    for (let i = 7; i >= 0; i--) {
      z = (z << 1) ^ ((z >>> 7) * 0x11d);
      z ^= ((y >>> i) & 1) * x;
    }
    return z;
  };
  const gen = (d) => {
    const r = new Array(d).fill(0);
    r[d - 1] = 1;
    let root = 1;
    for (let i = 0; i < d; i++) {
      for (let j = 0; j < d; j++) {
        r[j] = mul(r[j], root);
        if (j + 1 < d) r[j] ^= r[j + 1];
      }
      root = mul(root, 2);
    }
    return r;
  };
  const rs = (blk, g) => {
    const res = g.map(() => 0);
    for (const b of blk) {
      const f = b ^ res.shift();
      res.push(0);
      g.forEach((c, i) => (res[i] ^= mul(c, f)));
    }
    return res;
  };
  const nb = BLK[ver - 1],
    ecl = ECC[ver - 1],
    rawCw = Math.floor(raw(ver) / 8);
  const nShort = nb - (rawCw % nb),
    shortLen = Math.floor(rawCw / nb),
    g = gen(ecl),
    blocks = [];
  for (let i = 0, k = 0; i < nb; i++) {
    const len = shortLen - ecl + (i < nShort ? 0 : 1),
      d = cw.slice(k, k + len);
    k += len;
    const e = rs(d, g);
    if (i < nShort) d.push(0);
    blocks.push(d.concat(e));
  }
  const out = [];
  for (let i = 0; i < blocks[0].length; i++)
    blocks.forEach((b, j) => {
      if (i !== shortLen - ecl || j >= nShort) out.push(b[i]);
    });

  const n = ver * 4 + 17,
    mod = Array.from({ length: n }, () => new Array(n).fill(false)),
    fn = Array.from({ length: n }, () => new Array(n).fill(false)),
    set = (x, y, d) => {
      mod[y][x] = d;
      fn[y][x] = true;
    },
    bit = (x, i) => ((x >>> i) & 1) !== 0;
  for (let i = 0; i < n; i++) {
    set(6, i, i % 2 === 0);
    set(i, 6, i % 2 === 0);
  }
  [
    [3, 3],
    [n - 4, 3],
    [3, n - 4],
  ].forEach(([cx, cy]) => {
    for (let dy = -4; dy <= 4; dy++)
      for (let dx = -4; dx <= 4; dx++) {
        const d = Math.max(Math.abs(dx), Math.abs(dy)),
          x = cx + dx,
          y = cy + dy;
        if (x >= 0 && x < n && y >= 0 && y < n) set(x, y, d !== 2 && d !== 4);
      }
  });
  const na = ver > 1 ? Math.floor(ver / 7) + 2 : 0;
  if (na) {
    const step = Math.ceil((ver * 4 + 4) / (na * 2 - 2)) * 2,
      pos = [6];
    for (let p = n - 7; pos.length < na; p -= step) pos.splice(1, 0, p);
    pos.forEach((cy, i) =>
      pos.forEach((cx, j) => {
        if (
          (i === 0 && j === 0) ||
          (i === 0 && j === na - 1) ||
          (i === na - 1 && j === 0)
        )
          return;
        for (let dy = -2; dy <= 2; dy++)
          for (let dx = -2; dx <= 2; dx++)
            set(cx + dx, cy + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
      }),
    );
  }
  const fmt = (mask) => {
    let r = mask;
    for (let i = 0; i < 10; i++) r = (r << 1) ^ ((r >>> 9) * 0x537);
    const b = ((mask << 10) | r) ^ 0x5412;
    for (let i = 0; i <= 5; i++) set(8, i, bit(b, i));
    set(8, 7, bit(b, 6));
    set(8, 8, bit(b, 7));
    set(7, 8, bit(b, 8));
    for (let i = 9; i < 15; i++) set(14 - i, 8, bit(b, i));
    for (let i = 0; i < 8; i++) set(n - 1 - i, 8, bit(b, i));
    for (let i = 8; i < 15; i++) set(8, n - 15 + i, bit(b, i));
    set(8, n - 8, true);
  };
  if (ver >= 7) {
    let r = ver;
    for (let i = 0; i < 12; i++) r = (r << 1) ^ ((r >>> 11) * 0x1f25);
    const b = (ver << 12) | r;
    for (let i = 0; i < 18; i++) {
      const a = n - 11 + (i % 3),
        c = Math.floor(i / 3);
      set(a, c, bit(b, i));
      set(c, a, bit(b, i));
    }
  }
  fmt(0);
  let k = 0;
  for (let r = n - 1; r >= 1; r -= 2) {
    if (r === 6) r = 5;
    for (let v = 0; v < n; v++)
      for (let j = 0; j < 2; j++) {
        const x = r - j,
          y = ((r + 1) & 2) === 0 ? n - 1 - v : v;
        if (!fn[y][x] && k < out.length * 8) {
          mod[y][x] = bit(out[k >>> 3], 7 - (k & 7));
          k++;
        }
      }
  }
  const MASKS = [
    (x, y) => (x + y) % 2 === 0,
    (x, y) => y % 2 === 0,
    (x, y) => x % 3 === 0,
    (x, y) => (x + y) % 3 === 0,
    (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0,
    (x, y) => ((x * y) % 2) + ((x * y) % 3) === 0,
    (x, y) => (((x * y) % 2) + ((x * y) % 3)) % 2 === 0,
    (x, y) => (((x + y) % 2) + ((x * y) % 3)) % 2 === 0,
  ];
  const apply = (m) => {
    for (let y = 0; y < n; y++)
      for (let x = 0; x < n; x++)
        if (!fn[y][x] && MASKS[m](x, y)) mod[y][x] = !mod[y][x];
  };
  const penalty = () => {
    let p = 0;
    const lines = mod.map((r) => r.map(Number).join(""));
    for (let x = 0; x < n; x++)
      lines.push(mod.map((r) => Number(r[x])).join(""));
    for (const s of lines) {
      (s.match(/0+|1+/g) || []).forEach((r) => {
        if (r.length >= 5) p += r.length - 2;
      });
      p += 40 * (s.match(/(?=10111010000|00001011101)/g) || []).length;
    }
    for (let y = 0; y < n - 1; y++)
      for (let x = 0; x < n - 1; x++) {
        const c = mod[y][x];
        if (
          c === mod[y][x + 1] &&
          c === mod[y + 1][x] &&
          c === mod[y + 1][x + 1]
        )
          p += 3;
      }
    const dark = mod.flat().filter(Boolean).length;
    return p + (Math.ceil(Math.abs(dark * 20 - n * n * 10) / (n * n)) - 1) * 10;
  };
  let best = 0,
    bp = Infinity;
  for (let m = 0; m < 8; m++) {
    apply(m);
    fmt(m);
    const p = penalty();
    if (p < bp) {
      bp = p;
      best = m;
    }
    apply(m);
  }
  apply(best);
  fmt(best);
  return mod;
};
const qrSVG = (text) => {
  const m = qrMatrix(text),
    n = m.length,
    q = 4;
  let d = "";
  m.forEach((row, y) =>
    row.forEach((v, x) => {
      if (v) d += `M${x + q},${y + q}h1v1h-1z`;
    }),
  );
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${n + q * 2} ${n + q * 2}" shape-rendering="crispEdges" role="img" aria-label="UPI payment QR code"><rect width="100%" height="100%" fill="#fff"/><path d="${d}" fill="#0d1230"/></svg>`;
};

