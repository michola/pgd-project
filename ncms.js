// ----------------------------
// Utilities
// ----------------------------
const $ = (sel, root=document) => root.querySelector(sel);
const $$ = (sel, root=document) => Array.from(root.querySelectorAll(sel));

function setText(id, v){ const el = $(id); if(el) el.textContent = v; }
function fmtDate(d){
  if(!d) return "—";
  try{
    const dt = new Date(d);
    if(Number.isNaN(dt.getTime())) return String(d);
    return dt.toLocaleDateString(undefined, {year:"numeric", month:"short", day:"2-digit"});
  }catch{ return String(d); }
}
function pill(status){
  const s = String(status || "").toLowerCase();
  if(s.includes("adjourn")) return `<span class="pill green">Adjourned</span>`;
  if(s.includes("pending")) return `<span class="pill orange">Pending</span>`;
  if(s.includes("conclud")) return `<span class="pill yellow">Concluded</span>`;
  if(s.includes("sched")) return `<span class="pill blue">Scheduled</span>`;
  // judgment outcomes
  if(s.includes("guilty")) return `<span class="pill yellow">Guilty</span>`;
  if(s.includes("dismiss")) return `<span class="pill blue">Dismissed</span>`;
  if(s.includes("acquit")) return `<span class="pill green">Acquitted</span>`;
  if(s.includes("discharg")) return `<span class="pill orange">Discharged</span>`;
  return `<span class="pill blue">${status || "—"}</span>`;
}
function escapeHtml(str){
  return String(str ?? "").replace(/[&<>"']/g, m => ({
    "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"
  }[m]));
}

