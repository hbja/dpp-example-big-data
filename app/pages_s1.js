/* ==========================================================================
   Session 1 Teaching Pages:
   1. EV Battery Lifecycle (Slide 7)
   2. Volume (Slides 8-10)
   3. Velocity (Slides 11-12)
   4. Variety (Slides 13-15)
   5. Veracity & Value (Slides 16-18)
   ========================================================================== */

window.DPPApp = window.DPPApp || {};
window.DPPApp.pages = window.DPPApp.pages || {};

(function (ns) {
  "use strict";

  const { esc, fmtNum, stageLabel, stageBadge, renderHBarChart, renderLineSVG } = ns;

  /* ------------------------------------------------------------------------
     PAGE 1: EV BATTERY LIFECYCLE (SLIDE 7)
     ------------------------------------------------------------------------ */
  ns.pages.lifecycle = function (container, data) {
    const counts = {};
    data.summary.forEach((r) => {
      counts[r.current_lifecycle_stage] = (counts[r.current_lifecycle_stage] || 0) + 1;
    });
    const repairedReturned = data.summary.filter((r) => r.repaired && r.current_lifecycle_stage === "use_in_ev").length;
    const recoveredUsed = data.summary.filter((r) => r.raw_material_source_type === "recovered").length;
    const recBatches = data.rawMaterials.filter((b) => b.source_type === "recovered");

    let selectedStage = "collection_and_assessment";
    let showClosedLoop = false;

    // Pick a concrete closed-loop chain: recycled pack -> RM-REC batch -> new 2025/2026 pack
    let sampleLoop = null;
    for (const rb of recBatches) {
      const consumers = data.summary.filter((r) => r.raw_material_batch_id === rb.batch_id);
      const sources = data.recyclingYields.filter((y) => y.output_recovered_batch_id === rb.batch_id);
      if (consumers.length && sources.length) {
        sampleLoop = { batch: rb, source: sources[0], consumer: consumers[0], consumerCount: consumers.length, sourceCount: sources.length };
        break;
      }
    }

    function render() {
      const stageRows =
        selectedStage === "raw_materials"
          ? null
          : data.summary.filter((r) => r.current_lifecycle_stage === selectedStage).slice(0, 12);

      const nodeStyle = (id, baseFill, baseStroke) => {
        const active = selectedStage === id;
        return `fill="${active ? "#e8f7f2" : baseFill}" stroke="${active ? "#0d7a5f" : baseStroke}" stroke-width="${active ? 3 : 1.8}"`;
      };

      container.innerHTML = `
        <div class="grid grid-4 mb-12">
          <div class="kpi-card">
            <div class="kpi-label">Total EV Batteries</div>
            <div class="kpi-val">${fmtNum(data.summary.length)}</div>
            <div class="kpi-sub">Registered in EU DPP index</div>
          </div>
          <div class="kpi-card">
            <div class="kpi-label">Active in EVs</div>
            <div class="kpi-val" style="color:var(--blue);">${fmtNum(counts.use_in_ev || 0)}</div>
            <div class="kpi-sub">Includes ${repairedReturned} repaired &amp; returned</div>
          </div>
          <div class="kpi-card">
            <div class="kpi-label">Circular Extensions</div>
            <div class="kpi-val" style="color:var(--green);">${fmtNum((counts.repair_and_reuse || 0) + (counts.second_life_application || 0) + repairedReturned)}</div>
            <div class="kpi-sub">Repair, reuse &amp; second-life</div>
          </div>
          <div class="kpi-card">
            <div class="kpi-label">Recovered Loop Packs</div>
            <div class="kpi-val" style="color:var(--amber);">${fmtNum(recoveredUsed)}</div>
            <div class="kpi-sub">Built from ${recBatches.length} recycled batches</div>
          </div>
        </div>

        <div class="grid grid-2-1">
          <div class="card">
            <div class="card-header">
              <div>
                <h2 class="card-title">Circular EV Battery Lifecycle</h2>
              </div>
              <button class="btn ${showClosedLoop ? "btn-primary" : "btn-amber"} btn-sm" id="btn-trace-loop">
                ${showClosedLoop ? "Hide Loop Trace" : "Trace Closed Loop"}
              </button>
            </div>

            <svg viewBox="0 0 760 470" style="width:100%;height:auto;display:block;">
              <defs>
                <marker id="arr-red" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                  <path d="M 0 1 L 10 5 L 0 9 z" fill="#dc2626"/>
                </marker>
                <marker id="arr-dark" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                  <path d="M 0 1 L 10 5 L 0 9 z" fill="#334155"/>
                </marker>
                <marker id="arr-blue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                  <path d="M 0 1 L 10 5 L 0 9 z" fill="#1d4ed8"/>
                </marker>
              </defs>

              <!-- Red primary flows -->
              <line x1="135" y1="84" x2="135" y2="122" stroke="#dc2626" stroke-width="2.5" marker-end="url(#arr-red)"/>
              <line x1="135" y1="184" x2="135" y2="222" stroke="#dc2626" stroke-width="2.5" marker-end="url(#arr-red)"/>
              <path d="M 225 256 L 260 256 L 260 302" fill="none" stroke="#dc2626" stroke-width="2.5" marker-end="url(#arr-red)"/>
              <path d="M 355 335 L 580 335" fill="none" stroke="#dc2626" stroke-width="2.5" marker-end="url(#arr-red)"/>

              <!-- Recovered materials loop (top red arrow) -->
              <path d="M 660 298 L 660 52 L 232 52" fill="none" stroke="${showClosedLoop ? "#0d7a5f" : "#dc2626"}" stroke-width="${showClosedLoop ? 4 : 2.5}" marker-end="url(#arr-red)"/>
              <text x="455" y="42" text-anchor="middle" font-size="13" font-weight="700" fill="${showClosedLoop ? "#0d7a5f" : "#991b1b"}">
                Recovered materials (${recBatches.length} RM-REC batches → ${recoveredUsed} new packs)
              </text>

              <!-- Circular black flows -->
              <!-- Collection -> Repair & Reuse -> Use in EV -->
              <path d="M 305 302 L 305 245 L 368 245" fill="none" stroke="#334155" stroke-width="2" marker-end="url(#arr-dark)"/>
              <path d="M 450 212 L 450 198 L 195 198 L 195 222" fill="none" stroke="#334155" stroke-width="2" marker-end="url(#arr-dark)"/>
              <text x="320" y="191" text-anchor="middle" font-size="11" font-weight="600" fill="#0d7a5f">${repairedReturned} returned to EV</text>

              <!-- Collection -> Second-life -> Recycling -->
              <path d="M 335 302 L 335 280 L 548 280 L 548 164 L 515 164" fill="none" stroke="#334155" stroke-width="2" marker-end="url(#arr-dark)"/>
              <path d="M 515 130 L 625 130 L 625 298" fill="none" stroke="#334155" stroke-width="2" marker-end="url(#arr-dark)"/>
              <text x="582" y="122" text-anchor="middle" font-size="11" fill="#475569">End of 2nd life (30)</text>

              <!-- Dashed Digital Information connections -->
              <path d="M 45 52 L 18 52 L 18 424 L 194 424" fill="none" stroke="#1d4ed8" stroke-width="1.6" stroke-dasharray="6,4"/>
              <path d="M 45 154 L 30 154 L 30 412 L 194 412" fill="none" stroke="#1d4ed8" stroke-width="1.6" stroke-dasharray="6,4"/>
              <path d="M 135 288 L 135 400 L 194 400" fill="none" stroke="#1d4ed8" stroke-width="1.6" stroke-dasharray="6,4"/>
              <path d="M 660 368 L 660 424 L 568 424" fill="none" stroke="#1d4ed8" stroke-width="1.6" stroke-dasharray="6,4"/>
              <!-- Decision Support arrow up into Collection & Assessment -->
              <path d="M 280 390 L 280 368" fill="none" stroke="#1d4ed8" stroke-width="2.2" stroke-dasharray="5,3" marker-end="url(#arr-blue)"/>
              <text x="272" y="382" text-anchor="end" font-size="11.5" font-weight="700" fill="#1d4ed8">Decision support</text>

              <!-- Lifecycle Stage Boxes -->
              <g class="svg-node" data-stage="raw_materials">
                <rect x="45" y="24" width="180" height="58" rx="9" ${nodeStyle("raw_materials", "#f1f5f9", "#64748b")}/>
                <text x="135" y="49" text-anchor="middle" font-size="14" font-weight="700" fill="#0f172a">Raw materials</text>
                <text x="135" y="69" text-anchor="middle" font-size="12" fill="#475569">${data.rawMaterials.length} batches (${recBatches.length} recovered)</text>
              </g>

              <g class="svg-node" data-stage="manufacturing">
                <rect x="45" y="126" width="180" height="58" rx="9" ${nodeStyle("manufacturing", "#f1f5f9", "#64748b")}/>
                <text x="135" y="151" text-anchor="middle" font-size="14" font-weight="700" fill="#0f172a">Manufacturing</text>
                <text x="135" y="171" text-anchor="middle" font-size="12" fill="#475569">${counts.manufacturing || 0} newly built</text>
              </g>

              <g class="svg-node" data-stage="use_in_ev">
                <rect x="45" y="226" width="180" height="60" rx="9" ${nodeStyle("use_in_ev", "#eff6ff", "#1d4ed8")}/>
                <text x="135" y="252" text-anchor="middle" font-size="14" font-weight="700" fill="#0f172a">Use in EV</text>
                <text x="135" y="272" text-anchor="middle" font-size="12" fill="#1d4ed8">${counts.use_in_ev || 0} active EV packs</text>
              </g>

              <g class="svg-node" data-stage="collection_and_assessment">
                <rect x="195" y="304" width="160" height="62" rx="9" ${nodeStyle("collection_and_assessment", "#f5f3ff", "#6d28d9")}/>
                <text x="275" y="328" text-anchor="middle" font-size="13.5" font-weight="700" fill="#0f172a">Collection &amp;</text>
                <text x="275" y="345" text-anchor="middle" font-size="13.5" font-weight="700" fill="#0f172a">assessment</text>
                <text x="275" y="360" text-anchor="middle" font-size="11.5" fill="#6d28d9">${counts.collection_and_assessment || 0} awaiting routing</text>
              </g>

              <g class="svg-node" data-stage="repair_and_reuse">
                <rect x="372" y="214" width="156" height="56" rx="9" ${nodeStyle("repair_and_reuse", "#e8f7f2", "#0d7a5f")}/>
                <text x="450" y="238" text-anchor="middle" font-size="13.5" font-weight="700" fill="#065f46">Repair &amp; reuse</text>
                <text x="450" y="257" text-anchor="middle" font-size="11.5" fill="#0d7a5f">${counts.repair_and_reuse || 0} in bay (${repairedReturned} reused)</text>
              </g>

              <g class="svg-node" data-stage="second_life_application">
                <rect x="348" y="102" width="164" height="62" rx="9" ${nodeStyle("second_life_application", "#fef3c7", "#b45309")}/>
                <text x="430" y="126" text-anchor="middle" font-size="13.5" font-weight="700" fill="#78350f">Second-life</text>
                <text x="430" y="143" text-anchor="middle" font-size="13.5" font-weight="700" fill="#78350f">application</text>
                <text x="430" y="158" text-anchor="middle" font-size="11.5" fill="#b45309">${counts.second_life_application || 0} stationary packs</text>
              </g>

              <g class="svg-node" data-stage="recycling">
                <rect x="584" y="302" width="152" height="64" rx="9" ${nodeStyle("recycling", "#fef2f2", "#b91c1c")}/>
                <text x="660" y="330" text-anchor="middle" font-size="14" font-weight="700" fill="#7f1d1d">Recycling</text>
                <text x="660" y="351" text-anchor="middle" font-size="12" fill="#b91c1c">${counts.recycling || 0} packs recycled</text>
              </g>

              <!-- Bottom Digital Information Box -->
              <rect x="196" y="390" width="370" height="68" rx="10" fill="#eff6ff" stroke="#1d4ed8" stroke-width="2" stroke-dasharray="6,4"/>
              <text x="381" y="413" text-anchor="middle" font-size="13.5" font-weight="800" fill="#1e3a8a">Digital Information Layer</text>
              <text x="381" y="432" text-anchor="middle" font-size="11.5" fill="#1d4ed8">Product passports • Sensor data • Event records • Analytics</text>
              <text x="381" y="448" text-anchor="middle" font-size="11" fill="#475569">500 DPPs • 10,436 BMS rows • 4,411 ledger events</text>
            </svg>

            ${
              showClosedLoop && sampleLoop
                ? `
                  <div class="callout callout-green mt-12">
                    <strong>Closed Loop:</strong>
                    <span class="mono">${esc(sampleLoop.source.dpp_id)}</span> (recycled ${esc(sampleLoop.source.recycled_date)})
                    → <span class="mono">${esc(sampleLoop.batch.batch_id)}</span>
                    → <span class="mono">${esc(sampleLoop.consumer.dpp_id)}</span> (${esc(sampleLoop.consumer.manufacturer)}, ${esc(sampleLoop.consumer.manufactured_date)}).
                  </div>
                `
                : ""
            }
          </div>

          <div class="card">
            <div class="card-header">
              <div>
                <h2 class="card-title">${esc(stageLabel(selectedStage))}</h2>
              </div>
              ${stageBadge(selectedStage)}
            </div>

            ${
              selectedStage === "raw_materials"
                ? `
                  <div class="table-wrap scroll-y">
                    <table>
                      <thead><tr><th>Batch</th><th>Type</th><th>Supplier</th><th>Recycled %</th><th>Status</th></tr></thead>
                      <tbody>
                        ${data.rawMaterials
                          .slice(0, 14)
                          .map(
                            (b) => `
                            <tr class="${b.veracity_status !== "OK" ? "defect-row" : ""}">
                              <td class="mono">${esc(b.batch_id)}</td>
                              <td><span class="badge ${b.source_type === "recovered" ? "badge-green" : "badge-slate"}">${esc(b.source_type)}</span></td>
                              <td>${esc(b.supplier_name)}</td>
                              <td class="mono">${(b.claimed_recycled_share * 100).toFixed(0)}%</td>
                              <td><span class="badge ${b.veracity_status === "OK" ? "badge-green" : "badge-red"}">${esc(b.veracity_status)}</span></td>
                            </tr>
                          `
                          )
                          .join("")}
                      </tbody>
                    </table>
                  </div>
                `
                : `
                  <div class="table-wrap scroll-y">
                    <table>
                      <thead><tr><th>DPP ID</th><th>Manufacturer</th><th>Chem.</th><th>SoH</th><th>Detail</th></tr></thead>
                      <tbody>
                        ${stageRows
                          .map(
                            (r) => `
                            <tr>
                              <td class="mono">${esc(r.dpp_id)}</td>
                              <td>${esc(r.manufacturer)}</td>
                              <td>${esc(r.chemistry)}</td>
                              <td class="mono"><strong>${r.soh_pct}%</strong></td>
                              <td>${
                                r.recommended_pathway
                                  ? `<span class="badge badge-blue">${esc(stageLabel(r.recommended_pathway))}</span>`
                                  : r.raw_material_source_type === "recovered"
                                  ? `<span class="badge badge-green">Recovered Feedstock</span>`
                                  : `<span class="mono">${r.charge_cycles} cyc</span>`
                              }</td>
                            </tr>
                          `
                          )
                          .join("")}
                      </tbody>
                    </table>
                  </div>
                `
            }
          </div>
        </div>
      `;

      container.querySelectorAll(".svg-node").forEach((el) => {
        el.addEventListener("click", () => {
          selectedStage = el.getAttribute("data-stage");
          render();
        });
      });
      const loopBtn = container.querySelector("#btn-trace-loop");
      if (loopBtn) {
        loopBtn.addEventListener("click", () => {
          showClosedLoop = !showClosedLoop;
          render();
        });
      }
    }

    render();
  };

  /* ------------------------------------------------------------------------
     PAGE 2: VOLUME (SLIDES 8-10)
     ------------------------------------------------------------------------ */
  ns.pages.volume = function (container, data) {
    const v = data.metadata.volume_summary;
    let fleetExponent = 2.7; // 10^2.7 ~= 500 EVs
    let intervalSec = 60;

    function formatBytes(bytes) {
      const units = ["Bytes", "KB", "MB", "GB", "TB", "PB", "EB"];
      let idx = 0;
      let val = bytes;
      while (val >= 1000 && idx < units.length - 1) {
        val /= 1000;
        idx++;
      }
      return { val, unit: units[idx], idx };
    }

    function render() {
      const fleetSize = Math.round(Math.pow(10, fleetExponent));
      const rowsPerYearPerEv = Math.round((365 * 24 * 3600) / intervalSec);
      const totalRowsPerYear = fleetSize * rowsPerYearPerEv;
      const bytesPerRow = 140; // realistic uncompressed CSV/JSON telemetry row
      const annualBytes = totalRowsPerYear * bytesPerRow;
      const fiveYearBytes = annualBytes * 5;
      const annualFmt = formatBytes(annualBytes);
      const fiveYrFmt = formatBytes(fiveYearBytes);

      const scaleLadder = ["Byte", "Kilobyte", "Megabyte", "Gigabyte", "Terabyte", "Petabyte", "Exabyte"];

      container.innerHTML = `
        <div class="grid grid-4 mb-12">
          <div class="kpi-card">
            <div class="kpi-label">EV Passports</div>
            <div class="kpi-val">${fmtNum(v.total_batteries)}</div>
          </div>
          <div class="kpi-card">
            <div class="kpi-label">BMS Rows</div>
            <div class="kpi-val">${fmtNum(v.total_telemetry_rows)}</div>
          </div>
          <div class="kpi-card">
            <div class="kpi-label">Ledger Events</div>
            <div class="kpi-val">${fmtNum(v.total_ledger_events)}</div>
          </div>
          <div class="kpi-card">
            <div class="kpi-label">Tech Reports</div>
            <div class="kpi-val">${fmtNum(v.total_technician_reports)}</div>
          </div>
        </div>

        <div class="grid grid-2">
          <div class="card">
            <div class="card-header">
              <div>
                <h2 class="card-title">Fleet Volume Simulator</h2>
              </div>
              <span class="badge badge-blue">140 B / row</span>
            </div>

            <div class="mb-12">
              <div class="space-between" style="font-size:14px;font-weight:600;margin-bottom:6px;">
                <span>Number of EV Batteries</span>
                <span class="mono" style="color:var(--green);font-size:16px;">${fmtNum(fleetSize)} EVs</span>
              </div>
              <input type="range" id="rng-fleet" min="2.7" max="7.0" step="0.05" value="${fleetExponent}" style="width:100%;" />
              <div class="space-between" style="font-size:11.5px;color:var(--text-light);margin-top:4px;">
                <span>500 (Class sample)</span>
                <span>50,000 (City fleet)</span>
                <span>1,000,000 (National)</span>
                <span>10,000,000 (EU scale)</span>
              </div>
            </div>

            <div class="mb-12">
              <div class="space-between" style="font-size:14px;font-weight:600;margin-bottom:6px;">
                <span>BMS Sensor Sampling Interval</span>
                <div class="segmented" id="seg-interval">
                  <button data-sec="3600" class="${intervalSec === 3600 ? "active" : ""}">Every 1 hr</button>
                  <button data-sec="60" class="${intervalSec === 60 ? "active" : ""}">Every 60 s</button>
                  <button data-sec="10" class="${intervalSec === 10 ? "active" : ""}">Every 10 s</button>
                  <button data-sec="1" class="${intervalSec === 1 ? "active" : ""}">Every 1 s</button>
                </div>
              </div>
            </div>

            <div class="grid grid-2 mt-16">
              <div class="callout callout-blue">
                <div style="font-size:12px;font-weight:700;text-transform:uppercase;">1-Year BMS Telemetry</div>
                <div style="font-size:28px;font-weight:800;margin:4px 0;">${annualFmt.val.toFixed(2)} ${annualFmt.unit}</div>
                <div class="mono" style="font-size:12px;">${fmtNum(totalRowsPerYear)} rows / year</div>
              </div>
              <div class="callout callout-green">
                <div style="font-size:12px;font-weight:700;text-transform:uppercase;">5-Year EV Lifecycle</div>
                <div style="font-size:28px;font-weight:800;margin:4px 0;">${fiveYrFmt.val.toFixed(2)} ${fiveYrFmt.unit}</div>
                <div class="mono" style="font-size:12px;">${fmtNum(totalRowsPerYear * 5)} rows / 5 yrs</div>
              </div>
            </div>

            <div class="mt-16">
              <div style="font-size:12px;font-weight:700;color:var(--text-muted);margin-bottom:8px;">SLIDE 8 DATA SCALE LADDER (1-YEAR STORAGE)</div>
              <div style="display:grid;grid-template-columns:repeat(7,1fr);gap:6px;">
                ${scaleLadder
                  .map((label, i) => {
                    const hit = i === annualFmt.idx;
                    const passed = i < annualFmt.idx;
                    return `
                      <div style="text-align:center;padding:8px 4px;border-radius:8px;border:1px solid ${
                        hit ? "var(--green)" : "var(--border)"
                      };background:${hit ? "var(--green)" : passed ? "var(--green-bg)" : "var(--surface-alt)"};color:${
                      hit ? "#fff" : passed ? "var(--green)" : "var(--text-light)"
                    };font-size:11.5px;font-weight:700;">
                        ${label.replace("byte", "B")}
                      </div>
                    `;
                  })
                  .join("")}
              </div>
            </div>
          </div>

          <div class="card">
            <div class="card-header">
              <div>
                <h2 class="card-title">500-Battery Dataset Breakdown</h2>
              </div>
            </div>
            ${renderHBarChart([
              { label: "BMS Telemetry (CSV)", value: v.total_telemetry_rows, color: "#1d4ed8" },
              { label: "Event Ledger (JSONL)", value: v.total_ledger_events, color: "#0d7a5f" },
              { label: "Live 60s Stream (JSON)", value: v.total_live_stream_rows, color: "#6d28d9" },
              { label: "DPP Passports", value: v.total_batteries, color: "#0284c7" },
              { label: "Technician Reports (TXT)", value: v.total_technician_reports, color: "#d97706" },
              { label: "Recycling Yields (CSV)", value: v.total_recycling_records, color: "#dc2626" },
              { label: "Raw Material Batches", value: v.total_raw_material_batches, color: "#475569" },
            ])}
          </div>
        </div>
      `;

      container.querySelector("#rng-fleet").addEventListener("input", (e) => {
        fleetExponent = parseFloat(e.target.value);
        render();
      });
      container.querySelectorAll("#seg-interval button").forEach((b) => {
        b.addEventListener("click", () => {
          intervalSec = parseInt(b.dataset.sec, 10);
          render();
        });
      });
    }

    render();
  };

  /* ------------------------------------------------------------------------
     PAGE 3: VELOCITY (SLIDES 11-12)
     ------------------------------------------------------------------------ */
  ns.pages.velocity = function (container, data, onCleanup) {
    // Group liveStream by timestamp (120 ticks, 8 EVs per tick)
    const ticksMap = new Map();
    data.liveStream.forEach((r) => {
      if (!ticksMap.has(r.timestamp)) ticksMap.set(r.timestamp, []);
      ticksMap.get(r.timestamp).push(r);
    });
    const timestamps = Array.from(ticksMap.keys()).sort();
    const evIds = Array.from(new Set(data.liveStream.map((r) => r.dpp_id)));

    let selectedEv = evIds[0];
    let currentTick = 20; // start partway in so chart has data right away
    let playing = false;
    let speedMs = 350;
    let timer = null;

    function stopTimer() {
      if (timer) {
        clearInterval(timer);
        timer = null;
      }
      playing = false;
    }

    onCleanup(stopTimer);

    function startTimer() {
      stopTimer();
      playing = true;
      timer = setInterval(() => {
        if (currentTick >= timestamps.length - 1) {
          stopTimer();
          render();
          return;
        }
        currentTick++;
        render();
      }, speedMs);
    }

    function render() {
      const visibleTs = timestamps.slice(0, currentTick + 1);
      const latestTickRows = ticksMap.get(timestamps[currentTick]) || [];

      const evSeriesPack = [];
      const evSeriesMod4 = [];
      visibleTs.forEach((ts, idx) => {
        const rec = (ticksMap.get(ts) || []).find((r) => r.dpp_id === selectedEv);
        if (rec) {
          evSeriesPack.push({ x: idx, y: rec.pack_temp_c });
          evSeriesMod4.push({ x: idx, y: rec.module_4_temp_c, highlight: rec.anomaly === "MODULE_4_THERMAL_SPIKE" });
        }
      });

      // Collect all alerts up to currentTick (newest first)
      const alerts = [];
      for (let t = currentTick; t >= 0; t--) {
        const rows = ticksMap.get(timestamps[t]) || [];
        rows.forEach((r) => {
          if (r.anomaly) alerts.push(r);
        });
      }

      const activeTsLabel = timestamps[currentTick].replace("T", " ").replace("Z", " UTC");

      container.innerHTML = `
        <div class="card mb-12">
          <div class="space-between">
            <div class="flex-row">
              <button class="btn ${playing ? "btn-amber" : "btn-primary"}" id="btn-play">${playing ? "⏸ Pause" : "▶ Play Stream"}</button>
              <button class="btn" id="btn-jump-alert">Jump to Spike (Min 56)</button>
              <button class="btn" id="btn-reset-stream">Reset</button>
              <div class="segmented" id="seg-speed">
                <button data-ms="600" class="${speedMs === 600 ? "active" : ""}">1×</button>
                <button data-ms="250" class="${speedMs === 250 ? "active" : ""}">3×</button>
                <button data-ms="80" class="${speedMs === 80 ? "active" : ""}">8×</button>
              </div>
            </div>
            <div class="flex-row">
              <span class="badge ${playing ? "badge-green" : "badge-slate"}">${playing ? "● STREAMING" : "PAUSED"}</span>
              <span class="mono" style="font-size:13px;font-weight:700;">Tick ${currentTick + 1} / ${timestamps.length} • ${esc(activeTsLabel)}</span>
            </div>
          </div>
        </div>

        <div class="grid grid-2-1">
          <div class="card">
            <div class="card-header">
              <div>
                <h2 class="card-title">60s Telemetry: <span class="mono">${esc(selectedEv)}</span></h2>
                <p class="card-sub">Blue: Pack °C • Red: Module 4 °C</p>
              </div>
              <select id="sel-ev">
                ${evIds.map((id) => `<option value="${esc(id)}" ${id === selectedEv ? "selected" : ""}>${esc(id)}</option>`).join("")}
              </select>
            </div>
            ${renderLineSVG(
              [
                { points: evSeriesPack, color: "#1d4ed8", strokeWidth: 2.2 },
                { points: evSeriesMod4, color: "#dc2626", strokeWidth: 2.4, showDots: true },
              ],
              {
                minX: 0,
                maxX: 119,
                minY: 15,
                maxY: 62,
                yUnit: "°C",
                xFmt: (x) => `Min ${Math.round(x)}`,
                hLines: [{ y: 50, color: "#dc2626", label: "50°C Thermal Alert Threshold" }],
              }
            )}

            <div class="table-wrap mt-12">
              <table>
                <thead><tr><th>EV Battery</th><th>Mode</th><th>SoC</th><th>Pack °C</th><th>Mod 4 °C</th><th>Voltage</th><th>Status</th></tr></thead>
                <tbody>
                  ${latestTickRows
                    .map(
                      (r) => `
                      <tr class="clickable ${r.dpp_id === selectedEv ? "selected-row" : ""} ${r.anomaly ? "defect-row" : ""}" data-ev="${esc(r.dpp_id)}">
                        <td class="mono">${esc(r.dpp_id)}</td>
                        <td><span class="badge ${r.mode === "FAST_CHARGING" ? "badge-amber" : "badge-blue"}">${esc(r.mode)}</span></td>
                        <td class="mono">${r.soc_pct}%</td>
                        <td class="mono">${r.pack_temp_c}°C</td>
                        <td class="mono"><strong>${r.module_4_temp_c}°C</strong></td>
                        <td class="mono" style="white-space:nowrap;">${r.voltage_v} V</td>
                        <td>${
                          r.anomaly
                            ? `<span class="badge badge-red">${esc(r.anomaly)}</span>`
                            : `<span class="badge badge-green">NORMAL</span>`
                        }</td>
                      </tr>
                    `
                    )
                    .join("")}
                </tbody>
              </table>
            </div>
          </div>

          <div class="card">
            <div class="card-header">
              <div>
                <h2 class="card-title">Live Alerts</h2>
              </div>
              <span class="badge ${alerts.length ? "badge-red" : "badge-green"}">${alerts.length} alerts</span>
            </div>
            <div class="scroll-y" style="max-height:460px;">
              ${
                alerts.length === 0
                  ? `<div class="callout callout-green">No alerts yet — press <strong>Play</strong> or <strong>Jump to Spike</strong>.</div>`
                  : alerts
                      .map(
                        (a) => `
                        <div class="alert-item ${a.anomaly === "VOLTAGE_SAG_ALERT" ? "voltage" : ""}">
                          <div class="space-between">
                            <strong class="mono">${esc(a.dpp_id)}</strong>
                            <span class="mono" style="font-size:11px;">${esc(a.timestamp.slice(11, 19))}</span>
                          </div>
                          <div style="margin-top:3px;">
                            <span class="badge ${a.anomaly === "VOLTAGE_SAG_ALERT" ? "badge-amber" : "badge-red"}">${esc(a.anomaly)}</span>
                            <span style="margin-left:6px;">
                              ${
                                a.anomaly === "VOLTAGE_SAG_ALERT"
                                  ? `Voltage dropped to <strong>${a.voltage_v} V</strong>`
                                  : `Module 4 spiked to <strong>${a.module_4_temp_c} °C</strong> during ${a.mode}`
                              }
                            </span>
                          </div>
                        </div>
                      `
                      )
                      .join("")
              }
            </div>
          </div>
        </div>
      `;

      container.querySelector("#btn-play").addEventListener("click", () => {
        if (playing) {
          stopTimer();
          render();
        } else {
          if (currentTick >= timestamps.length - 1) currentTick = 0;
          startTimer();
          render();
        }
      });
      container.querySelector("#btn-jump-alert").addEventListener("click", () => {
        stopTimer();
        currentTick = 58;
        render();
      });
      container.querySelector("#btn-reset-stream").addEventListener("click", () => {
        stopTimer();
        currentTick = 10;
        render();
      });
      container.querySelectorAll("#seg-speed button").forEach((b) => {
        b.addEventListener("click", () => {
          speedMs = parseInt(b.dataset.ms, 10);
          if (playing) startTimer();
          render();
        });
      });
      container.querySelector("#sel-ev").addEventListener("change", (e) => {
        selectedEv = e.target.value;
        render();
      });
      container.querySelectorAll("tr[data-ev]").forEach((tr) => {
        tr.addEventListener("click", () => {
          selectedEv = tr.dataset.ev;
          render();
        });
      });
    }

    render();
  };

  /* ------------------------------------------------------------------------
     PAGE 4: VARIETY (SLIDES 13-15)
     ------------------------------------------------------------------------ */
  ns.pages.variety = function (container, data) {
    // Pick assessed batteries so every selected battery has ALL 4 data types (incl. technician report!)
    const assessedIds = new Set(data.technicianReports.map((r) => r.dpp_id));
    const candidates = data.summary.filter((r) => assessedIds.has(r.dpp_id));
    // Default to a NordicVolt NV-2024-B2 Module 4 battery (matches Slide 14!)
    const defaultBat =
      candidates.find((r) => r.production_batch === "NV-2024-B2" && r.recommended_pathway === "repair_and_reuse") || candidates[0];

    let selectedId = defaultBat.dpp_id;
    let compareSchemas = false;

    const allDpps = new Map();
    data.manufacturerA.forEach((d) => allDpps.set(d.dpp_id, d));
    data.manufacturerB.forEach((d) => allDpps.set(d.dpp_id, d));
    const svcMap = new Map(data.serviceProviderC.map((s) => [s.dpp_id, s]));
    const reportMap = new Map(data.technicianReports.map((r) => [r.dpp_id, r]));
    const rmMap = new Map(data.rawMaterials.map((b) => [b.batch_id, b]));

    function render() {
      const sum = data.summary.find((r) => r.dpp_id === selectedId);
      const dpp = allDpps.get(selectedId);
      const svc = svcMap.get(selectedId);
      const report = reportMap.get(selectedId);
      const rm = rmMap.get(sum.raw_material_batch_id);
      const metaBms = data.metadata.datasets.find((d) => d.file === "streams/bms_telemetry.csv") || data.metadata.datasets[0];

      const sampleA = data.manufacturerA[0];
      const sampleB = data.manufacturerB[0];

      container.innerHTML = `
        <div class="card mb-12">
          <div class="space-between">
            <div class="flex-row">
              <label for="sel-var-bat" style="font-weight:700;font-size:13.5px;">Battery:</label>
              <select id="sel-var-bat">
                ${candidates
                  .slice(0, 40)
                  .map(
                    (c) =>
                      `<option value="${esc(c.dpp_id)}" ${c.dpp_id === selectedId ? "selected" : ""}>${esc(c.dpp_id)} — ${esc(
                        c.manufacturer
                      )} (${esc(c.production_batch)})</option>`
                  )
                  .join("")}
              </select>
              ${stageBadge(sum.current_lifecycle_stage)}
            </div>
            <button class="btn ${compareSchemas ? "btn-primary" : ""} btn-sm" id="btn-compare-schema">
              ${compareSchemas ? "Hide Schema Diff" : "Compare Mfg A vs. B Schema"}
            </button>
          </div>
          ${
            compareSchemas
              ? `
                <div class="callout callout-blue mt-12">
                  <strong>Mfg A:</strong> <span class="mono">bms_firmware</span>, <span class="mono">circular_loop_credit</span> &nbsp;•&nbsp;
                  <strong>Mfg B:</strong> <span class="mono">thermal_management.cooling_architecture</span>, <span class="mono">warranty_years</span>
                </div>
              `
              : ""
          }
        </div>

        <div class="grid grid-2">
          <!-- 1. Structured -->
          <div class="card">
            <div class="card-header">
              <div>
                <h2 class="card-title">1. Structured (CSV)</h2>
              </div>
              <span class="badge badge-blue">Tabular</span>
            </div>
            <div class="table-wrap">
              <table>
                <thead><tr><th>Column</th><th>Value</th></tr></thead>
                <tbody>
                  <tr><td class="mono">dpp_id</td><td class="mono"><strong>${esc(sum.dpp_id)}</strong></td></tr>
                  <tr><td class="mono">manufacturer / batch</td><td>${esc(sum.manufacturer)} / <span class="mono">${esc(sum.production_batch)}</span></td></tr>
                  <tr><td class="mono">chemistry / capacity_kwh</td><td>${esc(sum.chemistry)} / ${sum.capacity_kwh} kWh</td></tr>
                  <tr><td class="mono">soh_pct / module_4_soh_pct</td><td class="mono">${sum.soh_pct}% / <strong>${sum.module_4_soh_pct}%</strong></td></tr>
                  <tr><td class="mono">carbon_footprint_kg_co2e</td><td class="mono">${fmtNum(sum.carbon_footprint_kg_co2e, 1)} kg CO2e</td></tr>
                  <tr><td class="mono">raw_material_batch_id</td><td class="mono">${esc(rm ? `${rm.batch_id} (${rm.supplier_name}, ${rm.origin_country || "MISSING"})` : sum.raw_material_batch_id)}</td></tr>
                </tbody>
              </table>
            </div>
          </div>

          <!-- 2. Semi-Structured -->
          <div class="card">
            <div class="card-header">
              <div>
                <h2 class="card-title">2. Semi-Structured (JSON)</h2>
              </div>
              <span class="badge badge-green">${esc(dpp.host_node)}</span>
            </div>
            <pre class="code-block">${esc(JSON.stringify(dpp, null, 2))}</pre>
          </div>

          <!-- 3. Unstructured -->
          <div class="card">
            <div class="card-header">
              <div>
                <h2 class="card-title">3. Unstructured (Technician Note)</h2>
              </div>
              <span class="badge badge-purple">Free Text</span>
            </div>
            <div class="quote-box">
              "${esc(report.report_text)}"
            </div>
            <div class="flex-row mt-12" style="font-size:12.5px;color:var(--text-muted);">
              <span class="mono">${esc(report.report_id)}</span>
              <span>•</span>
              <span class="mono">${esc(report.technician_id)}</span>
              <span>•</span>
              <span>${esc(report.date)}</span>
            </div>
          </div>

          <!-- 4. Metadata -->
          <div class="card">
            <div class="card-header">
              <div>
                <h2 class="card-title">4. Metadata</h2>
              </div>
              <span class="badge badge-amber">Catalog</span>
            </div>
            <div class="table-wrap">
              <table>
                <thead><tr><th>Metadata Field</th><th>Value</th></tr></thead>
                <tbody>
                  <tr><td><strong>Dataset name</strong></td><td>${esc(metaBms.dataset_name)}</td></tr>
                  <tr><td><strong>Data source</strong></td><td>${esc(metaBms.data_source)}</td></tr>
                  <tr><td><strong>Date collected</strong></td><td>${esc(metaBms.date_collected)}</td></tr>
                  <tr><td><strong>Measurement frequency</strong></td><td>Every 60 seconds (live stream) / Monthly (fleet history)</td></tr>
                  <tr><td><strong>Measurement units</strong></td><td>${esc(metaBms.measurement_units)}</td></tr>
                  <tr><td><strong>Total dataset records</strong></td><td class="mono">${fmtNum(metaBms.record_count)} rows</td></tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      `;

      container.querySelector("#sel-var-bat").addEventListener("change", (e) => {
        selectedId = e.target.value;
        render();
      });
      container.querySelector("#btn-compare-schema").addEventListener("click", () => {
        compareSchemas = !compareSchemas;
        render();
      });
    }

    render();
  };

  /* ------------------------------------------------------------------------
     PAGE 5: VERACITY & VALUE (SLIDES 16-18)
     ------------------------------------------------------------------------ */
  ns.pages.veracity = function (container, data) {
    let cleanedMode = false;

    const defectiveTel = data.telemetrySample.filter((r) => r.data_quality_flag !== "OK");
    const defectCounts = {};
    defectiveTel.forEach((r) => {
      defectCounts[r.data_quality_flag] = (defectCounts[r.data_quality_flag] || 0) + 1;
    });

    const greenwashBatches = data.rawMaterials.filter((b) => b.veracity_status === "SUSPECTED_GREENWASHING");
    const missingOriginBatches = data.rawMaterials.filter((b) => b.veracity_status === "MISSING_ORIGIN");

    // Value (5th V): average economic value & avoided CO2e across assessed packs
    const assessed = data.serviceProviderC.map((s) => s.assessment).filter(Boolean);
    const avgVal = (key) => assessed.reduce((acc, a) => acc + (a.value_estimates[key] || 0), 0) / Math.max(1, assessed.length);
    const totalAvoidedCo2 = assessed.reduce((acc, a) => acc + (a.value_estimates.recommended_avoided_co2e_kg || 0), 0);

    function render() {
      // Compute mean temp raw vs cleaned to show real analytical impact!
      const rawTemps = data.telemetrySample.map((r) => Number(r.temp_c)).filter((v) => !Number.isNaN(v));
      const cleanTemps = data.telemetrySample
        .filter((r) => r.data_quality_flag === "OK")
        .map((r) => Number(r.temp_c))
        .filter((v) => !Number.isNaN(v));
      const rawMeanTemp = rawTemps.reduce((a, b) => a + b, 0) / rawTemps.length;
      const cleanMeanTemp = cleanTemps.reduce((a, b) => a + b, 0) / cleanTemps.length;

      const rawMaxTemp = Math.max(...rawTemps);
      const cleanMaxTemp = Math.max(...cleanTemps);
      const rawMinTemp = Math.min(...rawTemps);
      const cleanMinTemp = Math.min(...cleanTemps);

      const shownTel = cleanedMode
        ? data.telemetrySample.filter((r) => r.data_quality_flag === "OK").slice(0, 12)
        : defectiveTel.slice(0, 12);

      container.innerHTML = `
        <div class="card mb-12">
          <div class="space-between">
            <div class="flex-row">
              <div class="segmented" id="seg-clean">
                <button data-clean="0" class="${!cleanedMode ? "active" : ""}">Raw Data (Defects)</button>
                <button data-clean="1" class="${cleanedMode ? "active" : ""}">Cleaned Data</button>
              </div>
            </div>
            <div class="flex-row">
              <span class="badge ${cleanedMode ? "badge-green" : "badge-red"}">
                Temp Range: ${cleanedMode ? `${cleanMinTemp.toFixed(1)}°C .. ${cleanMaxTemp.toFixed(1)}°C` : `${rawMinTemp.toFixed(1)}°C .. ${rawMaxTemp.toFixed(1)}°C`}
              </span>
              <span class="badge badge-blue">
                Mean: ${(cleanedMode ? cleanMeanTemp : rawMeanTemp).toFixed(2)}°C
              </span>
            </div>
          </div>
        </div>

        <div class="grid grid-2">
          <!-- Telemetry Veracity -->
          <div class="card">
            <div class="card-header">
              <div>
                <h2 class="card-title">${cleanedMode ? "Cleaned BMS Telemetry" : "BMS Sensor Defects"}</h2>
              </div>
              <span class="badge ${cleanedMode ? "badge-green" : "badge-red"}">${cleanedMode ? "VALIDATED" : `${defectiveTel.length} ISSUES`}</span>
            </div>

            ${
              !cleanedMode
                ? `
                  <div class="flex-row mb-12">
                    ${Object.entries(defectCounts)
                      .map(([k, cnt]) => `<span class="badge badge-red">${esc(k)}: ${cnt}</span>`)
                      .join("")}
                  </div>
                `
                : `<div class="callout callout-green mb-12">${defectiveTel.length} defective rows removed • Temp normalized to <strong>${cleanMinTemp}°C..${cleanMaxTemp}°C</strong></div>`
            }

            <div class="table-wrap scroll-y" style="max-height:290px;">
              <table>
                <thead><tr><th>DPP ID</th><th>Cycles</th><th>SoH %</th><th>Temp °C</th><th>Quality Flag</th></tr></thead>
                <tbody>
                  ${shownTel
                    .map(
                      (r) => `
                      <tr class="${r.data_quality_flag !== "OK" ? "defect-row" : ""}">
                        <td class="mono">${esc(r.dpp_id)}</td>
                        <td class="mono">${esc(r.charge_cycles)}</td>
                        <td class="mono">${r.soh_pct === "" ? "<em>NULL</em>" : `${r.soh_pct}%`}</td>
                        <td class="mono">${r.temp_c}°C</td>
                        <td><span class="badge ${r.data_quality_flag === "OK" ? "badge-green" : "badge-red"}">${esc(r.data_quality_flag)}</span></td>
                      </tr>
                    `
                    )
                    .join("")}
                </tbody>
              </table>
            </div>
          </div>

          <!-- Greenwashing & Certificate Audit -->
          <div class="card">
            <div class="card-header">
              <div>
                <h2 class="card-title">Greenwashing &amp; Missing Origin</h2>
              </div>
              <span class="badge badge-red">${greenwashBatches.length} Fraud • ${missingOriginBatches.length} Missing</span>
            </div>

            <div class="callout callout-red mb-12">
              <strong>EcoClaim Metals:</strong> Claims <strong>92%</strong> recycled Co vs. <strong>12–22%</strong> lab assay (<span class="mono">CERT-FRAUD-*</span>).
            </div>

            <div class="table-wrap scroll-y" style="max-height:250px;">
              <table>
                <thead><tr><th>Batch</th><th>Supplier</th><th>Origin</th><th>Claimed Rec.</th><th>Verified Rec.</th><th>Cert.</th></tr></thead>
                <tbody>
                  ${[...greenwashBatches, ...missingOriginBatches]
                    .map(
                      (b) => `
                      <tr class="defect-row">
                        <td class="mono">${esc(b.batch_id)}</td>
                        <td>${esc(b.supplier_name)}</td>
                        <td>${b.origin_country ? esc(b.origin_country) : "<em style='color:var(--red);'>MISSING</em>"}</td>
                        <td class="mono">${(b.claimed_recycled_share * 100).toFixed(0)}%</td>
                        <td class="mono"><strong>${(b.verified_recycled_share * 100).toFixed(0)}%</strong></td>
                        <td><span class="badge ${b.certificate_checksum_valid ? "badge-amber" : "badge-red"}">${b.certificate_checksum_valid ? "OK" : "INVALID"}</span></td>
                      </tr>
                    `
                    )
                    .join("")}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <!-- 5th V: Value -->
        <div class="card mt-16">
          <div class="card-header">
            <div>
              <h2 class="card-title">Value (5th V) — Mean Value per Assessed Pack</h2>
            </div>
            <span class="badge badge-green">Avoided: ${fmtNum(totalAvoidedCo2 / 1000, 1)} t CO2e</span>
          </div>
          <div class="grid grid-3">
            <div class="callout callout-green">
              <div style="font-size:12px;font-weight:700;text-transform:uppercase;">Repair &amp; Reuse</div>
              <div style="font-size:26px;font-weight:800;margin:2px 0;">€${fmtNum(avgVal("repair_and_reuse_eur"), 0)}</div>
            </div>
            <div class="callout callout-amber">
              <div style="font-size:12px;font-weight:700;text-transform:uppercase;">Second-Life Storage</div>
              <div style="font-size:26px;font-weight:800;margin:2px 0;">€${fmtNum(avgVal("second_life_eur"), 0)}</div>
            </div>
            <div class="callout callout-blue">
              <div style="font-size:12px;font-weight:700;text-transform:uppercase;">Recycling Metals</div>
              <div style="font-size:26px;font-weight:800;margin:2px 0;">€${fmtNum(avgVal("recycling_material_eur"), 0)}</div>
            </div>
          </div>
        </div>
      `;

      container.querySelectorAll("#seg-clean button").forEach((b) => {
        b.addEventListener("click", () => {
          cleanedMode = b.dataset.clean === "1";
          render();
        });
      });
    }

    render();
  };

  /* ------------------------------------------------------------------------
     PAGE 2 (FLOW): BATTERY STAGE-TO-STAGE FLOW EXPLORER
     ------------------------------------------------------------------------ */
  ns.pages.flow = function (container, data, onCleanup) {
    const sumMap = new Map(data.summary.map((r) => [r.dpp_id, r]));
    const svcMap = new Map(data.serviceProviderC.map((s) => [s.dpp_id, s]));
    const rmMap = new Map(data.rawMaterials.map((b) => [b.batch_id, b]));
    const recByDpp = new Map(data.recyclingYields.map((y) => [y.dpp_id, y]));
    const reportMap = new Map(data.technicianReports.map((r) => [r.dpp_id, r]));

    // Index ledger events per battery
    const ledgerByDpp = new Map();
    data.ledger.forEach((ev) => {
      if (!ledgerByDpp.has(ev.dpp_id)) ledgerByDpp.set(ev.dpp_id, []);
      ledgerByDpp.get(ev.dpp_id).push(ev);
    });

    // Compute exact fleet transition counts from the 500 batteries
    const nTotal = data.summary.length;
    const nEnteredEv = data.summary.filter((r) => r.current_lifecycle_stage !== "manufacturing").length;
    const nAssessed = data.serviceProviderC.length;
    const nWaiting = data.summary.filter((r) => r.current_lifecycle_stage === "collection_and_assessment").length;
    const nRepairedTotal = data.summary.filter((r) => r.repaired).length;
    const nRepairedReturned = data.summary.filter((r) => r.repaired && r.current_lifecycle_stage === "use_in_ev").length;
    const nSecondLifeTotal = data.summary.filter((r) => r.second_life).length;
    const nSecondLifeActive = data.summary.filter((r) => r.current_lifecycle_stage === "second_life_application").length;
    const nSecondLifeToRecycle = data.summary.filter((r) => r.second_life && r.recycled).length;
    const nDirectRecycle = data.summary.filter((r) => !r.second_life && r.recycled).length;
    const nRecycledTotal = nDirectRecycle + nSecondLifeToRecycle;
    const nRecoveredBatches = data.rawMaterials.filter((b) => b.source_type === "recovered").length;
    const nRecoveredFeedstockPacks = data.summary.filter((r) => r.raw_material_source_type === "recovered").length;

    // Classify every battery into an explicit journey archetype
    function getArchetype(r) {
      if (r.repaired && r.current_lifecycle_stage === "use_in_ev") return "repair_loop";
      if (r.second_life && r.recycled) return "second_life_recycle";
      if (r.raw_material_source_type === "recovered") return "recovered_feedstock";
      if (!r.second_life && r.recycled) return "direct_recycle";
      if (r.current_lifecycle_stage === "collection_and_assessment") return "awaiting_decision";
      if (r.current_lifecycle_stage === "second_life_application") return "second_life_active";
      if (r.current_lifecycle_stage === "repair_and_reuse") return "in_repair";
      if (r.current_lifecycle_stage === "manufacturing") return "manufacturing_only";
      return "active_ev";
    }

    const archetypes = [
      {
        id: "repair_loop",
        label: "Repair & Reuse Loop",
        short: "EV → Assess → Repair → Back to EV",
        color: "#0d7a5f",
        badge: "badge-green",
        batteries: data.summary.filter((r) => r.repaired && r.current_lifecycle_stage === "use_in_ev"),
      },
      {
        id: "second_life_recycle",
        label: "Second-Life → Recycling",
        short: "EV → Assess → 2nd Life → Recycle → RM-REC",
        color: "#b45309",
        badge: "badge-amber",
        batteries: data.summary.filter((r) => r.second_life && r.recycled),
      },
      {
        id: "recovered_feedstock",
        label: "Closed-Loop New Pack",
        short: "Recovered Batch → New Mfg → EV",
        color: "#1d4ed8",
        badge: "badge-blue",
        batteries: data.summary.filter((r) => r.raw_material_source_type === "recovered"),
      },
      {
        id: "direct_recycle",
        label: "Direct Recycling",
        short: "EV → Assess → Recycle → RM-REC",
        color: "#b91c1c",
        badge: "badge-red",
        batteries: data.summary.filter((r) => !r.second_life && r.recycled),
      },
      {
        id: "awaiting_decision",
        label: "Awaiting Assessment",
        short: "EV → Collection & Assessment",
        color: "#6d28d9",
        badge: "badge-purple",
        batteries: data.summary.filter((r) => r.current_lifecycle_stage === "collection_and_assessment"),
      },
    ];

    // Build chronological stage-by-stage steps for any battery
    function buildJourney(dppId) {
      const r = sumMap.get(dppId);
      const svc = svcMap.get(dppId);
      const rm = rmMap.get(r.raw_material_batch_id);
      const rec = recByDpp.get(dppId);
      const rep = reportMap.get(dppId);
      const evs = ledgerByDpp.get(dppId) || [];
      const findEv = (type) => evs.find((e) => e.event_type === type);

      const steps = [];

      // 1. Raw Materials
      const evRm = findEv("RAW_MATERIAL_BATCH_LINKED");
      steps.push({
        stage: "raw_materials",
        edgeFrom: rm && rm.source_type === "recovered" ? "recycling->raw_materials" : null,
        title: rm && rm.source_type === "recovered" ? "Raw Materials (Recovered Feedstock)" : "Raw Materials",
        date: evRm ? evRm.timestamp.slice(0, 10) : rm ? rm.created_date : "—",
        actor: rm ? rm.supplier_name : r.supplier_name,
        eventId: evRm ? evRm.event_id : "—",
        soh: "—",
        detail:
          rm && rm.source_type === "recovered"
            ? `Supplied by recovered batch ${rm.batch_id} (100% recycled black mass from Duisburg recycling facility, closing the Slide 7 loop).`
            : `Primary material batch ${r.raw_material_batch_id} from ${r.supplier_name} (${r.origin_country || "missing origin"}), ${(r.claimed_recycled_share * 100).toFixed(0)}% claimed recycled share.`,
      });

      // 2. Manufacturing
      const evMfg = findEv("MANUFACTURED");
      steps.push({
        stage: "manufacturing",
        edgeFrom: "raw_materials->manufacturing",
        title: "Manufacturing",
        date: r.manufactured_date,
        actor: `${r.manufacturer} (${r.factory})`,
        eventId: evMfg ? evMfg.event_id : "—",
        soh: "100.0%",
        detail: `Assembled ${r.capacity_kwh} kWh ${r.chemistry} pack (batch ${r.production_batch}, ${fmtNum(r.carbon_footprint_kg_co2e, 1)} kg CO2e) and indexed in EU DPP Registry.`,
      });

      // 3. Use in EV (1st life)
      const evComm = findEv("EV_COMMISSIONED");
      if (r.current_lifecycle_stage !== "manufacturing") {
        const mil = evs.filter((e) => e.event_type === "TELEMETRY_MILESTONE");
        const lastMil = mil[mil.length - 1];
        steps.push({
          stage: "use_in_ev",
          edgeFrom: "manufacturing->use_in_ev",
          title: "Use in EV (First Life)",
          date: evComm ? evComm.timestamp.slice(0, 10) : "—",
          actor: `${r.manufacturer} BMS (${r.host_node})`,
          eventId: evComm ? evComm.event_id : "—",
          soh: svc && svc.assessment ? `${svc.assessment.pack_soh_pct}%` : `${r.soh_pct}%`,
          detail: `Logged ${r.charge_cycles} charge cycles at ${(r.fast_charge_ratio * 100).toFixed(0)}% fast-charging and ${r.avg_temp_c}°C avg temp (${r.thermal_faults} thermal alerts).${
            lastMil ? ` Last telemetry milestone recorded ${lastMil.payload.soh_pct}% SoH.` : ""
          }`,
        });
      }

      // 4. Collection & Assessment
      if (svc && svc.assessment) {
        const evAsm = findEv("COLLECTED_FOR_ASSESSMENT");
        steps.push({
          stage: "collection_and_assessment",
          edgeFrom: "use_in_ev->collection_and_assessment",
          title: "Collection & Assessment",
          date: svc.assessment.assessed_date,
          actor: svc.assessment.facility,
          eventId: evAsm ? evAsm.event_id : "—",
          soh: `${svc.assessment.pack_soh_pct}%`,
          detail: `Weakest module: #${svc.assessment.weakest_module}. Decision support recommended "${stageLabel(
            svc.assessment.recommended_pathway
          )}".${rep ? ` Note: "${rep.report_text}"` : ""}`,
        });
      }

      // 5a. Repair & Reuse (+ Return to EV!)
      if (svc && svc.repair) {
        const evRep = findEv("REPAIRED_AND_REUSED");
        steps.push({
          stage: "repair_and_reuse",
          edgeFrom: "collection_and_assessment->repair_and_reuse",
          title: "Repair & Reuse",
          date: svc.repair.repair_date,
          actor: svc.repair.facility,
          eventId: evRep ? evRep.event_id : "—",
          soh: `${svc.repair.soh_before_pct}% → ${svc.repair.soh_after_pct}%`,
          detail: `Replaced Module ${svc.repair.replaced_modules.join(", ")} for €${fmtNum(svc.repair.repair_cost_eur, 0)}, lifting pack health from ${svc.repair.soh_before_pct}% to ${svc.repair.soh_after_pct}%.`,
        });

        if (svc.repair.returned_to_ev) {
          const evRet = findEv("RETURNED_TO_EV");
          steps.push({
            stage: "use_in_ev",
            edgeFrom: "repair_and_reuse->use_in_ev",
            title: "Returned to Use in EV (Loop 2)",
            date: evRet ? evRet.timestamp.slice(0, 10) : "—",
            actor: `${r.manufacturer} EV Fleet`,
            eventId: evRet ? evRet.event_id : "—",
            soh: `${r.soh_pct}%`,
            detail: `Re-entered active EV service for a second automotive life! Current pack health stands at ${r.soh_pct}% SoH.`,
          });
        }
      }

      // 5b. Second-Life Application
      if (svc && svc.second_life) {
        const evSl = findEv("SECOND_LIFE_DEPLOYED");
        steps.push({
          stage: "second_life_application",
          edgeFrom: "collection_and_assessment->second_life_application",
          title: "Second-Life Application",
          date: svc.second_life.deployed_date,
          actor: svc.second_life.facility,
          eventId: evSl ? evSl.event_id : "—",
          soh: `${svc.second_life.entry_soh_pct}%`,
          detail: `Repurposed for stationary "${svc.second_life.application}" storage (status: ${svc.second_life.status.replace(/_/g, " ")}).`,
        });
      }

      // 5c. Recycling -> Recovered Materials Loop
      if (rec) {
        const evRec = findEv("RECYCLED");
        steps.push({
          stage: "recycling",
          edgeFrom:
            rec.entry_source === "second_life_application"
              ? "second_life_application->recycling"
              : "collection_and_assessment->recycling",
          title: "Recycling & Material Recovery",
          date: rec.recycled_date,
          actor: rec.facility,
          eventId: evRec ? evRec.event_id : "—",
          soh: "End of Life",
          detail: `Recovered ${rec.lithium_recovered_kg} kg Li, ${rec.cobalt_recovered_kg} kg Co, ${rec.nickel_recovered_kg} kg Ni, ${rec.manganese_recovered_kg} kg Mn (€${fmtNum(
            rec.recovered_value_eur,
            0
          )}) → output batch ${rec.output_recovered_batch_id}.`,
        });

        // Show Recovered Materials closing back into Raw Materials!
        const consumers = data.summary.filter((x) => x.raw_material_batch_id === rec.output_recovered_batch_id);
        steps.push({
          stage: "raw_materials",
          edgeFrom: "recycling->raw_materials",
          title: "Recovered Materials → Raw Materials",
          date: rec.recycled_date,
          actor: "CircularDiag Recovery (Duisburg)",
          eventId: rec.output_recovered_batch_id,
          soh: "Closed Loop",
          detail: `Batch ${rec.output_recovered_batch_id} re-entered the Raw Materials pool${
            consumers.length
              ? ` and supplied ${consumers.length} new 2025–2026 EV pack(s) (e.g., ${consumers[0].dpp_id}).`
              : " ready for future manufacturing cohorts."
          }`,
        });
      }

      return steps;
    }

    // Default to a dramatic NV-2024-B2 Repair & Reuse loop battery!
    let selectedArchetype = "repair_loop";
    const defaultBat =
      archetypes[0].batteries.find((b) => b.production_batch === "NV-2024-B2") || archetypes[0].batteries[0];
    let selectedDppId = defaultBat.dpp_id;
    let activeStepIdx = 0;
    let playing = false;
    let timer = null;

    function stopAnim() {
      if (timer) {
        clearInterval(timer);
        timer = null;
      }
      playing = false;
    }
    onCleanup(stopAnim);

    function startAnim(totalSteps) {
      stopAnim();
      playing = true;
      if (activeStepIdx >= totalSteps - 1) activeStepIdx = 0;
      timer = setInterval(() => {
        if (activeStepIdx >= totalSteps - 1) {
          stopAnim();
          render();
          return;
        }
        activeStepIdx++;
        render();
      }, 1150);
    }

    // Coordinates for each stage box in the horizontal flow SVG (viewBox 0 0 920 390)
    const nodePos = {
      raw_materials: { x: 18, y: 146, w: 132, h: 72, cx: 84, cy: 182 },
      manufacturing: { x: 192, y: 146, w: 132, h: 72, cx: 258, cy: 182 },
      use_in_ev: { x: 366, y: 146, w: 132, h: 72, cx: 432, cy: 182 },
      collection_and_assessment: { x: 540, y: 146, w: 144, h: 72, cx: 612, cy: 182 },
      repair_and_reuse: { x: 748, y: 28, w: 154, h: 66, cx: 825, cy: 61 },
      second_life_application: { x: 748, y: 149, w: 154, h: 66, cx: 825, cy: 182 },
      recycling: { x: 748, y: 268, w: 154, h: 66, cx: 825, cy: 301 },
    };

    const flowEdges = [
      {
        id: "raw_materials->manufacturing",
        d: "M 150 182 L 190 182",
        width: 14,
        label: `${nTotal}`,
        lx: 170,
        ly: 168,
        color: "#64748b",
      },
      {
        id: "manufacturing->use_in_ev",
        d: "M 324 182 L 364 182",
        width: 13,
        label: `${nEnteredEv}`,
        lx: 344,
        ly: 168,
        color: "#1d4ed8",
      },
      {
        id: "use_in_ev->collection_and_assessment",
        d: "M 498 182 L 538 182",
        width: 10,
        label: `${nAssessed}`,
        lx: 518,
        ly: 168,
        color: "#6d28d9",
      },
      {
        id: "collection_and_assessment->repair_and_reuse",
        d: "M 684 162 C 718 162, 712 61, 746 61",
        width: 5.5,
        label: `${nRepairedTotal}`,
        lx: 716,
        ly: 96,
        color: "#0d7a5f",
      },
      {
        id: "repair_and_reuse->use_in_ev",
        d: "M 748 44 C 660 8, 432 8, 432 144",
        width: 4.5,
        label: `${nRepairedReturned} return to EV`,
        lx: 585,
        ly: 18,
        color: "#0d7a5f",
      },
      {
        id: "collection_and_assessment->second_life_application",
        d: "M 684 182 L 746 182",
        width: 7,
        label: `${nSecondLifeTotal}`,
        lx: 716,
        ly: 170,
        color: "#d97706",
      },
      {
        id: "collection_and_assessment->recycling",
        d: "M 684 202 C 718 202, 712 294, 746 294",
        width: 5.5,
        label: `${nDirectRecycle} direct`,
        lx: 710,
        ly: 274,
        color: "#dc2626",
      },
      {
        id: "second_life_application->recycling",
        d: "M 825 215 L 825 266",
        width: 4,
        label: `${nSecondLifeToRecycle}`,
        lx: 845,
        ly: 245,
        color: "#b45309",
      },
      {
        id: "recycling->raw_materials",
        d: "M 748 316 C 640 374, 150 374, 84 220",
        width: 5.5,
        label: `Recovered materials: ${nRecoveredBatches} RM-REC batches → ${nRecoveredFeedstockPacks} new packs`,
        lx: 430,
        ly: 373,
        color: "#0d7a5f",
      },
    ];

    function render() {
      const journey = buildJourney(selectedDppId);
      if (activeStepIdx >= journey.length) activeStepIdx = journey.length - 1;
      const curStep = journey[activeStepIdx];
      const bat = sumMap.get(selectedDppId);
      const archObj = archetypes.find((a) => a.id === selectedArchetype) || archetypes[0];

      // Edges and stages visited up to activeStepIdx (plus full battery path in lighter highlight)
      const allBatEdges = new Set(journey.map((s) => s.edgeFrom).filter(Boolean));
      const reachedEdges = new Set(journey.slice(0, activeStepIdx + 1).map((s) => s.edgeFrom).filter(Boolean));
      const reachedStages = new Set(journey.slice(0, activeStepIdx + 1).map((s) => s.stage));
      const curPos = nodePos[curStep.stage];

      const stageMeta = [
        { id: "raw_materials", title: "Raw Materials", sub: `${data.rawMaterials.length} batches`, baseFill: "#f1f5f9", baseStroke: "#64748b" },
        { id: "manufacturing", title: "Manufacturing", sub: `${nTotal} built`, baseFill: "#f1f5f9", baseStroke: "#64748b" },
        { id: "use_in_ev", title: "Use in EV", sub: `${nEnteredEv} entered`, baseFill: "#eff6ff", baseStroke: "#1d4ed8" },
        { id: "collection_and_assessment", title: "Collection & Assess.", sub: `${nAssessed} assessed (${nWaiting} now)`, baseFill: "#f5f3ff", baseStroke: "#6d28d9" },
        { id: "repair_and_reuse", title: "Repair & Reuse", sub: `${nRepairedTotal} repaired`, baseFill: "#e8f7f2", baseStroke: "#0d7a5f" },
        { id: "second_life_application", title: "Second-Life App.", sub: `${nSecondLifeActive} active / ${nSecondLifeTotal} tot.`, baseFill: "#fef3c7", baseStroke: "#b45309" },
        { id: "recycling", title: "Recycling", sub: `${nRecycledTotal} recycled`, baseFill: "#fef2f2", baseStroke: "#b91c1c" },
      ];

      container.innerHTML = `
        <!-- Journey Archetype Selector -->
        <div class="card mb-12">
          <div class="space-between mb-12">
            <div class="flex-row">
              ${archetypes
                .map(
                  (a) => `
                  <button class="btn btn-sm ${selectedArchetype === a.id ? "btn-primary" : ""}" data-arch="${a.id}">
                    ${esc(a.label)} (${a.batteries.length})
                  </button>
                `
                )
                .join("")}
            </div>
          </div>

          <div class="space-between" style="padding-top:10px;border-top:1px solid var(--border);">
            <div class="flex-row">
              <select id="sel-flow-bat">
                ${archObj.batteries
                  .slice(0, 30)
                  .map(
                    (b) =>
                      `<option value="${esc(b.dpp_id)}" ${b.dpp_id === selectedDppId ? "selected" : ""}>${esc(b.dpp_id)} (${esc(b.production_batch)}, ${esc(b.chemistry)})</option>`
                  )
                  .join("")}
              </select>
              <span class="badge ${archObj.badge}">${esc(archObj.short)}</span>
            </div>

            <div class="flex-row">
              <button class="btn ${playing ? "btn-amber" : "btn-primary"} btn-sm" id="btn-flow-play">
                ${playing ? "⏸ Pause" : "▶ Animate"}
              </button>
              <button class="btn btn-sm" id="btn-step-prev" ${activeStepIdx === 0 ? "disabled" : ""}>← Step</button>
              <button class="btn btn-sm" id="btn-step-next" ${activeStepIdx >= journey.length - 1 ? "disabled" : ""}>Step →</button>
              <span class="mono" style="font-size:12.5px;font-weight:700;">${activeStepIdx + 1} / ${journey.length}</span>
            </div>
          </div>
        </div>

        <!-- Sankey-Style Proportional Flow Diagram -->
        <div class="card mb-12">
          <div class="card-header">
            <div>
              <h2 class="card-title">Stage Flow — <span class="mono">${esc(selectedDppId)}</span></h2>
            </div>
            <span class="badge badge-blue">${esc(curStep.title)}</span>
          </div>

          <svg viewBox="0 0 920 388" style="width:100%;height:auto;display:block;">
            <defs>
              <marker id="flow-arr" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto">
                <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="context-stroke"/>
              </marker>
            </defs>

            <!-- Proportional Flow Ribbons -->
            ${flowEdges
              .map((e) => {
                const isReached = reachedEdges.has(e.id);
                const isPlanned = allBatEdges.has(e.id);
                const isCurrentEdge = curStep.edgeFrom === e.id;
                const opacity = isReached ? 0.95 : isPlanned ? 0.45 : 0.16;
                const stroke = isCurrentEdge ? "#0d7a5f" : e.color;
                return `
                  <path d="${e.d}" fill="none" stroke="${stroke}" stroke-width="${isCurrentEdge ? e.width + 2.5 : e.width}" stroke-opacity="${opacity}" stroke-linecap="round" ${
                  isPlanned && !isReached ? 'stroke-dasharray="6,5"' : ""
                }/>
                  <text x="${e.lx}" y="${e.ly}" text-anchor="middle" font-size="11.5" font-weight="${isReached ? "800" : "600"}" fill="${
                  isReached ? "#0f172a" : "#64748b"
                }" paint-order="stroke" stroke="#ffffff" stroke-width="3.5" stroke-linejoin="round">${esc(e.label)}</text>
                `;
              })
              .join("")}

            <!-- Stage Boxes -->
            ${stageMeta
              .map((st) => {
                const p = nodePos[st.id];
                const isCurrent = curStep.stage === st.id;
                const isVisited = reachedStages.has(st.id);
                return `
                  <g>
                    <rect x="${p.x}" y="${p.y}" width="${p.w}" height="${p.h}" rx="10"
                      fill="${isCurrent ? "#e8f7f2" : st.baseFill}"
                      stroke="${isCurrent ? "#0d7a5f" : isVisited ? st.baseStroke : "#cbd5e1"}"
                      stroke-width="${isCurrent ? 3.5 : isVisited ? 2 : 1.4}"
                      opacity="${isVisited || isCurrent ? 1 : 0.55}"/>
                    <text x="${p.cx}" y="${p.cy - 5}" text-anchor="middle" font-size="13" font-weight="800" fill="#0f172a">${esc(st.title)}</text>
                    <text x="${p.cx}" y="${p.cy + 14}" text-anchor="middle" font-size="11" fill="#475569">${esc(st.sub)}</text>
                  </g>
                `;
              })
              .join("")}

            <!-- Active Battery Glowing Marker -->
            <g>
              <circle cx="${curPos.cx}" cy="${curPos.y - 6}" r="14" fill="#0d7a5f" fill-opacity="0.22"/>
              <circle cx="${curPos.cx}" cy="${curPos.y - 6}" r="9" fill="#0d7a5f" stroke="#ffffff" stroke-width="2.5"/>
              <text x="${curPos.cx}" y="${curPos.y - 2}" text-anchor="middle" font-size="10.5" font-weight="800" fill="#ffffff">${activeStepIdx + 1}</text>
            </g>
          </svg>
        </div>

        <!-- Bottom Detail Row: Stepper + Peer Batteries -->
        <div class="grid grid-2-1">
          <div class="card">
            <div class="card-header">
              <div>
                <h2 class="card-title">Passport Journey</h2>
              </div>
              <span class="badge badge-slate">${esc(bat.manufacturer)} • ${esc(bat.chemistry)} • ${bat.capacity_kwh} kWh</span>
            </div>

            <!-- Horizontal clickable step chips -->
            <div class="flex-row mb-12">
              ${journey
                .map(
                  (s, idx) => `
                  <button class="btn btn-sm ${idx === activeStepIdx ? "btn-primary" : idx < activeStepIdx ? "btn-amber" : ""}" data-jstep="${idx}">
                    ${idx + 1}. ${esc(s.title.replace(" (First Life)", "").replace(" (Loop 2)", " (Loop 2)"))}
                  </button>
                `
                )
                .join('<span style="color:var(--text-light);font-weight:700;">→</span>')}
            </div>

            <!-- Active Step Detail Card -->
            <div class="callout callout-green">
              <div class="space-between" style="margin-bottom:6px;">
                <strong style="font-size:15.5px;">Step ${activeStepIdx + 1}: ${esc(curStep.title)}</strong>
                <div class="flex-row">
                  <span class="badge badge-blue">Date: ${esc(curStep.date)}</span>
                  <span class="badge badge-green">SoH: ${esc(curStep.soh)}</span>
                </div>
              </div>
              <div style="font-size:14px;color:var(--text);margin-bottom:8px;">${esc(curStep.detail)}</div>
              <div class="flex-row" style="font-size:12px;color:var(--text-muted);">
                <span>Actor / Node: <strong>${esc(curStep.actor)}</strong></span>
                <span>•</span>
                <span>Ledger Reference: <strong class="mono">${esc(curStep.eventId)}</strong></span>
              </div>
            </div>
          </div>

          <div class="card">
            <div class="card-header">
              <div>
                <h2 class="card-title">Same-Path Batteries</h2>
              </div>
              <span class="badge ${archObj.badge}">${archObj.batteries.length} packs</span>
            </div>
            <div class="table-wrap scroll-y" style="max-height:240px;">
              <table>
                <thead><tr><th>DPP ID</th><th>Batch</th><th>SoH</th><th>Cycles</th></tr></thead>
                <tbody>
                  ${archObj.batteries
                    .slice(0, 20)
                    .map(
                      (b) => `
                      <tr class="clickable ${b.dpp_id === selectedDppId ? "selected-row" : ""}" data-fb="${esc(b.dpp_id)}">
                        <td class="mono">${esc(b.dpp_id)}</td>
                        <td class="mono">${esc(b.production_batch)}</td>
                        <td class="mono"><strong>${b.soh_pct}%</strong></td>
                        <td class="mono">${b.charge_cycles}</td>
                      </tr>
                    `
                    )
                    .join("")}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      `;

      // Bind controls
      container.querySelectorAll("button[data-arch]").forEach((btn) => {
        btn.addEventListener("click", () => {
          stopAnim();
          selectedArchetype = btn.dataset.arch;
          const a = archetypes.find((x) => x.id === selectedArchetype);
          selectedDppId = a.batteries[0].dpp_id;
          activeStepIdx = 0;
          render();
        });
      });

      container.querySelector("#sel-flow-bat").addEventListener("change", (e) => {
        stopAnim();
        selectedDppId = e.target.value;
        activeStepIdx = 0;
        render();
      });

      container.querySelector("#btn-flow-play").addEventListener("click", () => {
        if (playing) {
          stopAnim();
          render();
        } else {
          startAnim(journey.length);
          render();
        }
      });

      container.querySelector("#btn-step-prev").addEventListener("click", () => {
        stopAnim();
        activeStepIdx = Math.max(0, activeStepIdx - 1);
        render();
      });

      container.querySelector("#btn-step-next").addEventListener("click", () => {
        stopAnim();
        activeStepIdx = Math.min(journey.length - 1, activeStepIdx + 1);
        render();
      });

      container.querySelectorAll("button[data-jstep]").forEach((btn) => {
        btn.addEventListener("click", () => {
          stopAnim();
          activeStepIdx = parseInt(btn.dataset.jstep, 10);
          render();
        });
      });

      container.querySelectorAll("tr[data-fb]").forEach((tr) => {
        tr.addEventListener("click", () => {
          stopAnim();
          selectedDppId = tr.dataset.fb;
          activeStepIdx = 0;
          render();
        });
      });
    }

    render();
  };

  /* ------------------------------------------------------------------------
     PAGE 0 (PASSPORT): OFFICIAL-STYLE EV BATTERY DIGITAL PRODUCT PASSPORT
     ------------------------------------------------------------------------ */
  ns.pages.passport = function (container, data) {
    const sumMap = new Map(data.summary.map((r) => [r.dpp_id, r]));
    const regMap = new Map(data.registry.map((r) => [r.dpp_id, r]));
    const dppMap = new Map();
    data.manufacturerA.forEach((d) => dppMap.set(d.dpp_id, d));
    data.manufacturerB.forEach((d) => dppMap.set(d.dpp_id, d));
    const svcMap = new Map(data.serviceProviderC.map((s) => [s.dpp_id, s]));
    const rmMap = new Map(data.rawMaterials.map((b) => [b.batch_id, b]));
    const reportMap = new Map(data.technicianReports.map((r) => [r.dpp_id, r]));
    const ledgerByDpp = new Map();
    data.ledger.forEach((ev) => {
      if (!ledgerByDpp.has(ev.dpp_id)) ledgerByDpp.set(ev.dpp_id, []);
      ledgerByDpp.get(ev.dpp_id).push(ev);
    });

    // Curated showcase passports covering key states
    const presets = [
      {
        label: "Repaired Pack",
        row:
          data.summary.find((r) => r.repaired && r.production_batch === "NV-2024-B2" && r.current_lifecycle_stage === "use_in_ev") ||
          data.summary.find((r) => r.repaired),
      },
      {
        label: "Active EV",
        row: data.summary.find((r) => r.current_lifecycle_stage === "use_in_ev" && !r.repaired && r.raw_material_source_type === "recovered") ||
          data.summary.find((r) => r.current_lifecycle_stage === "use_in_ev"),
      },
      {
        label: "Assessment",
        row: data.summary.find((r) => r.current_lifecycle_stage === "collection_and_assessment" && r.recommended_pathway === "repair_and_reuse") ||
          data.summary.find((r) => r.current_lifecycle_stage === "collection_and_assessment"),
      },
      {
        label: "Second-Life",
        row: data.summary.find((r) => r.current_lifecycle_stage === "second_life_application"),
      },
      {
        label: "Recycled",
        row: data.summary.find((r) => r.recycled && r.second_life) || data.summary.find((r) => r.recycled),
      },
      {
        label: "Flagged",
        row: data.summary.find((r) => String(r.veracity_flags).includes("SUSPECTED_GREENWASHING")),
      },
    ].filter((p) => p.row);

    let selectedId = presets[0].row.dpp_id;

    // Deterministic visual QR SVG seeded from the DPP ID
    function makeQrSvg(seedStr) {
      const n = 21;
      let h = 2166136261;
      for (let i = 0; i < seedStr.length; i++) {
        h ^= seedStr.charCodeAt(i);
        h = Math.imul(h, 16777619);
      }
      const rects = [];
      const inFinder = (r, c) =>
        (r < 7 && c < 7) || (r < 7 && c >= n - 7) || (r >= n - 7 && c < 7);
      const drawFinder = (ox, oy) => {
        rects.push(`<rect x="${ox}" y="${oy}" width="7" height="7" fill="#0f172a"/>`);
        rects.push(`<rect x="${ox + 1}" y="${oy + 1}" width="5" height="5" fill="#ffffff"/>`);
        rects.push(`<rect x="${ox + 2}" y="${oy + 2}" width="3" height="3" fill="#0f172a"/>`);
      };
      drawFinder(0, 0);
      drawFinder(n - 7, 0);
      drawFinder(0, n - 7);
      for (let r = 0; r < n; r++) {
        for (let c = 0; c < n; c++) {
          if (inFinder(r, c)) continue;
          h = Math.imul(h ^ (r * 31 + c * 17), 16777619) >>> 0;
          if ((h & 3) === 0 || (h & 7) === 3) {
            rects.push(`<rect x="${c}" y="${r}" width="1" height="1" fill="#0f172a"/>`);
          }
        }
      }
      return `<svg viewBox="0 0 ${n} ${n}" width="72" height="72" shape-rendering="crispEdges" style="display:block;">${rects.join("")}</svg>`;
    }

    function render() {
      const sum = sumMap.get(selectedId);
      const reg = regMap.get(selectedId);
      const dpp = dppMap.get(selectedId);
      const svc = svcMap.get(selectedId);
      const rm = rmMap.get(sum.raw_material_batch_id);
      const report = reportMap.get(selectedId);
      const evs = (ledgerByDpp.get(selectedId) || []).filter((e) => e.event_type !== "TELEMETRY_MILESTONE");

      const mods = dpp.current_state.module_sohs_pct || [];
      const sohColor = sum.soh_pct >= 82 ? "var(--green)" : sum.soh_pct >= 65 ? "var(--amber)" : "var(--red)";
      const certValid = rm ? rm.certificate_checksum_valid : true;
      const isGreenwash = rm && rm.veracity_status === "SUSPECTED_GREENWASHING";

      container.innerHTML = `
        <!-- Quick Passport Picker -->
        <div class="card mb-12">
          <div class="space-between">
            <div class="flex-row">
              ${presets
                .map(
                  (p) => `
                  <button class="btn btn-sm ${p.row.dpp_id === selectedId ? "btn-primary" : ""}" data-pid="${esc(p.row.dpp_id)}">
                    ${esc(p.label)}
                  </button>
                `
                )
                .join("")}
            </div>
            <select id="sel-passport">
              ${data.summary
                .slice(0, 80)
                .map(
                  (r) =>
                    `<option value="${esc(r.dpp_id)}" ${r.dpp_id === selectedId ? "selected" : ""}>${esc(r.dpp_id)} — ${esc(r.manufacturer)} (${esc(stageLabel(r.current_lifecycle_stage))})</option>`
                )
                .join("")}
            </select>
          </div>
        </div>

        <!-- Official EU Digital Product Passport Card -->
        <div class="passport-shell">
          <div class="passport-banner">
            <div class="passport-id-block">
              <div class="passport-qr" title="Battery DPP QR Code">${makeQrSvg(selectedId)}</div>
              <div>
                <div class="passport-eu-tag">★ EU DIGITAL PRODUCT PASSPORT • EV TRACTION BATTERY</div>
                <h2 class="passport-main-id">${esc(dpp.dpp_id)}</h2>
                <div class="passport-uri">${esc(reg.dpp_uri)}</div>
                <div class="flex-row" style="margin-top:8px;">
                  <span class="badge" style="background:rgba(255,255,255,0.16);color:#fff;border-color:rgba(255,255,255,0.3);">${esc(dpp.serial_number)}</span>
                  <span class="badge" style="background:rgba(255,255,255,0.16);color:#fff;border-color:rgba(255,255,255,0.3);">${esc(dpp.schema_version)}</span>
                  ${
                    rm && rm.source_type === "recovered"
                      ? `<span class="badge badge-green">♻ Recovered Feedstock</span>`
                      : ""
                  }
                </div>
              </div>
            </div>
            <div style="text-align:right;">
              <div style="margin-bottom:6px;">${stageBadge(sum.current_lifecycle_stage)}</div>
              <span class="badge ${reg.passport_status === "ACTIVE" ? "badge-green" : "badge-amber"}">${esc(reg.passport_status)}</span>
            </div>
          </div>

          <div class="passport-body">
            <div class="grid grid-2">
              <!-- 1. Identity & Specs -->
              <div class="card" style="box-shadow:none;">
                <div class="card-header">
                  <h3 class="card-title">Identity &amp; Specifications</h3>
                  <span class="badge badge-slate">${esc(dpp.host_node)}</span>
                </div>
                <div class="spec-grid">
                  <div class="spec-item"><div class="spec-key">Manufacturer</div><div class="spec-val">${esc(dpp.manufacturer.name)}</div></div>
                  <div class="spec-item"><div class="spec-key">Factory / Batch</div><div class="spec-val mono">${esc(dpp.manufacturer.factory)} • ${esc(dpp.manufacturer.production_batch)}</div></div>
                  <div class="spec-item"><div class="spec-key">Chemistry</div><div class="spec-val">${esc(dpp.specifications.chemistry)}</div></div>
                  <div class="spec-item"><div class="spec-key">Nominal Capacity</div><div class="spec-val mono">${dpp.specifications.nominal_capacity_kwh} kWh</div></div>
                  <div class="spec-item"><div class="spec-key">Pack Weight</div><div class="spec-val mono">${dpp.specifications.weight_kg} kg</div></div>
                  <div class="spec-item"><div class="spec-key">Manufactured</div><div class="spec-val mono">${esc(dpp.manufacturer.manufactured_date)}</div></div>
                </div>
              </div>

              <!-- 2. Health & Modules -->
              <div class="card" style="box-shadow:none;">
                <div class="card-header">
                  <h3 class="card-title">State of Health &amp; Modules</h3>
                  <span class="badge ${dpp.current_state.lifecycle_loops > 1 ? "badge-green" : "badge-blue"}">Loop ${dpp.current_state.lifecycle_loops}</span>
                </div>
                <div class="space-between">
                  <div>
                    <div class="spec-key">Pack SoH</div>
                    <div style="font-size:34px;font-weight:800;line-height:1.1;color:${sohColor};">${sum.soh_pct}%</div>
                  </div>
                  <div class="flex-row">
                    <div style="text-align:center;padding:6px 12px;background:var(--surface-alt);border:1px solid var(--border);border-radius:8px;">
                      <div class="spec-key">Cycles</div>
                      <div class="mono" style="font-weight:800;">${fmtNum(sum.charge_cycles)}</div>
                    </div>
                    <div style="text-align:center;padding:6px 12px;background:var(--surface-alt);border:1px solid var(--border);border-radius:8px;">
                      <div class="spec-key">Fast-Charge</div>
                      <div class="mono" style="font-weight:800;">${(sum.fast_charge_ratio * 100).toFixed(0)}%</div>
                    </div>
                    <div style="text-align:center;padding:6px 12px;background:var(--surface-alt);border:1px solid var(--border);border-radius:8px;">
                      <div class="spec-key">Faults</div>
                      <div class="mono" style="font-weight:800;color:${sum.thermal_faults > 2 ? "var(--red)" : "var(--text)"};">${sum.thermal_faults}</div>
                    </div>
                  </div>
                </div>

                <div class="mod-strip">
                  ${mods
                    .map((v, i) => {
                      const bg = v < 75 ? "var(--red-bg)" : v < 83 ? "var(--amber-bg)" : "var(--green-bg)";
                      const fg = v < 75 ? "var(--red)" : v < 83 ? "var(--amber)" : "var(--green)";
                      const bd = v < 75 ? "var(--red-border)" : v < 83 ? "var(--amber-border)" : "var(--green-border)";
                      return `
                        <div class="mod-tile" style="background:${bg};color:${fg};border-color:${bd};">
                          <div class="m-name">M${i + 1}</div>
                          <div class="m-val">${Math.round(v)}%</div>
                        </div>
                      `;
                    })
                    .join("")}
                </div>
              </div>

              <!-- 3. Materials & Carbon -->
              <div class="card" style="box-shadow:none;">
                <div class="card-header">
                  <h3 class="card-title">Materials &amp; Carbon Footprint</h3>
                  <span class="badge ${certValid ? "badge-green" : "badge-red"}">${certValid ? "✓ Cert Verified" : "✕ Cert Invalid"}</span>
                </div>
                <div class="space-between mb-12">
                  <div>
                    <div class="spec-key">Total Footprint</div>
                    <div style="font-size:26px;font-weight:800;line-height:1.15;">${fmtNum(dpp.sustainability.carbon_footprint_kg_co2e, 0)} <span style="font-size:14px;font-weight:600;color:var(--text-muted);">kg CO2e</span></div>
                  </div>
                  <span class="badge badge-blue mono">${dpp.sustainability.co2e_per_kwh} kg CO2e / kWh</span>
                </div>
                <div class="spec-grid">
                  <div class="spec-item"><div class="spec-key">Material Batch</div><div class="spec-val mono">${esc(dpp.raw_materials_provenance.primary_batch_id)}</div></div>
                  <div class="spec-item"><div class="spec-key">Source Type</div><div class="spec-val">${esc(dpp.raw_materials_provenance.source_type)}</div></div>
                  <div class="spec-item"><div class="spec-key">Supplier</div><div class="spec-val">${esc(dpp.raw_materials_provenance.supplier_name)}</div></div>
                  <div class="spec-item"><div class="spec-key">Origin</div><div class="spec-val">${dpp.raw_materials_provenance.origin_country ? esc(dpp.raw_materials_provenance.origin_country) : "<span style='color:var(--red);'>Missing</span>"}</div></div>
                  <div class="spec-item"><div class="spec-key">Claimed Recycled</div><div class="spec-val mono">${(dpp.raw_materials_provenance.claimed_recycled_share * 100).toFixed(0)}%</div></div>
                  <div class="spec-item"><div class="spec-key">Verified Assay</div><div class="spec-val mono" style="color:${isGreenwash ? "var(--red)" : "var(--green)"};">${rm ? `${(rm.verified_recycled_share * 100).toFixed(0)}%` : "—"}</div></div>
                </div>
                ${
                  isGreenwash
                    ? `<div class="callout callout-red mt-12" style="padding:8px 10px;font-size:12.5px;"><strong>Audit Flag:</strong> Claimed recycled share contradicts lab assay.</div>`
                    : ""
                }
              </div>

              <!-- 4. Lifecycle Events & Inspection -->
              <div class="card" style="box-shadow:none;">
                <div class="card-header">
                  <h3 class="card-title">Lifecycle Log</h3>
                  <span class="badge badge-slate">${evs.length} events</span>
                </div>
                <div class="mini-timeline scroll-y" style="max-height:220px;">
                  ${evs
                    .map(
                      (e) => `
                      <div class="mini-tl-row">
                        <div class="flex-row" style="gap:7px;">
                          <span class="badge ${
                            e.event_type === "CORRECTION"
                              ? "badge-amber"
                              : e.event_type === "REPAIRED_AND_REUSED" || e.event_type === "RETURNED_TO_EV"
                              ? "badge-green"
                              : e.event_type === "RECYCLED"
                              ? "badge-red"
                              : "badge-blue"
                          }">${esc(e.event_type)}</span>
                          <span class="mono" style="font-size:11.5px;color:var(--text-light);">${esc(e.event_id)}</span>
                        </div>
                        <span class="mono" style="font-size:11.5px;color:var(--text-muted);">${esc(e.timestamp.slice(0, 10))}</span>
                      </div>
                    `
                    )
                    .join("")}
                </div>
                ${
                  report
                    ? `<div class="quote-box mt-12" style="font-size:12.5px;padding:9px 12px;">"${esc(report.report_text)}"</div>`
                    : ""
                }
              </div>
            </div>
          </div>
        </div>
      `;

      container.querySelectorAll("button[data-pid]").forEach((btn) => {
        btn.addEventListener("click", () => {
          selectedId = btn.dataset.pid;
          render();
        });
      });
      container.querySelector("#sel-passport").addEventListener("change", (e) => {
        selectedId = e.target.value;
        render();
      });
    }

    render();
  };
})(window.DPPApp);
