/* Shared game runtime; editor controls are removed from standalone exports. */
function pizzeriaRuntime(p,mode='TITLE',editing=false,mathEntries=[]){
 const root=document.querySelector('#root');
 let stage=mode,order=0,lives=p.gameplay.lives,score=0,bonus=0,combo=0,done=[],task=null,remaining=p.gameplay.seconds,started=false,tick=null,selected=[],sequence=[],receipt=true,recipeOpen=false,music=null,audioContext=null,narrationAudio=null,voiceBusy=false,speechToken=0,effectNodes=new Set(),effectAudio=new Set(),layoutVisible=editing,trayObserver=null,trayFitPending=false,destroyed=false;
 const normalizeSteps=steps=>[...steps].sort((a,b)=>Number(Boolean(p.ingredients.find(i=>i.id===b)?.isBase))-Number(Boolean(p.ingredients.find(i=>i.id===a)?.isBase)));
 const initialOrders=()=>p.orders.map(o=>({...o,steps:normalizeSteps(o.steps),
  message:p.language!=='ru'&&o.message===o.requestPrefix+' «'+o.recipe+'»!'?orderMessage(o,o.recipe):o.message}));
 let orderList;
 const completed=new Set();
 const t=p.ui||gameStrings(p.language,p.dish);
 orderList=initialOrders();
 const multiple=p.recipes?.length>1;
 const locked=id=>multiple&&completed.has(id);
 function recipeTask(i){
  const r=p.recipes?.find(r=>r.id===currentOrder().recipeId);
  return r?.tasks?.find(t=>t.ingredientId===i.id)||p.tasks.find(t=>t.id===i.taskId);
 }
 function orderMessage(o,name){
  const prefix=o.requestPrefix;
  return (!prefix||['Приготовь мне, пожалуйста, пиццу','Приготовь, пожалуйста,'].includes(prefix)?t[29]:prefix)+' «'+name+'»!';
 }
 if(p.language!=='ru'){
  const defaults=['Отличная работа, шеф!','Попробуем ещё раз?','Все заказы готовы. Спасибо за вкусный урок!','Немного практики — и всё получится.'];
  p.screens={...p.screens};
  ['winTitle','loseTitle','winText','loseText'].forEach((key,n)=>{
   if(p.screens[key]===defaults[n]||key==='winText'&&p.screens[key]==='Заказ готов. Спасибо за вкусный урок!')p.screens[key]=t[30+n];
  });
 }
 document.documentElement.dir=['ar','he','fa'].includes(p.language)?'rtl':'ltr';document.documentElement.lang=p.language;
 document.body.style.fontFamily=p.style.font;
 const vars={accent:p.style.accent,card:p.style.card,radius:p.style.radius+'px',buttonBg:p.style.buttonBg||p.style.accent,buttonText:p.style.buttonText||'#ffffff',buttonSize:(p.style.buttonSize||18)+'px',buttonHeight:(p.style.buttonHeight||44)+'px',buttonPadding:(p.style.buttonPadding||20)+'px',buttonGlow:p.style.buttonGlow?'0 0 '+(p.style.glowSize||18)+'px '+(p.style.glowColor||p.style.accent):'none',answerBg:p.style.answerBg||'#fff6df',answerText:p.style.answerText||'#35483e'};
 Object.entries(vars).forEach(([k,v])=>document.documentElement.style.setProperty('--'+k,v));
 const math=new Map(mathEntries);
 function setText(node,text){
  // Only KaTeX output and escaped prose from PizzaMath.prepare enter this map.
  if(math.has(text))node.innerHTML=math.get(text);
  else node.textContent=text;
 }
 const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!==undefined)setText(n,text);if(cls)n.className=cls;return n};
 function post(data){if(editing)parent.postMessage(data,location.origin==='null'?'*':location.origin)}
 function button(text,fn,cls=''){const n=el('button',text,cls);n.onclick=()=>{startAudio();if(!cls.includes('recipe-button')&&!cls.includes('narration-button'))sound('click');fn()};return n}
 function image(src,cls=''){const n=el('img',undefined,cls);n.src=src||'';n.alt='';n.draggable=false;return n}
 function currentOrder(){return orderList[Math.min(order,orderList.length-1)]}
 function geometry(key,fallback){return p.transform[key]||fallback}
 function applyGeometry(n,tr){Object.assign(n.style,{left:tr.x+'%',top:tr.y+'%',width:tr.w+'%',height:tr.h+'%',transform:`rotate(${tr.rotation||0}deg)`,opacity:tr.opacity??1,zIndex:tr.z||2});if(/\b(tray|receipt)\b/.test(n.className))queueTrayFit();}
 function object(src,cls,key,fallback){const box=el('div',undefined,'scene-object '+cls);const tr=geometry(key,fallback);applyGeometry(box,tr);if(src)box.append(image(src));if(editing)transform(box,key,tr);return box}
 function fitTray(){
  const list=root.querySelector('.receipt-content');
  if(list?.clientHeight&&list.clientWidth){
   let size=Math.max(9,Math.min(36,Math.floor(list.clientWidth/11)));
   list.style.fontSize=size+'px';
   while(size>9&&list.scrollHeight>list.clientHeight)list.style.fontSize=(--size)+'px';
  }
  if(destroyed)return;const grid=root.querySelector('.tray-content');if(!grid||!grid.clientWidth)return;
  const columns=Math.max(1,Math.min(5,Math.round(p.inventory?.columns||2))),width=grid.clientWidth-12-(columns-1)*6;
  grid.style.gridAutoRows=(p.inventory?.squareCells!==false?Math.max(1,width/columns):p.inventory?.cellHeight||74)+'px';
  grid.querySelectorAll('.ingredient-label').forEach(label=>{
   const w=label.clientWidth,h=label.clientHeight;if(w<=0||h<=0)return;
   let low=.25,high=Math.max(low,Math.min((p.style.buttonSize||18)*.7,h/1.1));
   const fits=size=>{label.style.fontSize=size+'px';return label.scrollWidth<=w&&label.scrollHeight<=h};
   if(!fits(high)){for(let n=0;n<12;n++){const middle=(low+high)/2;if(fits(middle))low=middle;else high=middle;}label.style.fontSize=low+'px';}
  });
 }
 function queueTrayFit(){if(destroyed||trayFitPending)return;trayFitPending=true;requestAnimationFrame(()=>{trayFitPending=false;fitTray()});}
 function resizeGame(){
  if(stage!=='TITLE'){queueTrayFit();return}
  // Lay out the title once at the editor's reference width, then scale it as a unit.
  const layout=root.querySelector('.title-layout'),width=1350;
  layout.style.setProperty('--titleWidth',width+'px');
  layout.style.transform='scale('+root.getBoundingClientRect().width/width+')';
 }
 function stopTrayObserver(){trayObserver?.disconnect();trayObserver=null;}
 function transform(box,key,tr){
  box.classList.add('editable');box.dataset.object=key;box.tabIndex=0;
  const corners=['nw','ne','sw','se'];corners.forEach(c=>{const h=el('span',undefined,'resize-handle '+c);h.dataset.handle=c;h.setAttribute('aria-label','Изменить размер');box.append(h)});
  box.addEventListener('pointerdown',e=>{
   if(e.button!==undefined&&e.button!==0)return;e.preventDefault();e.stopPropagation();root.querySelectorAll?.('.selected').forEach(n=>n.classList.remove('selected'));box.classList.add('selected');box.focus?.({preventScroll:true});
   const r=box.parentElement.getBoundingClientRect(),before={...tr},sx=e.clientX,sy=e.clientY,handle=e.target.dataset?.handle;box.setPointerCapture(e.pointerId);
   const move=e=>{const dx=(e.clientX-sx)/r.width*100,dy=(e.clientY-sy)/r.height*100;
    if(handle){let w=before.w+(handle.includes('e')?dx:-dx);w=Math.max(3,Math.min(140,w));const h=Math.max(3,Math.min(140,['tray','receipt'].includes(key)?before.h+(handle.includes('s')?dy:-dy):before.h*w/before.w));tr.w=w;tr.h=h;tr.x=handle.includes('w')?before.x+before.w-w:before.x;tr.y=handle.includes('n')?before.y+before.h-h:before.y;}
    else{tr.x=Math.max(-20,Math.min(100-3,before.x+dx));tr.y=Math.max(-20,Math.min(100-3,before.y+dy));}applyGeometry(box,tr);
   };
   const end=()=>{box.removeEventListener('pointermove',move);box.removeEventListener('pointerup',end);box.removeEventListener('pointercancel',cancel);p.transform[key]={...tr};post({type:'pizza-transform',key,value:{...tr}})};
   const cancel=()=>{Object.assign(tr,before);applyGeometry(box,tr);box.removeEventListener('pointermove',move);box.removeEventListener('pointerup',end);box.removeEventListener('pointercancel',cancel)};
   box.addEventListener('pointermove',move);box.addEventListener('pointerup',end);box.addEventListener('pointercancel',cancel);
  });
  box.addEventListener('keydown',e=>{if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return;e.preventDefault();const r=box.parentElement.getBoundingClientRect(),n=e.shiftKey?10:1;tr.x+=e.key==='ArrowRight'?n/r.width*100:e.key==='ArrowLeft'?-n/r.width*100:0;tr.y+=e.key==='ArrowDown'?n/r.height*100:e.key==='ArrowUp'?-n/r.height*100:0;tr.x=Math.max(-20,Math.min(97,tr.x));tr.y=Math.max(-20,Math.min(97,tr.y));applyGeometry(box,tr);p.transform[key]={...tr};post({type:'pizza-transform',key,value:{...tr}})});
 }
 function startAudio(){
  if(started)return;started=true;
  if(p.audio.enabled!==false){const Context=window.AudioContext||window.webkitAudioContext;if(Context){try{audioContext=new Context();audioContext.resume?.().catch(()=>{})}catch(e){}}if(p.audio.music){music=new Audio(p.audio.music);music.loop=true;music.volume=p.volume;music.play().catch(()=>{})}}
  if(p.gameplay.timer&&!editing)tick=setInterval(()=>{if(['WIN','LOSE'].includes(stage))return;if(--remaining<=0){remaining=0;stage='LOSE';sound('lose');render();clearInterval(tick)}const clock=document.querySelector('#clock');if(clock)clock.textContent=format(remaining)},1000);
 }
 function stopEffects(){effectNodes.forEach(n=>{try{n.stop()}catch(e){}});effectNodes.clear();effectAudio.forEach(a=>a.pause());effectAudio.clear();}
 function stopNarration(resumeMusic=true){speechToken++;window.speechSynthesis?.cancel?.();if(narrationAudio){narrationAudio.pause();narrationAudio=null}voiceBusy=false;root.querySelector('.voice-status')?.remove();if(resumeMusic&&music&&p.audio.enabled!==false)music.play().catch(()=>{});}
 function sound(key){
  if(p.audio.enabled===false||p.volume<=0||voiceBusy)return;
  if(p.audio[key]){const a=new Audio(p.audio[key]);a.volume=p.volume;effectAudio.add(a);a.onended=()=>effectAudio.delete(a);a.play().catch(()=>effectAudio.delete(a));return}
  if(p.audio.builtIn===false||!audioContext)return;
  const patterns={click:[480],order:[523,659],pickup:[440,660],drop:[660,880],correct:[523,659,784],wrong:[220,165],ready:[659,784,1046],serve:[784,1046],win:[523,659,784,1046],lose:[330,247,165]};
  (patterns[key]||patterns.click).forEach((frequency,i)=>{const osc=audioContext.createOscillator(),gain=audioContext.createGain(),at=audioContext.currentTime+i*.11;osc.type=key==='wrong'?'triangle':'sine';osc.frequency.value=frequency;gain.gain.setValueAtTime(0,at);gain.gain.linearRampToValueAtTime(p.volume*.11,at+.01);gain.gain.exponentialRampToValueAtTime(.001,at+.14);osc.connect(gain);gain.connect(audioContext.destination);effectNodes.add(osc);osc.onended=()=>effectNodes.delete(osc);osc.start(at);osc.stop(at+.15)});
 }
 function speakOrder(o){
  stopNarration(false);if(p.audio.enabled===false||p.audio.voice===false||editing)return;
  stopEffects();if(music)music.pause();voiceBusy=true;const token=++speechToken;
  const finish=()=>{if(token!==speechToken)return;voiceBusy=false;narrationAudio=null;root.querySelector('.voice-status')?.remove();if(music&&p.audio.enabled!==false)music.play().catch(()=>{});};
  const normalize=s=>String(s||'').toLowerCase().replaceAll('ё','е').replace(/[\s«»"'!?,.:;—-]+/g,'');
  const recipe=(p.recipes||[]).find(r=>r.id===o.recipeId),clip=o.voiceAudio?o:recipe;
  function synthesis(retried=false){
   if(token!==speechToken)return;
   const synth=window.speechSynthesis;if(!synth||!window.SpeechSynthesisUtterance){finish();notice(t[28]);return}
   const lang=p.language==='ru'?(/[а-яё]/i.test(o.message)?'ru-RU':'en-US'):p.language;
   const available=synth.getVoices?.()||[];if(!available.length&&!retried&&synth.addEventListener){let waiting=true;const retry=()=>{if(!waiting)return;waiting=false;synth.removeEventListener?.('voiceschanged',retry);synthesis(true)};synth.addEventListener('voiceschanged',retry,{once:true});setTimeout(retry,1500);return}const languageVoices=available.filter(v=>v.lang.toLowerCase().startsWith(lang.split('-')[0].toLowerCase()));
   const voice=languageVoices.find(v=>v.voiceURI===p.audio.voiceURI)||languageVoices.find(v=>/natural|premium|enhanced|google/i.test(v.name))||languageVoices.find(v=>v.localService)||languageVoices[0];
   if(!voice){finish();notice(t[28]);return}
   const speech=new window.SpeechSynthesisUtterance(o.message);speech.voice=voice;speech.lang=voice.lang;speech.rate=Math.max(.65,Math.min(1.1,p.audio.speechRate||.85));speech.pitch=1;speech.volume=Math.max(0,Math.min(1,p.audio.voiceVolume??1));speech.onend=finish;speech.onerror=finish;synth.speak(speech);
  }
  if(clip&&/^data:audio\//.test(clip.voiceAudio||'')&&normalize(clip.voiceText||o.message)===normalize(o.message)){
   const audio=new Audio(clip.voiceAudio);narrationAudio=audio;audio.volume=Math.max(0,Math.min(1,p.audio.voiceVolume??1));audio.playbackRate=1;audio.onended=finish;let failed=false;const fallback=()=>{if(failed||token!==speechToken)return;failed=true;audio.pause();narrationAudio=null;synthesis()};audio.onerror=fallback;audio.play().catch(fallback);
  }else synthesis();
 }
 function format(n){return Math.floor(n/60)+':'+String(n%60).padStart(2,'0')}
 function selectRecipe(recipe){if(locked(recipe.id))return;const o=currentOrder(),original=p.orders[order];o.recipeId=recipe.id;o.recipe=recipe.name;o.steps=normalizeSteps(recipe.steps);o.finished=recipe.image;
 const custom=original.recipeId===recipe.id&&original.message&&original.message!==original.requestPrefix+' «'+original.recipe+'»!';
 o.message=custom?original.message:orderMessage(o,recipe.name);done=[];stage='CUSTOMER';speakOrder(o);if(editing)post({type:'pizza-recipe',orderIndex:order,recipeId:recipe.id});sound('order');render()}
 function hud(){const h=el('div',undefined,'hud');h.append(button(t[17]+' · '+(order+1)+' / '+orderList.length,()=>{recipeOpen=true;render()},'hud-button'));h.append(el('span','♥ '+lives,'lives'));if(p.gameplay.points)h.append(el('span',t[10]+' '+score));if(p.gameplay.bonuses)h.append(el('span','✦ '+bonus));if(p.gameplay.timer){const clock=el('span',format(remaining));clock.id='clock';h.append(clock)}root.append(h)}
 function replay(){
  completed.clear();
  restart(p.titleEnabled?'TITLE':p.recipes?.length?'MENU':'CUSTOMER');
 }
 function serve(){
  const o=currentOrder();
  if(o.recipeId&&o.recipeId!=='custom')completed.add(o.recipeId);
  score+=p.gameplay.points?p.gameplay.orderPoints:0;sound('serve');order++;done=[];
  if(order>=orderList.length||multiple&&p.recipes.every(r=>locked(r.id))){
   stage='WIN';sound('win');
  }else if(locked(currentOrder().recipeId))stage='MENU';
  else{stage='CUSTOMER';speakOrder(currentOrder())}
  render();
 }
 function renderMenu(){
  const panel=el('div',undefined,'menu-card'),grid=el('div',undefined,'recipe-grid');
  panel.append(el('h2',t[15]));
  for(const recipe of p.recipes||[]){
   const finished=locked(recipe.id);
   const b=button('',()=>selectRecipe(recipe),'recipe-button'+(finished?' served':''));
   b.disabled=finished;
   b.append(image(recipe.image),el('strong',recipe.name));
   if(finished)b.append(el('span','✓ '+t[26],'served-label'));
   else b.append(el('small',t[27]+' · '+recipe.steps.length,'task-count'));
   b.append(el('small',recipe.steps.map(id=>p.ingredients.find(i=>i.id===id)?.name).filter(Boolean).join(' · ')));
   grid.append(b);
  }
  panel.append(grid);
  if(multiple&&p.recipes.every(r=>locked(r.id)))panel.append(button(t[7],replay,'secondary'));
  else if(p.titleEnabled)panel.append(button(t[16],()=>{stage='TITLE';render()},'secondary'));
  root.append(panel);
 }
 function renderRecipe(){const o=currentOrder(),overlay=el('div',undefined,'overlay recipe-overlay'),card=el('div',undefined,'recipe-detail');card.setAttribute('role','dialog');card.setAttribute('aria-modal','true');card.append(el('h2',t[19]),el('p',o.recipe));const list=el('ol',undefined,'recipe-ingredients');o.steps.forEach(id=>{const i=p.ingredients.find(i=>i.id===id);if(!i)return;const row=el('li');row.append(image(i.image),el('span',i.name),el('strong',done.includes(id)?'✓':''));list.append(row)});card.append(list,button(t[20],()=>{recipeOpen=false;render()},'mainbutton'));overlay.append(card);root.append(overlay)}
 function sizedCard(cls,key){
  const card=el('div',undefined,cls);
  const percent=Number(p.style[key+'Scale'])||100;
  card.style.setProperty('--scale',Math.max(65,Math.min(140,percent))/100);
  card.dataset.screen=key;
  for(const prop of [key+'Text',...(key==='title'?['descriptionText']:[])])
   card.style.setProperty('--'+prop,Math.max(50,Math.min(220,Number(p.style[prop])||100))/100);
  return card;
 }
 function restart(nextStage){
  clearInterval(tick);stopNarration(false);stopEffects();music?.pause();audioContext?.close?.();
  tick=music=audioContext=null;started=false;
  orderList=initialOrders();order=score=bonus=combo=0;remaining=p.gameplay.seconds;lives=p.gameplay.lives;
  done=[];selected=[];sequence=[];task=null;recipeOpen=false;
  stage=nextStage;render();
 }
 function render(){
  stopTrayObserver();root.replaceChildren();root.style.backgroundImage=`url("${['PREP','TASK','READY'].includes(stage)?p.screens.kitchen:p.screens.title}")`;
  if(['CUSTOMER','PREP','TASK','READY'].includes(stage))hud();const o=currentOrder();
  if(stage==='TASK'&&!task){const i=p.ingredients.find(i=>i.id===p.previewIngredientId)||p.ingredients.find(i=>o.steps.includes(i.id));task={...recipeTask(i),ingredient:i.id};sequence=(task.options||[]).map((_,n)=>n)}
  if(stage==='TITLE'){
   const menu=object(p.screens.menu,'menu','menu',{x:4,y:17,w:30,h:70});if(!editing&&p.recipes?.length){menu.classList.add('menu-link');if(!p.dish||p.dish==='pizza')['margherita','pepperoni','mushroom','combo'].forEach((id,n)=>{const recipe=p.recipes.find(r=>r.id===id);if(!recipe)return;const hotspot=el('button',recipe.name,'menu-hotspot slot-'+n);hotspot.setAttribute('aria-label',recipe.name);hotspot.title=locked(id)?t[26]:recipe.name;hotspot.disabled=locked(id);hotspot.onclick=e=>{e?.stopPropagation?.();startAudio();selectRecipe(recipe)};menu.append(hotspot)});menu.tabIndex=0;menu.setAttribute('role','button');menu.setAttribute('aria-label',t[15]);menu.onclick=()=>{startAudio();stage='MENU';render()};menu.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();menu.onclick()}}}root.append(menu);
   const card=sizedCard('titlecard','title');const title=p.language!=='ru'&&/^(Пиццерия|Суп|Салат|Десерт|Коктейль) знаний$/.test(p.title)?t[34]:p.title;
   const description=p.language!=='ru'&&['Каждый ингредиент — новое открытие. Выполни задания и приготовь самую вкусную пиццу!','Выполни задания и собери все ингредиенты!'].includes(p.description)?t[35]:p.description;
   card.append(el('h1',title),el('p',description),button(t[0],()=>{stage=p.recipes?.length?'MENU':'CUSTOMER';render()},'mainbutton'));
   const layout=el('div',undefined,'title-layout');
   layout.append(card);root.append(layout);resizeGame();
  }
  if(stage==='MENU')renderMenu();
  if(stage==='CUSTOMER'){
   root.append(object(o.client,'customer','customer',{x:4,y:14,w:39,h:84}));const counter=el('div',undefined,'customer-counter');counter.append(image(p.screens.counter));root.append(counter);
   const card=el('div',undefined,'speech');card.append(image(o.finished,'order-pizza'),el('small',o.name),el('h2',o.recipe),el('p',o.message),el('p',o.steps.map(id=>p.ingredients.find(i=>i.id===id)?.name).filter(Boolean).join(' · ')),button(t[1],()=>{stopNarration();stage='PREP';layoutVisible=false;sound('order');render()},'mainbutton'));card.append(button(t[17],()=>{recipeOpen=true;render()},'secondary'),button(t[23],()=>{speakOrder(o);render()},'narration-button secondary'));if(p.recipes?.length)card.append(button(t[21],()=>{stopNarration();stage='MENU';render()},'secondary'));if(voiceBusy)card.append(el('p',t[24],'voice-status'));root.append(card);
  }
  if(['PREP','TASK','READY'].includes(stage)){
   root.append(object(p.screens.counter,'counter','counter',{x:1,y:30,w:98,h:66}));
   const tray=el('div',undefined,'tray'),trayGeometry=geometry('tray',{x:3,y:24,w:27,h:66,rotation:0,opacity:1,z:8}),trayContent=el('div',undefined,'tray-content');applyGeometry(tray,trayGeometry);const columns=Math.max(1,Math.min(5,Math.round(p.inventory?.columns||2)));trayContent.style.gridTemplateColumns='repeat('+columns+',minmax(0,1fr))';trayContent.style.gridAutoRows=(p.inventory?.cellHeight||74)+'px';tray.append(trayContent);if(editing)transform(tray,'tray',trayGeometry);p.ingredients.forEach(i=>{
    const b=button('',()=>choose(i),'ingredient'+(done.includes(i.id)?' complete':''));b.append(image(i.image),el('span',i.name,'ingredient-label'));b.title=i.name;b.setAttribute('aria-label',i.name);b.disabled=done.includes(i.id)||stage!=='PREP'||(editing&&layoutVisible);
    b.addEventListener('pointerdown',e=>{if(b.disabled||(e.button!==undefined&&e.button!==0))return;startAudio();b.setPointerCapture(e.pointerId);const sx=e.clientX,sy=e.clientY;let moved=false;const zone=root.querySelector('.pizza-zone');const move=e=>{if(!moved&&Math.hypot(e.clientX-sx,e.clientY-sy)>8){moved=true;sound('pickup');b.classList.add('dragging');zone?.classList.add('drop-target')}};const cleanup=()=>{b.classList.remove('dragging');zone?.classList.remove('drop-target');b.removeEventListener('pointermove',move);b.removeEventListener('pointerup',end);b.removeEventListener('pointercancel',cancel)};const end=e=>{cleanup();if(!moved)return;e.preventDefault();const click=b.onclick;b.onclick=null;setTimeout(()=>b.onclick=click,0);const r=zone?.getBoundingClientRect();if(r&&e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom){sound('drop');choose(i)}};const cancel=()=>cleanup();b.addEventListener('pointermove',move);b.addEventListener('pointerup',end);b.addEventListener('pointercancel',cancel)});trayContent.append(b);
   });root.append(tray);
   const hasBase=done.some(id=>p.ingredients.find(i=>i.id===id)?.isBase),showBase=stage==='READY'||(editing&&layoutVisible)||hasBase;const zone=object(stage==='READY'?o.finished:showBase?p.screens.base:null,'pizza-zone','pizza',{x:38,y:31,w:48,h:48});
   if(stage!=='READY'){
    const visible=editing&&layoutVisible?o.steps:done;
    visible.forEach(id=>{const i=p.ingredients.find(i=>i.id===id);if(!i||id==='dough'||i.isBase)return;[i.placement||{x:7,y:7,w:86,h:86,rotation:0,opacity:1,z:3},...(i.copies||[])].forEach((tr,n)=>{const key='topping:'+id+(n?':'+(n-1):'');const topping=el('div',undefined,'topping');applyGeometry(topping,tr);topping.append(image(i.toppingImage||i.image));if(editing&&layoutVisible)transform(topping,key,tr);zone.append(topping)})});
   }
   root.append(zone);
   if(receipt){
    const slip=el('div',undefined,'receipt'),list=el('div',undefined,'receipt-content');
    const tr=geometry('receipt',{x:74,y:17,w:24,h:47,rotation:0,opacity:1,z:12});
    applyGeometry(slip,tr);
    list.append(el('strong',o.recipe),el('p',o.steps.map(id=>(done.includes(id)?'✓ ':'○ ')+p.ingredients.find(i=>i.id===id)?.name).join('\n')));
    slip.append(list);
    if(editing)transform(slip,'receipt',tr);
    root.append(slip);
   }
   const instruction=el('div',undefined,'instruction');if(stage==='READY')instruction.append(button(t[2],serve,'mainbutton'));else instruction.append(el('span',editing&&layoutVisible?t[18]:hasBase?t[8]:t[22]));root.append(instruction);if(stage==='TASK')showTask();
  }
  if(['WIN','LOSE'].includes(stage)){
   clearInterval(tick);stopNarration(false);music?.pause();recipeOpen=false;
   const key=stage==='WIN'?'win':'lose',card=sizedCard('final',key);
   if(p.screens[key+'Image'])card.append(image(p.screens[key+'Image']));
   card.append(el('h1',p.screens[key+'Title']),el('p',p.screens[key+'Text']),el('p',`${t[10]}: ${score} · ♥ ${lives} · ✦ ${bonus}`));
   const actions=el('div',undefined,'final-actions');
   actions.append(button(t[7],replay,'mainbutton'));
   if(p.recipes?.length>1)actions.append(button(t[25],()=>restart('MENU')));
   card.append(actions);root.append(card);
  }
  if(recipeOpen)renderRecipe();const grid=root.querySelector('.tray-content');if(grid){if(window.ResizeObserver){trayObserver=new window.ResizeObserver(queueTrayFit);trayObserver.observe(grid);const list=root.querySelector('.receipt-content');if(list)trayObserver.observe(list);}queueTrayFit();}
 }
 function notice(text){const n=el('div',text,'notice');root.append(n);setTimeout(()=>n.remove(),1800)}
 function choose(i){if(stage!=='PREP'||done.includes(i.id))return;const o=currentOrder();const base=o.steps.map(id=>p.ingredients.find(j=>j.id===id)).find(j=>j?.isBase);if(base&&!done.includes(base.id)&&!i.isBase){notice(t[22]);return}if(!o.steps.includes(i.id)){if(p.gameplay.penalty)mistake();notice(t[13]);return}if(p.gameplay.strict&&i.id!==o.steps[done.length]){notice(t[14]+' '+p.ingredients.find(j=>j.id===o.steps[done.length]).name);return}task={...recipeTask(i),ingredient:i.id};selected=[];sequence=(task.options||[]).map((_,n)=>n);if(task.shuffle||task.type==='order')sequence.sort(()=>Math.random()-.5);stage='TASK';render()}
 function showTask(){
  const overlay=el('div',undefined,'overlay'),card=sizedCard('taskcard','task');card.style.fontSize=p.style.questionSize+'px';card.append(el('small',p.ingredients.find(i=>i.id===task.ingredient).name),el('h2',task.question));if(task.image)card.append(image(task.image,'taskmedia'));const feedback=el('p',undefined,'feedback');
  if(['single','multiple'].includes(task.type)){
   sequence.forEach(i=>{const b=button(task.options[i],()=>{if(task.type==='single')answer(task.correct.length===1&&task.correct[0]===i,feedback);else{selected=selected.includes(i)?selected.filter(j=>j!==i):[...selected,i];b.classList.toggle('chosen',selected.includes(i))}},'answer-button');card.append(b)});if(task.type==='multiple')card.append(button(t[3],()=>answer(selected.length===task.correct.length&&task.correct.every(i=>selected.includes(i)),feedback),'mainbutton'));
  }
  if(task.type==='input'){
   const input=el('input');input.placeholder='…';input.autocomplete='off';
   const norm=s=>{
    s=s.trim().replace(/^(\${1,2})([^$]+)\1$/,'$2').trim();if(!task.caseSensitive)s=s.toLowerCase();
    // Keep decimal separators between digits while ignoring sentence punctuation.
    if(task.normalize)s=s.replaceAll('ё','е').replace(/\s+/g,' ').replace(/(\d)[.,](?=\d)|[.,!?;:]/g,(_,digit)=>digit?digit+'.':'');
    return s;
   };
   const check=()=>answer(task.accepted.some(a=>a.trim()&&norm(a)===norm(input.value)),feedback);
   input.onkeydown=e=>{if(e.key==='Enter')check()};card.append(input,button(t[3],check,'mainbutton'));
  }
  if(task.type==='oral'){const reveal=el('p');card.append(button(t[6],()=>setText(reveal,task.reference)),reveal,button(t[4],()=>answer(true,feedback)),button(t[5],()=>answer(false,feedback)))}
  if(task.type==='order'){
   const list=el('div');function sort(){list.replaceChildren();sequence.forEach((i,n)=>{const row=el('div',undefined,'sortrow');row.append(el('span',task.options[i]),button('↑',()=>{if(n){[sequence[n-1],sequence[n]]=[sequence[n],sequence[n-1]];sort()}}),button('↓',()=>{if(n<sequence.length-1){[sequence[n+1],sequence[n]]=[sequence[n],sequence[n+1]];sort()}}));row.draggable=true;row.ondragstart=e=>e.dataTransfer.setData('text/plain',String(n));row.ondragover=e=>e.preventDefault();row.ondrop=e=>{e.preventDefault();const from=Number(e.dataTransfer.getData('text/plain'));if(Number.isInteger(from)&&from>=0&&from<sequence.length){sequence.splice(n,0,sequence.splice(from,1)[0]);sort()}};list.append(row)})}sort();card.append(list,button(t[3],()=>answer(sequence.every((v,i)=>v===i),feedback),'mainbutton'));
  }
  card.append(feedback);overlay.append(card);root.append(overlay);
 }
 function mistake(){
  lives--;combo=0;sound('wrong');
  if(lives<=0){stage='LOSE';sound('lose');render()}
  else root.querySelector('.lives').textContent='♥ '+lives;
 }
 function answer(ok,feedback){
  if(stage!=='TASK')return;
  const explanation=p.gameplay.explain&&task.explanation;
  if(ok){
   combo++;
   if(p.gameplay.points)score+=p.gameplay.pointsPerTask*(p.gameplay.combo?Math.min(3,1+Math.floor(combo/3)):1);
   if(p.gameplay.bonuses)bonus++;
   sound('correct');
  }else{
   mistake();
   if(stage==='LOSE')return;
   feedback.textContent=p.gameplay.continueOnWrong?t[5]:t[12];
   if(explanation)feedback.append(el('span',' · '),el('span',explanation));
   if(!p.gameplay.continueOnWrong)return;
  }
  done.push(task.ingredient);
  stage=done.length===currentOrder().steps.length?'READY':'PREP';
  if(stage==='READY')sound('ready');
  render();
  if(!ok){
   if(!explanation){notice(t[5]);return}
   const overlay=el('div',undefined,'overlay'),card=sizedCard('taskcard','task');
   const close=button(t[20],()=>overlay.remove(),'mainbutton');
   card.setAttribute('role','dialog');card.setAttribute('aria-modal','true');
   card.append(feedback,close);overlay.append(card);root.append(overlay);close.focus();
  }
 }
 function cleanupRuntime(){destroyed=true;stopTrayObserver();window.removeEventListener?.('resize',resizeGame);document.fonts?.removeEventListener?.('loadingdone',queueTrayFit);clearInterval(tick);stopNarration(false);stopEffects();if(music)music.pause();audioContext?.close?.();}
 window.addEventListener('resize',resizeGame);document.fonts?.addEventListener?.('loadingdone',queueTrayFit);document.fonts?.ready?.then(queueTrayFit);
 window.addEventListener('pagehide',()=>{destroyed=true;stopTrayObserver();clearInterval(tick);stopNarration(false);stopEffects();if(music)music.pause();audioContext?.close?.()});render();return {getState:()=>({stage,lives,score,bonus,order,done:[...done],recipe:currentOrder().recipe,recipeOpen,voiceBusy,completed:[...completed]}),destroy:cleanupRuntime};
}
const PIZZA_CSS=`
.pizza-math{white-space:normal;letter-spacing:normal;overflow-wrap:normal}
.pizza-math.math-block{display:block;max-width:100%;overflow-x:auto;padding:.1em 0}
.pizza-math .katex-display{margin:.35em 0;min-width:max-content}
.pizza-math .katex{font-size:1.12em}
.taskcard h2,.answer-button,.feedback{white-space:pre-line}

*{box-sizing:border-box}body{margin:0;background:#211d18;font:16px Arial;color:#31423b}button,input{font:inherit}button{border:0;background:var(--buttonBg,#2f7f78);color:var(--buttonText,#fff);border-radius:var(--radius,14px);padding:10px var(--buttonPadding,20px);min-height:var(--buttonHeight,44px);font-size:var(--buttonSize,18px);box-shadow:var(--buttonGlow,none);cursor:pointer;transition:transform .15s}button:hover{filter:brightness(1.08)}button:disabled{opacity:.55;cursor:default}button:focus-visible,input:focus-visible{outline:3px solid #d97a45}.mainbutton{font-weight:bold}.secondary{margin:8px 6px 0 0}.answer-button{background:var(--answerBg,#fff6df);color:var(--answerText,#35483e)}.chosen{background:var(--buttonBg);color:var(--buttonText)}#root{position:absolute;width:min(100vw,177.7778vh);height:min(100vh,56.25vw);left:50%;top:50%;transform:translate(-50%,-50%);overflow:hidden;background-size:cover;background-position:center}h1{font-size:clamp(22px,4vw,60px);font-weight:700;margin:12px 0}h2{font-size:clamp(16px,2.3vw,36px);font-weight:700;margin:10px 0}p{line-height:1.5;white-space:pre-line}small{letter-spacing:1px;font-size:11px}img{object-fit:contain}.scene-object{position:absolute}.scene-object>img,.topping>img{display:block;width:100%;height:100%;pointer-events:none;object-fit:contain}.counter>img,.pizza-zone>img,.topping>img{object-fit:fill}.customer>img{object-position:center bottom}.menu-link{cursor:pointer}.menu-hotspot{position:absolute;width:38%;height:20%;padding:0;min-height:0;background:transparent;color:transparent;box-shadow:none;border-radius:12px}.menu-hotspot:hover,.menu-hotspot:focus-visible{background:#fff2;outline:3px solid #ffe09e}.menu-hotspot.slot-0{left:10%;top:38%}.menu-hotspot.slot-1{left:53%;top:38%}.menu-hotspot.slot-2{left:10%;top:61%}.menu-hotspot.slot-3{left:53%;top:61%}
.titlecard,.taskcard,.final{overflow:auto;overflow-wrap:anywhere;max-height:calc(94% / var(--scale));overscroll-behavior:contain}
.titlecard,.final{position:absolute;top:50%;transform:translate(-50%,-50%) scale(var(--scale));text-align:center;border-radius:24px}
.title-layout{position:absolute;top:0;left:0;width:var(--titleWidth);aspect-ratio:16/9;transform-origin:top left;pointer-events:none;z-index:3;-webkit-text-size-adjust:none;text-size-adjust:none}
.titlecard{left:min(67%,calc(97% - 25% * var(--scale)));width:50%;padding:4%;background:#fff8e9ed;pointer-events:auto}
.titlecard button,.final button{max-width:100%;padding-inline:min(var(--buttonPadding),4%)}
.customer-counter{position:absolute;left:-5%;top:78%;width:110%;height:48%;z-index:5;pointer-events:none}.customer-counter img{width:100%;height:100%;object-fit:fill}.order-pizza{float:right;width:30%;height:90px;margin:0 0 8px 8px}.speech{position:absolute;left:49%;top:22%;width:45%;max-height:67%;overflow:auto;padding:3%;background:#fff8e9ed;border-radius:25px;z-index:8}.hud{position:absolute;top:3%;left:3%;right:3%;display:flex;gap:10px;align-items:center;z-index:15;pointer-events:none}.hud>*{pointer-events:auto}.hud span{background:#fff8e9ed;color:#31423b;border-radius:12px;padding:10px 14px;font-size:clamp(10px,1.3vw,20px)}.hud-button{font-size:calc(var(--buttonSize)*.8)}.tray{position:absolute;background:transparent}.tray-content{width:100%;height:100%;min-width:0;min-height:0;display:grid;gap:6px;overflow:auto;padding:6px;align-content:start;overscroll-behavior:contain;scrollbar-width:thin;background:transparent}.tray.editable .ingredient{pointer-events:none}.ingredient{display:block;position:relative;padding:0;touch-action:none;overflow:hidden;min-width:0;min-height:0;width:100%;height:100%;font-size:calc(var(--buttonSize)*.7)}.ingredient img{display:block;position:absolute;left:7%;top:5%;width:86%;height:54%;min-width:0;min-height:0;pointer-events:none}.ingredient-label{display:block;position:absolute;left:6%;bottom:5%;width:88%;height:34%;min-width:0;min-height:0;padding:0;margin:0;overflow:hidden;overflow-wrap:anywhere;white-space:normal;line-height:1.1;text-align:center;font-size:calc(var(--buttonSize)*.7);color:inherit;pointer-events:none}.ingredient.dragging{outline:2px dashed #ffe09e;filter:brightness(1.15)}.pizza-zone.drop-target{outline:2px dashed #ffe09e}.complete{opacity:.55}.pizza-zone{border-radius:50%}.topping{position:absolute;pointer-events:none}.receipt{position:absolute;background:#fff8e9eb;border-radius:12px;pointer-events:none}
.receipt-content{width:100%;height:100%;padding:5%;overflow:auto;overflow-wrap:anywhere;scrollbar-width:thin}
.receipt-content p{margin:5px 0;line-height:1.28}
.receipt-content{pointer-events:auto}
.receipt.editable .receipt-content{pointer-events:none}
.titlecard h1{font-size:calc(var(--titleWidth) * .04 * var(--titleText,1))}
.titlecard p{font-size:calc(16px * var(--descriptionText,1))}
.final[data-screen=win] h1{font-size:calc(clamp(22px,4vw,60px) * var(--winText,1))}
.final[data-screen=lose] h1{font-size:calc(clamp(22px,4vw,60px) * var(--loseText,1))}
.recipe-button.served{opacity:1;background:#e2eee2;color:#23483f;box-shadow:none}
.recipe-button.served:hover{filter:none}
.served-label{font-size:.86em;font-weight:700;color:#215e46}
.instruction{position:absolute;bottom:2%;left:31%;right:2%;text-align:center;font-size:clamp(9px,1.1vw,17px);z-index:14;pointer-events:none}.instruction button{pointer-events:auto}.instruction span{display:inline-block;background:#fff8e9eb;padding:7px 10px;border-radius:12px}.overlay{position:absolute;inset:0;background:#162c258c;display:flex;align-items:center;justify-content:center;z-index:30}.taskcard{transform:scale(var(--scale));width:65%;padding:3%;background:var(--card,#fff8e9);border-radius:var(--radius,20px);box-shadow:0 15px 50px #0003}.taskcard>button{display:block;width:100%;margin:8px 0}.taskcard h2{font-size:inherit}.taskcard input{width:100%;padding:12px;border:1px solid #ccc;border-radius:12px}.taskmedia{max-height:100px;max-width:100%}.feedback{font-size:16px;color:#a44736}.sortrow{display:flex;align-items:center;gap:8px;font-size:16px;margin:6px 0}.sortrow>span{flex:1;min-width:0;overflow-x:auto}.sortrow button{padding:8px 12px}
.final{left:50%;width:64%;height:84%;background:#fff8e9ee;padding:3%}
.final img{height:30%;max-width:100%}
.final p{margin:0 0 min(1.4vw,16px)}
.final-actions{display:flex;flex-wrap:wrap;justify-content:center;gap:8px}
.notice{position:absolute;bottom:10%;left:30%;right:10%;padding:15px;background:#fff8e9;border-radius:12px;z-index:40;text-align:center}.menu-card{position:absolute;inset:7% 12%;background:#fff8e9f5;border-radius:24px;padding:3%;text-align:center;z-index:9;overflow:auto}.recipe-grid{display:grid;grid-template-columns:repeat(2,1fr);gap:10px}.recipe-button{display:grid;grid-template-columns:32% 1fr;align-items:center;text-align:start;gap:6px;padding:8px 12px}.recipe-button img{width:100%;height:100%;max-height:95px;grid-row:span 3}.recipe-button small{font-size:clamp(8px,.9vw,13px);letter-spacing:0;line-height:1.4}.recipe-button strong{font-size:var(--buttonSize)}.recipe-detail{width:65%;max-height:88%;overflow:auto;background:var(--card);padding:3%;border-radius:var(--radius)}.recipe-ingredients{padding:0;list-style:none;margin:12px 0}.recipe-ingredients li{display:flex;align-items:center;gap:12px;border-bottom:1px solid #ddd5bd;padding:5px 0;font-size:clamp(12px,1.5vw,22px)}.recipe-ingredients img{width:46px;height:40px}.recipe-ingredients span{flex:1}.recipe-ingredients strong{color:#2f7f78}.recipe-overlay{z-index:40}.task-count{font-weight:bold}.voice-status{font-size:11px;color:#6c7b6c}.editable{touch-action:none;cursor:move;pointer-events:auto;outline:2px dashed #39ae65;outline-offset:1px}.editable.selected{outline-width:3px;z-index:25!important}.editable .resize-handle{position:absolute;display:block;width:14px;height:14px;background:#fff;border:2px solid #39ae65;z-index:40;touch-action:none}.editable .nw{left:-7px;top:-7px;cursor:nwse-resize}.editable .ne{right:-7px;top:-7px;cursor:nesw-resize}.editable .sw{left:-7px;bottom:-7px;cursor:nesw-resize}.editable .se{right:-7px;bottom:-7px;cursor:nwse-resize}.editable.topping{outline-color:#55bd75}.editable.pizza-zone{outline-color:#2f7f78}.editable:focus-visible{outline:3px dashed #2a9351}@media(prefers-reduced-motion:reduce){*{transition:none!important;animation:none!important}}
`;