// ----------------------------
// Demo Data (edit to your taste)
// ----------------------------
const state = {
  user: null,
  currentRoute: "dashboard",
  // cases
  cases: [
    {caseNo:"50010021", title:"Bolaji v. Bello", status:"Adjourned", judge:"Saka Afuye", lawyer:"Akin Ademola", nextHearing:"2024-05-12", hearingDate:"2024-04-24", location:"Ikere-Ekiti", appellant:"Bolaji", respondent:"Bello"},
    {caseNo:"50010022", title:"Adebisi v. Adeyemi", status:"Adjourned", judge:"Akin Ademola", lawyer:"—", nextHearing:"2024-05-03", hearingDate:"2024-04-26", location:"Ado-Ekiti", appellant:"Adebisi", respondent:"Adeyemi"},
    {caseNo:"50010023", title:"Kunle v. Ifedayo", status:"Scheduled", judge:"Taiye Salami", lawyer:"—", nextHearing:"2024-05-08", hearingDate:"2024-04-26", location:"Ise-Ekiti", appellant:"Kunle", respondent:"Ifedayo"},
    {caseNo:"50010024", title:"Sani v. Matthews", status:"Pending", judge:"Chidi Peter", lawyer:"—", nextHearing:"2024-05-06", hearingDate:"2024-04-26", location:"Ises-Ekiti", appellant:"Sani", respondent:"Matthews"},
    {caseNo:"50010025", title:"Franklin Peters v. City Park Hotel", status:"Concluded", judge:"Ade George", lawyer:"—", nextHearing:null, hearingDate:"2024-04-24", location:"Ado-Ekiti", appellant:"Franklin Peters", respondent:"City Park Hotel"},
    {caseNo:"50010026", title:"Kunle v. Kunle", status:"Concluded", judge:"John Bellow", lawyer:"—", nextHearing:null, hearingDate:"2024-04-27", location:"Itaji-Ekiti", appellant:"Kunle", respondent:"Kunle"},
    {caseNo:"50010027", title:"Modilola Dewa v. Akintola", status:"Pending", judge:"Ekpe Bunmi", lawyer:"—", nextHearing:"2024-05-14", hearingDate:"2024-04-27", location:"City-Ekiti", appellant:"Modilola Dewa", respondent:"Akintola"},
    {caseNo:"50010028", title:"Janet Okoro v. Federal Bank", status:"Scheduled", judge:"Taiye Salami", lawyer:"—", nextHearing:"2024-05-21", hearingDate:"2024-04-28", location:"Ado-Ekiti", appellant:"Janet Okoro", respondent:"Federal Bank"},
  ],
  // judgments
  judgments: [
    {caseNo:"50010021", appellant:"Bolaji", respondent:"Bello", location:"Ado-Ekiti", hearingDate:"2024-03-12", judge:"Saka Afuye", judgmentDate:"2024-03-20", outcome:"Guilty"},
    {caseNo:"50010022", appellant:"Adebisi", respondent:"Adeyemi", location:"Ikere-Ekiti", hearingDate:"2024-02-28", judge:"Akin Ademola", judgmentDate:"2024-03-05", outcome:"Dismissed"},
    {caseNo:"50010023", appellant:"Kunle", respondent:"Ifedayo", location:"City-Ekiti", hearingDate:"2024-03-02", judge:"Taiye Salami", judgmentDate:"2024-03-10", outcome:"Acquitted"},
    {caseNo:"50010025", appellant:"Franklin Peters", respondent:"City Park Hotel", location:"Ado-Ekiti", hearingDate:"2024-02-05", judge:"Ade George", judgmentDate:"2024-02-12", outcome:"Discharged"},
  ],
  // adjournments
  adjourned: [
    {caseNo:"A123/2024", appellant:"Bolaji", respondent:"Bello", dateAdj:"2024-04-24", nextHearing:"2024-05-12", judge:"Saka Afuye", lawyer:"Akin Ademola", reason:"Defense requested more time to gather additional evidence and prepare a response.", location:"Ado-Ekiti", hearingDate:"2024-02-15"},
    {caseNo:"A124/2024", appellant:"Adebisi", respondent:"Adeyemi", dateAdj:"2024-04-26", nextHearing:"2024-05-03", judge:"Akin Ademola", lawyer:"—", reason:"Court calendar adjustment due to public holiday.", location:"Ikere-Ekiti", hearingDate:"2024-02-28"}
  ],
  // case file view attachments/history
  fileDesign: {
    caseNo:"A123/2024",
    details:{
      appellant:"Bolaji",
      respondent:"Bello",
      location:"Ado-Ekiti",
      hearingDate:"2024-02-15",
      dateAdjourned:"2024-03-05",
      assignedLawyer:"Akin Ademola",
      presidingJudge:"Saka Afuye",
      status:"Guilty"
    },
    medical:["Medical_Report.pdf"],
    attachments:["Case_123.pdf","Property_Images.zip","Court_Transcript.docx"],
    history:[
      {date:"2024-02-15", text:"First hearing held in Ado-Ekiti."},
      {date:"2024-03-05", text:"Case adjourned to a later date."},
      {date:"2024-03-28", text:"Witness statements recorded."},
      {date:"2024-04-19", text:"Evidence presented in court."},
      {date:"2024-04-24", text:"Judgment delivered: Guilty."}
    ]
  },
  judgmentRecord: {
    caseNo:"A123/2024",
    appellant:"Bolaji",
    respondent:"Bello",
    location:"Ado-Ekiti",
    hearingDate:"2024-02-15",
    dateAdjourned:"2024-03-05",
    judge:"Saka Afuye",
    decision:"Guilty of embezzlement of public funds. Sentenced to three years of imprisonment.",
    judgmentDate:"2024-04-24",
    files:["Case_123.pdf","Court_Transcript.docx"],
    transcript:"Presiding Judge Saka Afuye. After considering the evidence presented and the arguments made by both the defense and the prosecution, the court has come to a verdict...",
    text:"Based on the evidence, the respondent is found guilty. Sentence is intended to reflect the seriousness of the offense and ensure accountability."
  },
  mediaFiles: ["Case_123.pdf", "Medical_Report.pdf", "Property_Images.zip"],
  notifications: [
    {title:"Hearing Reminder", sub:"Tomorrow at 10:00 AM"},
    {title:"Case Update", sub:"Status changed to Adjourned"},
    {title:"New Message", sub:"Document uploaded in Case #102103"}
  ],
};

// ----------------------------
// Auth + Routing
// ----------------------------
function showView(viewId){
  $$(".view").forEach(v => v.classList.remove("is-active"));
  $(viewId).classList.add("is-active");
}

function setRoute(route){
  state.currentRoute = route;

  // side nav active
  $$(".nav-item").forEach(b => b.classList.toggle("is-active", b.dataset.route === route));

  // pages
  $$(".page").forEach(p => p.classList.remove("is-active"));
  const page = $(`#page-${route}`);
  if(page) page.classList.add("is-active");

  // extra: if route has default tabs
  if(route === "caseManagement") setCaseManagementTab("all");
}

function login(username){
  state.user = { name: username || "Admin" };
  setText("#userLabel", state.user.name);
  setText("#welcomeUser", state.user.name);
  showView("#view-app");
  setRoute("dashboard");
  refreshAll();
}

function logout(){
  state.user = null;
  showView("#view-login");
  $("#loginNote").textContent = "";
  $("#loginPassword").value = "";
}

