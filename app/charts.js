/* ==========================================================================
   Shared Helpers, Pure-JS SHA-256, and Reusable Inline SVG Charts
   Zero external dependencies — works offline over file://
   ========================================================================== */

window.DPPApp = window.DPPApp || {};

(function (ns) {
  "use strict";

  ns.esc = function (val) {
    return String(val ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  };

  ns.fmtNum = function (n, dec = 0) {
    if (n === null || n === undefined || n === "" || Number.isNaN(Number(n))) return "—";
    return Number(n).toLocaleString("en-US", {
      minimumFractionDigits: dec,
      maximumFractionDigits: dec,
    });
  };

  ns.stageLabel = function (stage) {
    const map = {
      raw_materials: "Raw Materials",
      manufacturing: "Manufacturing",
      use_in_ev: "Use in EV",
      collection_and_assessment: "Collection & Assessment",
      repair_and_reuse: "Repair & Reuse",
      second_life_application: "Second-Life Application",
      recycling: "Recycling",
    };
    return map[stage] || stage;
  };

  ns.stageBadge = function (stage) {
    const cls = {
      manufacturing: "badge-slate",
      use_in_ev: "badge-blue",
      collection_and_assessment: "badge-purple",
      repair_and_reuse: "badge-green",
      second_life_application: "badge-amber",
      recycling: "badge-red",
    }[stage] || "badge-slate";
    return `<span class="badge ${cls}">${ns.esc(ns.stageLabel(stage))}</span>`;
  };

  /* ------------------------------------------------------------------
     Pure-JS SHA-256 (FIPS 180-4) — matches Python hashlib.sha256[:16]
     Works over file:// where window.crypto.subtle is unavailable
     ------------------------------------------------------------------ */
  ns.sha256Hex16 = function (ascii) {
    function rightRotate(value, amount) {
      return (value >>> amount) | (value << (32 - amount));
    }
    // UTF-8 encode
    const utf8 = unescape(encodeURIComponent(ascii));
    const maxWord = Math.pow(2, 32);
    const bitLen = utf8.length * 8;

    const hash = [
      0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a,
      0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19,
    ];
    const k = [
      0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
      0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
      0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
      0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
      0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
      0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
      0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
      0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
    ];

    const totalWords = (((bitLen + 64) >> 9) << 4) + 16;
    const words = new Array(totalWords).fill(0);
    for (let i = 0; i < utf8.length; i++) {
      words[i >> 2] |= utf8.charCodeAt(i) << ((3 - (i % 4)) * 8);
    }
    words[bitLen >> 5] |= 0x80 << (24 - (bitLen % 32));
    words[totalWords - 1] = bitLen;

    for (let j = 0; j < words.length; j += 16) {
      const w = words.slice(j, j + 16);
      let [a, b, c, d, e, f, g, h] = hash;
      for (let i = 0; i < 64; i++) {
        if (i >= 16) {
          const s0 = rightRotate(w[i - 15], 7) ^ rightRotate(w[i - 15], 18) ^ (w[i - 15] >>> 3);
          const s1 = rightRotate(w[i - 2], 17) ^ rightRotate(w[i - 2], 19) ^ (w[i - 2] >>> 10);
          w[i] = (w[i - 16] + s0 + w[i - 7] + s1) | 0;
        }
        const S1 = rightRotate(e, 6) ^ rightRotate(e, 11) ^ rightRotate(e, 25);
        const ch = (e & f) ^ (~e & g);
        const temp1 = (h + S1 + ch + k[i] + (w[i] | 0)) | 0;
        const S0 = rightRotate(a, 2) ^ rightRotate(a, 13) ^ rightRotate(a, 22);
        const maj = (a & b) ^ (a & c) ^ (b & c);
        const temp2 = (S0 + maj) | 0;
        h = g;
        g = f;
        f = e;
        e = (d + temp1) | 0;
        d = c;
        c = b;
        b = a;
        a = (temp1 + temp2) | 0;
      }
      hash[0] = (hash[0] + a) | 0;
      hash[1] = (hash[1] + b) | 0;
      hash[2] = (hash[2] + c) | 0;
      hash[3] = (hash[3] + d) | 0;
      hash[4] = (hash[4] + e) | 0;
      hash[5] = (hash[5] + f) | 0;
      hash[6] = (hash[6] + g) | 0;
      hash[7] = (hash[7] + h) | 0;
    }

    let hex = "";
    for (let i = 0; i < 2; i++) {
      hex += ((hash[i] >>> 0) + maxWord).toString(16).slice(1);
    }
    return hex.slice(0, 16);
  };

  // Canonical JSON serializer matching Python json.dumps(obj, sort_keys=True, separators=(",", ":"))
  ns.canonicalJson = function (obj) {
    if (obj === null || typeof obj !== "object") {
      return JSON.stringify(obj);
    }
    if (Array.isArray(obj)) {
      return "[" + obj.map(ns.canonicalJson).join(",") + "]";
    }
    const keys = Object.keys(obj).sort();
    return "{" + keys.map((k) => JSON.stringify(k) + ":" + ns.canonicalJson(obj[k])).join(",") + "}";
  };

  /* ------------------------------------------------------------------
     Reusable Inline SVG Chart Builders
     ------------------------------------------------------------------ */

  // Horizontal Bar Chart
  ns.renderHBarChart = function (items, opts = {}) {
    const maxVal = opts.maxVal || Math.max(1, ...items.map((d) => d.value));
    const unit = opts.unit || "";
    const decimals = opts.decimals ?? 0;
    return `
      <div style="display:flex;flex-direction:column;gap:9px;">
        ${items
          .map((item) => {
            const pct = Math.max(1, Math.min(100, (item.value / maxVal) * 100));
            const color = item.color || "var(--green)";
            return `
              <div>
                <div class="space-between" style="font-size:13px;margin-bottom:3px;">
                  <span style="font-weight:600;color:var(--text);">${ns.esc(item.label)}</span>
                  <span class="mono" style="font-weight:700;color:var(--text-muted);">${ns.fmtNum(item.value, decimals)}${ns.esc(unit)}</span>
                </div>
                <div class="bar-bg">
                  <div class="bar-fill" style="width:${pct.toFixed(1)}%;background:${color};"></div>
                </div>
              </div>
            `;
          })
          .join("")}
      </div>
    `;
  };

  // Vertical Bar Chart (SVG) — great for histograms and 8-module SoH views
  ns.renderVBarSVG = function (items, opts = {}) {
    const w = opts.width || 560;
    const h = opts.height || 210;
    const padL = 42;
    const padR = 14;
    const padT = 18;
    const padB = 34;
    const plotW = w - padL - padR;
    const plotH = h - padT - padB;
    const maxVal = opts.maxVal || Math.max(1, ...items.map((d) => d.value));
    const minVal = opts.minVal ?? 0;
    const span = Math.max(1, maxVal - minVal);
    const barGap = 8;
    const barW = Math.max(12, (plotW - barGap * (items.length + 1)) / Math.max(1, items.length));

    const yFor = (v) => padT + plotH - ((Math.max(minVal, Math.min(maxVal, v)) - minVal) / span) * plotH;

    let grid = "";
    for (let i = 0; i <= 4; i++) {
      const val = minVal + (span * i) / 4;
      const y = yFor(val);
      grid += `<line x1="${padL}" y1="${y}" x2="${w - padR}" y2="${y}" stroke="#e2e8f0" stroke-width="1"/>`;
      grid += `<text x="${padL - 6}" y="${y + 4}" text-anchor="end" font-size="11" fill="#64748b">${Math.round(val)}${opts.yUnit || ""}</text>`;
    }

    let thresholdLine = "";
    if (opts.threshold !== undefined) {
      const ty = yFor(opts.threshold);
      thresholdLine = `
        <line x1="${padL}" y1="${ty}" x2="${w - padR}" y2="${ty}" stroke="#dc2626" stroke-width="1.5" stroke-dasharray="5,4"/>
        <text x="${w - padR - 4}" y="${ty - 5}" text-anchor="end" font-size="11" font-weight="700" fill="#dc2626" paint-order="stroke" stroke="#ffffff" stroke-width="4" stroke-linejoin="round">${ns.esc(opts.thresholdLabel || "")}</text>
      `;
    }

    let bars = "";
    items.forEach((d, idx) => {
      const x = padL + barGap + idx * (barW + barGap);
      const y = yFor(d.value);
      const bh = Math.max(2, padT + plotH - y);
      const fill = d.color || "#0d7a5f";
      bars += `
        <rect x="${x}" y="${y}" width="${barW}" height="${bh}" rx="4" fill="${fill}"/>
        <text x="${x + barW / 2}" y="${y - 5}" text-anchor="middle" font-size="11" font-weight="700" fill="#0f172a">${ns.fmtNum(d.value, opts.decimals ?? 0)}${opts.valSuffix || ""}</text>
        <text x="${x + barW / 2}" y="${h - 10}" text-anchor="middle" font-size="11" fill="#475569">${ns.esc(d.label)}</text>
      `;
    });

    return `
      <svg viewBox="0 0 ${w} ${h}" style="width:100%;height:auto;display:block;">
        ${grid}
        ${bars}
        ${thresholdLine}
      </svg>
    `;
  };

  // Multi-line SVG Chart (for Velocity stream & Predictive SoH decay)
  ns.renderLineSVG = function (seriesList, opts = {}) {
    const w = opts.width || 680;
    const h = opts.height || 240;
    const padL = 48;
    const padR = 30;
    const padT = 18;
    const padB = 34;
    const plotW = w - padL - padR;
    const plotH = h - padT - padB;

    const allX = seriesList.flatMap((s) => s.points.map((p) => p.x));
    const allY = seriesList.flatMap((s) => s.points.map((p) => p.y));
    const minX = opts.minX ?? (allX.length ? Math.min(...allX) : 0);
    const maxX = opts.maxX ?? (allX.length ? Math.max(...allX) : 10);
    const minY = opts.minY ?? (allY.length ? Math.floor(Math.min(...allY) - 2) : 0);
    const maxY = opts.maxY ?? (allY.length ? Math.ceil(Math.max(...allY) + 2) : 100);
    const spanX = Math.max(1e-6, maxX - minX);
    const spanY = Math.max(1e-6, maxY - minY);

    const xFor = (x) => padL + ((x - minX) / spanX) * plotW;
    const yFor = (y) => padT + plotH - ((y - minY) / spanY) * plotH;

    let grid = "";
    for (let i = 0; i <= 4; i++) {
      const yv = minY + (spanY * i) / 4;
      const y = yFor(yv);
      grid += `<line x1="${padL}" y1="${y}" x2="${w - padR}" y2="${y}" stroke="#e2e8f0" stroke-width="1"/>`;
      grid += `<text x="${padL - 7}" y="${y + 4}" text-anchor="end" font-size="11" fill="#64748b">${yv.toFixed(opts.yDec ?? 0)}${opts.yUnit || ""}</text>`;
    }
    for (let i = 0; i <= 4; i++) {
      const xv = minX + (spanX * i) / 4;
      const x = xFor(xv);
      grid += `<text x="${x}" y="${h - 10}" text-anchor="middle" font-size="11" fill="#64748b">${opts.xFmt ? opts.xFmt(xv) : Math.round(xv)}</text>`;
    }

    let hLines = "";
    (opts.hLines || []).forEach((hl) => {
      if (hl.y >= minY && hl.y <= maxY) {
        const y = yFor(hl.y);
        hLines += `
          <line x1="${padL}" y1="${y}" x2="${w - padR}" y2="${y}" stroke="${hl.color || "#dc2626"}" stroke-width="1.4" stroke-dasharray="5,4"/>
          <text x="${w - padR - 4}" y="${y - 5}" text-anchor="end" font-size="11" font-weight="700" fill="${hl.color || "#dc2626"}">${ns.esc(hl.label || "")}</text>
        `;
      }
    });

    let paths = "";
    seriesList.forEach((s) => {
      if (!s.points.length) return;
      const d = s.points
        .map((p, idx) => `${idx === 0 ? "M" : "L"}${xFor(p.x).toFixed(1)},${yFor(p.y).toFixed(1)}`)
        .join(" ");
      paths += `<path d="${d}" fill="none" stroke="${s.color || "#1d4ed8"}" stroke-width="${s.strokeWidth || 2.4}" ${s.dashed ? 'stroke-dasharray="6,4"' : ""}/>`;
      if (s.showDots) {
        s.points.forEach((p) => {
          const fill = p.highlight ? "#dc2626" : s.color || "#1d4ed8";
          const r = p.highlight ? 4.5 : 2.5;
          paths += `<circle cx="${xFor(p.x).toFixed(1)}" cy="${yFor(p.y).toFixed(1)}" r="${r}" fill="${fill}"/>`;
        });
      }
    });

    return `
      <svg viewBox="0 0 ${w} ${h}" style="width:100%;height:auto;display:block;">
        ${grid}
        ${hLines}
        ${paths}
      </svg>
    `;
  };

  // Scatter SVG Chart (for Diagnostic Analytics: Fast-Charge vs SoH)
  ns.renderScatterSVG = function (points, opts = {}) {
    const w = opts.width || 560;
    const h = opts.height || 240;
    const padL = 48;
    const padR = 16;
    const padT = 16;
    const padB = 36;
    const plotW = w - padL - padR;
    const plotH = h - padT - padB;
    const minX = opts.minX ?? 0;
    const maxX = opts.maxX ?? 100;
    const minY = opts.minY ?? 50;
    const maxY = opts.maxY ?? 100;

    const xFor = (x) => padL + ((x - minX) / (maxX - minX)) * plotW;
    const yFor = (y) => padT + plotH - ((y - minY) / (maxY - minY)) * plotH;

    let grid = "";
    for (let i = 0; i <= 4; i++) {
      const yv = minY + ((maxY - minY) * i) / 4;
      const y = yFor(yv);
      grid += `<line x1="${padL}" y1="${y}" x2="${w - padR}" y2="${y}" stroke="#e2e8f0" stroke-width="1"/>`;
      grid += `<text x="${padL - 7}" y="${y + 4}" text-anchor="end" font-size="11" fill="#64748b">${Math.round(yv)}${opts.yUnit || ""}</text>`;
      const xv = minX + ((maxX - minX) * i) / 4;
      const x = xFor(xv);
      grid += `<text x="${x}" y="${h - 16}" text-anchor="middle" font-size="11" fill="#64748b">${Math.round(xv)}${opts.xUnit || ""}</text>`;
    }

    const dots = points
      .map(
        (p) =>
          `<circle cx="${xFor(p.x).toFixed(1)}" cy="${yFor(p.y).toFixed(1)}" r="3.6" fill="${p.color || "#1d4ed8"}" fill-opacity="0.72"><title>${ns.esc(p.title || "")}</title></circle>`
      )
      .join("");

    return `
      <svg viewBox="0 0 ${w} ${h}" style="width:100%;height:auto;display:block;">
        ${grid}
        ${dots}
        <text x="${padL + plotW / 2}" y="${h - 2}" text-anchor="middle" font-size="11" font-weight="600" fill="#475569">${ns.esc(opts.xLabel || "")}</text>
      </svg>
    `;
  };
})(window.DPPApp);
