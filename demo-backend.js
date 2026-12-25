/* DEMO BACKEND — replaces Supabase. Everything lives in this browser (localStorage). No network, no real data. */
(()=>{
const KEY="sel_demo_db_v1",SESS="sel_demo_session",OBJ="sel_demo_obj:",PW="demo123";
const iso=(d=0)=>new Date(Date.now()-d*864e5).toISOString();
const uid=()=>"id"+Math.random().toString(36).slice(2,10)+Date.now().toString(36);
const norm=s=>String(s||"").replace(/\s+/g," ").trim().toLowerCase();
let DB=null;
/* ---------- sample data ---------- */
const NAMES={1:["سارة","نورة","لمى","ريم","جود","هيا","مها","دانة"],2:["لين","رزان","غدير","تالا","جنى","ملك","أريج","ليان"],3:["ريما","شهد","بيان","روان","لجين","فرح","أسيل","جوري"]};
const PARTS=[["A","G"],["H","M"],["N","S"],["T","Z"]],SKM={p:["up","low","match"],l:["sound","begin"]};
let seedN=7;const rnd=()=>(seedN=(seedN*1664525+1013904223)%4294967296)/4294967296;
function letterImg(c,wobble){const cv=document.createElement("canvas");cv.width=420;cv.height=300;const x=cv.getContext("2d");x.fillStyle="#fff";x.fillRect(0,0,420,300);x.strokeStyle="#cde";x.setLineDash([6,6]);x.beginPath();x.moveTo(0,210);x.lineTo(420,210);x.moveTo(0,90);x.lineTo(420,90);x.stroke();x.setLineDash([]);x.save();x.translate(210,160);x.rotate(wobble);x.strokeStyle="#1d2b4f";x.lineWidth=9;x.lineJoin="round";x.font="bold 190px 'Comic Sans MS','Chalkboard SE',sans-serif";x.textAlign="center";x.textBaseline="middle";x.strokeText(c,0,0);x.restore();return cv.toDataURL("image/png")}
function seed(){
 const db={users:{},profiles:[],classes:[],grades:[],roster:[],attempts:[],writing:[],enrichment:[],activity_results:[],settings:[{id:1,data:{}}],supervision:[],supervisor_notes:[]};
 const mk=(user,role,name,grade,cls)=>{const id="u_"+user;db.users[user]={id,pw:PW};db.profiles.push({id,role,full_name:name,grade:grade||null,class_id:cls||null,created_at:iso(30)});return id};
 [1,2,3].forEach(n=>db.grades.push({num:n,name_en:"Grade "+n,name_ar:["الصف الأول","الصف الثاني","الصف الثالث"][n-1],active:true}));
 mk("admin","admin","Admin Demo");const T=mk("teacher","teacher","Teacher Demo");const SUP=mk("supervisor","supervisor","Supervisor Demo");
 [1,2,3].forEach(n=>db.classes.push({id:"c"+n,name:"Grade "+n,teacher_id:T,created_at:iso(30)}));
 db.supervision.push({supervisor_id:SUP,teacher_id:T});
 db.supervisor_notes.push({id:uid(),supervisor_id:SUP,supervisor_name:"Supervisor Demo",teacher_id:T,note:"Nice progress with letter sounds. Try the hint button with students who need support. (sample note)",created_at:iso(2)});
 let acc=0;const strength=[.95,.6,.35,.85,.5,.7];
 [1,2,3].forEach(g=>NAMES[g].forEach((nm,i)=>{
  const row={id:"r"+g+i,student_no:"D"+g+String(i+1).padStart(2,"0"),full_name:nm+" تجريبية",grade:g,section:"1",enrolment_status:"منتظم",source:"demo data",review_note:null,student_id:null,created_at:iso(30)};
  if(i<2){const k=acc++;const user="student"+(k+1);const id=mk(user,"student",row.full_name,g,"c"+g);row.student_id=id;
   const st=strength[k];const parts=k===5?1:4;
   for(let p=0;p<parts;p++)["p","l"].forEach(mode=>{if(k===5&&mode==="l")return;const ans=[];for(let c=PARTS[p][0].charCodeAt(0);c<=PARTS[p][1].charCodeAt(0);c++){const L=String.fromCharCode(c);SKM[mode].forEach(kd=>{if(L==="X"&&(kd==="sound"||kd==="begin"))return;ans.push({c:L,k:kd,ok:rnd()<st})})}db.attempts.push({id:uid(),student_id:id,part:p,mode,answers:ans,created_at:iso(9-p)})});
   const W=[["A","ok"],["B","ok"],["C","redo"],["D",null]];if(k===0||k===1||k===2)W.slice(0,k===0?3:k===1?4:1).forEach(([c,rv],j)=>{const path=id+"/demo"+j+".png";try{localStorage.setItem(OBJ+"handwriting/"+path,letterImg(c,(rnd()-.5)*.25))}catch(e){}db.writing.push({id:uid(),student_id:id,letter:c,image_path:path,review:k===0?(rv||"ok"):null,created_at:iso(6-j)})});
  }
  db.roster.push(row)}));
 return db}
/* ---------- storage helpers ---------- */
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(DB))}catch(e){}};
function load(){try{DB=JSON.parse(localStorage.getItem(KEY))}catch(e){DB=null}if(!DB){DB=seed();save()}}
load();
const me=()=>{const id=localStorage.getItem(SESS);return id?DB.profiles.find(p=>p.id===id)||null:null};
const copy=x=>JSON.parse(JSON.stringify(x));
const dataUrl=b=>new Promise(r=>{const f=new FileReader();f.onload=()=>r(f.result);f.readAsDataURL(b)});
/* ---------- access rules (a small copy of the real ones) ---------- */
const OWN={attempts:1,writing:1,enrichment:1,activity_results:1};
function visible(t,r,u){if(!u)return false;if(u.role!=="student")return true;if(t==="profiles")return r.id===u.id;if(OWN[t])return r.student_id===u.id;if(t==="classes")return r.id===u.class_id;if(t==="settings"||t==="grades")return true;return false}
const staff=u=>u&&(u.role==="teacher"||u.role==="admin");
function canWrite(t,op,u){if(!u)return false;const r=u.role;
 if(t==="grades"||t==="classes"||t==="supervision")return r==="admin";
 if(t==="roster")return op==="update"&&staff(u);
 if(t==="settings")return staff(u);
 if(t==="supervisor_notes")return r==="supervisor";
 if(t==="writing"&&op==="update")return staff(u);
 if(t==="enrichment")return staff(u)||r==="student";
 return true}