// ----------------------------
// Renderers
// ----------------------------
function refreshAll(){
  renderDashboard();
  renderCasesTable();
  renderUpcoming();
  renderRecent();
  renderCaseReport();
  renderJudgmentReport();
  renderAdjourned();
  renderFileDesign();
  renderAdjournedFileDesign();
  setText("#statNotif", String(state.notifications.length));
  setText("#notifCount", String(state.notifications.length));
}

function renderDashboard(){
  const total = state.cases.length;
  const pending = state.cases.filter(c => c.status === "Pending").length;
  const today = state.cases.filter(c => {
    if(!c.hearingDate) return false;
    const d = new Date(c.hearingDate);
    const t = new Date();
    return d.toDateString() === t.toDateString();
  }).length;

  setText("#statTotal", String(total));
  setText("#statPending", String(pending));
  setText("#statToday", String(today));
}

function renderUpcoming(){
  const tbody = $("#tblUpcoming tbody");
  tbody.innerHTML = "";

  const upcoming = [...state.cases]
    .filter(c => c.nextHearing)
    .sort((a,b) => new Date(a.nextHearing) - new Date(b.nextHearing))
    .slice(0,6);

  upcoming.forEach(c => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${escapeHtml(c.caseNo)}</td>
      <td>${escapeHtml(c.title)}</td>
      <td>${pill(c.status)}</td>
      <td>${fmtDate(c.nextHearing)}</td>
    `;
    tbody.appendChild(tr);
  });
}

function renderRecent(){
  const el = $("#recentList");
  el.innerHTML = "";
  const items = [
    {title:"Doe v. State", sub:"Courtroom A1 | 11:00 AM"},
    {title:"Rege Prads", sub:"Courtroom 2"},
    {title:"Case update posted", sub:"Adjournment recorded"},
  ];
  items.forEach(it=>{
    const row = document.createElement("div");
    row.className = "item";
    row.innerHTML = `
      <div class="avatar"></div>
      <div>
        <div class="title">${escapeHtml(it.title)}</div>
        <div class="sub">${escapeHtml(it.sub)}</div>
      </div>
    `;
    el.appendChild(row);
  });
}

// Pagination helper
function paginate(items, page, perPage){
  const total = items.length;
  const pages = Math.max(1, Math.ceil(total / perPage));
  const p = Math.min(Math.max(1,page), pages);
  const start = (p-1)*perPage;
  return {page:p, pages, total, slice: items.slice(start, start+perPage)};
}
function renderPager(labelEl, btnsEl, page, pages, onPage){
  labelEl.textContent = `Showing page ${page} of ${pages}`;
  btnsEl.innerHTML = "";

  const mk = (n, text=String(n), active=false) => {
    const b = document.createElement("button");
    b.textContent = text;
    b.className = active ? "is-active" : "";
    b.addEventListener("click", () => onPage(n));
    return b;
  };

  btnsEl.appendChild(mk(Math.max(1,page-1), "‹"));
  for(let i=1; i<=pages; i++){
    if(pages > 7 && Math.abs(i-page) > 2 && i!==1 && i!==pages) continue;
    btnsEl.appendChild(mk(i, String(i), i===page));
  }
  btnsEl.appendChild(mk(Math.min(pages,page+1), "›"));
}

let casesPage = 1;
function renderCasesTable(query=""){
  const tbody = $("#tblCases tbody");
  const q = query.trim().toLowerCase();
  const filtered = state.cases.filter(c => {
    const hay = `${c.caseNo} ${c.title} ${c.status} ${c.judge} ${c.location} ${c.appellant} ${c.respondent}`.toLowerCase();
    return hay.includes(q);
  });

  const {page, pages, slice} = paginate(filtered, casesPage, 6);
  casesPage = page;

  tbody.innerHTML = "";
  slice.forEach(c=>{
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${escapeHtml(c.caseNo)}</td>
      <td>${escapeHtml(c.title)}</td>
      <td>${pill(c.status)}</td>
      <td>${escapeHtml(c.judge || "—")}</td>
      <td>${fmtDate(c.nextHearing)}</td>
      <td><button class="btn small" data-open="${escapeHtml(c.caseNo)}">Open</button></td>
    `;
    tbody.appendChild(tr);
  });

  $("#tblCases").onclick = (e) => {
    const btn = e.target.closest("button[data-open]");
    if(!btn) return;
    const caseNo = btn.dataset.open;
    openCaseDetails(caseNo);
  };

  renderPager($("#casesPagerLabel"), $("#casesPagerBtns"), page, pages, (p)=>{
    casesPage = p;
    renderCasesTable($("#caseSearch").value);
  });
}

