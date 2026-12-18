/* ==========================================================================
   Session 3 & 4 Teaching Pages:
   9. Data Processing Pipeline & Data Lake (Slides 41-43)
   10. Descriptive & Diagnostic Analytics (Slides 44-46)
   11. Predictive & Prescriptive Analytics / Decision Support (Slides 47-48)
   ========================================================================== */

window.DPPApp = window.DPPApp || {};
window.DPPApp.pages = window.DPPApp.pages || {};

(function (ns) {
  "use strict";

  const { esc, fmtNum, stageLabel, stageBadge, renderHBarChart, renderVBarSVG, renderLineSVG, renderScatterSVG } = ns;

  /* ------------------------------------------------------------------------
     PAGE 9: DATA PROCESSING PIPELINE & DATA LAKE (SLIDES 41-43)
     ------------------------------------------------------------------------ */
  ns.pages.pipeline = function (container, data) {
    let activeStep = 1;

    const defectiveTelCount = data.telemetrySample.filter((r) => r.data_quality_flag !== "OK").length;
    const totalTelRows = data.metadata.volume_summary.total_telemetry_rows;
    const cleanTelRows = totalTelRows - defectiveTelCount;

    const totalLi = data.recyclingYields.reduce((a, r) => a + Number(r.lithium_recovered_kg), 0);
    const totalCo = data.recyclingYields.reduce((a, r) => a + Number(r.cobalt_recovered_kg), 0);
    const totalNi = data.recyclingYields.reduce((a, r) => a + Number(r.nickel_recovered_kg), 0);

    const assessedCounts = { repair_and_reuse: 0, second_life_application: 0, recycling: 0 };
    data.serviceProviderC.forEach((s) => {
      if (s.assessment) assessedCounts[s.assessment.recommended_pathway]++;
    });

    const steps = [
      {
        num: 1,
        title: "Data Collection",
        badge: "Multi-Source",
        detail: () => `
          <div class="grid grid-4">
            <div class="callout callout-blue"><strong>Manufacturer A</strong><br/>${data.manufacturerA.length} JSON passports</div>
            <div class="callout callout-blue"><strong>Manufacturer B</strong><br/>${data.manufacturerB.length} JSON passports</div>
            <div class="callout callout-green"><strong>Service Provider C</strong><br/>${data.serviceProviderC.length} assessments • ${data.technicianReports.length} notes</div>
            <div class="callout callout-amber"><strong>Supply Chain</strong><br/>${data.rawMaterials.length} batches • ${data.ledger.length} events</div>
          </div>
        `,
      },
      {
        num: 2,
        title: "Data Preprocessing",
        badge: "4 Sub-Steps",
        detail: () => `
          <div class="grid grid-2">
            <div class="callout callout-blue"><strong>1. Integration</strong><br/>Join registry, nodes &amp; materials on <span class="mono">dpp_id</span> / <span class="mono">batch_id</span>.</div>
            <div class="callout callout-red"><strong>2. Cleaning</strong><br/>Remove <strong>${defectiveTelCount}</strong> defective rows &amp; flag <strong>8</strong> greenwashing batches → <strong>${fmtNum(cleanTelRows)}</strong> clean rows.</div>
            <div class="callout callout-green"><strong>3. Reduction</strong><br/>Summarize 10,436 BMS rows → 500 battery snapshots.</div>
            <div class="callout callout-amber"><strong>4. Transformation</strong><br/>Normalize Mfg A &amp; B JSON into unified KPIs (<span class="mono">co2e_per_kwh</span>, <span class="mono">min_module_soh_pct</span>).</div>
          </div>
        `,
      },
      {
        num: 3,
        title: "Data Storage",
        badge: "Data Lake / Reservoir",
        detail: () => `
          <svg viewBox="0 0 740 215" style="width:100%;height:auto;display:block;">
            <!-- Inflows -->
            <rect x="16" y="18" width="185" height="68" rx="9" fill="#eff6ff" stroke="#1d4ed8" stroke-width="1.8"/>
            <text x="108" y="45" text-anchor="middle" font-size="13" font-weight="800" fill="#1e3a8a">Structured Inflow</text>
            <text x="108" y="65" text-anchor="middle" font-size="11.5" fill="#475569">CSV specs, yields, BMS rows</text>

            <rect x="16" y="122" width="185" height="68" rx="9" fill="#f5f3ff" stroke="#6d28d9" stroke-width="1.8"/>
            <text x="108" y="149" text-anchor="middle" font-size="13" font-weight="800" fill="#5b21b6">Unstructured &amp; JSON</text>
            <text x="108" y="169" text-anchor="middle" font-size="11.5" fill="#475569">Tech reports, nested DPPs, logs</text>

            <!-- Arrows to Reservoir -->
            <line x1="201" y1="52" x2="255" y2="92" stroke="#1d4ed8" stroke-width="2.2"/>
            <line x1="201" y1="156" x2="255" y2="120" stroke="#6d28d9" stroke-width="2.2"/>

            <!-- Reservoir (Data Lake) -->
            <ellipse cx="385" cy="108" rx="135" ry="74" fill="#e0f2fe" stroke="#0284c7" stroke-width="2.5"/>
            <text x="385" y="88" text-anchor="middle" font-size="15" font-weight="800" fill="#0369a1">DATA LAKE / RESERVOIR</text>
            <text x="385" y="110" text-anchor="middle" font-size="12" font-weight="700" fill="#0f172a">Hadoop HDFS • Apache Spark</text>
            <text x="385" y="128" text-anchor="middle" font-size="12" fill="#334155">AWS S3 • Azure Data Lake</text>
            <text x="385" y="150" text-anchor="middle" font-size="11" fill="#0369a1">All 13 dataset files unified</text>

            <!-- Outflow -> Insights -->
            <line x1="520" y1="108" x2="572" y2="108" stroke="#0d7a5f" stroke-width="2.5"/>
            <rect x="574" y="64" width="150" height="88" rx="10" fill="#e8f7f2" stroke="#0d7a5f" stroke-width="2"/>
            <text x="649" y="96" text-anchor="middle" font-size="14" font-weight="800" fill="#065f46">Outflow → Insights</text>
            <text x="649" y="118" text-anchor="middle" font-size="11.5" fill="#0d7a5f">Dashboards, ML models</text>
            <text x="649" y="135" text-anchor="middle" font-size="11.5" fill="#0d7a5f">&amp; Circular routing</text>
          </svg>
        `,
      },
      {
        num: 4,
        title: "Data Processing",
        badge: "MapReduce",
        detail: () => `
          <div class="grid grid-3">
            <div class="kpi-card"><div class="kpi-label">Recovered Lithium</div><div class="kpi-val">${fmtNum(totalLi, 0)} kg</div></div>
            <div class="kpi-card"><div class="kpi-label">Recovered Cobalt</div><div class="kpi-val">${fmtNum(totalCo, 0)} kg</div></div>
            <div class="kpi-card"><div class="kpi-label">Recovered Nickel</div><div class="kpi-val">${fmtNum(totalNi, 0)} kg</div></div>
          </div>
        `,
      },
      {
        num: 5,
        title: "Data Visualization",
        badge: "Fleet Flows",
        detail: () => {
          const counts = {};
          data.summary.forEach((r) => (counts[r.current_lifecycle_stage] = (counts[r.current_lifecycle_stage] || 0) + 1));
          return `
            <div>
              ${renderHBarChart([
                { label: "Use in EV", value: counts.use_in_ev || 0, color: "#1d4ed8" },
                { label: "Recycling", value: counts.recycling || 0, color: "#dc2626" },
                { label: "Second-Life Application", value: counts.second_life_application || 0, color: "#d97706" },
                { label: "Collection & Assessment", value: counts.collection_and_assessment || 0, color: "#6d28d9" },
                { label: "Repair & Reuse (in bay)", value: counts.repair_and_reuse || 0, color: "#0d7a5f" },
                { label: "Manufacturing", value: counts.manufacturing || 0, color: "#64748b" },
              ])}
            </div>
          `;
        },
      },
      {
        num: 6,
        title: "Data Analysis",
        badge: "3 Methods",
        detail: () => `
          <div class="grid grid-3">
            <div class="callout callout-blue"><strong>Clustering</strong><br/>3 health groups: EV (&gt;82%), Second-Life (65–82%), Recycling (&lt;65%).</div>
            <div class="callout callout-purple"><strong>Regression</strong><br/>Cycles + fast-charging + temperature → SoH decay curve.</div>
            <div class="callout callout-amber"><strong>Association</strong><br/><span class="mono">NV-2024-B2</span> ↔ Module 4 faults • <span class="mono">EcoClaim</span> ↔ invalid certs.</div>
          </div>
        `,
      },
      {
        num: 7,
        title: "Decision Making",
        badge: "310 Assessed",
        detail: () => `
          <div class="grid grid-3">
            <div class="callout callout-green"><strong>Repair &amp; Reuse</strong><br/><span style="font-size:26px;font-weight:800;">${assessedCounts.repair_and_reuse}</span> packs</div>
            <div class="callout callout-amber"><strong>Second-Life</strong><br/><span style="font-size:26px;font-weight:800;">${assessedCounts.second_life_application}</span> packs</div>
            <div class="callout callout-red"><strong>Recycling</strong><br/><span style="font-size:26px;font-weight:800;">${assessedCounts.recycling}</span> packs</div>
          </div>
        `,
      },
    ];

    function render() {
      const cur = steps[activeStep - 1];
      container.innerHTML = `
        <div class="card mb-12">
          <div class="pipeline-track">
            ${steps
              .map(
                (s) => `
                <div class="pipe-step ${s.num === activeStep ? "active" : ""}" data-step="${s.num}">
                  <div class="pipe-num">${s.num}</div>
                  <div class="pipe-title">${esc(s.title)}</div>
                </div>
              `
              )
              .join("")}
          </div>
        </div>

        <div class="card">
          <div class="card-header">
            <div>
              <h2 class="card-title">Stage ${cur.num}: ${esc(cur.title)}</h2>
            </div>
            <div class="flex-row">
              <span class="badge badge-blue">${esc(cur.badge)}</span>
              <button class="btn btn-sm" id="btn-pipe-prev" ${activeStep === 1 ? "disabled" : ""}>← Prev Stage</button>
              <button class="btn btn-primary btn-sm" id="btn-pipe-next" ${activeStep === 7 ? "disabled" : ""}>Next Stage →</button>
            </div>
          </div>
          <div>${cur.detail()}</div>
        </div>
      `;

      container.querySelectorAll(".pipe-step").forEach((el) => {
        el.addEventListener("click", () => {
          activeStep = parseInt(el.dataset.step, 10);
          render();
        });
      });
      const pPrev = container.querySelector("#btn-pipe-prev");
      const pNext = container.querySelector("#btn-pipe-next");
      if (pPrev) pPrev.addEventListener("click", () => { activeStep = Math.max(1, activeStep - 1); render(); });
      if (pNext) pNext.addEventListener("click", () => { activeStep = Math.min(7, activeStep + 1); render(); });
    }

    render();
  };

  /* ------------------------------------------------------------------------
     PAGE 10: DESCRIPTIVE & DIAGNOSTIC ANALYTICS (SLIDES 44-46)
     ------------------------------------------------------------------------ */
  ns.pages.analytics1 = function (container, data) {
    let chemFilter = "ALL";
    let highlightDefectBatch = true;

    function render() {
      const filtered = chemFilter === "ALL" ? data.summary : data.summary.filter((r) => r.chemistry === chemFilter);
      const avgSoh = filtered.reduce((a, r) => a + Number(r.soh_pct), 0) / Math.max(1, filtered.length);
      const avgCo2 = filtered.reduce((a, r) => a + Number(r.carbon_footprint_kg_co2e), 0) / Math.max(1, filtered.length);
      const avgRecovery =
        data.recyclingYields.reduce((a, r) => a + Number(r.overall_recovery_rate_pct), 0) /
        Math.max(1, data.recyclingYields.length);

      // Descriptive: SoH histogram buckets
      const buckets = [
        { label: "<60%", lo: 0, hi: 60, color: "#dc2626" },
        { label: "60-70%", lo: 60, hi: 70, color: "#ea580c" },
        { label: "70-80%", lo: 70, hi: 80, color: "#d97706" },
        { label: "80-90%", lo: 80, hi: 90, color: "#1d4ed8" },
        { label: "90-100%", lo: 90, hi: 101, color: "#0d7a5f" },
      ].map((b) => ({
        label: b.label,
        value: filtered.filter((r) => Number(r.soh_pct) >= b.lo && Number(r.soh_pct) < b.hi).length,
        color: b.color,
      }));

      // Diagnostic #1: Module 4 Avg SoH by Factory / Production Batch (unrepaired batteries!)
      const unrepaired = filtered.filter((r) => !r.repaired);
      const groupStats = (label, pred, color) => {
        const sub = unrepaired.filter(pred);
        const avg = sub.length ? sub.reduce((a, r) => a + Number(r.module_4_soh_pct), 0) / sub.length : 0;
        return { label: `${label} (n=${sub.length})`, value: avg, color };
      };
      const batchBars = [
        groupStats("NordicVolt NV-2024-B2", (r) => r.production_batch === "NV-2024-B2", "#dc2626"),
        groupStats("NordicVolt Other Batches", (r) => r.manufacturer === "NordicVolt" && r.production_batch !== "NV-2024-B2", "#1d4ed8"),
        groupStats("EuroCell Eindhoven-F1", (r) => r.factory === "Eindhoven-F1", "#0d7a5f"),
        groupStats("EuroCell Stuttgart-F2", (r) => r.factory === "Stuttgart-F2", "#0284c7"),
      ];

      // Diagnostic #2: Scatter of Fast-Charge Ratio (%) vs Active EV SoH (%)
      const activeEvs = filtered.filter((r) => r.current_lifecycle_stage === "use_in_ev" && !r.repaired);
      const chemColors = { "NMC-811": "#dc2626", "NMC-622": "#d97706", LFP: "#0d7a5f" };
      const scatterPts = activeEvs.map((r) => ({
        x: Number(r.fast_charge_ratio) * 100,
        y: Number(r.soh_pct),
        color: highlightDefectBatch && r.production_batch === "NV-2024-B2" ? "#7c3aed" : chemColors[r.chemistry] || "#1d4ed8",
        title: `${r.dpp_id} | ${r.chemistry} | Batch ${r.production_batch} | Fast-charge ${(r.fast_charge_ratio * 100).toFixed(0)}% | SoH ${r.soh_pct}%`,
      }));

      // Fast-charge group averages for Diagnostic summary
      const hiFc = activeEvs.filter((r) => Number(r.fast_charge_ratio) > 0.6);
      const loFc = activeEvs.filter((r) => Number(r.fast_charge_ratio) <= 0.3);
      const hiFcAvg = hiFc.length ? hiFc.reduce((a, r) => a + Number(r.soh_pct), 0) / hiFc.length : 0;
      const loFcAvg = loFc.length ? loFc.reduce((a, r) => a + Number(r.soh_pct), 0) / loFc.length : 0;

      container.innerHTML = `
        <div class="card mb-12">
          <div class="space-between">
            <div class="flex-row">
              <div class="segmented" id="seg-chem">
                <button data-c="ALL" class="${chemFilter === "ALL" ? "active" : ""}">All (${data.summary.length})</button>
                <button data-c="NMC-811" class="${chemFilter === "NMC-811" ? "active" : ""}">NMC-811</button>
                <button data-c="NMC-622" class="${chemFilter === "NMC-622" ? "active" : ""}">NMC-622</button>
                <button data-c="LFP" class="${chemFilter === "LFP" ? "active" : ""}">LFP</button>
              </div>
            </div>
            <label class="flex-row" style="font-size:13px;font-weight:600;cursor:pointer;">
              <input type="checkbox" id="chk-b2" ${highlightDefectBatch ? "checked" : ""}/>
              Highlight NV-2024-B2
            </label>
          </div>
        </div>

        <!-- DESCRIPTIVE ROW -->
        <div class="grid grid-4 mb-12">
          <div class="kpi-card">
            <div class="kpi-label">Fleet Size</div>
            <div class="kpi-val">${filtered.length}</div>
          </div>
          <div class="kpi-card">
            <div class="kpi-label">Mean SoH</div>
            <div class="kpi-val" style="color:var(--blue);">${avgSoh.toFixed(1)}%</div>
          </div>
          <div class="kpi-card">
            <div class="kpi-label">Avg Footprint</div>
            <div class="kpi-val">${fmtNum(avgCo2, 0)} kg</div>
          </div>
          <div class="kpi-card">
            <div class="kpi-label">Recovery Yield</div>
            <div class="kpi-val" style="color:var(--green);">${avgRecovery.toFixed(1)}%</div>
          </div>
        </div>

        <div class="grid grid-2 mb-12">
          <!-- Descriptive Chart -->
          <div class="card">
            <div class="card-header">
              <div>
                <h2 class="card-title">SoH Distribution</h2>
              </div>
              <span class="badge badge-blue">Descriptive</span>
            </div>
            ${renderVBarSVG(buckets, { height: 215 })}
          </div>

          <!-- Diagnostic #1: Batch Root Cause -->
          <div class="card">
            <div class="card-header">
              <div>
                <h2 class="card-title">Module 4 SoH by Batch</h2>
              </div>
              <span class="badge badge-red">Diagnostic #1</span>
            </div>
            ${renderHBarChart(batchBars, { maxVal: 100, unit: "%", decimals: 1 })}
            <div class="callout callout-red mt-12">
              <strong>Root Cause:</strong> Batch <span class="mono">NV-2024-B2</span> drops sharply in Module 4 SoH (cooling-plate defect).
            </div>
          </div>
        </div>

        <!-- Diagnostic #2: Fast-Charging Correlation -->
        <div class="card">
          <div class="card-header">
            <div>
              <h2 class="card-title">Fast-Charging vs. Active EV SoH</h2>
              <p class="card-sub">Red: NMC-811 • Amber: NMC-622 • Green: LFP • Purple: NV-2024-B2</p>
            </div>
            <span class="badge badge-amber">Diagnostic #2</span>
          </div>
          <div class="grid grid-2-1">
            <div>
              ${renderScatterSVG(scatterPts, {
                minX: 0,
                maxX: 100,
                minY: 60,
                maxY: 100,
                xUnit: "%",
                yUnit: "%",
                xLabel: "Fast-Charging Share (%)",
                height: 230,
              })}
            </div>
            <div style="display:flex;flex-direction:column;justify-content:center;gap:10px;">
              <div class="callout callout-green">
                <strong>Fast-Charge ≤ 30%:</strong> <strong style="font-size:18px;">${loFcAvg.toFixed(1)}%</strong> SoH (n=${loFc.length})
              </div>
              <div class="callout callout-amber">
                <strong>Fast-Charge &gt; 60%:</strong> <strong style="font-size:18px;">${hiFcAvg.toFixed(1)}%</strong> SoH (n=${hiFc.length})
              </div>
            </div>
          </div>
        </div>
      `;

      container.querySelectorAll("#seg-chem button").forEach((b) => {
        b.addEventListener("click", () => {
          chemFilter = b.dataset.c;
          render();
        });
      });
      container.querySelector("#chk-b2").addEventListener("change", (e) => {
        highlightDefectBatch = e.target.checked;
        render();
      });
    }

    render();
  };

  /* ------------------------------------------------------------------------
     PAGE 11: PREDICTIVE & PRESCRIPTIVE ANALYTICS (SLIDES 47-48 & SLIDE 7)
     ------------------------------------------------------------------------ */
  ns.pages.analytics2 = function (container, data) {
    // Predictive state: active EV batteries with historical telemetry
    const activeEvs = data.summary.filter((r) => r.current_lifecycle_stage === "use_in_ev" && !r.repaired);
    let predId = activeEvs[0].dpp_id;
    let whatIfFc = Math.round(Number(activeEvs[0].fast_charge_ratio) * 100);
    let whatIfTemp = Math.round(Number(activeEvs[0].avg_temp_c));

    // Prescriptive state: the 45 batteries currently awaiting Decision Support at Collection & Assessment!
    const waitingIds = new Set(
      data.summary.filter((r) => r.current_lifecycle_stage === "collection_and_assessment").map((r) => r.dpp_id)
    );
    const waitingAssessments = data.serviceProviderC.filter((s) => waitingIds.has(s.dpp_id) && s.assessment);
    const reportMap = new Map(data.technicianReports.map((r) => [r.dpp_id, r]));
    const sumMap = new Map(data.summary.map((r) => [r.dpp_id, r]));

    // Default to a Repair & Reuse candidate so students immediately see the 8-module chart!
    const defaultWait =
      waitingAssessments.find((w) => w.assessment.recommended_pathway === "repair_and_reuse") || waitingAssessments[0];
    let selectedWaitId = defaultWait.dpp_id;

    // Interactive prescriptive policy thresholds
    let repairHealthyMin = 83;
    let secondLifeMinSoh = 65;

    function evaluatePolicy(asm) {
      const mods = asm.module_sohs_pct;
      const minSoh = Math.min(...mods);
      const sorted = [...mods].sort((a, b) => a - b);
      const otherAvg = sorted.slice(1).reduce((a, b) => a + b, 0) / Math.max(1, sorted.length - 1);
      const lowCount = mods.filter((m) => m < 78).length;

      if (lowCount >= 1 && lowCount <= 2 && otherAvg >= repairHealthyMin && asm.thermal_faults <= 2 && minSoh >= 45) {
        return {
          pathway: "repair_and_reuse",
          reason: `Isolated degradation in ${lowCount} module(s); remaining modules average ${otherAvg.toFixed(1)}% (≥ ${repairHealthyMin}% threshold).`,
        };
      }
      if (asm.pack_soh_pct >= secondLifeMinSoh && asm.pack_soh_pct < 82 && minSoh >= secondLifeMinSoh - 5 && asm.thermal_faults <= 3) {
        return {
          pathway: "second_life_application",
          reason: `Uniform capacity fade (pack SoH ${asm.pack_soh_pct}% ≥ ${secondLifeMinSoh}% cutoff) suitable for stationary storage.`,
        };
      }
      return {
        pathway: "recycling",
        reason: `Pack SoH (${asm.pack_soh_pct}%) below ${secondLifeMinSoh}% or thermal faults (${asm.thermal_faults}) require safe material recovery.`,
      };
    }

    function render() {
      // --- Predictive calculation ---
      const bat = sumMap.get(predId);
      const histRows = data.telemetrySample
        .filter((r) => r.dpp_id === predId && r.data_quality_flag === "OK" && r.soh_pct !== "")
        .sort((a, b) => Number(a.charge_cycles) - Number(b.charge_cycles));

      const histPts = [{ x: 0, y: 100 }];
      histRows.forEach((r) => histPts.push({ x: Number(r.charge_cycles), y: Number(r.soh_pct) }));
      const lastCyc = Number(bat.charge_cycles);
      const lastSoh = Number(bat.soh_pct);
      if (!histPts.length || histPts[histPts.length - 1].x < lastCyc) {
        histPts.push({ x: lastCyc, y: lastSoh });
      }

      // Physics-informed predictive decay rate per 100 cycles
      const chemDecay = bat.chemistry === "NMC-811" ? 1.45 : bat.chemistry === "NMC-622" ? 1.2 : 0.85;
      const fcRatio = whatIfFc / 100;
      const fcPenalty = 1.0 + 1.35 * Math.pow(fcRatio, 1.6);
      const tempPenalty = 1.0 + Math.max(0, (whatIfTemp - 28) * 0.045);
      const decayPer100 = chemDecay * fcPenalty * tempPenalty;

      const projPts = [{ x: lastCyc, y: lastSoh }];
      let cycAt80 = lastSoh <= 80 ? lastCyc : null;
      let cycAt65 = lastSoh <= 65 ? lastCyc : null;
      for (let step = 1; step <= 18; step++) {
        const c = lastCyc + step * 100;
        const s = Math.max(45, Number((lastSoh - step * decayPer100).toFixed(2)));
        projPts.push({ x: c, y: s });
        if (cycAt80 === null && s <= 80) {
          cycAt80 = Math.round(lastCyc + ((lastSoh - 80) / decayPer100) * 100);
        }
        if (cycAt65 === null && s <= 65) {
          cycAt65 = Math.round(lastCyc + ((lastSoh - 65) / decayPer100) * 100);
        }
      }
      const remCyclesTo80 = cycAt80 !== null ? Math.max(0, cycAt80 - lastCyc) : ">1,800";
      const remMonthsTo80 = typeof remCyclesTo80 === "number" ? Math.round(remCyclesTo80 / 28) : ">64";

      // --- Prescriptive calculation across all 45 waiting packs ---
      const policyCounts = { repair_and_reuse: 0, second_life_application: 0, recycling: 0 };
      waitingAssessments.forEach((w) => {
        const res = evaluatePolicy(w.assessment);
        policyCounts[res.pathway]++;
      });

      const selWait = waitingAssessments.find((w) => w.dpp_id === selectedWaitId) || waitingAssessments[0];
      const selAsm = selWait.assessment;
      const selSum = sumMap.get(selWait.dpp_id);
      const selReport = reportMap.get(selWait.dpp_id);
      const selPolicy = evaluatePolicy(selAsm);

      const modBars = selAsm.module_sohs_pct.map((val, idx) => ({
        label: `Mod ${idx + 1}`,
        value: val,
        color: val < 75 ? "#dc2626" : val < 83 ? "#d97706" : "#0d7a5f",
      }));

      container.innerHTML = `
        <!-- PREDICTIVE SECTION -->
        <div class="card mb-12">
          <div class="card-header">
            <div>
              <h2 class="card-title">Predictive — Remaining Useful Life (RUL)</h2>
              <p class="card-sub">Blue: Historical • Dashed Purple: Forecast</p>
            </div>
            <span class="badge badge-purple">Predictive</span>
          </div>

          <div class="grid grid-2-1">
            <div>
              ${renderLineSVG(
                [
                  { points: histPts, color: "#1d4ed8", strokeWidth: 2.5, showDots: true },
                  { points: projPts, color: "#6d28d9", strokeWidth: 2.5, dashed: true },
                ],
                {
                  minX: 0,
                  maxX: Math.max(2000, lastCyc + 1800),
                  minY: 50,
                  maxY: 102,
                  yUnit: "%",
                  xFmt: (x) => `${Math.round(x)} cyc`,
                  hLines: [
                    { y: 80, color: "#d97706", label: "80% EV End-of-First-Life" },
                    { y: 65, color: "#dc2626", label: "65% Recycling Cutoff" },
                  ],
                  height: 235,
                }
              )}
            </div>

            <div style="display:flex;flex-direction:column;gap:12px;">
              <div>
                <label for="sel-pred-bat" style="font-size:12.5px;font-weight:700;display:block;margin-bottom:4px;">Active EV Battery:</label>
                <select id="sel-pred-bat" style="width:100%;">
                  ${activeEvs
                    .slice(0, 30)
                    .map(
                      (e) =>
                        `<option value="${esc(e.dpp_id)}" ${e.dpp_id === predId ? "selected" : ""}>${esc(e.dpp_id)} (${esc(e.chemistry)}, ${e.soh_pct}% SoH)</option>`
                    )
                    .join("")}
                </select>
              </div>

              <div>
                <div class="space-between" style="font-size:12.5px;font-weight:600;">
                  <span>What-If Fast-Charge Share</span>
                  <span class="mono" style="color:var(--purple);">${whatIfFc}%</span>
                </div>
                <input type="range" id="rng-fc" min="5" max="95" step="5" value="${whatIfFc}" style="width:100%;" />
              </div>

              <div>
                <div class="space-between" style="font-size:12.5px;font-weight:600;">
                  <span>What-If Avg Operating Temp</span>
                  <span class="mono" style="color:var(--purple);">${whatIfTemp} °C</span>
                </div>
                <input type="range" id="rng-temp" min="15" max="45" step="1" value="${whatIfTemp}" style="width:100%;" />
              </div>

              <div class="callout callout-blue">
                <strong>${esc(bat.chemistry)}</strong> • Decay: <strong>−${decayPer100.toFixed(2)}% / 100 cyc</strong><br/>
                To 80% SoH: <strong>${remCyclesTo80} cycles (~${remMonthsTo80} mo)</strong>
              </div>
            </div>
          </div>
        </div>

        <!-- PRESCRIPTIVE SECTION -->
        <div class="card">
          <div class="card-header">
            <div>
              <h2 class="card-title">Prescriptive — Decision Support (${waitingAssessments.length} Waiting)</h2>
            </div>
            <div class="flex-row">
              <span class="badge badge-green">Repair: ${policyCounts.repair_and_reuse}</span>
              <span class="badge badge-amber">2nd Life: ${policyCounts.second_life_application}</span>
              <span class="badge badge-red">Recycle: ${policyCounts.recycling}</span>
            </div>
          </div>

          <!-- Policy threshold sliders -->
          <div class="grid grid-2 mb-12" style="background:var(--surface-alt);padding:12px 14px;border-radius:8px;border:1px solid var(--border);">
            <div>
              <div class="space-between" style="font-size:12.5px;font-weight:600;">
                <span>Repair: Min Healthy-Module Avg</span>
                <span class="mono" style="color:var(--green);">${repairHealthyMin}%</span>
              </div>
              <input type="range" id="rng-rep-min" min="76" max="92" step="1" value="${repairHealthyMin}" style="width:100%;" />
            </div>
            <div>
              <div class="space-between" style="font-size:12.5px;font-weight:600;">
                <span>Second-Life: Min Pack SoH</span>
                <span class="mono" style="color:var(--amber);">${secondLifeMinSoh}%</span>
              </div>
              <input type="range" id="rng-sl-min" min="55" max="76" step="1" value="${secondLifeMinSoh}" style="width:100%;" />
            </div>
          </div>

          <div class="grid grid-1-2">
            <!-- Waiting Queue -->
            <div class="table-wrap scroll-y" style="max-height:395px;">
              <table>
                <thead><tr><th>Battery</th><th>Pack SoH</th><th>Min Mod</th><th>Prescribed</th></tr></thead>
                <tbody>
                  ${waitingAssessments
                    .map((w) => {
                      const p = evaluatePolicy(w.assessment).pathway;
                      const minM = Math.min(...w.assessment.module_sohs_pct);
                      return `
                        <tr class="clickable ${w.dpp_id === selectedWaitId ? "selected-row" : ""}" data-wid="${esc(w.dpp_id)}">
                          <td class="mono">${esc(w.dpp_id)}</td>
                          <td class="mono">${w.assessment.pack_soh_pct}%</td>
                          <td class="mono">${minM.toFixed(1)}%</td>
                          <td>${stageBadge(p)}</td>
                        </tr>
                      `;
                    })
                    .join("")}
                </tbody>
              </table>
            </div>

            <!-- Selected Battery Prescriptive Inspection -->
            <div>
              <div class="callout ${
                selPolicy.pathway === "repair_and_reuse"
                  ? "callout-green"
                  : selPolicy.pathway === "second_life_application"
                  ? "callout-amber"
                  : "callout-red"
              } mb-12">
                <div class="space-between">
                  <div>
                    <strong style="font-size:15px;">Recommended Action: ${esc(stageLabel(selPolicy.pathway))}</strong>
                    <div style="font-size:13px;margin-top:3px;">${esc(selPolicy.reason)}</div>
                  </div>
                  ${stageBadge(selPolicy.pathway)}
                </div>
              </div>

              <div style="font-size:13px;font-weight:700;margin-bottom:6px;">
                Module-Level Diagnostics for <span class="mono">${esc(selWait.dpp_id)}</span> (${esc(selSum.manufacturer)} • Batch <span class="mono">${esc(selSum.production_batch)}</span> • ${selAsm.thermal_faults} thermal faults)
              </div>
              ${renderVBarSVG(modBars, { minVal: 40, maxVal: 100, height: 175, yUnit: "%", valSuffix: "%", decimals: 0, threshold: 78, thresholdLabel: "78% Module Repair Threshold" })}

              <div class="grid grid-3 mt-12">
                <div class="kpi-card" style="padding:10px 12px;">
                  <div class="kpi-label">Repair Value</div>
                  <div class="kpi-val" style="font-size:20px;">€${fmtNum(selAsm.value_estimates.repair_and_reuse_eur, 0)}</div>
                </div>
                <div class="kpi-card" style="padding:10px 12px;">
                  <div class="kpi-label">Second-Life Value</div>
                  <div class="kpi-val" style="font-size:20px;">€${fmtNum(selAsm.value_estimates.second_life_eur, 0)}</div>
                </div>
                <div class="kpi-card" style="padding:10px 12px;">
                  <div class="kpi-label">Recycling Metals</div>
                  <div class="kpi-val" style="font-size:20px;">€${fmtNum(selAsm.value_estimates.recycling_material_eur, 0)}</div>
                </div>
              </div>

              ${
                selReport
                  ? `<div class="quote-box mt-12" style="font-size:13px;padding:10px 13px;">
                      <strong>Technician Report (${esc(selReport.report_id)}):</strong> "${esc(selReport.report_text)}"
                     </div>`
                  : ""
              }
            </div>
          </div>
        </div>
      `;

      container.querySelector("#sel-pred-bat").addEventListener("change", (e) => {
        predId = e.target.value;
        const b = sumMap.get(predId);
        whatIfFc = Math.round(Number(b.fast_charge_ratio) * 100);
        whatIfTemp = Math.round(Number(b.avg_temp_c));
        render();
      });
      container.querySelector("#rng-fc").addEventListener("input", (e) => {
        whatIfFc = parseInt(e.target.value, 10);
        render();
      });
      container.querySelector("#rng-temp").addEventListener("input", (e) => {
        whatIfTemp = parseInt(e.target.value, 10);
        render();
      });
      container.querySelector("#rng-rep-min").addEventListener("input", (e) => {
        repairHealthyMin = parseInt(e.target.value, 10);
        render();
      });
      container.querySelector("#rng-sl-min").addEventListener("input", (e) => {
        secondLifeMinSoh = parseInt(e.target.value, 10);
        render();
      });
      container.querySelectorAll("tr[data-wid]").forEach((tr) => {
        tr.addEventListener("click", () => {
          selectedWaitId = tr.dataset.wid;
          render();
        });
      });
    }

    render();
  };
})(window.DPPApp);
