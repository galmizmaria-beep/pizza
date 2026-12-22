const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
class Node{
 constructor(tag){this.tagName=tag;this.children=[];this.style={setProperty(k,v){this[k]=v}};this.dataset={};this.attrs={};this.listeners={};this._text='';this.value='';this.className='';this.scrollTop=0;this.classList={add:(...c)=>{this.className+=' '+c.join(' ')},remove:c=>{this.className=this.className.split(' ').filter(x=>x!==c).join(' ')},toggle:(c,on)=>{const has=this.className.split(' ').includes(c);if(on??!has)this.classList.add(c);else this.classList.remove(c)}};}
 get textContent(){return this._text+this.children.map(n=>n.textContent||'').join('')}set textContent(v){this._text=String(v);this.children=[]}
 append(...x){x.forEach(n=>{n.parentElement=this;this.children.push(n)})}replaceChildren(...x){this.children=[];this._text='';this.append(...x)}remove(){if(this.parentElement)this.parentElement.children=this.parentElement.children.filter(n=>n!==this)}
 setAttribute(k,v){this.attrs[k]=v}addEventListener(k,fn){(this.listeners[k]??=[]).push(fn)}removeEventListener(k,fn){this.listeners[k]=(this.listeners[k]||[]).filter(f=>f!==fn)}dispatch(k,e={}){(this.listeners[k]||[]).slice().forEach(fn=>fn({target:this,preventDefault(){},stopPropagation(){},...e}))}setPointerCapture(){}focus(){}click(){this.onclick?.()}
 showModal(){this.open=true}
 close(){this.open=false}
 setRangeText(value,start,end){this.value=this.value.slice(0,start)+value+this.value.slice(end);this.selectionStart=this.selectionEnd=start+value.length}
 dispatchEvent(e){this.dispatch(e.type,e)}
 getBoundingClientRect(){return {left:0,top:0,right:1200,bottom:675,width:1200,height:675}}querySelectorAll(s){return all(this).filter(n=>s.startsWith('.')?n.className.split(' ').includes(s.slice(1)):n.tagName===s)}querySelector(s){return this.querySelectorAll(s)[0]||null}
}
const all=n=>[n,...n.children.flatMap(all)];
function harness(editing=false,mode='TITLE',fullEditor=false,indexedDB){
 const nodes={'#root':new Node('div')};for(const id of ['settings','tabs','toast','code','size','screenLabel','game','test','save','load','import','download','optimize','copy','preview','undo','redo','issues'])nodes['#'+id]=new Node(id==='game'?'iframe':'div');for(const tag of ['aside','main','.frame'])nodes[tag]=new Node('div');nodes['#game'].contentWindow={};
 const speech=[],posts=[],stats={tones:0,audios:[],observers:[],events:{}},window={indexedDB,innerWidth:1200,addEventListener(name,fn){(stats.events[name]??=[]).push(fn)},removeEventListener(name,fn){stats.events[name]=(stats.events[name]||[]).filter(f=>f!==fn)},ResizeObserver:class{constructor(fn){this.fn=fn;this.targets=[];stats.observers.push(this)}observe(n){this.targets.push(n)}disconnect(){this.targets=[]}},speechSynthesis:{cancel(){},getVoices(){return [{lang:'ru-RU',voiceURI:'ru-test',name:'Russian',localService:true}]},speak(s){speech.push(s.text)}},SpeechSynthesisUtterance:class{constructor(text){this.text=text}},AudioContext:class{constructor(){this.currentTime=0;this.destination={}}resume(){return Promise.resolve()}close(){}createOscillator(){stats.tones++;return {frequency:{},connect(){},start(){},stop(){}}}createGain(){return {gain:{setValueAtTime(){},linearRampToValueAtTime(){},exponentialRampToValueAtTime(){}},connect(){}}}}};
 const document={compatMode:'CSS1Compat',head:new Node('head'),querySelector:s=>nodes[s]||nodes['#root'].querySelector(s),createElement:t=>new Node(t),body:new Node('body'),documentElement:new Node('html')};
 const ctx={document,window,console,Event,location:{origin:'https://example.com'},parent:{postMessage:d=>posts.push(JSON.parse(JSON.stringify(d)))},setTimeout:()=>1,clearTimeout(){},clearInterval(){},setInterval:()=>1,requestAnimationFrame:fn=>fn(),confirm:()=>assert.fail("Unexpected browser confirmation"),Audio:class{constructor(src){this.src=src;this.paused=true;stats.audios.push(this)}play(){this.paused=false;return Promise.resolve()}pause(){this.paused=true}},STARTER_ASSETS:new Proxy({},{get:(_,k)=>'data:image/png;base64,'+Buffer.from(String(k)).toString('base64')})};vm.createContext(ctx);
 for(const file of ['vendor/katex.min.js','vendor/katex-styles.js','math.js','menus.js','languages.js','vendor/game-fonts.js','game.js'])vm.runInContext(fs.readFileSync(file,'utf8'),ctx);const source=fs.readFileSync('editor.js','utf8');
 if(fullEditor)vm.runInContext(source,ctx);else{vm.runInContext(source.slice(0,source.indexOf('let project=')),ctx);vm.runInContext(`var p=defaultProject();var runtime=pizzeriaRuntime(p,${JSON.stringify(mode)},${editing});`,ctx)}
 const click=text=>{const b=all(nodes['#root']).find(n=>n.tagName==='button'&&!n.disabled&&(n.textContent===text||n.children.some(c=>c.tagName==='strong'&&c.textContent===text)));assert.ok(b,'Button exists: '+text);b.onclick()};
 return {ctx,nodes,all,click,window,posts,speech,stats,body:document.body,state:()=>vm.runInContext('runtime.getState()',ctx),run:s=>vm.runInContext(s,ctx)};
}
const g=harness();assert.equal(g.state().stage,'TITLE');g.click('Играть');assert.equal(g.state().stage,'MENU');g.click('Комбо');assert.equal(g.state().stage,'CUSTOMER');assert.equal(g.state().recipe,'Комбо');assert.ok(g.speech[0].includes('Комбо'));g.click('Принять заказ');assert.equal(g.nodes['#root'].querySelector('.pizza-zone').children.length,0,'Table starts empty');g.click('Рецепт · 1 / 1');assert.equal(g.nodes['#root'].querySelector('.recipe-ingredients').children.length,6);assert.ok(!g.nodes['#root'].querySelector('.recipe-grid'));g.click('Закрыть');g.click('Тесто');g.click('4');assert.equal(g.state().lives,2);assert.equal(g.nodes['#root'].querySelector('.pizza-zone').children.length,0,'Wrong answer does not place dough');g.click('5');assert.ok(g.nodes['#root'].querySelector('.pizza-zone').children.length>0);assert.deepEqual(Array.from(g.state().done),['dough']);g.click('Томатный соус');assert.equal(g.nodes['#root'].querySelector('.topping'),null,'Selected product has no pizza layer before answer');assert.equal(g.body.children.length,0);g.click('2');g.click('4');g.click('Проверить');
const sauce=g.nodes['#root'].querySelector('.topping');assert.equal(sauce.children[0].src,g.run("p.ingredients.find(i=>i.id==='sauce').toppingImage"));assert.notEqual(sauce.children[0].src,g.run("p.ingredients.find(i=>i.id==='sauce').image"));
g.click('Сыр');g.click('Показать ответ');g.click('Верно');g.click('Пепперони');for(let attempt=0;attempt<20;attempt++){const rows=g.all(g.nodes['#root']).filter(n=>n.className==='sortrow'),values=rows.map(r=>r.children[0].textContent);if(values.join()==='1,2,3')break;const index=values.findIndex((v,i)=>i>0&&Number(values[i-1])>Number(v));rows[index].children[1].onclick()}
g.click('Проверить');g.click('Грибы');const input=g.all(g.nodes['#root']).find(n=>n.tagName==='input');input.value=' 9 ';g.click('Проверить');g.click('Оливки');g.click('8');assert.equal(g.state().stage,'READY');g.click('Отдать заказ');assert.equal(g.state().stage,'WIN');assert.equal(g.state().lives,2);assert.ok(g.state().score>0);assert.ok(g.stats.tones>0);g.click('Сыграть снова');assert.equal(g.state().lives,3);
const l=harness();l.click('Играть');l.click('Комбо');l.click('Принять заказ');l.click('Тесто');for(let i=0;i<3;i++)l.click('4');assert.equal(l.state().stage,'LOSE');assert.equal(l.state().lives,0);
const menu=harness();menu.click('Играть');menu.click('Маргарита');assert.equal(menu.state().recipe,'Маргарита');assert.ok(menu.nodes['#root'].textContent.includes('Помидоры'));assert.ok(!menu.nodes['#root'].textContent.includes('Пепперони'));assert.ok(menu.speech[0].includes('Маргарита'));
const multi=harness();multi.run("p.orders.push(JSON.parse(JSON.stringify(p.orders[0])));runtime=pizzeriaRuntime(p,'READY');");multi.click('Отдать заказ');assert.equal(multi.state().stage,'MENU');assert.equal(multi.state().order,1);multi.click('Маргарита');assert.equal(multi.state().stage,'CUSTOMER');
const layout=harness(true,'PREP');const topping=layout.nodes['#root'].querySelector('.topping');assert.ok(topping,'All toppings visible for authoring');assert.ok(topping.querySelector('.se'),'Visible resize handle');topping.dispatch('pointerdown',{clientX:100,clientY:100,pointerId:1,button:0});topping.dispatch('pointermove',{clientX:160,clientY:140,pointerId:1});topping.dispatch('pointerup',{pointerId:1});assert.ok(layout.posts.at(-1).key.startsWith('topping:'));assert.notEqual(layout.posts.at(-1).value.x,7);
const client=harness(true,'CUSTOMER'),sprite=client.nodes['#root'].querySelector('.customer');sprite.dispatch('pointerdown',{clientX:100,clientY:100,pointerId:1,button:0});sprite.dispatch('pointermove',{clientX:100,clientY:280,pointerId:1});sprite.dispatch('pointerup',{pointerId:1});assert.ok(client.posts.at(-1).value.y>30,'Customer can move down past former bounds');const before=client.posts.at(-1).value.w;sprite.dispatch('pointerdown',{target:sprite.querySelector('.se'),clientX:100,clientY:100,pointerId:2,button:0});sprite.dispatch('pointermove',{clientX:160,clientY:140,pointerId:2});sprite.dispatch('pointerup',{pointerId:2});assert.ok(client.posts.at(-1).value.w>before,'Explicit handle resizes customer');
const source=fs.readFileSync('editor.js','utf8');g.run("var types={single:'single',multiple:'multiple',oral:'oral',order:'order',input:'input'}");g.run(source.slice(source.indexOf('function validate(p)'),source.indexOf('function canRun()')));assert.equal(g.run('validate(p).length'),0);g.run("p.recipes[0].steps.push('missing')");assert.ok(g.run('validate(p).length')>0);g.run(source.slice(source.indexOf('function safeJson'),source.indexOf('function preview')));assert.ok(!g.run("safeJson({title:'</script><script>alert(1)</script>'})").includes('</script>'));
const editor=harness(false,'TITLE',true);for(let i=0;i<11;i++)editor.run(`tab=${i};panel();preview()`);assert.equal(editor.nodes['#tabs'].children.length,1,'Compact section selector');editor.run('tab=6;panel()');assert.ok(editor.nodes['#settings'].querySelectorAll('textarea').length<=4,'Only one task editor is rendered');editor.run("project.style.buttonText='#ff0000';project.style.buttonGlow=true;preview()");assert.ok(editor.nodes['#game'].srcdoc.includes('#ff0000'));
const direct=harness();direct.click('Грибная');assert.equal(direct.state().recipe,'Грибная');assert.equal(direct.nodes['#root'].querySelector('.order-pizza').src,direct.run("p.recipes.find(r=>r.id==='mushroom').image"));
const pickup=harness(false,'PREP'),bowl=pickup.all(pickup.nodes['#root']).find(n=>n.tagName==='button'&&n.textContent==='Томатный соус');bowl.dispatch('pointerdown',{clientX:20,clientY:20,pointerId:1});assert.equal(pickup.body.querySelector('.dragghost'),null,'Press does not create a separate product');bowl.dispatch('pointermove',{clientX:80,clientY:80,pointerId:1});assert.equal(pickup.body.children.length,0,'Dragging does not create a separate product');assert.ok(pickup.nodes['#root'].querySelector('.drop-target'));bowl.dispatch('pointercancel',{pointerId:1});assert.equal(pickup.body.children.length,0);
const upgrade=harness();upgrade.run("var oldProject=defaultProject();oldProject.editorVersion='1.0.0';delete oldProject.recipes;oldProject.ingredients=oldProject.ingredients.slice(0,5);oldProject.tasks=oldProject.tasks.slice(0,5);oldProject.ingredients.forEach(i=>{delete i.toppingImage;delete i.placement});oldProject.tasks[0].question='Авторский вопрос';oldProject.orders[0].client=asset('customer');var upgraded=migrateProject(oldProject);");assert.equal(upgrade.run('upgraded.tasks[0].question'),'Авторский вопрос');assert.equal(upgrade.run('upgraded.ingredients.length'),14);assert.equal(upgrade.run('upgraded.orders[0].client'),upgrade.run("asset('customer-plain')"));
const style=harness();style.run("p.style.buttonText='#ff0000';p.style.buttonGlow=true;p.style.glowColor='#00ff00';runtime=pizzeriaRuntime(p);");assert.equal(style.ctx.document.documentElement.style['--buttonText'],'#ff0000');assert.ok(style.ctx.document.documentElement.style['--buttonGlow'].includes('#00ff00'));
console.log('PASS: five task types, lives, victory/defeat, clickable recipes, matching spoken order, topping-only rendering, pointer drag/resize, built-in sounds, all editor tabs, compact inspector, validation and escaping.');