const RLS={error:{message:"new row violates row-level security policy"}};
function run(st){
 const u=me();const T=DB[st.t];if(!T)return{data:null,error:{message:'relation "'+st.t+'" does not exist'}};
 const match=r=>st.f.every(f=>f(r));
 if(st.op==="insert"||st.op==="upsert"){if(!canWrite(st.t,"insert",u))return{data:null,...RLS};
  const out=[];for(const p of (Array.isArray(st.payload)?st.payload:[st.payload])){let row={...p};
   if(st.op==="upsert"){const key=st.t==="enrichment"?"student_id":(st.opts&&st.opts.onConflict)||"id";const ex=T.find(r=>r[key]===row[key]);if(ex){Object.assign(ex,row);out.push(ex);continue}}
   if(row.id==null&&st.t!=="settings"&&st.t!=="grades"&&st.t!=="supervision"&&st.t!=="enrichment")row.id=uid();
   if(!row.created_at)row.created_at=iso();
   if(st.t==="grades"&&T.some(r=>r.num===row.num))return{data:null,error:{message:'duplicate key value violates unique constraint "grades_pkey"'}};
   T.push(row);out.push(row)}
  save();return st.ret?shape(st,out):{data:null,error:null}}
 if(st.op==="update"){if(!canWrite(st.t,"update",u))return{data:st.ret?[]:null,error:null};
  const rows=T.filter(r=>visible(st.t,r,u)&&match(r));
  if(st.t==="roster"&&st.payload.full_name&&rows[0]&&T.some(r=>r.id!==rows[0].id&&r.grade===rows[0].grade&&norm(r.full_name)===norm(st.payload.full_name)))return{data:null,error:{message:'duplicate key value violates unique constraint "roster_name_grade"'}};
  rows.forEach(r=>Object.assign(r,st.payload));save();return st.ret?shape(st,rows):{data:null,error:null}}
 if(st.op==="delete"){if(!canWrite(st.t,"delete",u))return{data:null,error:null};const rm=T.filter(r=>match(r));DB[st.t]=T.filter(r=>!rm.includes(r));save();return{data:null,error:null}}
 let rows=T.filter(r=>visible(st.t,r,u)&&match(r));
 if(st.ord)rows=rows.slice().sort((a,b)=>(a[st.ord[0]]>b[st.ord[0]]?1:-1)*st.ord[1]);
 if(st.rng)rows=rows.slice(st.rng[0],st.rng[1]+1);if(st.lim!=null)rows=rows.slice(0,st.lim);
 return shape(st,rows)}