function openCaseDetails(caseNo){
  const c = state.cases.find(x => x.caseNo === caseNo);
  if(!c) return;

  setCaseManagementTab("details");
  $("#caseDetailsCard").innerHTML = `
    <div class="kv">
      ${kvPair("Case Number", c.caseNo)}
      ${kvPair("Case Title", c.title)}
      ${kvPair("Status", c.status)}
      ${kvPair("Location", c.location)}
      ${kvPair("Appellant", c.appellant)}
      ${kvPair("Respondent", c.respondent)}
      ${kvPair("Judge", c.judge)}
      ${kvPair("Lawyer", c.lawyer)}
      ${kvPair("Hearing Date", fmtDate(c.hearingDate))}
      ${kvPair("Next Hearing", fmtDate(c.nextHearing))}
    </div>
    <div class="row gap mt">
      <button class="btn small" id="toFileDesign">Open File Design</button>
      <button class="btn small" id="toCaseReport">Open in Case Report</button>
    </div>
  `;

  $("#toFileDesign").onclick = () => {
    // set current file design caseNo and show file design
    state.fileDesign.caseNo = caseNo;
    state.fileDesign.details.appellant = c.appellant;
    state.fileDesign.details.respondent = c.respondent;
    state.fileDesign.details.location = c.location;
    state.fileDesign.details.hearingDate = c.hearingDate;
    state.fileDesign.details.presidingJudge = c.judge;
    state.fileDesign.details.assignedLawyer = c.lawyer;
    state.fileDesign.details.status = c.status;
    renderFileDesign();
    setRoute("fileDesign");
  };
  $("#toCaseReport").onclick = () => setRoute("caseReport");
}

function kvPair(k,v){
  return `<div class="pair"><div class="k">${escapeHtml(k)}</div><div class="v">${escapeHtml(String(v ?? "—"))}</div></div>`;
}

function setCaseManagementTab(tab){
  $$(".tab").forEach(t => t.classList.toggle("is-active", t.dataset.tab === tab));
  $("#cm-all").classList.toggle("hidden", tab !== "all");
  $("#cm-new").classList.toggle("hidden", tab !== "new");
  $("#cm-details").classList.toggle("hidden", tab !== "details");
}

let caseReportPage = 1;
function renderCaseReport(){
  const tbody = $("#tblCaseReport tbody");
  const filter = $("#caseReportFilter").value;
  const q = $("#caseReportSearch").value.trim().toLowerCase();

  let items = [...state.cases].map((c, idx) => ({...c, sn: idx+1}));
  if(filter !== "any") items = items.filter(x => x.status === filter);
  if(q){
    items = items.filter(x => (`${x.appellant} ${x.respondent} ${x.caseNo} ${x.location} ${x.judge} ${x.status}`).toLowerCase().includes(q));
  }

  const {page, pages, slice} = paginate(items, caseReportPage, 8);
  caseReportPage = page;

  tbody.innerHTML = "";
  slice.forEach(r=>{
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${r.sn}</td>
      <td>${escapeHtml(r.appellant)}</td>
      <td>${escapeHtml(r.respondent)}</td>
      <td>${escapeHtml(r.caseNo)}</td>
      <td>${escapeHtml(r.location)}</td>
      <td>${fmtDate(r.hearingDate)}</td>
      <td>${escapeHtml(r.judge)}</td>
      <td>${pill(r.status)}</td>
      <td><button class="btn small" data-view="${escapeHtml(r.caseNo)}">View</button></td>
    `;
    tbody.appendChild(tr);
  });

  $("#tblCaseReport").onclick = (e)=>{
    const b = e.target.closest("button[data-view]");
    if(!b) return;
    const caseNo = b.dataset.view;
    const c = state.cases.find(x => x.caseNo === caseNo);
    if(!c) return;
    openModal(`Case Report – ${caseNo}`, `
      <div class="kv">
        ${kvPair("Case Number", c.caseNo)}
        ${kvPair("Appellant", c.appellant)}
        ${kvPair("Respondent", c.respondent)}
        ${kvPair("Location", c.location)}
        ${kvPair("Date of Hearing", fmtDate(c.hearingDate))}
        ${kvPair("Judge", c.judge)}
        ${kvPair("Lawyer", c.lawyer)}
        ${kvPair("Status", c.status)}
        ${kvPair("Next Hearing", fmtDate(c.nextHearing))}
      </div>
    `);
  };

  renderPager($("#caseReportPagerLabel"), $("#caseReportPagerBtns"), page, pages, (p)=>{
    caseReportPage = p;
    renderCaseReport();
  });
}

let judgmentPage = 1;
function renderJudgmentReport(){
  const tbody = $("#tblJudgmentReport tbody");
  const filter = $("#judgmentFilter").value;
  const q = $("#judgmentSearch").value.trim().toLowerCase();

  let items = [...state.judgments].map((j, idx) => ({...j, sn: idx+1}));
  if(filter !== "any") items = items.filter(x => x.outcome === filter);
  if(q){
    items = items.filter(x => (`${x.caseNo} ${x.appellant} ${x.respondent} ${x.location} ${x.judge} ${x.outcome}`).toLowerCase().includes(q));
  }

  const {page, pages, slice} = paginate(items, judgmentPage, 8);
  judgmentPage = page;

  tbody.innerHTML = "";
  slice.forEach(j=>{
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${j.sn}</td>
      <td>${escapeHtml(j.caseNo)}</td>
      <td>${escapeHtml(j.appellant)}</td>
      <td>${escapeHtml(j.respondent)}</td>
      <td>${escapeHtml(j.location)}</td>
      <td>${fmtDate(j.hearingDate)}</td>
      <td>${escapeHtml(j.judge)}</td>
      <td>${fmtDate(j.judgmentDate)}</td>
      <td>${pill(j.outcome)}</td>
      <td><button class="btn small" data-openjr="${escapeHtml(j.caseNo)}">Open</button></td>
    `;
    tbody.appendChild(tr);
  });

  $("#tblJudgmentReport").onclick = (e)=>{
    const b = e.target.closest("button[data-openjr]");
    if(!b) return;
    const caseNo = b.dataset.openjr;
    // load record view with demo
    state.judgmentRecord.caseNo = caseNo;
    renderJudgmentRecord();
    setRoute("judgmentRecord");
  };

  renderPager($("#judgmentPagerLabel"), $("#judgmentPagerBtns"), page, pages, (p)=>{
    judgmentPage = p;
    renderJudgmentReport();
  });
}