const trayTest=harness(true,'PREP'),tray=trayTest.nodes['#root'].querySelector('.tray');tray.dispatch('pointerdown',{clientX:100,clientY:100,pointerId:1,button:0});tray.dispatch('pointermove',{clientX:240,clientY:200,pointerId:1});tray.dispatch('pointerup',{pointerId:1});assert.equal(trayTest.posts.at(-1).key,'tray');const trayWidth=trayTest.posts.at(-1).value.w;tray.dispatch('pointerdown',{target:tray.querySelector('.se'),clientX:100,clientY:100,pointerId:2,button:0});tray.dispatch('pointermove',{clientX:160,clientY:160,pointerId:2});tray.dispatch('pointerup',{pointerId:2});assert.ok(trayTest.posts.at(-1).value.w>trayWidth);trayTest.run("p.transform.tray={x:40,y:12,w:30,h:70,z:8};runtime=pizzeriaRuntime(p,'PREP');");assert.equal(trayTest.nodes['#root'].querySelector('.tray').style.left,'40%');
const empty=harness(false,'PREP');empty.click('Томатный соус');assert.equal(empty.state().stage,'PREP');assert.equal(empty.state().lives,3);assert.equal(empty.nodes['#root'].querySelector('.pizza-zone').children.length,0);
const large=harness();large.click('Играть');large.click('Большое комбо');assert.equal(large.run('p.recipes.find(r=>r.id==="combo12").steps.length'),12);large.click('Рецепт');assert.equal(large.nodes['#root'].querySelector('.recipe-ingredients').children.length,12);large.click('Закрыть');large.click('Выбрать другую пиццу');large.click('Суперкомбо');large.click('Рецепт');assert.equal(large.nodes['#root'].querySelector('.recipe-ingredients').children.length,14);
editor.run("selectedIngredient='ham';addRecipePortion(project.recipes.find(r=>r.id==='combo14'))");assert.equal(editor.run('project.recipes.find(r=>r.id==="combo14").steps.length'),15);assert.equal(editor.run('validate(project).length'),0);assert.equal(editor.run('new Set(project.ingredients.map(i=>i.taskId)).size'),15);
const voice=harness();voice.run("p.recipes[0].voiceAudio='data:audio/wav;base64,AAAA';p.audio.music='data:audio/wav;base64,BBBB';runtime=pizzeriaRuntime(p);");voice.click('Играть');const tonesBeforeVoice=voice.stats.tones;voice.click('Комбо');assert.equal(voice.state().voiceBusy,true);const voiceClip=voice.stats.audios.find(a=>a.src==='data:audio/wav;base64,AAAA');assert.ok(voiceClip);assert.equal(voiceClip.playbackRate,1);assert.equal(voice.stats.tones,tonesBeforeVoice,'No FX during speech');assert.ok(voice.stats.audios.filter(a=>a!==voiceClip).every(a=>a.paused),'Music paused during speech');voiceClip.onended();assert.equal(voice.state().voiceBusy,false);
console.log('PASS: empty initial table, recipe ingredient lists, 12/14-step combos, independent extra portions, movable/resizable tray, prerecorded narration without competing effects.');
const freeTray=harness(true,'PREP'),freeBox=freeTray.nodes['#root'].querySelector('.tray');freeBox.dispatch('pointerdown',{target:freeBox.querySelector('.se'),clientX:100,clientY:100,pointerId:3,button:0});freeBox.dispatch('pointermove',{clientX:100,clientY:200,pointerId:3});freeBox.dispatch('pointerup',{pointerId:3});assert.equal(freeTray.posts.at(-1).value.w,27,'Vertical resize preserves panel width');assert.ok(freeTray.posts.at(-1).value.h>66,'Vertical resize changes panel height');freeBox.dispatch('pointerdown',{target:freeBox.querySelector('.se'),clientX:100,clientY:100,pointerId:4,button:0});const oldTrayHeight=freeTray.posts.at(-1).value.h;freeBox.dispatch('pointermove',{clientX:180,clientY:100,pointerId:4});freeBox.dispatch('pointerup',{pointerId:4});assert.equal(freeTray.posts.at(-1).value.h,oldTrayHeight,'Horizontal resize preserves panel height');
for(let columns=1;columns<=5;columns++){const cells=harness(false,'PREP');cells.run(`p.inventory.columns=${columns};runtime=pizzeriaRuntime(p,'PREP')`);const grid=cells.nodes['#root'].querySelector('.tray-content');assert.equal(grid.style.gridTemplateColumns,`repeat(${columns},minmax(0,1fr))`);grid.clientWidth=312;cells.stats.observers.at(-1).fn();assert.equal(grid.style.gridAutoRows,((312-12-(columns-1)*6)/columns)+'px');const names=cells.nodes['#root'].querySelectorAll('.ingredient');assert.equal(names.length,14);assert.ok(names.every(n=>n.title===n.children[1].textContent&&n.attrs['aria-label']===n.title));}
const fixedCells=harness(false,'PREP');fixedCells.run("p.inventory.squareCells=false;p.inventory.cellHeight=96;runtime=pizzeriaRuntime(p,'PREP')");assert.equal(fixedCells.nodes['#root'].querySelector('.tray-content').style.gridAutoRows,'96px');
editor.run('tab=4;panel()');const squarePanel=editor.all(editor.nodes['#settings']).find(n=>n.tagName==='button'&&n.textContent==='Сделать панель квадратной');assert.ok(squarePanel);squarePanel.onclick();assert.equal(editor.run('project.transform.tray.h/project.transform.tray.w'),16/9,'Panel is a physical square on a 16:9 stage');assert.equal(editor.run('selectedObject'),'tray');editor.run("var authored12=defaultProject();authored12.editorVersion='1.2.0';authored12.inventory={columns:5,cellHeight:90};authored12.transform.tray={x:15,y:30,w:40,h:45};authored12.ingredients.pop();var migrated121=migrateProject(authored12)");assert.equal(editor.run('migrated121.ingredients.length'),13,'Patch upgrade preserves authored ingredients');assert.equal(editor.run('migrated121.inventory.squareCells'),true);assert.equal(editor.run('migrated121.transform.tray.h'),45);
console.log('PASS: independent tray width/height, square panel shortcut, adaptive square cells for 1–5 columns, fixed-height option and project migration.');

