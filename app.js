const DB_NAME="roadlog_db", DB_VERSION=1;
let db;
const $=id=>document.getElementById(id);
const today=()=>new Date().toISOString().slice(0,10);
const timeNow=()=>new Date().toTimeString().slice(0,5);
const money=(n,c)=>new Intl.NumberFormat("en-CA",{style:"currency",currency:c}).format(Number(n)||0);
function openDB(){return new Promise((resolve,reject)=>{const req=indexedDB.open(DB_NAME,DB_VERSION);req.onupgradeneeded=()=>{const d=req.result;for(const s of ["workdays","expenses"])if(!d.objectStoreNames.contains(s))d.createObjectStore(s,{keyPath:"id",autoIncrement:true});};req.onsuccess=()=>{db=req.result;resolve(db)};req.onerror=()=>reject(req.error)})}
function all(store){return new Promise((resolve,reject)=>{const r=db.transaction(store).objectStore(store).getAll();r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)})}
function add(store,obj){return new Promise((resolve,reject)=>{const tx=db.transaction(store,"readwrite"),r=tx.objectStore(store).add(obj);r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)})}
function update(store,obj){return new Promise((resolve,reject)=>{const tx=db.transaction(store,"readwrite");tx.objectStore(store).put(obj);tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error)})}
function remove(store,id){return new Promise((resolve,reject)=>{const tx=db.transaction(store,"readwrite");tx.objectStore(store).delete(Number(id));tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error)})}
function download(name,content,type){const a=document.createElement("a"),u=URL.createObjectURL(new Blob([content],{type}));a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),1500)}
function csv(rows){return rows.map(row=>row.map(v=>'"'+String(v??"").replaceAll('"','""')+'"').join(",")).join("\r\n")}
async function render(){
 const [w,e]=await Promise.all([all("workdays"),all("expenses")]);
 const active=w.find(x=>x.active);
 $("todayLabel").textContent=new Date().toLocaleDateString();
 $("workStatus").textContent=active?`Working in ${active.city}, ${active.region} · Started ${active.startTime}`:"No active workday";
 $("startBtn").disabled=!!active;$("endBtn").disabled=!active;
 const month=today().slice(0,7),mw=w.filter(x=>x.date?.startsWith(month)),me=e.filter(x=>x.date?.startsWith(month));
 $("monthDays").textContent=mw.length;
 const mCAD=me.filter(x=>x.currency==="CAD").reduce((s,x)=>s+(Number(x.amount)||0),0);
 const mUSD=me.filter(x=>x.currency==="USD").reduce((s,x)=>s+(Number(x.amount)||0),0);
 $("monthSpend").textContent=`C$${mCAD.toFixed(2)} / US$${mUSD.toFixed(2)}`;
 $("monthSpendNote").textContent="CAD / USD shown separately";
 $("locationsCount").textContent=new Set(w.map(x=>[x.city,x.region,x.country].join("|"))).size;
 $("expenseCount").textContent=e.length;
 $("workList").innerHTML=w.length?w.sort((a,b)=>b.date.localeCompare(a.date)).map(x=>`<div class="item"><div class="itemtop"><b>${esc(x.city)}, ${esc(x.region)}</b><span class="pill">${esc(x.country)}</span></div><div class="muted">${esc(x.date)} · ${esc(x.startTime||"")} – ${esc(x.endTime||"In progress")}</div><small>${esc(x.tour||"")}</small>${x.notes?`<p class="muted">${esc(x.notes)}</p>`:""}<div class="actions"><button class="secondary" onclick="deleteRecord('workdays',${x.id})">Delete</button></div></div>`).join(""):'<div class="empty">No workdays recorded yet.</div>';
 $("expenseList").innerHTML=e.length?e.sort((a,b)=>b.date.localeCompare(a.date)).map(x=>`<div class="item"><div class="itemtop"><b>${esc(x.category)} · ${money(x.amount,x.currency)}</b><span class="pill">${esc(x.type)}</span></div><div class="muted">${esc(x.date)} · ${esc(x.city||"Location not entered")} · ${esc(x.currency)}</div><small>${esc(x.description||"")}</small>${x.receipt?`<p><a href="${x.receipt}" target="_blank" style="color:var(--accent)">View receipt</a></p>`:""}<div class="actions"><button class="secondary" onclick="deleteRecord('expenses',${x.id})">Delete</button></div></div>`).join(""):'<div class="empty">No expenses recorded yet.</div>';
 $("travelList").innerHTML=w.length?w.sort((a,b)=>b.date.localeCompare(a.date)).map(x=>`<div class="item"><b>${esc(x.city)}, ${esc(x.region)}, ${esc(x.country)}</b><div class="muted">${esc(x.date)}</div></div>`).join(""):'<div class="empty">No locations recorded yet.</div>';
 const yr=$("reportYear").value||String(new Date().getFullYear()),yw=w.filter(x=>x.date?.startsWith(yr)),ye=e.filter(x=>x.date?.startsWith(yr));
 $("yearDays").textContent=yw.length;
 const fmtPair=arr=>`C$${arr.filter(x=>x.currency==="CAD").reduce((s,x)=>s+(Number(x.amount)||0),0).toFixed(2)} / US$${arr.filter(x=>x.currency==="USD").reduce((s,x)=>s+(Number(x.amount)||0),0).toFixed(2)}`;
 $("companyTotal").textContent=fmtPair(ye.filter(x=>x.type==="Company"));
 $("personalTotal").textContent=fmtPair(ye.filter(x=>x.type==="Personal"));
 $("yearExpenseCount").textContent=ye.length;
}
function esc(s){return String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
async function deleteRecord(store,id){if(confirm("Delete this record?")){await remove(store,id);render()}}
window.deleteRecord=deleteRecord;
document.querySelectorAll("nav button").forEach(b=>b.addEventListener("click",()=>{document.querySelectorAll("nav button").forEach(x=>x.classList.toggle("active",x===b));document.querySelectorAll(".tab").forEach(x=>x.classList.toggle("active",x.id===b.dataset.tab));}));
$("workDate").value=$("expenseDate").value=today();$("startTime").value=timeNow();$("reportYear").value=new Date().getFullYear();
$("startBtn").onclick=()=>{document.querySelector('[data-tab="workdays"]').click();$("workDate").value=today();$("startTime").value=timeNow();$("city").focus()};
$("endBtn").onclick=async()=>{const w=await all("workdays"),a=w.find(x=>x.active);if(a){a.active=false;a.endTime=timeNow();await update("workdays",a);render()}};
$("saveWork").onclick=async()=>{const city=$("city").value.trim(),region=$("region").value.trim();if(!city||!region){alert("Please enter the city and state/province.");return}const w=await all("workdays");if(w.some(x=>x.active)){alert("Please end the active workday first.");return}await add("workdays",{date:$("workDate").value||today(),city,region,country:$("country").value,startTime:$("startTime").value||timeNow(),endTime:"",active:true,tour:$("tour").value,notes:$("workNotes").value});$("city").value=$("region").value=$("tour").value=$("workNotes").value="";document.querySelector('[data-tab="dashboard"]').click();render()};
$("saveExpense").onclick=async()=>{const amount=Number($("amount").value);if(!(amount>0)){alert("Enter an amount greater than zero.");return}let receipt=null;const f=$("receipt").files[0];if(f){if(f.size>8*1024*1024){alert("Please choose a receipt image under 8 MB.");return}receipt=await new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(r.result);r.onerror=rej;r.readAsDataURL(f)})}await add("expenses",{date:$("expenseDate").value||today(),amount,currency:$("currency").value,type:$("expenseType").value,category:$("category").value,city:$("expenseCity").value,description:$("description").value,receipt});$("amount").value=$("description").value=$("expenseCity").value="";$("receipt").value="";render();alert("Expense saved on this device.")};
$("csvBtn").onclick=async()=>{const e=await all("expenses");download("roadlog-expenses.csv",csv([["Date","Amount","Currency","Paid by","Category","City","Description"],...e.map(x=>[x.date,x.amount,x.currency,x.type,x.category,x.city,x.description])]),"text/csv")};
$("workCsvBtn").onclick=async()=>{const w=await all("workdays");download("roadlog-workdays.csv",csv([["Date","City","State/Province","Country","Start","End","Tour","Notes"],...w.map(x=>[x.date,x.city,x.region,x.country,x.startTime,x.endTime,x.tour,x.notes])]),"text/csv")};
$("backupBtn").onclick=async()=>{const data={app:"RoadLog",version:1,exportedAt:new Date().toISOString(),workdays:await all("workdays"),expenses:await all("expenses")};download("roadlog-backup-"+today()+".json",JSON.stringify(data),"application/json")};
$("restoreBtn").onclick=()=>$("restoreFile").click();
$("restoreFile").onchange=async ev=>{const f=ev.target.files[0];if(!f)return;try{const data=JSON.parse(await f.text());if(data.app!=="RoadLog"||!Array.isArray(data.workdays)||!Array.isArray(data.expenses))throw Error("This does not look like a RoadLog backup.");if(!confirm("Restore this backup? Existing records with the same IDs may be replaced."))return;for(const x of data.workdays)await update("workdays",x);for(const x of data.expenses)await update("expenses",x);alert("Backup restored.");render()}catch(err){alert("Could not restore backup: "+err.message)}ev.target.value=""};
$("reportYear").onchange=render;
openDB().then(render).catch(e=>alert("Could not open local database: "+e.message));
if("serviceWorker" in navigator)window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));