function shape(st,rows){if(st.single){return rows.length===1?{data:copy(rows[0]),error:null}:{data:null,error:{code:"PGRST116",message:"JSON object requested, multiple (or no) rows returned"}}}
 if(st.maybe)return{data:rows.length?copy(rows[0]):null,error:null};return{data:copy(rows),error:null}}
function from(t){const st={t,op:"select",f:[],ord:null,lim:null,rng:null,single:false,maybe:false,payload:null,opts:null,ret:false};
 const q={select(){st.ret=true;return q},eq(k,v){st.f.push(r=>r[k]===v);return q},is(k,v){st.f.push(r=>(r[k]==null)===(v===null));return q},in(k,a){st.f.push(r=>a.includes(r[k]));return q},
  order(k,o){st.ord=[k,o&&o.ascending===false?-1:1];return q},range(a,b){st.rng=[a,b];return q},limit(n){st.lim=n;return q},single(){st.single=true;return q},maybeSingle(){st.maybe=true;return q},
  insert(p){st.op="insert";st.payload=p;return q},upsert(p,o){st.op="upsert";st.payload=p;st.opts=o;return q},update(p){st.op="update";st.payload=p;return q},delete(){st.op="delete";return q},
  then(a,b){return Promise.resolve().then(()=>run(st)).then(a,b)}};return q}
/* ---------- the two "Edge Functions" ---------- */
const fail=m=>({data:null,error:{message:"Edge Function returned a non-2xx status code",context:{json:async()=>({error:m})}}});
const validUser=u=>/^[a-z0-9._-]{2,40}$/.test(u||"");
function activeGrades(){return DB.grades.filter(g=>g.active!==false).map(g=>g.num)}
function addStudent(b,u){
 if(!staff(u))return fail("Not allowed");
 const username=String(b.username||"").trim().toLowerCase();if(!validUser(username))return fail("Username: 2-40 letters, numbers, dots or dashes");
 if(String(b.password||"").length<6)return fail("Password must be at least 6 characters");
 if(DB.users[username])return fail("A user with this username already exists");
 let name,grade,row=null;
 if(b.roster_id){row=DB.roster.find(r=>r.id===b.roster_id);if(!row)return fail("Student not found in the list");if(row.student_id)return fail("This student already has an account");name=row.full_name;grade=row.grade}
 else{name=String(b.name||"").replace(/\s+/g," ").trim();grade=+b.grade;if(!name||!activeGrades().includes(grade))return fail("A name and a valid grade are required");
  if(DB.roster.some(r=>r.grade===grade&&norm(r.full_name)===norm(name)))return fail("A student with this name is already in the Grade "+grade+" list");
  if(DB.profiles.some(p=>p.role==="student"&&p.grade===grade&&norm(p.full_name)===norm(name)))return fail("A student with this name already exists in Grade "+grade)}
 let mine=DB.classes.filter(c=>u.role==="admin"||c.teacher_id===u.id);
 if(u.role==="teacher"){const gs=mine.map(c=>+((c.name.match(/Grade\s*(\d+)/i)||[])[1])).filter(Boolean);if(gs.length&&!gs.includes(grade))return fail("This student is in Grade "+grade+", which is not one of your grades")}
 const cls=mine.find(c=>c.name==="Grade "+grade)||mine[0]||DB.classes[0];
 const id=uid();DB.users[username]={id,pw:b.password};DB.profiles.push({id,role:"student",full_name:name,grade,class_id:cls?cls.id:null,created_at:iso()});
 if(row)row.student_id=id;else row=DB.roster.push({id:uid(),student_no:null,full_name:name,grade,section:null,enrolment_status:null,source:"added manually",review_note:null,student_id:id,created_at:iso()});
 save();return{data:{id,name,grade,roster_id:b.roster_id||null},error:null}}