const fitting=harness(false,'PREP'),fitGrid=fitting.nodes['#root'].querySelector('.tray-content');fitGrid.clientWidth=260;const fitLabel=fitGrid.querySelector('.ingredient-label');fitLabel.textContent='Очень длинное название ингредиента без сокращений';Object.defineProperties(fitLabel,{scrollWidth:{get(){return Math.min(this.textContent.length*parseFloat(this.style.fontSize)*.6,this.clientWidth)}},scrollHeight:{get(){const size=parseFloat(this.style.fontSize),capacity=Math.max(1,Math.floor(this.clientWidth/(size*.6)));return Math.ceil(this.textContent.length/capacity)*size*1.1}}});
for(const [width,height] of [[18,6],[42,18],[96,34],[240,90]]){fitLabel.clientWidth=width;fitLabel.clientHeight=height;fitting.stats.observers.at(-1).fn();assert.ok(parseFloat(fitLabel.style.fontSize)>0,'Label has nonzero font size');assert.ok(fitLabel.scrollHeight<=height&&fitLabel.scrollWidth<=width,'Full wrapped label fits both dimensions');assert.equal(fitLabel.textContent,'Очень длинное название ингредиента без сокращений');}
const fontLarge=parseFloat(fitLabel.style.fontSize);fitLabel.clientWidth=24;fitLabel.clientHeight=8;fitting.stats.observers.at(-1).fn();assert.ok(parseFloat(fitLabel.style.fontSize)<fontLarge);fitLabel.clientWidth=240;fitLabel.clientHeight=90;fitting.stats.observers.at(-1).fn();assert.equal(parseFloat(fitLabel.style.fontSize),fontLarge,'Enlarging restores readable font size');fitLabel.clientWidth=0;fitLabel.clientHeight=0;fitting.stats.observers.at(-1).fn();assert.equal(parseFloat(fitLabel.style.fontSize),fontLarge,'Hidden preview does not erase text');fitting.run('runtime.destroy()');assert.equal(fitting.stats.observers.at(-1).targets.length,0);assert.equal(fitting.stats.events.resize.length,0);
console.log('PASS: measured label fitting for narrow/wide and short/tall cells, font recovery after resize, hidden previews, observer cleanup and no premature product copies.');

