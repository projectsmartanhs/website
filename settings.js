/* Settings page: show the real connection state (Supabase + sign-in + Drive) instead of fixed "demo" labels. */
(function(){
const $=id=>document.getElementById(id);
function set(el,txt,cls){if(!el)return;el.textContent=txt;el.className="status-chip"+(cls?" "+cls:"")}
function update(){
  const b=window.Backend,db=$("setDb"),au=$("setAuth"),ur=$("setUserRow"),fr=$("setFilesRow"),nt=$("setNotice"),ft=$("dataFoot");
  if(!db)return;
  const on=!!(b&&b.enabled);
  if(!on){
    set(db,"Not connected","pending");set(au,"Demo only","pending");
    ur.hidden=true;fr.hidden=true;return;
  }
  set(db,"Connected (Supabase)","");
  if(b.user){
    set(au,"Signed in","");
    ur.hidden=false;
    const who=(b.profile&&(b.profile.full_name||b.profile.email))||b.user.email||"";
    $("setUser").textContent=who+" · "+b.roleLabel(b.role);
    fr.hidden=false;
    $("setFiles").textContent=b.canUpload()?"Google Drive · upload "+(b.canDelete()?"and delete":"allowed"):"Google Drive · view and download only";
    if(nt)nt.textContent="Changes you make are saved to the school database. Handle learner and personnel records under the Data Privacy Act (RA 10173) and DepEd policy.";
    if(ft)ft.textContent="Saved to the school database";
  }else{
    set(au,"Sign-in required","progress");
    ur.hidden=true;fr.hidden=true;
    if(ft)ft.textContent="Sample data · Sign in to see school records";
  }
}
document.addEventListener("backend:ready",update);
document.addEventListener("backend:auth",update);
update();
})();

/* Settings form: school name, application name, school year. Saved with the rest of the school data
   (Backend queues the cloud save through persist() in admin.js). Only Administrator / School Head can change it. */
(function(){
const $=id=>document.getElementById(id);
const sch=$("setSchool"),app=$("setApp"),yr=$("setYear"),btn=$("saveSettings"),hint=$("setHint");
if(!sch||!app||!yr||!btn)return;
const DEF={school:sch.value,app:app.value,year:yr.value};
const clean=(v,d)=>{v=String(v==null?"":v).replace(/\s+/g," ").trim();return v||d};
function apply(c){
  c=Object.assign({},DEF,c||{});
  sch.value=c.school;app.value=c.app;
  if(![...yr.options].some(o=>o.value===c.year||o.text===c.year)){yr.insertAdjacentHTML("beforeend","<option></option>");yr.lastChild.textContent=c.year}
  yr.value=c.year;
  document.title=c.app+" | School Management System";
  const set=(id,t)=>{const e=$(id);if(e)e.textContent=t};
  set("siteSchool",c.school.toUpperCase());set("footSchool",c.school);
  set("heroApp",c.app);set("yearChip","School Year "+c.year);
}
function lock(){
  const b=window.Backend,cloud=!!(b&&b.enabled);
  const can=!cloud||(b.user&&b.canEdit());
  [sch,app,yr,btn].forEach(e=>e.disabled=!can);
  hint.textContent=can?"":(b.user?"Only the Administrator or School Head can change these settings.":"Sign in as Administrator or School Head to change these settings.");
}
btn.addEventListener("click",()=>{
  const b=window.Backend,cloud=!!(b&&b.enabled);
  if(cloud&&!(b.user&&b.canEdit())){showToast("Only the Administrator or School Head can change settings.");return}
  const c={school:clean(sch.value,DEF.school),app:clean(app.value,DEF.app),year:yr.value||DEF.year};
  window.schoolSettings=c;apply(c);
  if(typeof persist==="function")persist();
  showToast(cloud?"Settings saved to the school database.":"Settings saved in this browser.");
});
document.addEventListener("backend:ready",lock);
document.addEventListener("backend:auth",lock);
apply(window.schoolSettings);lock();
})();
