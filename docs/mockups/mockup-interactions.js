(function () {
  const main = document.querySelector("main");
  if (!main) return;

  const dashboard = main.innerHTML;
  const navItems = Array.from(document.querySelectorAll(".nav-item"));
  const activePage = () => document.querySelector(".nav-item.active")?.textContent.trim() || "Dashboard";

  const sectionData = {
    Organizations: {
      title: "Organizations",
      columns: ["Organization", "Industry", "Contacts", "Open deals"],
      rows: [
        ["Apex Labs", "Software", "4", "3"],
        ["Northwind Health", "Healthcare", "3", "2"],
        ["Lumen Works", "Design", "2", "1"]
      ]
    },
    Contacts: {
      title: "Contacts",
      columns: ["Contact", "Organization", "Status", "Follow-up"],
      rows: [
        ["Jordan Lee", "Apex Labs", "Customer", "Today"],
        ["Priya Shah", "Northwind Health", "Qualified", "Dec 21"],
        ["Morgan Ellis", "Lumen Works", "Lead", "None"]
      ]
    },
    Deals: {
      title: "Deals",
      columns: ["Deal", "Organization", "Stage", "Value", "Close date"],
      rows: [
        ["Apex platform renewal", "Apex Labs", "Negotiation", "USD 84k", "20 Dec"],
        ["Northwind rollout", "Northwind Health", "Proposal", "USD 62k", "28 Dec"],
        ["Lumen brand suite", "Lumen Works", "Qualified", "USD 48k", "15 Jan"]
      ]
    }
  };

  function tableMarkup(section) {
    const header = section.columns.map((column) => `<th>${column}</th>`).join("");
    const body = section.rows.map((row) => `<tr>${row.map((cell) => `<td>${cell}</td>`).join("")}<td><button class="mock-row-action">Edit</button></td></tr>`).join("");
    return `
      <header class="mock-section-header">
        <h1>${section.title}</h1>
        <button class="mock-add-button" type="button">+ Add ${section.title === "Organizations" ? "organization" : section.title === "Contacts" ? "contact" : "deal"}</button>
      </header>
      <div class="mock-toolbar">
        <input class="mock-search" type="search" placeholder="Search ${section.title.toLowerCase()}" aria-label="Search ${section.title}">
        <span>${section.rows.length} records</span>
      </div>
      <div class="mock-table-wrap">
        <table class="mock-table">
          <thead><tr>${header}<th aria-label="Actions"></th></tr></thead>
          <tbody>${body}</tbody>
        </table>
      </div>`;
  }

  function pipelineMarkup() {
    return `
      <header class="mock-section-header">
        <h1>Pipeline</h1>
        <button class="mock-add-button" type="button">+ Add deal</button>
      </header>
      <div class="mock-board">
        ${[
          ["New", "Apex discovery", "USD 68k"],
          ["Qualified", "Lumen brand suite", "USD 92k"],
          ["Proposal", "Northwind rollout", "USD 118k"],
          ["Negotiation", "Apex renewal", "USD 134k"],
          ["Won", "Harbor support", "USD 186k"],
          ["Lost", "Summit audit", "USD 42k"]
        ].map(([stage, deal, value]) => `
          <section class="mock-column">
            <div class="mock-column-title"><strong>${stage}</strong><span>${value}</span></div>
            <button class="mock-card" type="button">
              <strong>${deal}</strong>
              <span>${value}</span>
            </button>
            <button class="mock-column-add" type="button">+ Add deal</button>
          </section>`).join("")}
      </div>`;
  }

  function dashboardMarkup() {
    main.innerHTML = dashboard;
    bindDashboardActions();
  }

  function showSection(name) {
    navItems.forEach((item) => item.classList.toggle("active", item.textContent.trim() === name));
    if (name === "Dashboard") {
      dashboardMarkup();
      return;
    }
    main.innerHTML = name === "Pipeline"
      ? `<div class="mock-section pipeline-section">${pipelineMarkup()}</div>`
      : `<div class="mock-section">${tableMarkup(sectionData[name])}</div>`;
    bindMockActions();
  }

  function bindMockActions() {
    document.querySelectorAll(".mock-add-button, .mock-column-add").forEach((button) => {
      button.addEventListener("click", openAddDeal);
    });
  }

  function bindDashboardActions() {
    document.querySelectorAll("button").forEach((button) => {
      if (button.textContent.includes("Add deal")) button.addEventListener("click", openAddDeal);
    });
  }

  function openAddDeal() {
    let modal = document.querySelector(".mock-modal");
    if (!modal) {
      modal = document.createElement("div");
      modal.className = "mock-modal";
      modal.innerHTML = `
        <div class="mock-modal-card" role="dialog" aria-modal="true" aria-labelledby="mock-modal-title">
          <div class="mock-modal-head"><h2 id="mock-modal-title">Add deal</h2><button type="button" class="mock-modal-close" aria-label="Close">×</button></div>
          <label>Deal name<input type="text" value="New sales opportunity"></label>
          <label>Organization<select><option>Apex Labs</option><option>Northwind Health</option><option>Lumen Works</option></select></label>
          <label>Stage<select><option>New</option><option>Qualified</option><option>Proposal</option><option>Negotiation</option><option>Won</option><option>Lost</option></select></label>
          <label>Value (USD)<input type="number" min="0" value="50000"></label>
          <label>Close date<input type="date" value="2026-12-31"></label>
          <button type="button" class="mock-save-button">Save deal</button>
        </div>`;
      document.body.appendChild(modal);
    }
    modal.style.display = "flex";
    modal.queryState = "open";
  }

  document.addEventListener("click", (event) => {
    if (event.target.closest(".mock-modal-close")) {
      event.target.closest(".mock-modal").style.display = "none";
    }
    if (event.target.closest(".mock-save-button")) {
      event.target.closest(".mock-modal").style.display = "none";
    }
  });

  navItems.forEach((item) => {
    item.setAttribute("role", "button");
    item.setAttribute("tabindex", "0");
    const activate = () => showSection(item.textContent.trim());
    item.addEventListener("click", activate);
    item.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        activate();
      }
    });
  });

  bindDashboardActions();

  const style = document.createElement("style");
  style.textContent = `
    .mock-section { min-height:700px; }
    .mock-section-header { display:flex; align-items:center; justify-content:space-between; margin-bottom:18px; }
    .mock-section-header h1 { margin:0; font-size:34px; }
    .mock-add-button { border:0; background:#073B4C; color:white; height:42px; border-radius:10px; padding:0 16px; font-weight:700; }
    .mock-toolbar { height:54px; background:white; border-radius:14px 14px 0 0; display:flex; align-items:center; justify-content:space-between; padding:0 16px; color:#657D84; font-size:13px; }
    .mock-search { width:260px; height:36px; border:0; background:#F0F4F5; border-radius:8px; padding:0 12px; color:#073B4C; }
    .mock-table-wrap { background:white; border-radius:0 0 14px 14px; overflow:hidden; }
    .mock-table { width:100%; border-collapse:collapse; }
    .mock-table th, .mock-table td { text-align:left; padding:15px 16px; border-top:1px solid #EDF1F2; font-size:13px; }
    .mock-table th { color:#657D84; font-weight:600; }
    .mock-row-action { border:0; background:#DDF7EF; color:#073B4C; border-radius:7px; height:30px; padding:0 10px; }
    .mock-board { display:grid; grid-template-columns:repeat(6,minmax(160px,1fr)); gap:10px; overflow-x:auto; }
    .mock-column { min-height:520px; background:#E7EEF0; border-radius:14px; padding:10px; }
    .mock-column-title { display:flex; justify-content:space-between; font-size:12px; padding:4px 4px 12px; }
    .mock-column-title span { color:#657D84; }
    .mock-card { width:100%; min-height:98px; border:0; background:white; border-radius:10px; padding:12px; display:flex; flex-direction:column; align-items:flex-start; justify-content:space-between; text-align:left; color:#073B4C; }
    .mock-card span { font-family:"JetBrains Mono",monospace; margin-top:18px; }
    .mock-column-add { width:100%; border:0; background:transparent; color:#55717A; height:38px; text-align:left; padding:10px 4px; }
    .mock-modal { position:fixed; inset:0; z-index:1000; background:rgba(7,59,76,.42); display:none; align-items:center; justify-content:center; }
    .mock-modal-card { width:min(460px,calc(100vw - 32px)); background:white; border-radius:18px; padding:22px; display:grid; gap:12px; box-shadow:0 20px 60px rgba(7,59,76,.22); }
    .mock-modal-head { display:flex; justify-content:space-between; align-items:center; }
    .mock-modal-head h2 { margin:0; }
    .mock-modal-close { border:0; background:#F0F4F5; border-radius:50%; width:34px; height:34px; font-size:20px; }
    .mock-modal-card label { display:grid; gap:6px; color:#55717A; font-size:12px; }
    .mock-modal-card input, .mock-modal-card select { height:40px; border:0; background:#F0F4F5; border-radius:8px; padding:0 10px; color:#073B4C; }
    .mock-save-button { height:44px; border:0; border-radius:10px; background:#06D6A0; color:#073B4C; font-weight:700; }
  `;
  document.head.appendChild(style);
})();