const exportedCSS=g.run("html(defaultProject(),'PREP',false,true)").match(/<style>([\s\S]*?)<\/style>/)[1];assert.ok(/(?:^|})\.ingredient\{/.test(exportedCSS),'Export keeps ingredient cell selector');assert.ok(/(?:^|})\.ingredient-label\{/.test(exportedCSS),'Export keeps visible label selector');assert.ok(!/\.tray\.ingredient/.test(exportedCSS),'Removing editor CSS does not concatenate selectors');assert.ok(!/\.editable/.test(exportedCSS),'Export removes complete editor-only rules');assert.ok(!/cqw|cqh|container-type:size/.test(exportedCSS));console.log('PASS: standalone CSS retains ingredient cells and labels after complete editor-rule removal.');

const returnLabel='Вернуться в меню';
const win=harness(false,'READY');
win.click('Отдать заказ');
assert.ok(win.state().score>0);
for(const game of [win,l]){
 game.click(returnLabel);
 assert.equal(game.state().stage,'MENU');
 assert.equal(game.nodes['#root'].querySelectorAll('.recipe-button').length,6);
 assert.equal(game.state().lives,3);
 assert.equal(game.state().order,0);
 assert.equal(game.state().score,0);
 assert.equal(game.state().bonus,0);
 assert.equal(game.state().done.length,0);
 game.click('Маргарита');
 assert.equal(game.state().recipe,'Маргарита');
 game.click('Принять заказ');game.click('Тесто');game.click('5');
 assert.equal(game.state().stage,'PREP');
}
assert.equal(g.state().stage,'TITLE','Replay still uses the title when enabled');
for(const stage of ['WIN','LOSE']){
 const one=harness();
 one.run(`p.recipes=p.recipes.slice(0,1);runtime=pizzeriaRuntime(p,'${stage}')`);
 assert.ok(!one.nodes['#root'].textContent.includes(returnLabel));
 one.click('Сыграть снова');assert.equal(one.state().stage,'TITLE');
}
const timed=harness();
timed.run("var fire;setInterval=fn=>{fire=fn;return 1};p.titleEnabled=false;p.gameplay.timer=true;p.gameplay.seconds=1;runtime=pizzeriaRuntime(p,'MENU')");
timed.click('Грибная');timed.click('Рецепт');timed.run('fire()');
assert.equal(timed.state().stage,'LOSE');
assert.equal(timed.state().recipeOpen,false);
timed.click(returnLabel);timed.click('Комбо');
assert.ok(timed.nodes['#root'].textContent.includes('0:01'));
console.log('PASS: direct menu return after winning, losing and timeout, new recipe and reset progress, single-recipe replay.');

const sizes=harness(false,'TITLE',true);
const settings=sizes.nodes['#settings'],frame=sizes.nodes['#game'];
for(const [tab,key,percent] of [[1,'title',65],[6,'task',140],[10,'win',85],[10,'lose',125]]){
 sizes.run(`tab=${tab};panel();preview()`);
 const range=settings.querySelectorAll('input').find(n=>n.id===key+'Scale');
 assert.equal(range.type,'range');assert.equal(Number(range.value),100);
 const historySize=sizes.run('history.length');
 const visibleCard=new Node('div');
 frame.contentDocument={querySelector:selector=>selector==='[data-screen="'+key+'"]'?visibleCard:null};
 const initialHTML=frame.srcdoc;
 range.value='95';range.dispatch('input');
 assert.equal(Number(visibleCard.style['--scale']),.95);
 assert.equal(frame.srcdoc,initialHTML,'Live resize keeps the iframe in place');
 range.value=String(percent);range.dispatch('input');range.dispatch('change');
 assert.equal(sizes.run('history.length'),historySize+1);
 assert.ok(frame.srcdoc.includes(',"'+key.toUpperCase()+'",true);'));
 assert.ok(frame.srcdoc.includes('"'+key+'Scale":'+percent));
 assert.ok(settings.textContent.includes(percent+' %'));
}
sizes.nodes['#undo'].click();assert.equal(sizes.run('project.style.loseScale'),100);
sizes.nodes['#redo'].click();assert.equal(sizes.run('project.style.loseScale'),125);
sizes.run("project=migrateProject(JSON.parse(JSON.stringify(project)))");
for(const [key,scale] of Object.entries({title:.65,task:1.4,win:.85,lose:1.25})){
 for(const compact of [false,true]){
  const gameHTML=sizes.run(`html(runtimeProject(project),'${key.toUpperCase()}',false,${compact})`);
  const exported=sizes.run('{'+gameHTML.match(/<script>([\s\S]*?)<\/script>/)[1]+'}');
  const card=sizes.all(sizes.nodes['#root']).find(n=>n.dataset.screen===key);
  assert.equal(Number(card.style['--scale']),scale);
  if(['win','lose'].includes(key)){
   sizes.click(returnLabel);assert.equal(exported.getState().stage,'MENU');
  }
  exported.destroy();
 }
}
sizes.run("var old=defaultProject();old.editorVersion='1.2.2';old.recipes.length=1;delete old.style.titleScale;old=migrateProject(old)");
assert.equal(sizes.run('old.style.titleScale'),100);
assert.equal(sizes.run('old.recipes.length'),1);
console.log('PASS: four independent size sliders, undo/redo, migration, JSON round trip and normal/compact game exports.');