function createUser(b,u){
 if(!u||u.role!=="admin")return fail("Not allowed");
 const username=String(b.username||"").trim().toLowerCase(),role=b.role;
 if(!validUser(username))return fail("Username: 2-40 letters, numbers, dots or dashes");if(String(b.password||"").length<6)return fail("Password must be at least 6 characters");
 if(!["teacher","supervisor"].includes(role))return fail("Role must be teacher or supervisor");if(!String(b.name||"").trim())return fail("Name is required");
 if(DB.users[username])return fail("A user with this username already exists");
 const gs=[...new Set((b.grades||[]).map(Number))].filter(g=>activeGrades().includes(g));if(role==="teacher"&&!gs.length)return fail("Choose at least one valid grade for the teacher");
 const id=uid();DB.users[username]={id,pw:b.password};DB.profiles.push({id,role,full_name:String(b.name).trim(),grade:null,class_id:null,created_at:iso()});
 if(role==="teacher")gs.forEach(g=>DB.classes.push({id:uid(),name:"Grade "+g,teacher_id:id,created_at:iso()}));
 save();return{data:{id},error:null}}
/* ---------- client object ---------- */
window.supabase={createClient:()=>({
 from,
 auth:{async getSession(){const m=me();return{data:{session:m?{user:{id:m.id}}:null},error:null}},async getUser(){const m=me();return{data:{user:m?{id:m.id}:null},error:null}},
  async signInWithPassword({email,password}){const n=String(email).split("@")[0].toLowerCase(),r=DB.users[n];if(!r||r.pw!==password)return{data:{},error:{message:"Invalid login credentials"}};localStorage.setItem(SESS,r.id);return{data:{user:{id:r.id}},error:null}},
  async signOut(){localStorage.removeItem(SESS);return{error:null}}},
 functions:{async invoke(name,{body}){await 0;const u=me();if(name==="add-student")return addStudent(body||{},u);if(name==="create-user")return createUser(body||{},u);return fail("Unknown function")}},
 storage:{from:b=>({
  async upload(path,blob){try{localStorage.setItem(OBJ+b+"/"+path,await dataUrl(blob))}catch(e){return{data:null,error:{message:"Demo storage is full"}}}return{data:{path},error:null}},
  async createSignedUrl(path){const v=localStorage.getItem(OBJ+b+"/"+path);return v?{data:{signedUrl:v},error:null}:{data:null,error:{message:"Object not found"}}},
  async list(prefix){const p=OBJ+b+"/"+prefix+"/";return{data:Object.keys(localStorage).filter(k=>k.startsWith(p)).map(k=>({name:k.slice(p.length)})),error:null}}})}})};
