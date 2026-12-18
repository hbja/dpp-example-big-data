/* ==========================================================================
   Main Router, Navigation Shell, Keyboard Controls & Toggleable Tip Banner
   ========================================================================== */

(function () {
  "use strict";

  const PAGES = [
    {
      id: "passport",
      num: "1",
      session: "Session 1 — Big Data & 4Vs",
      title: "Battery Passport",
      slides: "Slide 7",
      tip: "Click the preset pills (Repaired Pack, Assessment, Second-Life, Recycled, Flagged) to show what a single EV Battery Digital Product Passport contains.",
    },
    {
      id: "lifecycle",
      num: "2",
      session: "Session 1 — Big Data & 4Vs",
      title: "EV Battery Lifecycle",
      slides: "Slide 7",
      tip: "Click any box on the diagram to inspect live batteries in that stage, then click 'Trace Closed Loop' to follow one recycled pack back into Raw Materials.",
    },
    {
      id: "flow",
      num: "3",
      session: "Session 1 — Big Data & 4Vs",
      title: "Battery Stage Flow",
      slides: "Slide 7",
      tip: "Pick 'Repair & Reuse Loop' or 'Second-Life → Recycling' and press 'Animate' to watch one real battery move stage by stage across the circular loops.",
    },
    {
      id: "volume",
      num: "4",
      session: "Session 1 — Big Data & 4Vs",
      title: "Volume",
      slides: "Slides 8–10",
      tip: "Drag the fleet slider from 500 EVs up to 10 million EVs and switch sampling to 10s or 1s to show how storage jumps from MB to Petabytes.",
    },
    {
      id: "velocity",
      num: "5",
      session: "Session 1 — Big Data & 4Vs",
      title: "Velocity",
      slides: "Slides 11–12",
      tip: "Click 'Play Stream' at 3× speed (or 'Jump to Spike') to watch Module 4 cross the 50°C alert line during fast-charging.",
    },
    {
      id: "variety",
      num: "6",
      session: "Session 1 — Big Data & 4Vs",
      title: "Variety",
      slides: "Slides 13–15",
      tip: "Highlight how one battery produces all four data types at once, then click 'Compare Mfg A vs. B Schema' to show why semi-structured JSON handles varying fields.",
    },
    {
      id: "veracity",
      num: "7",
      session: "Session 1 — Big Data & 4Vs",
      title: "Veracity & Value",
      slides: "Slides 16–18",
      tip: "Toggle between Raw Data and Cleaned Data to show how -99°C and 185°C sensor errors skew averages, then point to EcoClaim Metals' 92% vs. 12–22% greenwashing gap.",
    },
    {
      id: "distributed",
      num: "8",
      session: "Session 2 — Distributed Systems",
      title: "Distributed Systems & CAP",
      slides: "Slides 20–26",
      tip: "Click 'Partition Node B' to cut off NordicVolt, then switch between CP (503 error) and AP (stale cached read) while querying a NordicVolt passport.",
    },
    {
      id: "immutability",
      num: "9",
      session: "Session 2 — Distributed Systems",
      title: "Immutability & Ledger",
      slides: "Slides 27–32",
      tip: "Point out the amber CORRECTION event that updates CO2e without erasing MANUFACTURED, then click 'Tamper Old Entry' to watch every SHA-256 hash fail.",
    },
    {
      id: "mapreduce",
      num: "10",
      session: "Session 2 — Distributed Systems",
      title: "Pure Functions & MapReduce",
      slides: "Slides 33–40",
      tip: "Click 'Re-run' in Pure mode (identical result every time), then switch to Impure mode and re-run to watch shared mutable state corrupt the total.",
    },
    {
      id: "pipeline",
      num: "11",
      session: "Session 3 & 4 — Analytics",
      title: "Processing Pipeline & Lake",
      slides: "Slides 41–43",
      tip: "Step through stages 1 to 7 using 'Next Stage'; pause on Stage 2 (Cleaning) and Stage 3 (Data Lake / Reservoir) to link back to Veracity and Variety.",
    },
    {
      id: "analytics1",
      num: "12",
      session: "Session 3 & 4 — Analytics",
      title: "Descriptive & Diagnostic",
      slides: "Slides 44–46",
      tip: "Use the chemistry filter (LFP vs. NMC-811) and point to the red NV-2024-B2 bar to move from 'What happened?' to 'Why did it happen?'.",
    },
    {
      id: "analytics2",
      num: "13",
      session: "Session 3 & 4 — Analytics",
      title: "Predictive & Prescriptive",
      slides: "Slides 47–48",
      tip: "Drag the What-If Fast-Charge slider up to 90% to watch Remaining Useful Life shrink, then click waiting batteries below and adjust the policy sliders to watch routing shift.",
    },
  ];

  const data = window.DPP_DATASET;
  const stageEl = document.getElementById("stage");
  const navEl = document.getElementById("sidebar-nav");
  const titleEl = document.getElementById("topbar-title");
  const slideEl = document.getElementById("topbar-slide");
  const tipBannerEl = document.getElementById("tip-banner");
  const tipTextEl = document.getElementById("tip-text");
  const btnTip = document.getElementById("btn-tip");
  const btnPrev = document.getElementById("btn-prev");
  const btnNext = document.getElementById("btn-next");
  const btnSidebar = document.getElementById("btn-sidebar");
  const appShell = document.getElementById("app-shell");

  let activeIndex = 0;
  let tipVisible = false;
  let activeCleanup = null;

  if (!data) {
    stageEl.innerHTML = `
      <div class="callout callout-red">
        <strong>Dataset bundle not loaded.</strong>
        Make sure <span class="mono">dataset/dpp_bundle.js</span> exists in the same folder as <span class="mono">index.html</span>.
      </div>
    `;
    return;
  }

  function buildSidebar() {
    const groups = [];
    PAGES.forEach((p, idx) => {
      let g = groups.find((x) => x.name === p.session);
      if (!g) {
        g = { name: p.session, items: [] };
        groups.push(g);
      }
      g.items.push({ ...p, idx });
    });

    navEl.innerHTML = groups
      .map(
        (g) => `
        <div class="nav-group">
          <div class="nav-group-label">${window.DPPApp.esc(g.name)}</div>
          ${g.items
            .map(
              (item) => `
              <button class="nav-item" data-idx="${item.idx}" data-id="${item.id}">
                <span class="nav-num">${item.num}</span>
                <span>${window.DPPApp.esc(item.title)}</span>
                <span class="nav-meta">${window.DPPApp.esc(item.slides.replace("Slides ", "S").replace("Slide ", "S"))}</span>
              </button>
            `
            )
            .join("")}
        </div>
      `
      )
      .join("");

    navEl.querySelectorAll(".nav-item").forEach((btn) => {
      btn.addEventListener("click", () => {
        navigateTo(parseInt(btn.dataset.idx, 10));
      });
    });
  }

  function updateTipDisplay() {
    const page = PAGES[activeIndex];
    tipTextEl.textContent = page.tip;
    tipBannerEl.classList.toggle("visible", tipVisible);
    btnTip.classList.toggle("active-toggle", tipVisible);
  }

  function navigateTo(idx, pushHash = true) {
    if (idx < 0 || idx >= PAGES.length) return;
    if (activeCleanup) {
      try {
        activeCleanup();
      } catch (_) {}
      activeCleanup = null;
    }

    activeIndex = idx;
    const page = PAGES[idx];

    if (pushHash && window.location.hash !== `#${page.id}`) {
      history.replaceState(null, "", `#${page.id}`);
    }

    titleEl.textContent = `${page.num}. ${page.title}`;
    slideEl.textContent = page.slides;
    btnPrev.disabled = idx === 0;
    btnNext.disabled = idx === PAGES.length - 1;

    navEl.querySelectorAll(".nav-item").forEach((btn) => {
      btn.classList.toggle("active", parseInt(btn.dataset.idx, 10) === idx);
    });

    updateTipDisplay();

    stageEl.innerHTML = "";
    const renderFn = window.DPPApp.pages[page.id];
    if (renderFn) {
      renderFn(stageEl, data, (fn) => {
        activeCleanup = fn;
      });
    }
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  btnPrev.addEventListener("click", () => navigateTo(activeIndex - 1));
  btnNext.addEventListener("click", () => navigateTo(activeIndex + 1));

  btnTip.addEventListener("click", () => {
    tipVisible = !tipVisible;
    updateTipDisplay();
  });

  btnSidebar.addEventListener("click", () => {
    appShell.classList.toggle("sidebar-collapsed");
  });

  window.addEventListener("hashchange", () => {
    const id = window.location.hash.replace(/^#/, "");
    const found = PAGES.findIndex((p) => p.id === id);
    if (found !== -1 && found !== activeIndex) {
      navigateTo(found, false);
    }
  });

  document.addEventListener("keydown", (e) => {
    const tag = (e.target && e.target.tagName) || "";
    if (tag === "INPUT" || tag === "SELECT" || tag === "TEXTAREA") return;
    if (e.key === "ArrowRight") navigateTo(activeIndex + 1);
    else if (e.key === "ArrowLeft") navigateTo(activeIndex - 1);
    else if (e.key === "t" || e.key === "T") {
      tipVisible = !tipVisible;
      updateTipDisplay();
    } else if (e.key === "s" || e.key === "S") {
      appShell.classList.toggle("sidebar-collapsed");
    }
  });

  buildSidebar();
  const initialId = window.location.hash.replace(/^#/, "");
  const initialIdx = PAGES.findIndex((p) => p.id === initialId);
  navigateTo(initialIdx !== -1 ? initialIdx : 0, true);
})();