// Use the same layout width before scaling, even when Genially resizes its iframe.
const titleEditor=harness(false,'TITLE',true);
titleEditor.run("project.title='';Object.assign(project.style,{descriptionText:140,titleScale:95,font:'Comic Sans MS, cursive'})");
for(const [editing,compact] of [[true,true],[false,false],[false,true]]){
 let html=titleEditor.run("html("+(editing?'project':'runtimeProject(project)')+",'TITLE',"+editing+","+compact+")");
 if(!editing){
  titleEditor.ctx.exportedTitle=html;
  const embed=titleEditor.run('embed(exportedTitle)');
  html=embed.match(/srcdoc="([^"]*)"/)[1].replaceAll('&quot;','"').replaceAll('&lt;','<').replaceAll('&gt;','>').replaceAll('&amp;','&');
 }
 assert.ok(html.includes('width:var(--titleWidth);aspect-ratio:16/9'));
 assert.ok(html.includes('font-size:calc(16px * var(--descriptionText,1))'));
 const app=harness(),root=app.nodes['#root'];
 app.run('runtime.destroy()');
 let width=editing?1350:1200;
 root.getBoundingClientRect=()=>({width,height:width*9/16});
 const runtime=app.run('{'+html.match(/<script>([\s\S]*?)<\/script>/)[1]+'}');
 const layout=root.querySelector('.title-layout'),card=layout.querySelector('.titlecard');
 assert.equal(card.style['--descriptionText'],1.4);
 assert.equal(card.style['--scale'],.95);
 assert.equal(layout.style.transform,'scale('+width/1350+')');
 for(width of [1350,1200,768,1920]){
  app.stats.events.resize.forEach(fn=>fn());
  assert.equal(root.querySelector('.titlecard'),card);
  assert.equal(layout.style['--titleWidth'],'1350px');
  assert.equal(layout.style.transform,'scale('+width/1350+')');
 }
 app.click('Играть');assert.equal(runtime.getState().stage,'MENU');
 app.stats.events.resize.forEach(fn=>fn());
 app.click('Назад');assert.equal(root.querySelector('.title-layout').style.transform,'scale('+width/1350+')');
 runtime.destroy();
}
console.log('PASS: stable title layout in preview and both Genially exports, resizing and menu return.');

const math=harness();
math.ctx.formula=String.raw`π × √9 ≤ x² ÷ ½ | $\frac{1}{2}$ | <math><mi>x</mi></math>`;
math.run("Object.assign(p.tasks[0],{type:'input',question:formula,accepted:['1,5'],normalize:true});runtime=pizzeriaRuntime(p,'TASK',false,PizzaMath.prepare(p))");
const question=math.nodes['#root'].querySelector('h2');
assert.ok(question.innerHTML.includes('<mfrac>'));
assert.ok(question.innerHTML.includes('&lt;math&gt;'));
assert.ok(!question.innerHTML.includes('<math><mi>x'));
function submit(value){
 math.nodes['#root'].querySelector('input').value=value;
 math.click('Проверить');
 return math.state().stage;
}
assert.equal(submit('15'),'TASK');
assert.equal(submit('3/2'),'TASK');
assert.equal(submit('1.5'),'PREP');
math.run("p.tasks[0].normalize=false;runtime=pizzeriaRuntime(p,'TASK')");
assert.equal(submit('1.5'),'TASK');
assert.equal(submit('1,5'),'PREP');
math.run("Object.assign(p.tasks[0],{accepted:['Ёж спит.'],normalize:true});runtime=pizzeriaRuntime(p,'TASK')");
assert.equal(submit('  еж    спит! '),'PREP');
console.log('PASS: rendered math and escaped markup, decimal separators, exact input and ordinary text normalization.');

const author=harness(false,'TITLE',true);
const formulas=author.run('PizzaMath');
assert.equal(formulas.templates.length,45);
assert.equal(new Set(formulas.templates.map(t=>t.section)).size,11);
for(const {tex} of formulas.templates){
 for(const mark of ['','$','$$']){
  const result=formulas.render(mark+tex+mark);
  assert.ok(result&&!result.invalid,tex);
  assert.ok(result.html.includes('<math '),tex);
  assert.ok(result.html.includes('class="katex-html"'),tex);
  assert.equal(result.html.includes('class="katex-display"'),mark==='$$',tex);
 }
}
const system='\\begin{cases} x+y=5 \\\\\nx-y=1 \\end{cases}';
const quad='\\frac{-b \\pm\n\\sqrt{b^2-4ac}}{2a}';
const bracket='\\left( \\frac{a}{b}\n\\right)';
for(const formula of [system,quad,bracket]){
 for(const mark of ['','$','$$']){
  const ans=formulas.splitAnswers(mark+formula+mark+'\n$4$');
  assert.equal(ans.length,2);
  assert.ok(!formulas.render(ans[0]).invalid);
 }
}
assert.equal(formulas.render(system).html.match(/<mtr>/g).length,2);
assert.ok(formulas.render('$\\sqrt[3]{x}$').html.includes('<mroot>'));
assert.ok(formulas.render('$\\frac{3}$').invalid);
assert.equal(formulas.render('Сколько будет 2 + 3?'),null);
assert.ok(!formulas.render('Тест <img> $x^2$').html.includes('<img>'));
assert.ok(!formulas.render('$\\href{https://example.com}{x}$').html.includes('href='));
const mixed=formulas.render('Сравните $x^2$ и $x_1$. Затем $$\\frac{a}{b}$$');
assert.equal(mixed.html.match(/<math /g).length,3);
console.log('PASS: all 45 examples from 11 sections, bare, inline and display math, multiline options, invalid commands and literal HTML.');

