const PROGRAM=[
 {id:"upperA",day:"LUNDI",name:"Haut du corps A",desc:"Pectoraux · Dos · Épaules · Bras",ex:[["Chest press",3,12],["Tirage vertical",3,12],["Rowing poitrine appuyée",3,12],["Élévations latérales assises",2,15],["Triceps poulie",2,12],["Curl biceps assis",2,12]]},
 {id:"legsA",day:"MARDI",name:"Jambes A",desc:"Quadriceps · Ischios · Fessiers",ex:[["Presse à cuisses",3,12],["Leg curl assis",3,12],["Leg extension",3,12],["Hip thrust machine",2,12],["Mollets assis",2,15]]},
 {id:"upperB",day:"JEUDI",name:"Haut du corps B",desc:"Dos · Pectoraux · Épaules · Bras",ex:[["Développé incliné machine",3,12],["Tirage vertical prise neutre",3,12],["Pec deck inversé",3,15],["Élévations latérales assises",2,15],["Curl biceps assis",2,12],["Triceps corde",2,12]]},
 {id:"legsB",day:"SAMEDI",name:"Jambes B + gainage",desc:"Fessiers · Stabilité · Chaîne postérieure",ex:[["Leg curl assis",3,12],["Glute bridge machine",3,12],["Presse légère",2,15],["Abduction machine",2,15],["Bird dog",2,8],["Dead bug",2,8]]},
 {id:"fullBody",day:"AU CHOIX",name:"Full body débutant",desc:"Tout le corps · reprise progressive",ex:[["Chest press",3,12],["Tirage vertical",3,12],["Presse à cuisses",3,12],["Leg curl assis",2,12],["Élévations latérales assises",2,15],["Dead bug",2,8]]},
 {id:"fullBodyExpress",day:"AU CHOIX",name:"Full body express",desc:"Séance complète · 35 à 40 min",ex:[["Presse à cuisses",3,10],["Développé incliné machine",3,10],["Rowing poitrine appuyée",3,12],["Hip thrust machine",2,12],["Triceps poulie",2,12]]},
 {id:"upperLight",day:"AU CHOIX",name:"Haut du corps léger",desc:"Machines guidées · contrôle du mouvement",ex:[["Chest press",2,15],["Tirage vertical prise neutre",2,15],["Pec deck inversé",2,15],["Curl biceps assis",2,15],["Triceps corde",2,15]]},
 {id:"cardioCore",day:"AU CHOIX",name:"Cardio + gainage",desc:"Endurance douce · stabilité",ex:[["Marche inclinée",1,15],["Bird dog",2,8],["Dead bug",2,8],["Planche inclinée",3,20]]},
 {id:"lowerLight",day:"AU CHOIX",name:"Bas du corps léger",desc:"Jambes et fessiers · sans charge lombaire lourde",ex:[["Presse légère",3,15],["Leg curl assis",3,12],["Leg extension",2,15],["Abduction machine",2,15],["Mollets assis",2,15]]}
];
const KEY="gymtracker_v1";
let data=load(),active=null,startTime=null,tick=null,restInterval=null,restLeft=0;
const DRAFT_KEY="gymtracker_active_draft_v1";
function saveDraft(){
 if(!active)return true;
 try{
  localStorage.setItem(DRAFT_KEY,JSON.stringify({active,startTime,updatedAt:Date.now()}));
  return true;
 }catch(e){toast("Impossible de sauvegarder la séance sur cet appareil");return false}
}
function clearDraft(){try{localStorage.removeItem(DRAFT_KEY)}catch(e){}}
function restoreDraft(){
 try{
  const raw=localStorage.getItem(DRAFT_KEY);if(!raw)return false;
  const draft=JSON.parse(raw);
  if(!draft||!draft.active||!Array.isArray(draft.active.exercises))return false;
  active=draft.active;startTime=Number(draft.startTime)||Date.now();
  const builder=document.getElementById("freeBuilder");if(builder){builder.hidden=!active.free;if(active.free)populateFreeChoices()}
  document.getElementById("workoutTitle").textContent=active.name||"Séance en cours";
  document.getElementById("workoutSubtitle").textContent="Séance récupérée automatiquement · tes séries sont sauvegardées";
  renderWorkout();go("workout");startTimer();
  toast("Séance en cours restaurée");
  return true;
 }catch(e){return false}
}
function startTimer(){
 clearInterval(tick);
 const update=()=>{const s=Math.max(0,Math.floor((Date.now()-startTime)/1000));const el=document.getElementById("timer");if(el)el.textContent=String(Math.floor(s/60)).padStart(2,"0")+":"+String(s%60).padStart(2,"0")};
 update();tick=setInterval(update,1000);
}
window.addEventListener("pagehide",saveDraft);
document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="hidden")saveDraft()});
function esc(s){return String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function load(){try{let d=JSON.parse(localStorage.getItem(KEY))||{};return {...d,sessions:d.sessions||[],weights:d.weights||[],waists:d.waists||[],goalWeight:d.goalWeight||null}}catch{return{sessions:[],weights:[],waists:[],goalWeight:null}}}
function save(){
 try{localStorage.setItem(KEY,JSON.stringify(data));renderDashboard();renderProgress();return true}
 catch(e){toast("Enregistrement impossible : espace de stockage indisponible");return false}
}
function toast(s){let t=document.getElementById("toast");t.textContent=s;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),2200)}
function go(id){document.querySelectorAll(".view").forEach(v=>v.classList.toggle("active",v.id===id));document.querySelectorAll(".tab").forEach(b=>b.classList.toggle("active",b.dataset.tab===id));if(id==="progress")renderProgress();if(id==="dashboard")renderDashboard();window.scrollTo(0,0)}
document.querySelectorAll("[data-tab]").forEach(b=>b.onclick=()=>go(b.dataset.tab));
document.querySelectorAll("[data-go]").forEach(b=>b.onclick=()=>go(b.dataset.go));
function renderDashboard(){
 document.getElementById("totalSessions").textContent=data.sessions.length;
 let w=data.weights.at(-1);document.getElementById("currentWeight").textContent=w?Number(w.kg).toFixed(1):"—";renderGoal();
 let volume=data.sessions.reduce((a,s)=>a+s.exercises.reduce((b,e)=>b+e.sets.filter(x=>x.done).reduce((c,x)=>c+(+x.kg||0)*(+x.reps||0),0),0),0);
 document.getElementById("totalVolume").textContent=Math.round(volume).toLocaleString("fr-FR");
 document.getElementById("programCards").innerHTML="<button class=\"program-card free-session-card\" data-start=\"free\"><span class=\"day\">À LA CARTE</span><span class=\"arrow\">＋</span><b>Entraînement libre</b><small>Compose ta séance : musculation, cardio ou les deux</small></button>"+PROGRAM.map(p=>`<button class="program-card" data-start="${p.id}"><span class="day">${p.day}</span><span class="arrow">↗</span><b>${p.name}</b><small>${p.desc}</small></button>`).join("");
 document.querySelectorAll("[data-start]").forEach(b=>b.onclick=()=>startWorkout(b.dataset.start));
 drawChart(document.getElementById("weightChart"),data.weights);
 let delta=document.getElementById("weightDelta");if(data.weights.length>1){let d=data.weights.at(-1).kg-data.weights[0].kg;delta.textContent=(d>0?"+":"")+d.toFixed(1)+" kg depuis le début"}else delta.textContent="Ajoute tes mesures";
}
function startWorkout(id){
 if(active&&!confirm("Une séance est déjà en cours. L’abandonner et démarrer une nouvelle séance ?"))return;
 if(active){clearDraft();clearInterval(tick);clearInterval(restInterval);active=null;startTime=null}
 let p=PROGRAM.find(x=>x.id===id);
 if(id==="free"){active={id:"free",name:"Entraînement libre",free:true,exercises:[]};}
 else{if(!p)return;active={id:p.id,name:p.name,exercises:p.ex.map(e=>({type:"strength",name:e[0],targetSets:e[1],targetReps:e[2],sets:Array.from({length:e[1]},()=>({kg:"",reps:String(e[2]),done:false}))}))};}
 startTime=Date.now();document.getElementById("workoutTitle").textContent=active.name;document.getElementById("workoutSubtitle").textContent=active.free?"Compose ta séance en ajoutant musculation et cardio.":p.desc;
 document.getElementById("freeBuilder").hidden=!active.free;if(active.free)populateFreeChoices();
 saveDraft();renderWorkout();go("workout");startTimer();
}
const EXERCISE_IMAGES={
 "Chest press":"Machine_Bench_Press","Tirage vertical":"Full_Range-Of-Motion_Lat_Pulldown","Tirage vertical prise neutre":"Full_Range-Of-Motion_Lat_Pulldown",
 "Rowing poitrine appuyée":"Bent_Over_Two-Dumbbell_Row","Élévations latérales assises":"Cable_Seated_Lateral_Raise","Triceps poulie":"Low_Cable_Triceps_Extension","Triceps corde":"Cable_Rope_Overhead_Triceps_Extension",
 "Curl biceps assis":"Incline_Inner_Biceps_Curl","Presse à cuisses":"Leg_Press","Presse légère":"Leg_Press","Leg curl assis":"Lying_Leg_Curls","Leg extension":"Leg_Extensions",
 "Hip thrust machine":"Barbell_Hip_Thrust","Glute bridge machine":"Barbell_Hip_Thrust","Mollets assis":"Barbell_Seated_Calf_Raise",
 "Développé incliné machine":"Hammer_Grip_Incline_DB_Bench_Press","Pec deck inversé":"Bent_Over_Dumbbell_Rear_Delt_Raise_With_Head_On_Bench",
 "Bird dog":"Dead_Bug","Dead bug":"Dead_Bug","Marche inclinée":"Jogging_Treadmill"
};
function exerciseVisual(name){
 const n=name.toLowerCase();let group="MUSCULATION",symbol="🏋️",detail="Mouvement contrôlé";
 if(/bird dog|dead bug|planche/.test(n)){group="GAINAGE";symbol="🧘";detail="Stabilité du tronc";}
 else if(/presse|leg|mollet|abduction|hip thrust|glute|ischio|quadriceps|fessier/.test(n)){group="JAMBES & FESSIERS";symbol="🦵";detail="Bas du corps";}
 else if(/tirage|rowing/.test(n)){group="DOS";symbol="💪";detail="Tirage avec contrôle";}
 else if(/chest|développé|pec/.test(n)){group="PECTORAUX";symbol="🏋️";detail="Poussée guidée";}
 else if(/curl|triceps|élévations/.test(n)){group="BRAS & ÉPAULES";symbol="💪";detail="Isolation musculaire";}
 const folder=EXERCISE_IMAGES[name],image=folder?'https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/'+folder+'/0.jpg':'';
 return '<div class="exercise-visual">'+(image?'<img loading="lazy" src="'+image+'" alt="Démonstration de '+esc(name)+'" onerror="this.style.display=\'none\'">':'<span class="visual-symbol">'+symbol+'</span>')+'<div class="visual-caption"><b>'+group+'</b><small>'+detail+'</small></div></div>';
}
function renderWorkout(){
 document.getElementById("exerciseCount").textContent=active.exercises.length;
 document.getElementById("exerciseList").innerHTML=active.exercises.map((e,i)=>{
  const cardio=e.type==="cardio",s=e.sets[0];let fields="";
  if(cardio)fields='<div class="set-head"><span>ACTIVITÉ</span><span>DURÉE (MIN)</span><span>DISTANCE (KM)</span><span>OK</span></div><div class="set-row cardio-row"><span>1</span><input aria-label="Durée en minutes" type="number" min="0" step="1" placeholder="min" value="'+(s.minutes||"")+'" data-e="'+i+'" data-s="0" data-k="minutes"><input aria-label="Distance en kilomètres" type="number" min="0" step="0.1" placeholder="km" value="'+(s.km||"")+'" data-e="'+i+'" data-s="0" data-k="km"><button class="check '+(s.done?"done":"")+'" data-check-e="'+i+'" data-check-s="0">'+(s.done?"✓":"○")+'</button></div>';
  else fields='<div class="target">'+e.sets.length+' séries · objectif '+e.targetReps+' répétitions</div><div class="set-controls"><button type="button" class="secondary small" data-add-set="'+i+'">＋ Ajouter une série</button><button type="button" class="secondary small" data-remove-set="'+i+'" '+(e.sets.length<=1?"disabled":"")+ '>− Retirer une série</button></div><div class="set-head"><span>SÉRIE</span><span>CHARGE (KG)</span><span>REPS</span><span>OK</span></div>'+e.sets.map((x,j)=>'<div class="set-row"><span>'+(j+1)+'</span><input aria-label="Charge en kg" type="number" min="0" step="0.5" placeholder="kg" value="'+x.kg+'" data-e="'+i+'" data-s="'+j+'" data-k="kg"><input aria-label="Répétitions" type="number" min="0" step="1" value="'+x.reps+'" data-e="'+i+'" data-s="'+j+'" data-k="reps"><button class="check '+(x.done?"done":"")+'" data-check-e="'+i+'" data-check-s="'+j+'">'+(x.done?"✓":"○")+'</button></div>').join("");
  return '<article class="exercise"><h3>'+(i+1)+'. '+esc(e.name)+'</h3>'+exerciseVisual(e.name)+fields+(cardio?"":'<div class="rest-row"><small>Récupération conseillée : 90 sec</small><button class="rest-btn" data-rest="90">▶ Démarrer 1:30</button></div>')+'</article>';
 }).join("")||'<div class="panel"><p class="hint">Ta séance est vide. Ajoute un exercice de musculation ou une activité cardio ci-dessus.</p></div>';
 document.querySelectorAll("[data-k]").forEach(inp=>{const update=()=>{let s=active.exercises[+inp.dataset.e].sets[+inp.dataset.s];s[inp.dataset.k]=inp.value;saveDraft()};inp.addEventListener("input",update);inp.addEventListener("change",update)});
 document.querySelectorAll("[data-check-e]").forEach(b=>b.onclick=()=>{let s=active.exercises[+b.dataset.checkE].sets[+b.dataset.checkS];s.done=!s.done;saveDraft();renderWorkout()});
 document.querySelectorAll("[data-add-set]").forEach(b=>b.onclick=()=>{const e=active.exercises[+b.dataset.addSet];e.sets.push({kg:"",reps:String(e.targetReps||12),done:false});e.targetSets=e.sets.length;saveDraft();renderWorkout()});document.querySelectorAll("[data-remove-set]").forEach(b=>b.onclick=()=>{const e=active.exercises[+b.dataset.removeSet];if(e.sets.length>1){e.sets.pop();e.targetSets=e.sets.length;saveDraft();renderWorkout()}});document.querySelectorAll("[data-rest]").forEach(b=>b.onclick=()=>startRest(+b.dataset.rest,b));updateDone();
}
const FREE_CHOICES={strength:[
"Pectoraux — Chest press","Pectoraux — Développé couché haltères","Pectoraux — Développé incliné haltères","Pectoraux — Développé décliné haltères","Pectoraux — Développé incliné machine","Pectoraux — Développé couché barre","Pectoraux — Écartés poulie vis-à-vis","Pectoraux — Écartés poulie haute vers basse","Pectoraux — Écartés poulie basse vers haute","Pectoraux — Écartés haltères","Pectoraux — Pec deck / butterfly","Pectoraux — Pompes","Pectoraux — Dips assistés",
"Dos — Tirage vertical devant","Dos — Tirage vertical prise neutre","Dos — Tirage horizontal poulie","Dos — Rowing poitrine appuyée","Dos — Rowing haltère un bras","Dos — Rowing barre","Dos — Pull-over poulie","Dos — Tractions assistées",
"Épaules — Développé épaules haltères","Épaules — Développé militaire machine","Épaules — Élévations latérales haltères","Épaules — Élévations latérales poulie","Épaules — Oiseau haltères","Épaules — Face pull",
"Biceps — Curl haltères","Biceps — Curl incliné haltères","Biceps — Curl marteau","Biceps — Curl pupitre","Biceps — Curl poulie",
"Triceps — Extension poulie corde","Triceps — Extension poulie barre","Triceps — Extension au-dessus de la tête à la poulie","Triceps — Barre au front","Triceps — Dips assistés",
"Jambes — Presse à cuisses","Jambes — Squat guidé","Jambes — Leg extension","Jambes — Leg curl assis","Jambes — Leg curl couché","Jambes — Fentes haltères","Jambes — Hip thrust machine","Jambes — Mollets assis","Jambes — Mollets debout",
"Abdominaux — Crunch machine","Abdominaux — Crunch poulie","Abdominaux — Relevés de genoux","Abdominaux — Gainage","Abdominaux — Dead bug","Autre exercice"
],cardio:["Tapis de course","Marche inclinée","Course extérieure","Marche extérieure","Vélo","Vélo elliptique","Rameur","Escalier / Stairmaster","Natation","Autre activité cardio"]};
function populateFreeChoices(){const type=document.getElementById("freeExerciseType").value,select=document.getElementById("freeExerciseChoice");select.innerHTML=FREE_CHOICES[type].map(n=>'<option value="'+n+'">'+n+'</option>').join("")}
document.getElementById("freeExerciseType").onchange=populateFreeChoices;
document.getElementById("freeAddExercise").onclick=()=>{
 if(!active||!active.free)return;
 const type=document.getElementById("freeExerciseType").value,choice=document.getElementById("freeExerciseChoice").value,custom=document.getElementById("freeExerciseName").value.trim(),name=custom||choice;
 if(!name){toast("Choisis un exercice");return}
 if(type==="cardio")active.exercises.push({type:"cardio",name,targetSets:1,targetReps:0,sets:[{minutes:"",km:"",done:false}]});
 else active.exercises.push({type:"strength",name,targetSets:4,targetReps:12,sets:Array.from({length:4},()=>({kg:"",reps:"12",done:false}))});
 document.getElementById("freeExerciseName").value="";saveDraft();renderWorkout();toast(name+" ajouté");
};
function updateDone(){let n=active.exercises.reduce((a,e)=>a+e.sets.filter(s=>s.done).length,0);document.getElementById("setsDone").textContent=n}
let activeRestButton=null;
function startRest(sec,button){
 clearInterval(restInterval);activeRestButton=button;restLeft=sec;
 const update=()=>{if(!activeRestButton)return;const m=String(Math.floor(restLeft/60)).padStart(2,"0"),s=String(restLeft%60).padStart(2,"0");activeRestButton.textContent="⏱ "+m+":"+s};
 update();
 restInterval=setInterval(()=>{restLeft--;update();if(restLeft<=0){clearInterval(restInterval);activeRestButton.textContent="▶ Démarrer 1:30";activeRestButton=null;toast("Récupération terminée !");if(navigator.vibrate)navigator.vibrate(180)}},1000);
}
document.getElementById("finishWorkout").onclick=()=>{
 if(!active)return;
 const allSets=active.exercises.reduce((a,e)=>a+e.sets.length,0);
 const doneSets=active.exercises.reduce((a,e)=>a+e.sets.filter(s=>s.done).length,0);
 const missing=allSets-doneSets;
 if(doneSets===0){toast("Valide au moins une série avant d'enregistrer");return}
 const question=missing>0
  ? "Il reste "+missing+" série(s) non validée(s) sur "+allSets+".\n\nVeux-tu quand même terminer et enregistrer la séance ?\n\nOK : enregistrer quand même\nAnnuler : revenir à la séance pour compléter les séries."
  : "Toutes les séries sont validées ("+doneSets+"/"+allSets+").\n\nConfirmer l'enregistrement définitif de cette séance ?";
 if(!window.confirm(question))return;
 const session={id:"session_"+Date.now(),date:new Date().toISOString(),name:active.name,duration:Math.round((Date.now()-startTime)/60000),exercises:active.exercises.map(e=>({...e,sets:e.sets.map(s=>({...s}))}))};
 data.sessions.push(session);
 if(!save()){data.sessions.pop();saveDraft();return}
 clearDraft();active=null;startTime=null;clearInterval(tick);clearInterval(restInterval);
 toast("Séance enregistrée et vérifiée !");go("progress");
};
document.getElementById("cancelWorkout").onclick=()=>{if(confirm("Abandonner cette séance et supprimer son brouillon ?")){clearDraft();active=null;startTime=null;clearInterval(tick);clearInterval(restInterval);go("dashboard")}};
document.getElementById("saveWeight").onclick=()=>{
 const v=Number(document.getElementById("bodyWeight").value);if(!v||v<1||v>400){toast("Entre un poids valide");return}
 const fields={bodyFat:[1,70],muscleMass:[1,200],bodyWater:[1,100],boneMass:[0.1,20],visceralFat:[1,60],leanMass:[1,250]},record={date:new Date().toISOString(),kg:v};
 for(const [id,range] of Object.entries(fields)){const raw=document.getElementById(id).value.trim();if(raw==="")continue;const n=Number(raw);if(!Number.isFinite(n)||n<range[0]||n>range[1]){toast("Valeur incorrecte pour "+id);return}record[id]=n}
 data.weights.push(record);data.weights.sort((a,b)=>a.date.localeCompare(b.date));if(!save())return;
 ["bodyWeight",...Object.keys(fields)].forEach(id=>document.getElementById(id).value="");renderProgress();renderDashboard();toast("Pesée et composition corporelle enregistrées")
};
document.getElementById("addWeightBtn").onclick=()=>{go("settings");document.getElementById("bodyWeight").focus()};
function drawChart(canvas,items,key="kg",unit="kg"){
 if(!canvas)return;
 const valid=items.filter(x=>x[key]!=null&&Number.isFinite(Number(x[key])));
 const dpr=window.devicePixelRatio||1,w=canvas.clientWidth||300;
 const h=Number(canvas.dataset.logicalHeight||canvas.getAttribute("height"))||135;
 canvas.dataset.logicalHeight=String(h);
 canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
 const c=canvas.getContext("2d");c.scale(dpr,dpr);c.clearRect(0,0,w,h);
 if(!valid.length){c.fillStyle="#806a72";c.font="12px sans-serif";c.fillText("Ajoute plusieurs mesures pour voir l'évolution.",8,30);return}
 const vals=valid.map(x=>Number(x[key]));
 let min=Math.min(...vals),max=Math.max(...vals);const spread=max-min||Math.max(Math.abs(max)*.08,1);min-=spread*.18;max+=spread*.18;
 const pad=25,plotH=h-2*pad,plotW=w-2*pad;
 const pts=vals.map((v,i)=>({x:pad+plotW*(valid.length===1?.5:i/(valid.length-1)),y:h-pad-(v-min)/(max-min)*plotH}));
 c.strokeStyle="rgba(190,145,163,0.22)";c.lineWidth=1;
 for(let i=0;i<4;i++){const y=pad+i*plotH/3;c.beginPath();c.moveTo(pad,y);c.lineTo(w-pad,y);c.stroke()}
 c.strokeStyle="#b34a68";c.lineWidth=2.5;c.beginPath();pts.forEach((p,i)=>i?c.lineTo(p.x,p.y):c.moveTo(p.x,p.y));c.stroke();
 pts.forEach((p,i)=>{c.fillStyle="#b34a68";c.beginPath();c.arc(p.x,p.y,4,0,Math.PI*2);c.fill();if(i===pts.length-1){c.fillStyle="#f4eef0";c.font="bold 11px sans-serif";const label=vals[i].toFixed(1)+" "+unit;c.fillText(label,Math.max(4,Math.min(p.x+7,w-c.measureText(label).width-4)),p.y-9)}});
 c.fillStyle="#806a72";c.font="9px sans-serif";
 const first=new Date(valid[0].date).toLocaleDateString("fr-FR",{day:"2-digit",month:"2-digit"}),last=new Date(valid.at(-1).date).toLocaleDateString("fr-FR",{day:"2-digit",month:"2-digit"});
 c.fillText(first,pad,h-5);if(valid.length>1)c.fillText(last,Math.max(pad,w-pad-c.measureText(last).width),h-5);
}
function drawCompositionChart(){
 const select=document.getElementById("compositionMetric");if(!select)return;
 const config={bodyFat:{label:"Masse graisseuse",unit:"%"},muscleMass:{label:"Masse musculaire",unit:"kg"},bodyWater:{label:"Masse hydrique",unit:"%"},boneMass:{label:"Masse osseuse",unit:"kg"},visceralFat:{label:"Graisse viscérale",unit:""},leanMass:{label:"Masse maigre",unit:"kg"}};
 const key=select.value,meta=config[key],items=data.weights.filter(x=>x[key]!=null);
 drawChart(document.getElementById("compositionChart"),items,key,meta.unit);
 const latest=items.at(-1),first=items[0],value=document.getElementById("compositionLatest"),delta=document.getElementById("compositionDelta");
 if(!latest){value.textContent="—";delta.textContent="Renseigne cette valeur lors d’une pesée pour commencer le suivi.";return}
 value.textContent=Number(latest[key]).toFixed(1)+" "+meta.unit;
 if(items.length>1){const change=Number(latest[key])-Number(first[key]);delta.textContent=(change>0?"+":"")+change.toFixed(1)+" "+meta.unit+" depuis la première mesure ("+items.length+" mesures)"}else delta.textContent="Première mesure enregistrée · ajoute une nouvelle pesée pour voir la tendance.";
}
document.getElementById("compositionMetric")?.addEventListener("change",drawCompositionChart);
function editSavedSession(index){
 const original=data.sessions[index];if(!original)return;
 const draft=JSON.parse(JSON.stringify(original));
 const name=prompt("Nom de la séance :",draft.name);if(name===null)return;if(!name.trim()){toast("Le nom ne peut pas être vide");return}draft.name=name.trim();
 const duration=prompt("Durée en minutes :",draft.duration||0);if(duration===null)return;if(duration.trim()!==""&&(!Number.isFinite(Number(duration))||Number(duration)<0)){toast("Durée invalide");return}draft.duration=Number(duration)||0;
 for(let i=0;i<draft.exercises.length;i++){
  const ex=draft.exercises[i];const en=prompt("Exercice "+(i+1)+" — nom :",ex.name);if(en===null)return;if(en.trim())ex.name=en.trim();
  for(let j=0;j<ex.sets.length;j++){const set=ex.sets[j];
   if(ex.type==="cardio"){const mins=prompt(ex.name+" — durée en minutes :",set.minutes||"");if(mins===null)return;set.minutes=mins;const km=prompt(ex.name+" — distance en km :",set.km||"");if(km===null)return;set.km=km;}
   else{const kg=prompt(ex.name+" — série "+(j+1)+" — charge en kg :",set.kg||"");if(kg===null)return;set.kg=kg;const reps=prompt(ex.name+" — série "+(j+1)+" — répétitions :",set.reps||"");if(reps===null)return;set.reps=reps;}
   const valid=confirm("Élément terminé / série validée ?\nOK = oui, Annuler = non");set.done=valid;
  }
 }
 data.sessions[index]=draft;if(!save()){data.sessions[index]=original;return}toast("Séance modifiée et enregistrée");
}
document.getElementById("sessionHistory").addEventListener("click",e=>{
 const del=e.target.closest("[data-delete-session]");
 if(del){e.preventDefault();const index=Number(del.dataset.deleteSession);if(confirm("Supprimer définitivement cette séance ?")){data.sessions.splice(index,1);save();toast("Séance supprimée")}return}
 const b=e.target.closest("[data-edit-session]");if(b){e.preventDefault();editSavedSession(Number(b.dataset.editSession))}
});
let showAllWeightHistory=false;
function renderWeightHistory(){
 const el=document.getElementById("weightHistory");if(!el)return;
 const items=data.weights.slice().reverse();
 const visible=showAllWeightHistory?items:items.slice(0,3);
 el.innerHTML=visible.map(w=>{
  const details=[w.bodyFat!=null?"Graisse "+w.bodyFat+" %":"",w.muscleMass!=null?"Muscles "+w.muscleMass+" kg":"",w.bodyWater!=null?"Eau "+w.bodyWater+" %":"",w.boneMass!=null?"Os "+w.boneMass+" kg":"",w.visceralFat!=null?"Viscérale "+w.visceralFat:"",w.leanMass!=null?"Masse maigre "+w.leanMass+" kg":""].filter(Boolean);
  return '<div class="history-item"><div>'+new Date(w.date).toLocaleDateString("fr-FR",{day:"2-digit",month:"short",year:"numeric"})+'<small>'+(details.join(" · ")||"Composition non renseignée")+'</small></div><strong>'+(+w.kg).toFixed(1)+' kg</strong></div>';
 }).join("")||'<p class="hint">Aucune mesure enregistrée.</p>';
 if(items.length>3)el.insertAdjacentHTML("beforeend",'<button type="button" class="history-toggle" id="weightHistoryToggle">'+(showAllWeightHistory?'Réduire l’historique':'Voir tout l’historique ('+items.length+')')+'</button>');
 const toggle=document.getElementById("weightHistoryToggle");
 if(toggle)toggle.onclick=()=>{showAllWeightHistory=!showAllWeightHistory;renderWeightHistory()};
}
function renderProgress(){
 drawChart(document.getElementById("progressChart"),data.weights);drawChart(document.getElementById("waistChart"),data.waists,"kg","cm");drawCompositionChart();renderWaists();renderExerciseProgress();renderPhotos();
 renderWeightHistory();
 document.getElementById("sessionHistory").innerHTML=data.sessions.slice().reverse().map((s,idx)=>{
 const done=s.exercises.flatMap(e=>e.sets.filter(x=>x.done).map(x=>({...x,exercise:e.name})));
 const volume=done.reduce((a,x)=>a+(Number(x.kg)||0)*(Number(x.reps)||0),0);
 const max=done.reduce((a,x)=>Math.max(a,Number(x.kg)||0),0);
 return '<details class="session-detail"><summary><div><b>'+esc(s.name)+'</b><small>'+new Date(s.date).toLocaleDateString("fr-FR")+' · '+(s.duration||0)+' min · '+done.length+' séries</small></div><strong>'+Math.round(volume).toLocaleString("fr-FR")+' kg</strong></summary><button type="button" class="primary edit-session-btn" data-edit-session="'+(data.sessions.length-1-idx)+'">✎ Modifier cette séance</button><button type="button" class="danger delete-session-btn" data-delete-session="'+(data.sessions.length-1-idx)+'">Supprimer cette séance</button><div class="session-metrics"><span><small>Volume total</small><b>'+Math.round(volume).toLocaleString("fr-FR")+' kg</b></span><span><small>Charge max</small><b>'+max+' kg</b></span><span><small>Exercices</small><b>'+s.exercises.length+'</b></span><span><small>Séries validées</small><b>'+done.length+'</b></span></div>'+s.exercises.map(e=>{const sets=e.sets.filter(x=>x.done);return '<div class="session-exercise"><b>'+esc(e.name)+'</b><small>'+(sets.length?e.type==='cardio'?sets.map(x=>(x.minutes||0)+' min · '+(x.km||0)+' km').join(' · '):sets.map(x=>(x.kg||0)+' kg × '+(x.reps||0)+' reps').join(' · '):'Aucune série validée')+'</small></div>'}).join("")+'</details>';
}).join("")||'<p class="hint">Tes séances terminées apparaîtront ici.</p>';
 let best={};data.sessions.forEach(s=>s.exercises.forEach(e=>e.sets.filter(x=>x.done).forEach(x=>{let k=+x.kg||0;if(k>(best[e.name]||0))best[e.name]=k})));
 document.getElementById("records").innerHTML=Object.entries(best).map(([n,k])=>{let reps=[];data.sessions.forEach(s=>s.exercises.filter(e=>e.name===n).forEach(e=>e.sets.filter(x=>x.done&&Number(x.kg)===k).forEach(x=>reps.push(Number(x.reps)||0))));return `<div class="history-item"><div>${esc(n)}<small>Meilleure répétition à cette charge : ${Math.max(0,...reps)} reps</small></div><strong>${k} kg</strong></div>`}).join("")||'<p class="hint">Valide des séries avec une charge pour créer tes records.</p>';
}
document.getElementById("exportData").onclick=async()=>{try{const payload={...data,photos:await getAllPhotos()};const blob=new Blob([JSON.stringify(payload,null,2)],{type:"application/json"}),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="gymtracker-sauvegarde.json";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);toast("Export prêt, photos incluses")}catch(e){toast("Export impossible : photos indisponibles")}};
document.getElementById("importData").onchange=async e=>{try{let f=e.target.files[0];if(!f)return;let obj=JSON.parse(await f.text());if(!Array.isArray(obj.sessions)||!Array.isArray(obj.weights))throw Error();obj.waists=Array.isArray(obj.waists)?obj.waists:[];obj.goalWeight=obj.goalWeight??null;const photos=Array.isArray(obj.photos)?obj.photos:null;delete obj.photos;if(!confirm("Importer cette sauvegarde et remplacer les données actuelles ?"))return;const previous=data;data=obj;if(!save()){data=previous;throw Error("Enregistrement impossible")}if(photos)await replaceAllPhotos(photos);renderPhotos();toast(photos?"Données et photos importées":"Données importées")}catch{toast("Fichier de sauvegarde invalide ou import impossible")}finally{e.target.value=""}};
document.getElementById("resetData").onclick=async()=>{if(confirm("Effacer définitivement toutes tes données GymTracker sur cet appareil, y compris les photos ?")){data={sessions:[],weights:[],waists:[],goalWeight:null};if(!save())return;try{await replaceAllPhotos([]);renderPhotos();toast("Données et photos effacées")}catch{toast("Données effacées, mais suppression des photos impossible")}}};
let deferredPrompt;window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();deferredPrompt=e;document.getElementById("installBtn").hidden=false});
document.getElementById("installBtn").onclick=async()=>{if(deferredPrompt){deferredPrompt.prompt();deferredPrompt=null}else toast('Sur iPhone : Safari > Partager > Sur l’écran d’accueil')};
let gymTrackerRegistration=null,applyUpdateOnControllerChange=false;
async function checkForAppUpdate(){
 const btn=document.getElementById("checkUpdateBtn"),status=document.getElementById("updateStatus");
 if(btn){btn.disabled=true;btn.textContent="Recherche…"}
 if(status)status.textContent="Recherche de la dernière version…";
 try{
  if(!("serviceWorker"in navigator))throw new Error("Les mises à jour automatiques ne sont pas disponibles dans ce navigateur.");
  gymTrackerRegistration=gymTrackerRegistration||await navigator.serviceWorker.getRegistration("./");
  if(!gymTrackerRegistration)gymTrackerRegistration=await navigator.serviceWorker.register("./sw.js");
  await gymTrackerRegistration.update();
  if(gymTrackerRegistration.waiting){
   if(confirm("Une nouvelle version de GymTracker est disponible. L’installer maintenant ? Tes séances enregistrées seront conservées.")){
    applyUpdateOnControllerChange=true;gymTrackerRegistration.waiting.postMessage({type:"SKIP_WAITING"});
    if(status)status.textContent="Installation de la mise à jour…";
   }else if(status)status.textContent="Mise à jour reportée. Tes données n’ont pas été modifiées.";
  }else if(gymTrackerRegistration.installing){
   if(status)status.textContent="Mise à jour détectée : installation en cours. Réessaie dans quelques instants.";
   const worker=gymTrackerRegistration.installing;
   worker.addEventListener("statechange",()=>{
    if(worker.state==="installed"&&gymTrackerRegistration.waiting&&confirm("La nouvelle version est prête. L’installer maintenant ?")){
     applyUpdateOnControllerChange=true;gymTrackerRegistration.waiting.postMessage({type:"SKIP_WAITING"});
    }
   });
  }else{
   if(status)status.textContent="GymTracker est déjà à jour.";
   toast("GymTracker est déjà à jour");
  }
 }catch(e){if(status)status.textContent=e.message||"Impossible de vérifier la mise à jour.";toast("Vérification impossible")}
 finally{if(btn){btn.disabled=false;btn.textContent="Vérifier les mises à jour"}}
}
const updateButton=document.getElementById("checkUpdateBtn");if(updateButton)updateButton.onclick=checkForAppUpdate;
if("serviceWorker"in navigator){
 navigator.serviceWorker.addEventListener("controllerchange",()=>{
  if(applyUpdateOnControllerChange){applyUpdateOnControllerChange=false;window.location.reload()}
 });
 window.addEventListener("load",async()=>{try{gymTrackerRegistration=await navigator.serviceWorker.register("./sw.js")}catch(e){}});
}
// --- Évolution V2 : objectifs, mensurations, charges et photos ---
function renderGoal(){
 const first=data.weights[0],last=data.weights.at(-1),goal=Number(data.goalWeight);
 document.getElementById("startWeight").textContent=first?Number(first.kg).toFixed(1)+" kg":"—";
 document.getElementById("goalCurrent").textContent=last?Number(last.kg).toFixed(1)+" kg":"—";
 document.getElementById("targetWeight").textContent=goal?goal.toFixed(1)+" kg":"—";
 const badge=document.getElementById("goalPercent"),bar=document.getElementById("goalBar"),msg=document.getElementById("goalMessage");
 if(!goal||!first||!last){badge.textContent="À définir";bar.style.width="0%";msg.textContent="Ajoute ton poids de départ et définis ton objectif dans Réglages.";return}
 const total=Number(first.kg)-goal,done=Number(first.kg)-Number(last.kg),pct=total>0?Math.max(0,Math.min(100,done/total*100)):0;
 badge.textContent=Math.round(pct)+" %";bar.style.width=pct+"%";
 msg.textContent=total>0?(done>=total?"Objectif atteint !":(done>=0?done.toFixed(1)+" kg perdus · encore "+(Number(last.kg)-goal).toFixed(1)+" kg à parcourir":Math.abs(done).toFixed(1)+" kg au-dessus du poids de départ")):"Objectif à vérifier : le poids cible doit être inférieur au poids de départ.";
}
document.getElementById("saveGoal").onclick=()=>{let v=Number(document.getElementById("goalWeight").value);if(!v||v<1||v>400){toast("Entre un objectif valide");return}data.goalWeight=v;save();toast("Objectif enregistré")};
document.getElementById("saveWaist").onclick=()=>{let v=Number(document.getElementById("waistInput").value);if(!v||v<30||v>250){toast("Entre une mesure valide");return}data.waists.push({date:new Date().toISOString(),kg:v});data.waists.sort((a,b)=>a.date.localeCompare(b.date));save();document.getElementById("waistInput").value="";toast("Tour de taille enregistré")};
document.getElementById("addWaistBtn").onclick=()=>{go("settings");document.getElementById("waistInput").focus()};
function renderWaists(){const el=document.getElementById("waistHistory");if(!el)return;el.innerHTML=data.waists.slice().reverse().map(x=>'<div class="history-item"><div>'+new Date(x.date).toLocaleDateString("fr-FR")+'</div><strong>'+Number(x.kg).toFixed(1)+' cm</strong></div>').join("")||'<p class="hint">Aucune mesure enregistrée.</p>'}
function allExerciseNames(){return [...new Set(data.sessions.flatMap(s=>s.exercises.map(e=>e.name)))].sort()}
function renderExerciseProgress(){const sel=document.getElementById("exerciseSelect");if(!sel)return;const chosen=sel.value,names=allExerciseNames();sel.innerHTML='<option value="">Choisir un exercice</option>'+names.map(n=>'<option value="'+esc(n)+'">'+esc(n)+'</option>').join("");if(names.includes(chosen))sel.value=chosen;drawExercise(chosen||sel.value)}
function drawExercise(name){
 const canvas=document.getElementById("exerciseChart"),hint=document.getElementById("nextLoadHint");if(!canvas)return;
 const points=[];let bestKg=0,bestReps=0,bestSetVolume=0;
 data.sessions.forEach(s=>s.exercises.filter(e=>e.name===name).forEach(e=>{
  const sets=e.sets.filter(x=>x.done&&Number(x.kg)>0);
  if(sets.length){const maxSet=sets.reduce((a,b)=>Number(b.kg)>Number(a.kg)?b:a,sets[0]);points.push({date:s.date,kg:Number(maxSet.kg),sets,targetReps:Number(e.targetReps)||12});sets.forEach(x=>{const kg=Number(x.kg)||0,reps=Number(x.reps)||0;if(kg>bestKg){bestKg=kg;bestReps=reps}bestSetVolume=Math.max(bestSetVolume,kg*reps)})}
 }));
 points.sort((a,b)=>a.date.localeCompare(b.date));drawChart(canvas,points);
 const insight=document.getElementById("exerciseInsights");
 if(!name){hint.textContent="Sélectionne un exercice pour voir ta dernière charge et la prochaine progression.";if(insight)insight.innerHTML="";return}
 if(!points.length){hint.textContent="Pas encore de charge validée pour cet exercice.";if(insight)insight.innerHTML="";return}
 const last=points.at(-1),allTargetsMet=last.sets.length>=2&&last.sets.every(x=>(Number(x.reps)||0)>=last.targetReps);
 const increment=last.kg<20?1:2.5,suggestion=allTargetsMet?Math.round((last.kg+increment)*2)/2:last.kg;
 if(insight)insight.innerHTML='<div class="exercise-insight-grid"><div><small>Dernière charge</small><b>'+last.kg+' kg</b><span>'+new Date(last.date).toLocaleDateString("fr-FR")+'</span></div><div><small>Prochaine séance</small><b>'+suggestion+' kg</b><span>'+(allTargetsMet?"Augmentation proposée":"Charge à consolider")+'</span></div><div><small>Record personnel</small><b>'+bestKg+' kg</b><span>Meilleure charge validée · '+bestReps+' reps</span></div><div><small>Meilleur volume sur une série</small><b>'+Math.round(bestSetVolume)+' kg</b><span>Charge × répétitions</span></div></div>';
 hint.textContent=allTargetsMet?"Toutes les répétitions cibles sont atteintes : essaie la petite hausse proposée si ta technique reste propre.":"Conserve cette charge et cherche à atteindre toutes tes répétitions cibles avant d’augmenter.";
}
document.getElementById("exerciseSelect").onchange=e=>drawExercise(e.target.value);
const photoDBPromise=new Promise((resolve,reject)=>{
 const request=indexedDB.open("GymTrackerPhotos",1);
 request.onupgradeneeded=()=>{if(!request.result.objectStoreNames.contains("photos"))request.result.createObjectStore("photos",{keyPath:"id",autoIncrement:true})};
 request.onsuccess=()=>resolve(request.result);
 request.onerror=()=>reject(request.error||new Error("Ouverture des photos impossible"));
});
function photoStore(mode,fn){
 photoDBPromise.then(db=>{
  const tx=db.transaction("photos",mode),store=tx.objectStore("photos");
  fn(store);
 }).catch(()=>toast("Stockage des photos indisponible"));
}
function getAllPhotos(){
 return photoDBPromise.then(db=>new Promise((resolve,reject)=>{
  const request=db.transaction("photos","readonly").objectStore("photos").getAll();
  request.onsuccess=()=>resolve(request.result||[]);
  request.onerror=()=>reject(request.error);
 }));
}
function replaceAllPhotos(photos){
 return photoDBPromise.then(db=>new Promise((resolve,reject)=>{
  const tx=db.transaction("photos","readwrite"),store=tx.objectStore("photos");
  store.clear();(photos||[]).forEach(photo=>{const copy={...photo};delete copy.id;store.add(copy)});
  tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);
 }));
}
function renderPhotos(){const el=document.getElementById("photoGallery");if(!el)return;photoStore("readonly",store=>{let r=store.getAll();r.onsuccess=()=>{el.innerHTML=r.result.sort((a,b)=>a.date.localeCompare(b.date)).map(p=>'<figure><img src="'+p.url+'" alt="Photo de progression"><figcaption>'+new Date(p.date).toLocaleDateString("fr-FR")+' <button data-photo-del="'+p.id+'" aria-label="Supprimer">×</button></figcaption></figure>').join("")||'<p class="hint">Tes photos de progression apparaîtront ici.</p>';el.querySelectorAll("[data-photo-del]").forEach(b=>b.onclick=()=>{if(confirm("Supprimer cette photo ?"))photoStore("readwrite",s=>{s.delete(Number(b.dataset.photoDel));setTimeout(renderPhotos,100)})})}})}
renderPhotos();
document.getElementById("photoInput").onchange=async e=>{const files=[...e.target.files];for(const file of files){if(!file.type.startsWith("image/"))continue;const url=await new Promise(resolve=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.readAsDataURL(file)});photoStore("readwrite",s=>s.add({date:new Date().toISOString(),url}))}e.target.value="";setTimeout(()=>{renderPhotos();toast("Photos ajoutées")},300)};

// Render only after IndexedDB and every view helper have initialized.
renderDashboard();
renderProgress();
restoreDraft();
