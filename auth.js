(() => {
const db = window.supabase.createClient("https://qzhfpurawbfftjqwilfz.supabase.co","sb_publishable_gWenGdplKieV9mIts2PRiw_fWRUdip3");
const section = document.createElement("section");
section.className = "wrap";
section.hidden = true;
document.querySelector("#app").before(section);
let user = null, version = 0;
const el = (tag, text) => { const n=document.createElement(tag); n.textContent=text; return n; };
function button(label, fn) { const b=el("button",label); b.type="button"; b.className="btn"; b.onclick=fn; return b; }
async function render() {
 const v=++version;
 section.hidden=location.hash!=="#/create";
 section.replaceChildren();
 if(section.hidden) return;
 const msg=el("p",""); msg.setAttribute("role","status");
 if(!user) {
 section.append(el("h2","Your creator account"));
 const form=document.createElement("form"); form.className="form";
 const email=document.createElement("input"); email.type="email"; email.required=true; email.placeholder="Email address"; email.setAttribute("aria-label","Email address"); email.autocomplete="email";
 const pass=document.createElement("input"); pass.type="password"; pass.required=true; pass.minLength=8; pass.placeholder="Password (8+ characters)"; pass.setAttribute("aria-label","Password"); pass.autocomplete="current-password";
 async function auth(signup) { if(!form.reportValidity()) return; const controls=[...form.elements]; controls.forEach(x=>x.disabled=true); try { const result=await (signup?db.auth.signUp({email:email.value,password:pass.value,options:{emailRedirectTo:location.origin+location.pathname}}):db.auth.signInWithPassword({email:email.value,password:pass.value})); msg.textContent=result.error?result.error.message:signup?"Check your email to confirm your account.":"Signed in."; } catch(e){msg.textContent="Connection failed. Try again.";} finally {controls.forEach(x=>x.disabled=false);} }
 form.append(email,pass,button("Sign in",()=>auth(false)),button("Create account",()=>auth(true))); form.onsubmit=e=>{e.preventDefault();auth(false);}; section.append(form,msg); return;
 }
 section.append(el("h2","My saved stories"),el("p","Signed in as "+user.email),button("Sign out",async()=>{const {error}=await db.auth.signOut();if(error)msg.textContent=error.message;}),msg);
 const save=button("Save current story ideas",async()=>{const input=document.querySelector("#ideas");const ideas=input?.value.split("\n").map(s=>s.trim()).filter(Boolean)||[];if(!ideas.length){msg.textContent="Return to the Idea step and enter a story first.";return;}save.disabled=true;try{const {error}=await db.from("stories").insert(ideas.map(idea=>({user_id:user.id,idea,title:idea.slice(0,80),genre:document.querySelector("#genre")?.value||null})));if(error)msg.textContent=error.message;else await render();}catch(e){msg.textContent="Could not save. Try again.";}finally{save.disabled=false;}});
 section.append(save);
 const {data,error}=await db.from("stories").select("id,title,idea,genre").eq("user_id",user.id).order("created_at",{ascending:false});
 if(v!==version)return;
 if(error){msg.textContent=error.message;return;}
 if(!data.length)section.append(el("p","No saved stories yet."));
 for(const story of data){const row=document.createElement("div");row.className="row";row.append(el("p",story.title),button("Resume",()=>{const step=document.querySelector('[data-step="1"]');if(step)step.click();const input=document.querySelector("#ideas");if(input){input.value=story.idea;input.dispatchEvent(new Event("input",{bubbles:true}));}const genre=document.querySelector("#genre");if(genre&&story.genre){genre.value=story.genre;genre.dispatchEvent(new Event("input",{bubbles:true}));}document.querySelector("#ideas")?.focus();}));section.append(row);}
}
db.auth.onAuthStateChange((_event,session)=>{user=session?.user||null;setTimeout(render,0);});
window.addEventListener("hashchange",render);
})();