author.run('tab=6;panel();preview()');
const panel=author.nodes['#settings'];
const findControl=label=>all(panel).find(n=>n.attrs['aria-label']===label);
const chooseTemplate=findControl('Шаблон формулы');
const options=findControl('Варианты — каждый с новой строки');
options.dispatch('focus');
options.selectionStart=2;options.selectionEnd=3;
chooseTemplate.value='4';chooseTemplate.onchange();
all(panel).find(n=>n.textContent==='Вставить формулу').click();
assert.equal(author.run('selectedTask(project,project.recipes[0],project.ingredients[0]).options[1]'),'$\\frac{3}{4}$');
assert.ok(author.nodes['#game'].srcdoc.includes('data:font/woff2;base64,'));
author.nodes['#undo'].click();
assert.equal(author.run('selectedTask(project,project.recipes[0],project.ingredients[0]).options[1]'),'5');
author.nodes['#redo'].click();
assert.equal(author.run('selectedTask(project,project.recipes[0],project.ingredients[0]).options[1]'),'$\\frac{3}{4}$');
author.ctx.allMath=formulas.templates.map(t=>'$$'+t.tex+'$$').join('\n');
author.run("project.tasks[0]=clone(project.recipes[0].tasks[0]);project.tasks[0].id=project.ingredients[0].taskId;project.recipes[0].tasks=[];project.tasks[0].question=allMath;project.tasks[0].explanation='$x^2$';project.gameplay.explain=true;project.tasks[0].shuffle=false;project=migrateProject(JSON.parse(JSON.stringify(project)))");
for(const [editing,compact] of [[true,true],[false,false],[false,true]]){
 const out=author.run('html(runtimeProject(project),"TASK",'+editing+','+compact+')');
 assert.equal(out.match(/data:font\/woff2;base64,/g).length,20);
 assert.ok(!out.includes('url(fonts/')&&!out.includes('<script src='));
 const embedded=author.run('embed('+JSON.stringify(out)+')');
 assert.ok(embedded.includes('data:font/woff2;base64,'));
 const standalone=harness();
 const runtime=standalone.run('{'+out.match(/<script>([\s\S]*?)<\/script>/)[1]+'}');
 const root=standalone.nodes['#root'];
 assert.equal(root.querySelector('h2').innerHTML.match(/<math /g).length,45);
 const answers=root.querySelectorAll('.answer-button');
 assert.ok(answers[1].innerHTML.includes('<mfrac>'));
 answers[0].click();
 assert.ok(root.querySelector('.feedback').querySelectorAll('span')[1].innerHTML.includes('<msup>'));
 answers[1].click();assert.equal(runtime.getState().stage,'PREP');
 runtime.destroy();
}
console.log('PASS: formula insertion, undo/redo, persistence, offline preview and exports, answers, feedback and Genially code.');
for(const type of ['oral','order','multiple','input']){
 author.ctx.taskType=type;
 author.ctx.systemText='$$'+system+'$$';
 author.run("Object.assign(project.tasks[0],{type:taskType,question:'$x^2$',options:['$x_1$','$x_2$'],correct:[0],reference:systemText,accepted:['$x^2$']})");
 const standalone=harness(),out=author.run("html(runtimeProject(project),'TASK',false,true)");
 const runtime=standalone.run('{'+out.match(/<script>([\s\S]*?)<\/script>/)[1]+'}');
 const root=standalone.nodes['#root'];
 if(type==='oral'){
  standalone.click('Показать ответ');
  assert.ok(all(root).some(n=>n.innerHTML?.includes('<mtable ')));
 }else if(type==='order'){
  root.querySelector('.sortrow').children[2].click();
  assert.ok(root.querySelector('.sortrow').children[0].innerHTML.includes('<msub>'));
 }else{
  if(type==='input')root.querySelector('input').value='x^2';
  else root.querySelector('.answer-button').click();
  standalone.click('Проверить');
  assert.equal(runtime.getState().stage,'PREP');
 }
 runtime.destroy();
}
console.log('PASS: formula answers in oral, ordering, multiple-choice and free-text tasks.');

