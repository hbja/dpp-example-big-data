/* ==========================================================================
   Session 2 Teaching Pages:
   6. Distributed Systems & CAP Theorem (Slides 20-26)
   7. Immutability & Append-Only Logs (Slides 27-32)
   8. Pure Functions & MapReduce (Slides 33-40)
   ========================================================================== */

window.DPPApp = window.DPPApp || {};
window.DPPApp.pages = window.DPPApp.pages || {};

(function (ns) {
  "use strict";

  const { esc, fmtNum, stageLabel, stageBadge, sha256Hex16, canonicalJson } = ns;

  /* ------------------------------------------------------------------------
     PAGE 6: DISTRIBUTED SYSTEMS & CAP THEOREM (SLIDES 20-26)
     ------------------------------------------------------------------------ */
  ns.pages.distributed = function (container, data) {
    let partitioned = false;
    let capPolicy = "CP"; // "CP" (Consistency) or "AP" (Availability)
    const sampleB = data.manufacturerB[0];
    const sampleA = data.manufacturerA[0];
    let lookupId = sampleB.dpp_id;

    const allDpps = new Map();
    data.manufacturerA.forEach((d) => allDpps.set(d.dpp_id, d));
    data.manufacturerB.forEach((d) => allDpps.set(d.dpp_id, d));
    const regMap = new Map(data.registry.map((r) => [r.dpp_id, r]));

    // Build quick picker options (mix of Manufacturer A & B)
    const pickerList = [
      ...data.manufacturerB.slice(0, 6),
      ...data.manufacturerA.slice(0, 6),
    ];

    function render() {
      const reg = regMap.get(lookupId);
      const dpp = allDpps.get(lookupId);
      const hitsPartitionedNode = partitioned && reg.host_node === "node-mfg-b";

      let lookupResultHtml = "";
      if (!hitsPartitionedNode) {
        lookupResultHtml = `
          <div class="callout callout-green">
            <strong>200 OK — Live Read (${esc(data.nodes[reg.host_node].latency_ms)} ms)</strong> •
            Node: <strong>${esc(data.nodes[reg.host_node].name)}</strong> •
            SoH: <strong>${dpp.current_state.soh_pct}%</strong> • ${esc(stageLabel(dpp.current_state.lifecycle_stage))}
          </div>
        `;
      } else if (capPolicy === "CP") {
        lookupResultHtml = `
          <div class="callout callout-red">
            <strong>503 Service Unavailable (CP Mode)</strong> — Manufacturer B unreachable; stale read blocked to keep nodes consistent.
          </div>
        `;
      } else {
        const staleSoh = Math.min(100, (dpp.current_state.soh_pct + 0.4).toFixed(1));
        lookupResultHtml = `
          <div class="callout callout-amber">
            <strong>200 OK — Stale Replica (AP Mode, 45s lag)</strong> • Cached SoH: <strong>${staleSoh}%</strong> <em>(live: ${dpp.current_state.soh_pct}%)</em>
          </div>
        `;
      }

      container.innerHTML = `
        <div class="card mb-12">
          <div class="space-between">
            <div class="flex-row">
              <button class="btn ${partitioned ? "btn-danger" : "btn-primary"}" id="btn-partition">
                ${partitioned ? "🔌 Reconnect Node B" : "⚡ Partition Node B (NordicVolt)"}
              </button>
              <div class="segmented" id="seg-cap">
                <button data-cap="CP" class="${capPolicy === "CP" ? "active" : ""}">Consistency (CP)</button>
                <button data-cap="AP" class="${capPolicy === "AP" ? "active" : ""}">Availability (AP)</button>
              </div>
            </div>
            <div class="flex-row">
              <span class="badge ${partitioned ? "badge-red" : "badge-green"}">${partitioned ? "PARTITIONED" : "ALL ONLINE"}</span>
              <span class="badge badge-blue">${capPolicy}</span>
            </div>
          </div>
        </div>

        <div class="grid grid-2-1">
          <!-- Architecture Diagram (Slide 26) -->
          <div class="card">
            <div class="card-header">
              <div>
                <h2 class="card-title">EU DPP Decentralized Nodes</h2>
              </div>
            </div>

            <svg viewBox="0 0 740 310" style="width:100%;height:auto;display:block;">
              <!-- Connection lines -->
              <path d="M 370 105 L 370 145 L 125 145 L 125 182" fill="none" stroke="${reg.host_node === "node-mfg-a" ? "#0d7a5f" : "#94a3b8"}" stroke-width="${reg.host_node === "node-mfg-a" ? 3.5 : 2}"/>
              <path d="M 370 105 L 370 182" fill="none" stroke="${partitioned ? "#dc2626" : reg.host_node === "node-mfg-b" ? "#0d7a5f" : "#94a3b8"}" stroke-width="${partitioned || reg.host_node === "node-mfg-b" ? 3.5 : 2}" ${partitioned ? 'stroke-dasharray="7,6"' : ""}/>
              <path d="M 370 105 L 370 145 L 615 145 L 615 182" fill="none" stroke="#94a3b8" stroke-width="2"/>

              ${
                partitioned
                  ? `<g>
                      <rect x="315" y="132" width="110" height="24" rx="6" fill="#fef2f2" stroke="#dc2626" stroke-width="1.5"/>
                      <text x="370" y="148" text-anchor="middle" font-size="11.5" font-weight="800" fill="#b91c1c">✕ LINK BROKEN</text>
                    </g>`
                  : ""
              }

              <!-- EU DPP Registry -->
              <rect x="130" y="18" width="480" height="86" rx="12" fill="#eff6ff" stroke="#1d4ed8" stroke-width="2.2"/>
              <text x="370" y="45" text-anchor="middle" font-size="16" font-weight="800" fill="#1e3a8a">EU DPP Registry (Brussels, BE)</text>
              <text x="370" y="66" text-anchor="middle" font-size="12.5" fill="#1d4ed8">Indexing service • Unique identifiers &amp; mandatory registration metadata</text>
              <text x="370" y="87" text-anchor="middle" font-size="12" font-weight="700" fill="#475569">${data.registry.length} indexed EV Battery DPPs • Latency: 18 ms</text>

              <!-- Manufacturer A -->
              <rect x="20" y="184" width="210" height="106" rx="10" fill="${reg.host_node === "node-mfg-a" ? "#e8f7f2" : "#ffffff"}" stroke="${reg.host_node === "node-mfg-a" ? "#0d7a5f" : "#cbd5e1"}" stroke-width="2"/>
              <text x="125" y="210" text-anchor="middle" font-size="14" font-weight="800" fill="#0f172a">Manufacturer A</text>
              <text x="125" y="229" text-anchor="middle" font-size="12" fill="#475569">EuroCell Mobility (Eindhoven)</text>
              <text x="125" y="251" text-anchor="middle" font-size="12.5" font-weight="700" fill="#0d7a5f">${data.manufacturerA.length} self-hosted DPPs</text>
              <text x="125" y="273" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0d7a5f">● ONLINE (34 ms)</text>

              <!-- Manufacturer B -->
              <rect x="265" y="184" width="210" height="106" rx="10" fill="${partitioned ? "#fef2f2" : reg.host_node === "node-mfg-b" ? "#e8f7f2" : "#ffffff"}" stroke="${partitioned ? "#dc2626" : reg.host_node === "node-mfg-b" ? "#0d7a5f" : "#cbd5e1"}" stroke-width="2"/>
              <text x="370" y="210" text-anchor="middle" font-size="14" font-weight="800" fill="#0f172a">Manufacturer B</text>
              <text x="370" y="229" text-anchor="middle" font-size="12" fill="#475569">NordicVolt (Gothenburg)</text>
              <text x="370" y="251" text-anchor="middle" font-size="12.5" font-weight="700" fill="${partitioned ? "#b91c1c" : "#0d7a5f"}">${data.manufacturerB.length} self-hosted DPPs</text>
              <text x="370" y="273" text-anchor="middle" font-size="11.5" font-weight="700" fill="${partitioned ? "#b91c1c" : "#b45309"}">${partitioned ? "✕ PARTITIONED (OFFLINE)" : "● ONLINE (45s sync lag)"}</text>

              <!-- Service Provider C -->
              <rect x="510" y="184" width="210" height="106" rx="10" fill="#ffffff" stroke="#cbd5e1" stroke-width="2"/>
              <text x="615" y="210" text-anchor="middle" font-size="14" font-weight="800" fill="#0f172a">Service Provider C</text>
              <text x="615" y="229" text-anchor="middle" font-size="12" fill="#475569">CircularDiag Hub (Rotterdam)</text>
              <text x="615" y="251" text-anchor="middle" font-size="12.5" font-weight="700" fill="#1d4ed8">${data.serviceProviderC.length} assessment &amp; repair records</text>
              <text x="615" y="273" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0d7a5f">● ONLINE (29 ms)</text>
            </svg>

            <div class="mt-16">
              <div class="flex-row mb-12">
                <label for="sel-cap-dpp" style="font-weight:700;font-size:13.5px;">Query Passport:</label>
                <select id="sel-cap-dpp">
                  ${pickerList
                    .map(
                      (b) =>
                        `<option value="${esc(b.dpp_id)}" ${b.dpp_id === lookupId ? "selected" : ""}>${esc(b.dpp_id)} (${esc(b.manufacturer.name)})</option>`
                    )
                    .join("")}
                </select>
              </div>
              ${lookupResultHtml}
            </div>
          </div>

          <!-- CAP Properties Reference -->
          <div class="card">
            <div class="card-header">
              <div>
                <h2 class="card-title">CAP Status</h2>
              </div>
            </div>

            <div class="callout ${!partitioned || capPolicy === "CP" ? "callout-green" : "callout-red"} mb-12">
              <div class="space-between">
                <strong>Consistency (C)</strong>
                <span class="badge ${!partitioned || capPolicy === "CP" ? "badge-green" : "badge-red"}">
                  ${!partitioned || capPolicy === "CP" ? "OK" : "TRADED OFF"}
                </span>
              </div>
              <div style="font-size:12.5px;margin-top:3px;">All nodes see identical data.</div>
            </div>

            <div class="callout ${!partitioned || capPolicy === "AP" ? "callout-green" : "callout-red"} mb-12">
              <div class="space-between">
                <strong>Availability (A)</strong>
                <span class="badge ${!partitioned || capPolicy === "AP" ? "badge-green" : "badge-red"}">
                  ${!partitioned || capPolicy === "AP" ? "OK" : "TRADED OFF"}
                </span>
              </div>
              <div style="font-size:12.5px;margin-top:3px;">Every read/write succeeds.</div>
            </div>

            <div class="callout callout-blue">
              <div class="space-between">
                <strong>Partition Tolerance (P)</strong>
                <span class="badge badge-blue">ACTIVE</span>
              </div>
              <div style="font-size:12.5px;margin-top:3px;">Other nodes keep running despite failure.</div>
            </div>
          </div>
        </div>
      `;

      container.querySelector("#btn-partition").addEventListener("click", () => {
        partitioned = !partitioned;
        render();
      });
      container.querySelectorAll("#seg-cap button").forEach((b) => {
        b.addEventListener("click", () => {
          capPolicy = b.dataset.cap;
          render();
        });
      });
      container.querySelector("#sel-cap-dpp").addEventListener("change", (e) => {
        lookupId = e.target.value;
        render();
      });
    }

    render();
  };

  /* ------------------------------------------------------------------------
     PAGE 7: IMMUTABILITY & APPEND-ONLY LOGS (SLIDES 27-32)
     ------------------------------------------------------------------------ */
  ns.pages.immutability = function (container, data) {
    // Find all 34 batteries that have a CORRECTION event in the ledger
    const correctedIds = Array.from(
      new Set(data.ledger.filter((e) => e.event_type === "CORRECTION").map((e) => e.dpp_id))
    );
    let selectedId = correctedIds[0];
    let tampered = false;

    function render() {
      const batEvents = data.ledger.filter((e) => e.dpp_id === selectedId);
      const mfgEvent = batEvents.find((e) => e.event_type === "MANUFACTURED");
      const corrEvent = batEvents.find((e) => e.event_type === "CORRECTION");

      // Verify genuine SHA-256 hashes (and simulate tampering with MANUFACTURED carbon footprint!)
      const verifiedRows = batEvents.map((ev, idx) => {
        const cloned = JSON.parse(JSON.stringify(ev));
        const storedHash = cloned.entry_hash;
        delete cloned.entry_hash;

        // If tampered mode is ON, mutate the MANUFACTURED entry's carbon footprint
        let isTamperedTarget = false;
        if (tampered && ev.event_type === "MANUFACTURED") {
          cloned.payload.carbon_footprint_kg_co2e = Number((cloned.payload.carbon_footprint_kg_co2e - 1200).toFixed(1));
          isTamperedTarget = true;
        }
        const computedHash = sha256Hex16(canonicalJson(cloned));
        const hashMatches = computedHash === storedHash;
        // Downstream events in the global ledger chain are invalidated once an earlier entry's hash changes
        const mfgIdx = batEvents.findIndex((e) => e.event_type === "MANUFACTURED");
        const chainBroken = tampered && idx >= mfgIdx;

        return {
          ev: cloned,
          storedHash,
          computedHash,
          hashMatches,
          isTamperedTarget,
          chainBroken,
        };
      });

      const allValid = !tampered && verifiedRows.every((r) => r.hashMatches);
      const finalCo2 = corrEvent
        ? corrEvent.payload.corrected_value
        : mfgEvent
        ? mfgEvent.payload.carbon_footprint_kg_co2e
        : "—";

      container.innerHTML = `
        <div class="card mb-12">
          <div class="space-between">
            <div class="flex-row">
              <label for="sel-imm-bat" style="font-weight:700;font-size:13.5px;">Battery (${correctedIds.length} with corrections):</label>
              <select id="sel-imm-bat">
                ${correctedIds
                  .map((id) => `<option value="${esc(id)}" ${id === selectedId ? "selected" : ""}>${esc(id)}</option>`)
                  .join("")}
              </select>
            </div>
            <div class="flex-row">
              <button class="btn ${tampered ? "btn-primary" : "btn-danger"}" id="btn-tamper">
                ${tampered ? "↩ Restore Ledger" : "⚠ Tamper Old Entry (−1,200 kg CO2e)"}
              </button>
              <span class="badge ${allValid ? "badge-green" : "badge-red"}">
                ${allValid ? "✓ SHA-256 VERIFIED" : "✕ TAMPERED — CHAIN BROKEN"}
              </span>
            </div>
          </div>
        </div>

        <div class="grid grid-2-1">
          <!-- Append-only event stream -->
          <div class="card">
            <div class="card-header">
              <div>
                <h2 class="card-title">Append-Only Log: <span class="mono">${esc(selectedId)}</span></h2>
              </div>
              <span class="badge badge-blue">${batEvents.length} events • SHA-256</span>
            </div>

            <div class="scroll-y" style="max-height:500px;padding-right:4px;">
              ${verifiedRows
                .map(
                  (r) => `
                  <div class="ledger-item ${
                    r.chainBroken ? "tampered" : r.ev.event_type === "CORRECTION" ? "correction" : "valid"
                  }">
                    <div class="space-between" style="margin-bottom:6px;">
                      <div class="flex-row">
                        <strong class="mono">${esc(r.ev.event_id)}</strong>
                        <span class="badge ${
                          r.ev.event_type === "CORRECTION"
                            ? "badge-amber"
                            : r.isTamperedTarget
                            ? "badge-red"
                            : "badge-blue"
                        }">${esc(r.ev.event_type)}</span>
                        <span style="font-size:12px;color:var(--text-light);">by <span class="mono">${esc(r.ev.actor_node)}</span></span>
                      </div>
                      <span class="mono" style="font-size:11.5px;color:var(--text-light);">${esc(r.ev.timestamp)}</span>
                    </div>

                    <div class="mono" style="font-size:12px;color:var(--text-muted);margin-bottom:8px;word-break:break-word;">
                      ${esc(JSON.stringify(r.ev.payload))}
                    </div>

                    ${
                      r.ev.supersedes_event_id
                        ? `<div style="font-size:12.5px;color:var(--amber);font-weight:600;margin-bottom:6px;">
                            ↳ Appended correction superseding <span class="mono">${esc(r.ev.supersedes_event_id)}</span> (original entry never deleted!)
                           </div>`
                        : ""
                    }

                    <div class="flex-row" style="font-size:11.5px;">
                      <span class="hash-pill ${r.chainBroken && !r.isTamperedTarget ? "broken" : ""}">prev: ${esc(r.ev.prev_hash)}</span>
                      <span class="hash-pill ${r.chainBroken ? "broken" : ""}">stored: ${esc(r.storedHash)}</span>
                      <span class="hash-pill ${!r.hashMatches ? "broken" : ""}">computed: ${esc(r.computedHash)} ${
                    r.isTamperedTarget
                      ? "✕ MISMATCH!"
                      : r.chainBroken
                      ? "✕ UPSTREAM CHAIN INVALID"
                      : "✓"
                  }</span>
                    </div>
                  </div>
                `
                )
                .join("")}
            </div>
          </div>

          <!-- Derived Database Snapshot -->
          <div class="card">
            <div class="card-header">
              <div>
                <h2 class="card-title">Current Snapshot</h2>
              </div>
            </div>

            ${
              tampered
                ? `<div class="callout callout-red mb-12"><strong>Hash Mismatch:</strong> Editing an old event broke the SHA-256 chain.</div>`
                : `<div class="callout callout-green mb-12"><strong>Chain Valid:</strong> All ${batEvents.length} hashes verified.</div>`
            }

            <div class="table-wrap">
              <table>
                <thead><tr><th>Field</th><th>Value</th></tr></thead>
                <tbody>
                  <tr><td><strong>DPP ID</strong></td><td class="mono">${esc(selectedId)}</td></tr>
                  <tr><td><strong>Original CO2e</strong></td><td class="mono" style="text-decoration:line-through;color:var(--text-light);">${
                    mfgEvent ? `${fmtNum(mfgEvent.payload.carbon_footprint_kg_co2e, 1)} kg` : "—"
                  }</td></tr>
                  <tr><td><strong>Corrected CO2e</strong></td><td class="mono"><strong style="color:var(--green);">${fmtNum(finalCo2, 1)} kg</strong></td></tr>
                  <tr><td><strong>History Length</strong></td><td class="mono">${batEvents.length} immutable entries</td></tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      `;

      container.querySelector("#sel-imm-bat").addEventListener("change", (e) => {
        selectedId = e.target.value;
        tampered = false;
        render();
      });
      container.querySelector("#btn-tamper").addEventListener("click", () => {
        tampered = !tampered;
        render();
      });
    }

    render();
  };

  /* ------------------------------------------------------------------------
     PAGE 8: PURE FUNCTIONS & MAPREDUCE (SLIDES 33-40)
     ------------------------------------------------------------------------ */
  ns.pages.mapreduce = function (container, data) {
    let selectedTask = "cobalt";
    let pureMode = true;
    let impureRunCount = 0;

    const tasks = {
      cobalt: {
        title: "Total Recovered Cobalt (kg) Across Recycled Packs",
        blocks: [
          {
            name: "Block 1 (2024 Recycled)",
            items: data.recyclingYields.filter((r) => r.recycled_date.startsWith("2024")),
          },
          {
            name: "Block 2 (2025 Recycled)",
            items: data.recyclingYields.filter((r) => r.recycled_date.startsWith("2025")),
          },
          {
            name: "Block 3 (2026 Recycled)",
            items: data.recyclingYields.filter((r) => r.recycled_date.startsWith("2026")),
          },
        ],
        mapCode: "const extractCobalt = (rec) => rec.cobalt_recovered_kg;",
        reduceCode: "const sum = (acc, val) => acc + val;",
        mapFn: (r) => Number(r.cobalt_recovered_kg),
        reduceFn: (a, b) => a + b,
        init: 0,
        unit: " kg Co",
        decimals: 1,
      },
      faults: {
        title: "Total Thermal Fault Alerts Across Distributed Nodes",
        blocks: [
          { name: "Block 1 (EuroCell — Eindhoven)", items: data.summary.filter((r) => r.host_node === "node-mfg-a") },
          { name: "Block 2 (NordicVolt — Gothenburg)", items: data.summary.filter((r) => r.host_node === "node-mfg-b" && r.factory === "Gothenburg-F1") },
          { name: "Block 3 (NordicVolt — Skelleftea-B2)", items: data.summary.filter((r) => r.host_node === "node-mfg-b" && r.factory === "Skelleftea-B2") },
        ],
        mapCode: "const getFaults = (bat) => Number(bat.thermal_faults);",
        reduceCode: "const sum = (acc, val) => acc + val;",
        mapFn: (r) => Number(r.thermal_faults),
        reduceFn: (a, b) => a + b,
        init: 0,
        unit: " faults",
        decimals: 0,
      },
      co2: {
        title: "Total Manufacturing Carbon Footprint (tonnes CO2e)",
        blocks: [
          { name: "Block 1 (NMC-811 Packs)", items: data.summary.filter((r) => r.chemistry === "NMC-811") },
          { name: "Block 2 (NMC-622 Packs)", items: data.summary.filter((r) => r.chemistry === "NMC-622") },
          { name: "Block 3 (LFP Packs)", items: data.summary.filter((r) => r.chemistry === "LFP") },
        ],
        mapCode: "const toTonnesCO2 = (bat) => bat.carbon_footprint_kg_co2e / 1000;",
        reduceCode: "const sum = (acc, val) => acc + val;",
        mapFn: (r) => Number(r.carbon_footprint_kg_co2e) / 1000,
        reduceFn: (a, b) => a + b,
        init: 0,
        unit: " t CO2e",
        decimals: 1,
      },
    };

    function render() {
      const task = tasks[selectedTask];

      // Execute pure MapReduce over the immutable blocks
      const blockResults = task.blocks.map((blk) => {
        const mapped = blk.items.map(task.mapFn);
        const partial = mapped.reduce(task.reduceFn, task.init);
        return {
          name: blk.name,
          count: blk.items.length,
          sampleMapped: mapped.slice(0, 5).map((v) => Number(v.toFixed(2))),
          partial,
        };
      });
      const pureFinal = blockResults.reduce((acc, b) => task.reduceFn(acc, b.partial), task.init);

      // Impure simulation: mutates shared global accumulator across retries/parallel workers -> drifts every run!
      const impureDrift = pureMode ? 0 : impureRunCount * (pureFinal * 0.17 + 13.4);
      const displayedFinal = pureMode ? pureFinal : pureFinal + impureDrift;

      container.innerHTML = `
        <div class="card mb-12">
          <div class="space-between">
            <div class="flex-row">
              <div class="segmented" id="seg-mr-task">
                <button data-task="cobalt" class="${selectedTask === "cobalt" ? "active" : ""}">Recovered Cobalt</button>
                <button data-task="faults" class="${selectedTask === "faults" ? "active" : ""}">Thermal Faults</button>
                <button data-task="co2" class="${selectedTask === "co2" ? "active" : ""}">Fleet CO2e</button>
              </div>
            </div>
            <div class="flex-row">
              <div class="segmented" id="seg-pure">
                <button data-pure="1" class="${pureMode ? "active" : ""}">✓ Pure</button>
                <button data-pure="0" class="${!pureMode ? "active" : ""}">⚠ Impure</button>
              </div>
              <button class="btn btn-primary btn-sm" id="btn-rerun">↻ Re-run</button>
            </div>
          </div>
        </div>

        <!-- Slide 40 Workflow Diagram: Immutable Inputs -> MAP -> Immutable Outputs -> REDUCE -> Summary -->
        <div class="card mb-12">
          <div class="card-header">
            <div>
              <h2 class="card-title">${esc(task.title)}</h2>
            </div>
            <span class="badge ${pureMode ? "badge-green" : "badge-red"}">
              ${pureMode ? "Deterministic" : `Run #${impureRunCount}: Shared State Drift!`}
            </span>
          </div>

          <div class="grid grid-3">
            ${blockResults
              .map(
                (b, idx) => `
                <div style="border:1px solid var(--border);border-radius:10px;padding:14px;background:var(--surface-alt);">
                  <div class="space-between mb-12">
                    <span class="badge badge-blue">HDFS Block ${idx + 1}</span>
                    <span class="mono" style="font-size:12px;">${b.count} immutable records</span>
                  </div>
                  <div style="font-weight:700;font-size:14px;margin-bottom:8px;">${esc(b.name)}</div>
                  <div style="font-size:12px;color:var(--text-muted);margin-bottom:6px;"><strong>MAP</strong> output sample:</div>
                  <div class="mono" style="font-size:12px;background:#fff;padding:7px 9px;border:1px solid var(--border);border-radius:6px;margin-bottom:10px;">
                    [${b.sampleMapped.join(", ")}, ...]
                  </div>
                  <div class="space-between" style="font-size:13px;">
                    <span>Local Partial Sum:</span>
                    <strong class="mono" style="color:var(--green);">${fmtNum(b.partial, task.decimals)}${esc(task.unit)}</strong>
                  </div>
                </div>
              `
              )
              .join("")}
          </div>

          <div style="text-align:center;margin:14px 0;font-size:13px;font-weight:700;color:var(--text-muted);">
            ↓ &nbsp; REDUCE (combine all partial block outputs) &nbsp; ↓
          </div>

          <div class="callout ${pureMode ? "callout-green" : "callout-red"} space-between">
            <div>
              <div style="font-size:12px;font-weight:700;text-transform:uppercase;">Reduced Output</div>
              <div style="font-size:30px;font-weight:800;margin-top:2px;">
                ${fmtNum(displayedFinal, task.decimals)}${esc(task.unit)}
              </div>
            </div>
            <div style="font-size:13.5px;">
              ${
                pureMode
                  ? `<strong>Pure:</strong> Always identically <strong>${fmtNum(pureFinal, task.decimals)}${esc(task.unit)}</strong> on every re-run.`
                  : `<strong>Impure side-effect:</strong> Mutated shared state drifted from true value <strong>${fmtNum(pureFinal, task.decimals)}${esc(task.unit)}</strong>.`
              }
            </div>
          </div>
        </div>

        <div class="grid grid-2">
          <div class="card">
            <h3 class="card-title mb-12">Pure Map Function (y = f(x))</h3>
            <pre class="code-block">// Pure: depends only on input, zero side effects
${esc(task.mapCode)}

// Applied independently to every element in parallel:
const mapped = block.map(extractFn);</pre>
          </div>
          <div class="card">
            <h3 class="card-title mb-12">Pure Reduce Function (g(x, y))</h3>
            <pre class="code-block">// Pure: combines list elements into one summary value
${esc(task.reduceCode)}

// Combines block outputs cleanly:
const total = mapped.reduce(sum, 0);</pre>
          </div>
        </div>
      `;

      container.querySelectorAll("#seg-mr-task button").forEach((b) => {
        b.addEventListener("click", () => {
          selectedTask = b.dataset.task;
          impureRunCount = pureMode ? 0 : 1;
          render();
        });
      });
      container.querySelectorAll("#seg-pure button").forEach((b) => {
        b.addEventListener("click", () => {
          pureMode = b.dataset.pure === "1";
          impureRunCount = pureMode ? 0 : 1;
          render();
        });
      });
      container.querySelector("#btn-rerun").addEventListener("click", () => {
        if (!pureMode) impureRunCount++;
        render();
      });
    }

    render();
  };
})(window.DPPApp);