/* built-in letter sounds (generated with a neural voice) */
try{const SN=window.__DEMO_SND||{};for(const c in SN){const k=OBJ+"sounds/s/"+c+".wav";if(!localStorage.getItem(k))localStorage.setItem(k,SN[c])}}catch(e){}
/* built-in word / sentence clips. Several fallbacks so something is always heard: <audio>, then Web Audio, then the device voice */
let __wa=null,__ac=null;
window.__demoTTS=w=>{try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(w);u.lang="en-US";u.rate=.8;speechSynthesis.speak(u)}catch(e){}};
window.__demoWA=(d,done,fail)=>{try{__ac=__ac||new(window.AudioContext||window.webkitAudioContext)();const bs=atob(d.split(",")[1]),u=new Uint8Array(bs.length);for(let i=0;i<bs.length;i++)u[i]=bs.charCodeAt(i);
 const go=()=>__ac.decodeAudioData(u.buffer.slice(0),buf=>{const s=__ac.createBufferSource();s.buffer=buf;s.connect(__ac.destination);s.onended=()=>{done&&done()};s.start()},()=>{fail&&fail()});
 __ac.state==="suspended"?__ac.resume().then(go,()=>{fail&&fail()}):go()}catch(e){fail&&fail()}};
window.__demoWord=w=>{try{const d=(window.__DEMO_WORDS||{})[String(w).toLowerCase()];if(!d)return false;try{speechSynthesis.cancel()}catch(e){}if(__wa)__wa.pause();let fl=false;const bad=()=>{if(fl)return;fl=true;window.__demoWA(d,null,()=>window.__demoTTS(w))};__wa=new Audio(d);__wa.onerror=bad;const p=__wa.play();if(p&&p.catch)p.catch(bad);return true}catch(e){return false}};
window.__demoSU=k=>localStorage.getItem(OBJ+"sounds/"+k+".wav")||"";
/* ---------- demo banner + quick-login buttons ---------- */
const css=document.createElement("style");css.textContent="#demo-bar{background:#fff6d6;border-bottom:2px solid #e3bf4a;color:#5a4500;padding:6px 12px;font-size:13px;text-align:center;line-height:1.7}#demo-bar button{min-height:0;padding:2px 10px;margin-inline-start:8px;font-size:12px}#dchips{max-width:560px;margin:10px auto;text-align:center;font-size:13px;line-height:2}#dchips button{margin:3px;min-height:0;padding:6px 12px;font-size:13px}";document.head.appendChild(css);
addEventListener("DOMContentLoaded",()=>{
 const bar=document.createElement("div");bar.id="demo-bar";bar.innerHTML='<b>DEMO</b> — sample data only, saved in this browser · <b>نسخة تجريبية</b> — بيانات وهمية تُحفظ في هذا المتصفح فقط <button class="alt" id="demo-reset">Reset | إعادة ضبط</button>';document.body.insertBefore(bar,document.body.firstChild);
 document.getElementById("demo-reset").onclick=()=>{if(!confirm("Reset all demo data? | إعادة ضبط كل البيانات التجريبية؟"))return;Object.keys(localStorage).filter(k=>k.startsWith("sel_demo")).forEach(k=>localStorage.removeItem(k));location.reload()};
 const app=document.getElementById("app");
 const chips=()=>{const go=document.getElementById("go");if(!go||document.getElementById("dchips"))return;
  const d=document.createElement("div");d.id="dchips";d.innerHTML='Try it as | جرّبي كـ:<br>'+[["admin","Admin | الإدارة"],["teacher","Teacher | المعلمة"],["supervisor","Supervisor | المشرفة"],["student1","Student | طالبة"]].map(([u,l])=>'<button class="alt" data-du="'+u+'">'+l+'</button>').join("")+'<br><span class="note">password | كلمة المرور: <b>'+PW+'</b> · student1 … student6</span>';
  go.closest(".card").after(d);d.querySelectorAll("[data-du]").forEach(b=>b.onclick=()=>{document.getElementById("u").value=b.dataset.du;document.getElementById("p").value=PW;go.click()})};
 chips();new MutationObserver(chips).observe(app,{childList:true,subtree:true});
});
})();