function launchEditor(saved){
 const writes=[],read={result:saved};
 const store={
  get(key){assert.equal(key,'autosave');return read},
  put(project,key){assert.equal(key,'autosave');writes.push(structuredClone(project))}
 };
 const request={result:{transaction(name){assert.equal(name,'projects');return {objectStore:()=>store}}}};
 const app=harness(false,'TITLE',true,{open:()=>request});
 assert.equal(app.body.inert,true);
 request.onsuccess();
 assert.equal(writes.length,0);
 read.onsuccess();
 assert.equal(app.body.inert,false);
 const dialog=app.body.querySelector('dialog');
 return {app,writes,dialog};
}
const firstLaunch=launchEditor();
assert.equal(firstLaunch.dialog,null);
assert.equal(firstLaunch.writes.length,1);
const savedDraft=firstLaunch.writes[0];
savedDraft.title='Мой проект с дробями';
savedDraft.editorVersion='1.4.0';
savedDraft.tasks[0].question='$x^2$';
for(const choice of ['Продолжить редактирование','Начать новый проект','Escape']){
 const {app,writes,dialog}=launchEditor(structuredClone(savedDraft));
 assert.ok(dialog.open);
 assert.ok(dialog.textContent.includes(savedDraft.title));
 assert.ok(dialog.textContent.includes('Последнее изменение'));
 assert.ok(!dialog.textContent.includes('github.io'));
 assert.deepEqual(dialog.querySelectorAll('button').map(b=>b.textContent),['Продолжить редактирование','Начать новый проект']);
 app.stats.events.pagehide[0]();
 assert.equal(writes.length,0,'No overwrite before choosing');
 if(choice==='Escape')dialog.dispatch('cancel');
 else dialog.querySelectorAll('button').find(b=>b.textContent===choice).click();
 assert.equal(app.body.querySelector('dialog'),null);
 if(choice==='Начать новый проект'){
  assert.equal(app.run('project.title'),'Пиццерия знаний');
  assert.equal(writes.length,1);
  assert.equal(writes[0].title,'Пиццерия знаний');
  app.nodes['#undo'].click();
  assert.equal(writes.at(-1).title,savedDraft.title);
 }else assert.equal(writes.length,0);
 assert.equal(app.run('project.title'),savedDraft.title);
 assert.equal(app.run('project.tasks[0].question'),'$x^2$');
 assert.ok(app.nodes['#game'].srcdoc.includes(savedDraft.title));
 app.run("change(()=>project.title='Изменено перед закрытием')");
 app.stats.events.pagehide[0]();
 assert.equal(writes.at(-1).title,'Изменено перед закрытием');
 const next=launchEditor(writes.at(-1));
 assert.ok(next.dialog.textContent.includes('Изменено перед закрытием'));
}
const buttonIn=(parent,label)=>parent.querySelectorAll('button').find(b=>b.textContent===label);
const fresh=firstLaunch.app;
buttonIn(fresh.nodes['#settings'],'Новый проект').click();
buttonIn(fresh.body,'Продолжить редактирование').click();
assert.equal(fresh.body.querySelector('dialog'),null);
fresh.run('tab=3;panel()');
buttonIn(fresh.nodes['#settings'],'Удалить').click();
buttonIn(fresh.body,'Отмена').click();
assert.equal(fresh.run('project.recipes.length'),6);
buttonIn(fresh.nodes['#settings'],'Удалить').click();
buttonIn(fresh.body,'Удалить').click();
assert.equal(fresh.run('project.recipes.length'),5);
assert.ok(!/\bconfirm\s*\(/.test(source));
console.log('PASS: first launch, resume, Escape, new project, undo, autosave on exit and in-editor deletion dialogs.');

const kitchen=harness(false,'TITLE',true);
const panel15=kitchen.nodes['#settings'];
const field15=label=>all(panel15).find(n=>n.attrs['aria-label']===label);
function choose15(label,value){
 const select=field15(label);assert.ok(select,label);
 select.value=value;select.onchange();
}
function edit15(label,value){
 const input=field15(label);assert.ok(input,label);input.value=value;input.dispatch('input');
}
function export15(stage='MENU',compact=true){
 const out=kitchen.run("html(runtimeProject(project),'"+stage+"',false,"+compact+")");
 const app=harness();
 app.ctx.gameCode=out;
 const runtime=app.run('{'+out.match(/<script>([\s\S]*?)<\/script>/)[1]+'}');
 return {app,runtime,root:app.nodes['#root'],out};
}
const page=fs.readFileSync('index.html','utf8');
assert.ok(!/ГОТОВО К УРОКУ|Код для Genially|id="code"|exportcard/.test(page));
assert.ok(page.includes('id="copy"'));
assert.equal(field15('Меню').children.length,5);
assert.ok(field15('Шрифт игры').children.length>=20);
for(const kind of ['pizza','soup','salad','dessert','shake']){
 choose15('Меню',kind);
 assert.equal(kitchen.run('project.dish'),kind);
 assert.equal(kitchen.run('validate(project).length'),0);
 assert.ok(kitchen.run('project.recipes.every(r=>r.image&&r.steps.every(id=>project.ingredients.find(i=>i.id===id).image))'));
 assert.ok(kitchen.run('(()=>{const q=project.recipes.flatMap(r=>r.steps.map(id=>selectedTask(project,r,project.ingredients.find(i=>i.id===id)).question));return q.length===new Set(q).size})()'),'Unique questions for '+kind);
 if(kind==='pizza')continue;
 const {app,runtime,root,out}=export15();
 assert.ok(!out.includes('"menus":'));
 const recipes=kitchen.run('project.recipes');
 for(const recipe of recipes){
  app.click(recipe.name);app.click('Принять заказ');
  for(const step of recipe.steps){
   const ing=kitchen.run('project.ingredients').find(i=>i.id===step);
   const q=recipe.tasks.find(t=>t.ingredientId===step)||kitchen.run('project.tasks').find(t=>t.id===ing.taskId);
   app.click(ing.name);
   assert.equal(root.querySelector('.taskcard').querySelector('h2').textContent,q.question);
   app.click(q.options[q.correct[0]]);
  }
  assert.equal(runtime.getState().stage,'READY');
  app.click('Отдать заказ');app.click(returnLabel);
  const completed=root.querySelectorAll('.recipe-button').find(b=>b.querySelector('strong').textContent===recipe.name);
  assert.ok(completed.disabled&&completed.textContent.includes('Заказ выполнен'));
  completed.onclick();assert.equal(runtime.getState().stage,'MENU');
 }
 assert.ok(root.querySelectorAll('.recipe-button').every(b=>b.disabled));
 app.click('Сыграть снова');app.click('Играть');
 assert.ok(root.querySelectorAll('.recipe-button').every(b=>!b.disabled));
 runtime.destroy();
}
console.log('PASS: five menu presets, independent questions, all eight new recipes, completed locks and replay.');
choose15('Меню','pizza');
kitchen.run("tab=6;panel()");
choose15('Пицца','combo');choose15('Ингредиент','dough');
edit15('Вопрос','Мой первый вопрос');
choose15('Пицца','margherita');
assert.notEqual(field15('Вопрос').value,'Мой первый вопрос');
edit15('Вопрос','Мой второй вопрос');
choose15('Пицца','combo');assert.equal(field15('Вопрос').value,'Мой первый вопрос');
kitchen.run("tab=0;panel()");
choose15('Меню','salad');kitchen.run("project=migrateProject(JSON.parse(JSON.stringify(project)));panel()");
choose15('Меню','pizza');
for(const [recipe,question15] of [['Комбо','Мой первый вопрос'],['Маргарита','Мой второй вопрос']]){
 const {app,root}=export15('MENU',false);
 app.click(recipe);app.click('Принять заказ');app.click('Тесто');
 assert.equal(root.querySelector('h2').textContent,question15);
}
const lock=harness(false,'READY');
lock.click('Отдать заказ');lock.click(returnLabel);lock.click('Назад');
const hotspot=lock.nodes['#root'].querySelectorAll('.menu-hotspot').find(b=>b.textContent==='Комбо');
assert.equal(hotspot.disabled,true);hotspot.onclick();assert.equal(lock.state().stage,'TITLE');
lock.click('Играть');lock.click('Маргарита');lock.click('Принять заказ');lock.click('Тесто');
for(let n=0;n<3;n++)lock.click('4');
lock.click(returnLabel);assert.ok(lock.nodes['#root'].querySelector('.recipe-button').disabled);
console.log('PASS: different tasks for shared ingredients survive JSON and category changes. No reopening via the title or after losing.');
for(const lang of kitchen.run('Object.keys(GAME_LANGUAGES)')){
 choose15('Язык игры',lang);
 const labels=kitchen.run('gameStrings(project.language)');
 assert.ok(labels.length===36&&labels.every(Boolean));
 const {app,root,runtime}=export15('TITLE');
 assert.equal(app.ctx.document.documentElement.lang,lang);
 assert.equal(app.ctx.document.documentElement.dir,['he','ar','fa'].includes(lang)?'rtl':'ltr');
 app.click(labels[0]);assert.equal(root.querySelector('h2').textContent,labels[15]);
 root.querySelector('.recipe-button').click();app.click(labels[1]);
 const ing=root.querySelector('.ingredient');if(lang!=='ru')assert.notEqual(ing.textContent,'Тесто');
 ing.click();assert.equal(root.querySelector('h2').textContent,'Мой первый вопрос');
 runtime.destroy();
}
choose15('Язык игры','ru');choose15('Шрифт игры','Nunito');
assert.ok(export15().out.includes('font-family:"Nunito"'));
for(const [tab,id] of [[0,'titleText'],[0,'descriptionText'],[10,'winText'],[10,'loseText']]){
 kitchen.run('tab='+tab+';panel()');
 const slider=all(panel15).find(n=>n.id===id);assert.ok(slider);slider.value='135';slider.dispatch('input');slider.dispatch('change');
 assert.equal(kitchen.run('project.style.'+id),135);
}
for(const [stage,key] of [['TITLE','titleText'],['WIN','winText'],['LOSE','loseText']]){
 const {root}=export15(stage);const card=root.querySelector(stage==='TITLE'?'.titlecard':'.final');
 assert.equal(card.style['--'+key],1.35);
 if(stage==='TITLE')assert.equal(card.style['--descriptionText'],1.35);
}
const listGame=harness(true,'PREP'),slip=listGame.nodes['#root'].querySelector('.receipt');
function dragSlip(target,x,y){
 slip.dispatch('pointerdown',{target,clientX:0,clientY:0,pointerId:1,button:0});
 slip.dispatch('pointermove',{clientX:x,clientY:y,pointerId:1});slip.dispatch('pointerup',{pointerId:1});
 return listGame.posts.at(-1);
}
const moved=dragSlip(slip,-240,100);assert.equal(moved.key,'receipt');assert.equal(moved.value.x,54);
const wider=dragSlip(slip.querySelector('.se'),48,0);assert.equal(wider.value.w,28);assert.equal(wider.value.h,47);
const shorter=dragSlip(slip.querySelector('.se'),0,-135);assert.equal(shorter.value.h,27);
kitchen.stats.events.message[0]({source:kitchen.nodes['#game'].contentWindow,data:shorter});
const savedSlip=export15('PREP').root.querySelector('.receipt');
assert.equal(savedSlip.style.left,'54%');assert.equal(savedSlip.style.width,'28%');assert.equal(savedSlip.style.height,'27%');
assert.ok(!savedSlip.querySelector('.resize-handle'));
console.log('PASS: 15 languages, embedded font, independent text sliders, resizable and movable ingredient list, standalone geometry.');
kitchen.run("tab=5;panel()");
const gallery15=panel15.querySelector('.food-library');
gallery15.parentElement.open=true;gallery15.parentElement.dispatch('toggle');
assert.equal(gallery15.children.length,30);
buttonIn(gallery15,'Морковь').click();
assert.equal(kitchen.run('project.ingredients.find(i=>i.id===selectedIngredient).image'),kitchen.run("asset('carrot')"));
kitchen.run("tab=3;panel()");
const dishes15=panel15.querySelector('.food-library');
dishes15.parentElement.open=true;dishes15.parentElement.dispatch('toggle');
assert.equal(dishes15.children.length,14);
assert.ok(dishes15.children.every(b=>b.querySelector('img').src));
console.log('PASS: ingredient and finished-dish galleries.');
const actualAssets=vm.createContext({});
for(const file of [...page.matchAll(/<script src="(starter-[^"?]+)/g)].map(m=>m[1])){
 vm.runInContext(fs.readFileSync(file,'utf8'),actualAssets);
}
kitchen.ctx.STARTER_ASSETS=vm.runInContext('STARTER_ASSETS',actualAssets);
for(const tab of [5,3]){
 kitchen.run('tab='+tab+';panel()');
 const collection=panel15.querySelector('.food-library');
 collection.parentElement.open=true;collection.parentElement.dispatch('toggle');
 for(const item of collection.children)assert.ok(item.querySelector('img').src.startsWith('data:image/'),item.textContent);
}
console.log('PASS: all 44 gallery pictures available from bundled files.');

