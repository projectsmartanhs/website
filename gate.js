/* Login gate. When Supabase is configured, nobody sees the app until they sign in with an account the admin created. */
(function(){
"use strict";
const root=document.documentElement;
if(!window.SMART_BACKEND_ON){root.classList.remove("locked");return}
const REM="smartanhs.remember",ALIVE="smartanhs.alive";
const eyeOn='<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>';
const eyeOff='<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.9 17.9A10.9 10.9 0 0112 19C5.6 19 2 12 2 12a18.5 18.5 0 015.1-5.9M9.9 5.1A10.4 10.4 0 0112 5c6.4 0 10 7 10 7a18.5 18.5 0 01-2.2 3.2M1 1l22 22"/></svg>';
const html='<div class="g-card"><img class="g-logo" src="logo.png" alt="Alcantara National High School logo">'+
'<h1>PROJECT SMART-ANHS</h1><p class="g-sub">Alcantara National High School</p>'+
'<form id="gForm" novalidate>'+
'<label class="g-lab" for="gEmail">Email</label><div class="g-field"><input class="g-in" id="gEmail" type="email" autocomplete="username" placeholder="Enter your school email"></div>'+
'<label class="g-lab" for="gPass">Password</label><div class="g-field"><input class="g-in" id="gPass" type="password" autocomplete="current-password" placeholder="Enter your password" style="padding-right:60px"><button type="button" class="g-eye" id="gEye" aria-label="Show password">'+eyeOn+'</button></div>'+
'<div class="g-row"><label><input type="checkbox" id="gRem"> Remember me</label><button type="button" class="g-link" id="gForgot">Forgot password?</button></div>'+
'<div class="g-err" id="gErr" role="alert"></div>'+
'<button class="g-btn" id="gBtn" type="submit"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 3h4a2 2 0 012 2v14a2 2 0 01-2 2h-4M10 17l5-5-5-5M15 12H3"/></svg> Login</button></form>'+
'<p class="g-foot">Sign in with the email and password your admin created for you in PROJECT SMART-ANHS.</p></div>';
const el=document.createElement("div");el.id="gate";el.innerHTML=html;
function mount(){document.body.appendChild(el)}
if(document.body)mount();else document.addEventListener("DOMContentLoaded",mount);

const $=id=>document.getElementById(id);
function unlock(){root.classList.remove("locked");el.remove()}
function bind(sb){
  $("gEye").onclick=()=>{const p=$("gPass"),show=p.type==="password";p.type=show?"text":"password";$("gEye").innerHTML=show?eyeOff:eyeOn;$("gEye").setAttribute("aria-label",show?"Hide password":"Show password")};
  $("gForgot").onclick=()=>{$("gErr").textContent="Please ask your school administrator to reset your password."};
  $("gForm").onsubmit=async e=>{
    e.preventDefault();const err=$("gErr"),btn=$("gBtn");err.textContent="";
    const email=$("gEmail").value.trim(),pw=$("gPass").value;
    if(!email||!pw){err.textContent="Enter your email and password.";return}
    btn.disabled=true;
    const {error}=await sb.auth.signInWithPassword({email,password:pw});
    if(error){btn.disabled=false;err.textContent=error.message==="Invalid login credentials"?"Incorrect email or password.":error.message;return}
    try{localStorage.setItem(REM,$("gRem").checked?"1":"0");sessionStorage.setItem(ALIVE,"1")}catch(x){}
    location.reload();   /* the app starts fresh with the new session */
  };
}
(async function start(){
  const B=window.Backend;
  if(!B||!B.enabled||!B.client){   /* Supabase library failed to load: stay locked, say why */
    document.addEventListener("DOMContentLoaded",()=>{const e=$("gErr");if(e)e.textContent=(B&&B.error)||"Cannot reach the sign-in service. Check your connection and reload."});
    return}
  const sb=B.client;
  let {data}=await sb.auth.getSession();
  /* "Remember me" unchecked: sign out when the browser is reopened */
  try{if(data.session&&localStorage.getItem(REM)==="0"&&!sessionStorage.getItem(ALIVE)){await sb.auth.signOut();data={session:null}}
      else if(data.session)sessionStorage.setItem(ALIVE,"1")}catch(x){}
  if(data.session){unlock();return}
  const wait=()=>$("gEmail")?bind(sb):setTimeout(wait,30);wait();
})();
})();