function renderJudgmentRecord(){
  const jr = state.judgmentRecord;
  $("#jrTitle").textContent = `Judgment Record for Case Number: ${jr.caseNo}`;

  $("#jrDetails").innerHTML = `
    ${kvPair("Appellant", jr.appellant)}
    ${kvPair("Respondent", jr.respondent)}
    ${kvPair("Location", jr.location)}
    ${kvPair("Date of Hearing", fmtDate(jr.hearingDate))}
    ${kvPair("Date Adjourned", fmtDate(jr.dateAdjourned))}
    ${kvPair("Presiding Judge", jr.judge)}
    ${kvPair("Verdict", "Guilty")}
  `;

  $("#jrDecision").textContent = jr.decision;
  $("#jrDate").textContent = `Date of Judgment: ${fmtDate(jr.judgmentDate)}`;

  $("#jrFiles").innerHTML = jr.files.map(f => fileRow(f, true)).join("");
  $("#jrTranscript").textContent = jr.transcript;
  $("#jrText").textContent = jr.text;
}

let adjPage = 1;
function renderAdjourned(){
  const tbody = $("#tblAdjourned tbody");
  const filter = $("#adjFilter").value;
  const q = $("#adjSearch").value.trim().toLowerCase();

  let items = [...state.adjourned].map((a, idx) => ({...a, sn: idx+1}));
  if(filter !== "any") items = items.filter(x => x.status ? x.status===filter : true);
  if(q){
    items = items.filter(x => (`${x.caseNo} ${x.appellant} ${x.respondent} ${x.judge} ${x.lawyer}`).toLowerCase().includes(q));
  }

  const {page, pages, slice} = paginate(items, adjPage, 8);
  adjPage = page;

  tbody.innerHTML = "";
  slice.forEach(a=>{
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${a.sn}</td>
      <td>${escapeHtml(a.appellant)}</td>
      <td>${escapeHtml(a.respondent)}</td>
      <td>${escapeHtml(a.caseNo)}</td>
      <td>${fmtDate(a.dateAdj)}</td>
      <td>${fmtDate(a.nextHearing)}</td>
      <td>${escapeHtml(a.judge)}</td>
      <td>${escapeHtml(a.lawyer)}</td>
      <td><button class="btn small" data-openaf="${escapeHtml(a.caseNo)}">Open</button></td>
    `;
    tbody.appendChild(tr);
  });

  $("#tblAdjourned").onclick = (e)=>{
    const b = e.target.closest("button[data-openaf]");
    if(!b) return;
    const caseNo = b.dataset.openaf;
    const a = state.adjourned.find(x => x.caseNo === caseNo);
    if(!a) return;

    // load file design for adjourned
    state.adjournedFile = a;
    renderAdjournedFileDesign();
    setRoute("adjournFileDesign");
  };

  renderPager($("#adjPagerLabel"), $("#adjPagerBtns"), page, pages, (p)=>{
    adjPage = p;
    renderAdjourned();
  });
}

function fileRow(name, download=false){
  return `
    <div class="file">
      <div class="name">
        <div class="ico">📄</div>
        <div>${escapeHtml(name)}</div>
      </div>
      <div class="act">
        ${download ? `<button class="btn small">Download</button>` : `<button class="icon-btn" title="Remove">✖</button>`}
      </div>
    </div>
  `;
}

function renderFileDesign(){
  const fd = state.fileDesign;
  $("#caseFileTitle").textContent = `File for Case Number: ${fd.caseNo}`;

  $("#cfDetails").innerHTML = `
    ${kvPair("Appellant", fd.details.appellant)}
    ${kvPair("Respondent", fd.details.respondent)}
    ${kvPair("Location", fd.details.location)}
    ${kvPair("Date of Hearing", fmtDate(fd.details.hearingDate))}
    ${kvPair("Date Adjourned", fmtDate(fd.details.dateAdjourned))}
    ${kvPair("Assigned Lawyer", fd.details.assignedLawyer)}
    ${kvPair("Presiding Judge", fd.details.presidingJudge)}
    ${kvPair("Status", fd.details.status)}
  `;

  $("#cfMedical").innerHTML = fd.medical.map(f => fileRow(f,false)).join("");
  $("#cfAttachments").innerHTML = fd.attachments.map(f => fileRow(f,false)).join("");

  $("#cfHistory").innerHTML = fd.history.map(h => `
    <div class="ti">
      <div class="dot"></div>
      <div class="txt">${escapeHtml(h.text)}</div>
      <div class="date">${fmtDate(h.date)}</div>
    </div>
  `).join("");
}

function renderAdjournedFileDesign(){
  const a = state.adjournedFile || state.adjourned[0];
  $("#adjFileTitle").textContent = `Adjourned Case: ${a.caseNo} `;
  $("#adjBannerTitle").textContent = `This case was adjourned. A new hearing is set for ${fmtDate(a.nextHearing)} at 9:00 AM.`;
  $("#adjBannerSub").textContent = `Next Hearing Date: ${fmtDate(a.nextHearing)}`;

  $("#afDetails").innerHTML = `
    ${kvPair("Appellant", a.appellant)}
    ${kvPair("Respondent", a.respondent)}
    ${kvPair("Case Number", a.caseNo)}
    ${kvPair("Location", a.location)}
    ${kvPair("Date of Hearing", fmtDate(a.hearingDate))}
    ${kvPair("Date Adjourned", fmtDate(a.dateAdj))}
    ${kvPair("Next Hearing", fmtDate(a.nextHearing))}
    ${kvPair("Presiding Judge", a.judge)}
    ${kvPair("Assigned Lawyer", a.lawyer)}
  `;
  $("#afReason").textContent = a.reason;

  // simple calendar mock
  $("#afCalendar").innerHTML = buildCalendar(a.nextHearing);

  $("#afFiles").innerHTML = [
    "Case_123.pdf",
    "Court_Transcript.docx"
  ].map(f => fileRow(f,false)).join("");
}

function buildCalendar(dateStr){
  const dt = new Date(dateStr);
  if(Number.isNaN(dt.getTime())) return `<div class="m">Calendar</div><div class="muted">—</div>`;
  const monthName = dt.toLocaleDateString(undefined, {month:"long", year:"numeric"});
  const targetDay = dt.getDate();

  const cells = [];
  for(let i=1;i<=30;i++){
    const cls = i===targetDay ? "d hit" : "d";
    cells.push(`<div class="${cls}">${i}</div>`);
  }
  return `
    <div class="m">${escapeHtml(monthName)}</div>
    <div class="grid">${cells.join("")}</div>
    <div class="muted mt">Case adjourned to ${fmtDate(dateStr)} at 9:00 AM.</div>
  `;
}

// ----------------------------
// Modal
// ----------------------------
function openModal(title, html){
  $("#modalTitle").textContent = title;
  $("#modalBody").innerHTML = html;
  $("#modal").classList.remove("hidden");
}
function closeModal(){
  $("#modal").classList.add("hidden");
}

// ----------------------------
// Events
// ----------------------------
function wireEvents(){
  // year
  setText("#year", String(new Date().getFullYear()));

  // login
  $("#togglePw").addEventListener("click", ()=>{
    const pw = $("#loginPassword");
    pw.type = pw.type === "password" ? "text" : "password";
  });

  $("#loginForm").addEventListener("submit", (e)=>{
    e.preventDefault();
    const u = $("#loginUsername").value.trim();
    const p = $("#loginPassword").value;

    // demo credentials: admin / admin
    if(u && p){
      if(u.toLowerCase()==="admin" && p==="admin"){
        $("#loginNote").textContent = "";
        login("Admin");
      }else{
        // allow any login for demo, but warn
        $("#loginNote").textContent = "Demo mode: use admin/admin for full access. Logging in anyway...";
        login(u || "Admin");
      }
    }
  });

  $("#goForgot").addEventListener("click", ()=>{
    showView("#view-app");
    login("Admin");
    setRoute("accessControl");
  });

  // top user menu
  $("#userMenuBtn").addEventListener("click", ()=>{
    $("#userMenu").classList.toggle("is-open");
  });
  document.addEventEventListener?.("click", ()=>{}); // (ignore older browsers)
  document.addEventListener("click", (e)=>{
    const u = e.target.closest(".user");
    if(!u) $("#userMenu").classList.remove("is-open");
  });
  $("#userMenu").addEventListener("click",(e)=>{
    const item = e.target.closest(".menu-item");
    if(!item) return;
    const action = item.dataset.action;
    if(action==="logout") logout();
    if(action==="profile") openModal("Profile", `<div class="box">Signed in as <b>${escapeHtml(state.user?.name || "—")}</b>.</div>`);
    $("#userMenu").classList.remove("is-open");
  });

  // side nav routing
  $$(".nav-item").forEach(btn=>{
    btn.addEventListener("click", ()=> setRoute(btn.dataset.route));
  });

  // case management tabs
  $$(".tab").forEach(t=>{
    t.addEventListener("click", ()=> setCaseManagementTab(t.dataset.tab));
  });

  // case search
  $("#caseSearchBtn").addEventListener("click", ()=>{
    casesPage = 1;
    renderCasesTable($("#caseSearch").value);
  });
  $("#caseSearch").addEventListener("keydown",(e)=>{
    if(e.key==="Enter"){ e.preventDefault(); $("#caseSearchBtn").click(); }
  });

  // quick add
  $("#btnQuickAdd").addEventListener("click", ()=>{
    setRoute("caseManagement");
    setCaseManagementTab("new");
  });

  $("#quickCaseForm").addEventListener("submit",(e)=>{
    e.preventDefault();
    const newCase = {
      caseNo: $("#qcCaseNo").value.trim(),
      title: $("#qcTitle").value.trim(),
      status: $("#qcStatus").value,
      judge: $("#qcJudge").value.trim() || "—",
      lawyer: "—",
      nextHearing: $("#qcNextHearing").value || null,
      hearingDate: null,
      location: "Ado-Ekiti",
      appellant: "—",
      respondent: "—"
    };
    if(!newCase.caseNo || !newCase.title){
      openModal("Validation", `<div class="box">Case number and title are required.</div>`);
      return;
    }
    if(state.cases.some(c=>c.caseNo===newCase.caseNo)){
      openModal("Duplicate Case", `<div class="box">Case number already exists.</div>`);
      return;
    }
    state.cases.unshift(newCase);
    refreshAll();
    setCaseManagementTab("all");
  });

  $("#qcReset").addEventListener("click", ()=>{
    $("#quickCaseForm").reset();
    setCaseManagementTab("all");
  });

  // case report search
  $("#caseReportSearchBtn").addEventListener("click", ()=>{ caseReportPage=1; renderCaseReport(); });
  $("#caseReportFilter").addEventListener("change", ()=>{ caseReportPage=1; renderCaseReport(); });

  // judgment report search
  $("#judgmentSearchBtn").addEventListener("click", ()=>{ judgmentPage=1; renderJudgmentReport(); });
  $("#judgmentFilter").addEventListener("change", ()=>{ judgmentPage=1; renderJudgmentReport(); });

  // adjourn search
  $("#adjSearchBtn").addEventListener("click", ()=>{ adjPage=1; renderAdjourned(); });
  $("#adjFilter").addEventListener("change", ()=>{ adjPage=1; renderAdjourned(); });

  // judgment record back
  $("#backToJudgments").addEventListener("click", ()=> setRoute("judgmentReport"));

  // modal close
  $("#modalClose").addEventListener("click", closeModal);
  $("#modalOk").addEventListener("click", closeModal);
  $("#modal").addEventListener("click", (e)=>{
    if(e.target.dataset.close === "true") closeModal();
  });

  // forms (respondent/appellant/case/judge/adjourn)
  $("#formRespondent").addEventListener("submit",(e)=>{
    e.preventDefault();
    $("#rNote").textContent = "Respondent saved successfully (demo).";
  });
  $("#rCancel").addEventListener("click", ()=> $("#formRespondent").reset());

  $("#formAppellant").addEventListener("submit",(e)=>{
    e.preventDefault();
    $("#aNote").textContent = "Appellant saved successfully (demo).";
  });
  $("#aCancel").addEventListener("click", ()=> $("#formAppellant").reset());

  $("#formCase").addEventListener("submit",(e)=>{
    e.preventDefault();
    $("#cNote").textContent = "Case record saved successfully (demo).";
  });
  $("#cCancel").addEventListener("click", ()=> $("#formCase").reset());

  $("#formJudge").addEventListener("submit",(e)=>{
    e.preventDefault();
    $("#jNote").textContent = "Judgment saved successfully (demo).";
  });
  $("#jCancel").addEventListener("click", ()=> $("#formJudge").reset());

  $("#formAdjourn").addEventListener("submit",(e)=>{
    e.preventDefault();
    $("#adNote").textContent = "Adjournment saved successfully (demo).";
  });
  $("#adCancel").addEventListener("click", ()=> $("#formAdjourn").reset());

  // access control forms
  $("#fpNew").addEventListener("input", ()=>{
    const v = $("#fpNew").value;
    const strength = passwordStrength(v);
    $("#pwStrength").textContent = `Strength: ${strength.label}`;
  });

  $("#formForgot").addEventListener("submit",(e)=>{
    e.preventDefault();
    const a = $("#fpNew").value;
    const b = $("#fpConfirm").value;
    if(a !== b){
      $("#fpNote").textContent = "Passwords do not match.";
      return;
    }
    $("#fpNote").textContent = "Password reset successful (demo).";
  });
  $("#fpCancel").addEventListener("click", ()=> $("#formForgot").reset());

  $("#formAccess").addEventListener("submit",(e)=>{
    e.preventDefault();
    $("#acNote").textContent = "Access control updated (demo).";
  });
  $("#acCancel").addEventListener("click", ()=> $("#formAccess").reset());

  // input media
  renderMedia();
  $("#mediaFilePick").addEventListener("change", (e)=>{
    const files = Array.from(e.target.files || []).map(f=>f.name);
    state.mediaFiles.push(...files);
    renderMedia();
    e.target.value = "";
  });

  $("#imgPick").addEventListener("change", (e)=>{
    const f = e.target.files?.[0];
    if(!f) return;
    const url = URL.createObjectURL(f);
    $("#imgPreview").innerHTML = `<img alt="Captured" src="${url}">`;
  });
  $("#imgClear").addEventListener("click", ()=>{
    $("#imgPreview").textContent = "No image";
    $("#imgPick").value = "";
  });

  $("#docPick").addEventListener("change", (e)=>{
    const f = e.target.files?.[0];
    if(!f) return;
    $("#docPreview").innerHTML = `<div class="docname">${escapeHtml(f.name)}</div>`;
  });
  $("#docClear").addEventListener("click", ()=>{
    $("#docPreview").textContent = "No document";
    $("#docPick").value = "";
  });

  // file design note save
  $("#cfSaveNote").addEventListener("click", ()=>{
    const t = $("#cfNote").value.trim();
    if(!t){ $("#cfNoteMsg").textContent = "Enter a note first."; return; }
    $("#cfNoteMsg").textContent = "Note saved (demo).";
    $("#cfNote").value = "";
  });

  $("#afSaveNote").addEventListener("click", ()=>{
    const t = $("#afNote").value.trim();
    if(!t){ $("#afNoteMsg").textContent = "Enter a note first."; return; }
    $("#afNoteMsg").textContent = "Adjournment note saved (demo).";
    $("#afNote").value = "";
  });
}

function renderMedia(){
  $("#mediaFiles").innerHTML = state.mediaFiles.map(f => fileRow(f,false)).join("");
}

function passwordStrength(pw){
  let score = 0;
  if(pw.length >= 8) score++;
  if(/[A-Z]/.test(pw)) score++;
  if(/[0-9]/.test(pw)) score++;
  if(/[^A-Za-z0-9]/.test(pw)) score++;
  if(score <= 1) return {label:"Weak"};
  if(score === 2) return {label:"Fair"};
  if(score === 3) return {label:"Good"};
  return {label:"Strong"};
}

// ----------------------------
// Boot
// ----------------------------
wireEvents();
showView("#view-login");
// Optional: auto-login for demo
// login("Admin");