const rules=harness(false,'TITLE',true);
const continueBox=()=>rules.nodes['#settings'].querySelectorAll('.checkline')
 .find(n=>n.textContent==='Продолжать игру после неверного ответа').querySelector('input');
rules.run("tab=6;panel()");
assert.equal(continueBox().checked,false);
rules.run("delete project.gameplay.continueOnWrong;project=migrateProject(project);panel()");
assert.equal(continueBox().checked,false);
continueBox().checked=true;continueBox().onchange();
assert.ok(rules.nodes['#game'].srcdoc.includes('"continueOnWrong":true'));
rules.nodes['#undo'].click();assert.equal(continueBox().checked,false);
rules.nodes['#redo'].click();assert.equal(continueBox().checked,true);
rules.run("project=migrateProject(JSON.parse(JSON.stringify(project)));switchMenu('soup');panel()");
assert.equal(continueBox().checked,true);
rules.run("switchMenu('pizza');project.gameplay.lives=7");
for(const compact of [false,true]){
 const out=rules.run("html(runtimeProject(project),'PREP',false,"+compact+")");
 const game=harness(),root=game.nodes['#root'];
 const runtime=game.run('{'+out.match(/<script>([\s\S]*?)<\/script>/)[1]+'}');
 game.click('Тесто');game.click('4');
 assert.equal(runtime.getState().stage,'PREP');
 assert.equal(root.querySelector('.notice').textContent,'Неверно');
 assert.ok(root.querySelector('.pizza-zone').children.length);
 game.click('Томатный соус');game.click('3');game.click('Проверить');
 game.click('Сыр');game.click('Неверно');
 game.click('Пепперони');
 if(root.querySelector('.sortrow').children[0].textContent==='1')root.querySelector('.sortrow').children[2].click();
 game.click('Проверить');
 game.click('Грибы');root.querySelector('input').value='0';game.click('Проверить');
 game.click('Оливки');game.click('6');
 const state=runtime.getState();
 assert.equal(state.stage,'READY');assert.equal(state.lives,1);
 assert.equal(state.score,0);assert.equal(state.bonus,0);
 assert.deepEqual(Array.from(state.done),['dough','sauce','cheese','pepperoni','mushrooms','olives']);
 game.click('Отдать заказ');assert.equal(runtime.getState().stage,'WIN');
 runtime.destroy();
}
const retry=harness(false,'PREP');
retry.click('Тесто');retry.click('4');
assert.equal(retry.state().stage,'TASK');
assert.equal(retry.nodes['#root'].querySelector('.lives').textContent,'♥ 2');
retry.click('6');retry.click('5');
assert.equal(retry.state().lives,1);assert.equal(retry.state().score,100);
assert.equal(retry.state().bonus,1);
const lastLife=harness(false,'PREP');
lastLife.run("p.gameplay.continueOnWrong=true;p.gameplay.explain=true;p.tasks[0].explanation='Разбор ошибки'");
lastLife.click('Тесто');lastLife.click('4');
assert.equal(lastLife.nodes['#root'].querySelector('.feedback').textContent,'Неверно · Разбор ошибки');
lastLife.click('Закрыть');lastLife.click('Томатный соус');lastLife.click('Проверить');
lastLife.click('Закрыть');lastLife.click('Сыр');lastLife.click('Неверно');
assert.equal(lastLife.state().stage,'LOSE');
assert.equal(lastLife.state().done.length,2);
console.log('PASS: retry and continue after errors, lives, explanations, all task types, editor settings and standalone exports.');
