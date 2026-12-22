'use strict';
const clone=x=>Array.isArray(x)?x.map(clone):x&&typeof x==='object'?Object.fromEntries(Object.entries(x).map(([k,v])=>[k,clone(v)])):x;
const asset=n=>STARTER_ASSETS[n]||'';
function defaultProject(){
 const names=['Тесто','Томатный соус','Сыр','Пепперони','Грибы','Помидоры','Базилик','Оливки','Ветчина','Курица','Сладкий перец','Кукуруза','Ананас','Лук'],keys=['dough','sauce','cheese','pepperoni','mushrooms','tomato','basil','olives','ham','chicken','pepper','corn','pineapple','onion'];
 const recipes=[{id:'combo',name:'Комбо',image:asset('pizza-combo'),steps:['dough','sauce','cheese','pepperoni','mushrooms','olives']},{id:'margherita',name:'Маргарита',image:asset('pizza-margherita'),steps:['dough','sauce','cheese','tomato','basil']},{id:'pepperoni',name:'Пепперони',image:asset('pizza-pepperoni'),steps:['dough','sauce','cheese','pepperoni']},{id:'mushroom',name:'Грибная',image:asset('pizza-mushroom'),steps:['dough','sauce','cheese','mushrooms']},{id:'combo12',name:'Большое комбо',image:asset('pizza-combo12'),steps:keys.slice(0,12)},{id:'combo14',name:'Суперкомбо',image:asset('pizza-combo14'),steps:[...keys]}];
 recipes.forEach(r=>{r.voiceAudio=asset('voice-'+r.id);r.voiceText='Приготовь мне, пожалуйста, пиццу «'+r.name+'»!'});
 return seedRecipeTasks({schemaVersion:1,dish:'pizza',editorVersion:'1.5.2',createdAt:new Date().toISOString(),updatedAt:new Date().toISOString(),title:'Пиццерия знаний',description:'Каждый ингредиент — новое открытие. Выполни задания и приготовь самую вкусную пиццу!',titleEnabled:true,language:'ru',volume:.5,
 screens:{title:asset('interior'),kitchen:asset('interior'),counter:asset('counter-deep'),base:asset('dough'),menu:asset('menu'),winImage:asset('pizza-combo'),loseImage:'',winTitle:'Отличная работа, шеф!',loseTitle:'Попробуем ещё раз?',winText:'Все заказы готовы. Спасибо за вкусный урок!',loseText:'Немного практики — и всё получится.'},recipes,
 orders:[{id:'order-1',name:'Алекс',recipeId:'combo',recipe:'Комбо',requestPrefix:'Приготовь мне, пожалуйста, пиццу',message:'Приготовь мне, пожалуйста, пиццу «Комбо»!',client:asset('customer-plain'),finished:asset('pizza-combo'),steps:[...recipes[0].steps]}],
 ingredients:keys.map((id,i)=>({id,name:names[i],image:asset(id)||asset('topping-'+id),toppingImage:id==='dough'?asset('dough'):asset('topping-'+id),isBase:id==='dough',taskId:'task-'+id,placement:id==='tomato'?{x:18,y:8,w:33,h:33,rotation:0,opacity:1,z:i+3}:{x:7,y:7,w:86,h:86,rotation:0,opacity:1,z:i+3},copies:id==='tomato'?[{x:53,y:12,w:33,h:33,rotation:0,opacity:1,z:i+3},{x:12,y:42,w:33,h:33,rotation:0,opacity:1,z:i+3},{x:52,y:45,w:33,h:33,rotation:0,opacity:1,z:i+3},{x:34,y:28,w:33,h:33,rotation:0,opacity:1,z:i+3}]:[]})),
 tasks:keys.map((id,i)=>({id:'task-'+id,type:(['single','multiple','oral','order','input','single','single','single'][i]||'single'),question:['Сколько будет 2 + 3?','Выберите чётные числа.','Назовите три овоща.','Расположите числа по возрастанию.','Сколько будет 3 × 3?','Какого цвета спелый помидор?','Базилик — это…','Сколько будет 4 + 4?','Сколько будет 6 + 4?','Какое число больше остальных?','Продолжите ряд: 2, 4, 6, …','Сколько десятков в числе 30?','Какое число нечётное?','Сколько будет 12 − 7?'][i],options:[['4','5','6'],['2','3','4'],[],['1','2','3'],[],['Красный','Синий','Белый'],['Пряная трава','Фрукт','Злак'],['6','7','8'],['8','10','12'],['4','9','6'],['7','8','9'],['2','3','4'],['2','5','8'],['4','5','6']][i],correct:i===1?[0,2]:i===0?[1]:i===7?[2]:i>=8?[1]:[0],accepted:['9','девять'],reference:'Например: морковь, огурец, помидор.',explanation:'Проверьте, все ли условия задания вы учли.',shuffle:true,normalize:true,caseSensitive:false,image:''})),
 style:{titleText:100,descriptionText:100,winText:100,loseText:100,titleScale:100,taskScale:100,winScale:100,loseScale:100,accent:'#2f7f78',card:'#fff8e9',font:'Arial, sans-serif',radius:16,questionSize:24,buttonBg:'#2f7f78',buttonText:'#ffffff',buttonSize:18,buttonHeight:44,buttonPadding:20,buttonGlow:false,glowColor:'#eab866',glowSize:18,answerBg:'#fff6df',answerText:'#35483e'},
 gameplay:{lives:3,timer:false,seconds:300,points:true,pointsPerTask:100,orderPoints:250,bonuses:true,combo:true,penalty:false,strict:true,explain:false,continueOnWrong:false},audio:{enabled:true,builtIn:true,voice:true,voiceVolume:1,speechRate:.85},inventory:{columns:2,cellHeight:74,squareCells:true},
 transform:{receipt:{x:74,y:17,w:24,h:47,rotation:0,opacity:1,z:12},customer:{x:4,y:14,w:39,h:84,rotation:0,opacity:1,z:3},counter:{x:1,y:30,w:98,h:66,rotation:0,opacity:1,z:2},menu:{x:4,y:17,w:30,h:70,rotation:0,opacity:1,z:2},pizza:{x:38,y:31,w:48,h:48,rotation:0,opacity:1,z:6},tray:{x:3,y:24,w:27,h:66,rotation:0,opacity:1,z:8}}});
}
function migrateProject(q){
 const defaults=defaultProject();if(!q||q.schemaVersion!==1)throw Error('Неподдерживаемая версия проекта.');
 q.dish=q.dish||'pizza';
 if(q.gameplay)q.gameplay.continueOnWrong??=false;
 const previous=q.editorVersion||'1.0.0',upgrading=/^1\.[01]\./.test(previous);
 q.style={...defaults.style,...q.style};q.audio={...defaults.audio,...q.audio};q.inventory={...defaults.inventory,...q.inventory};q.transform={...defaults.transform,...q.transform};
 if(previous==='1.0.0'){q.screens.counter=defaults.screens.counter;q.transform.customer=clone(defaults.transform.customer);q.transform.counter=clone(defaults.transform.counter);}
 if(upgrading){const ids=new Set(q.ingredients.map(i=>i.id));defaults.ingredients.forEach(i=>{if(!ids.has(i.id)){q.ingredients.push(clone(i));if(!q.tasks.some(t=>t.id===i.taskId))q.tasks.push(clone(defaults.tasks.find(t=>t.id===i.taskId)))}});}
 if(!q.recipes?.length)q.recipes=clone(defaults.recipes);
 else if(upgrading)defaults.recipes.filter(r=>['combo12','combo14'].includes(r.id)&&!q.recipes.some(existing=>existing.id===r.id)).forEach(r=>q.recipes.push(clone(r)));
 q.ingredients.forEach(i=>{if(!i.toppingImage)i.toppingImage=asset('topping-'+i.id)||i.image;if(!i.placement)i.placement={x:7,y:7,w:86,h:86,rotation:0,opacity:1,z:3};i.isBase=i.isBase??i.id==='dough'});
 if(upgrading)q.recipes.forEach(r=>{const preset=defaults.recipes.find(d=>d.id===r.id);if(!r.voiceAudio&&preset){r.voiceAudio=preset.voiceAudio;r.voiceText=preset.voiceText;}});
 q.orders.forEach(o=>{if(o.client===asset('customer'))o.client=asset('customer-plain');o.recipeId=o.recipeId||q.recipes.find(r=>r.name===o.recipe||r.steps.join()===o.steps.join())?.id||'custom';o.requestPrefix=o.requestPrefix||'Приготовь мне, пожалуйста, пиццу'});
 q.editorVersion=defaults.editorVersion;return q;
}
let project=defaultProject(),tab=0,testing=false,history=[],future=[],optimized=false,revision=0,exportRevision=-1,exportHtml='',autosaveTimer,db,selectedOrder=0,selectedIngredient='dough',selectedRecipe='combo',selectedObject='receipt',previewTask='',finalPreview='WIN';
const tabs=['Проект','Титульный лист','Клиенты и заказы','Меню и блюда','Кухня и раскладка','Ингредиенты','Задания','Кнопки и стиль','Жизни, таймер, баллы','Звуки','Финальные экраны'];
const types={single:'Один ответ',multiple:'Несколько ответов',oral:'Устный ответ',order:'Расставить по порядку',input:'Ввод ответа'};
const $=s=>document.querySelector(s),el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n};
function toast(text){$('#toast').textContent=text;$('#toast').style.display='block';setTimeout(()=>$('#toast').style.display='none',4000)}
function checkpoint(){history.push(clone(project));if(history.length>30)history.shift();future=[]}
function invalidate(){revision++;exportHtml='';project.updatedAt=new Date().toISOString();clearTimeout(autosaveTimer);autosaveTimer=setTimeout(persist,700)}
function change(fn,rebuild=false){checkpoint();fn();invalidate();preview();if(rebuild)panel()}
function field(parent,label,value,fn,type='text',limits={}){
 if(type==='checkbox'){const line=el('label',undefined,'checkline'),n=el('input');n.type=type;n.checked=value;n.onchange=()=>change(()=>fn(n.checked));line.append(n,el('span',label));parent.append(line);return n}
 const l=el('label',label),n=el(type==='textarea'?'textarea':'input');if(type!=='textarea')n.type=type;n.value=value??'';Object.assign(n,limits);n.addEventListener(['text','textarea','number','color','range'].includes(type)?'input':'change',()=>{if((type==='number'||type==='range')&&n.value==='')return;change(()=>fn(type==='number'||type==='range'?Number(n.value):n.value))});parent.append(l,n);return n;
}
function windowSize(parent,key,label,textKey){
 const prop=textKey||key+'Scale',slider=el('input'),caption=el('label',label,'size-label'),value=el('output');
 slider.type='range';slider.id=prop;slider.min=textKey?50:65;slider.max=textKey?220:140;slider.step=5;slider.value=project.style[prop];
 slider.setAttribute('aria-label',label);
 caption.htmlFor=prop;caption.append(value);parent.append(caption,slider);
 const display=()=>{value.textContent=slider.value+' %';slider.setAttribute('aria-valuetext',value.textContent)};
 display();
 let dragging=false;
 slider.addEventListener('input',()=>{
  const first=!dragging;
  if(first)checkpoint();
  dragging=true;display();project.style[prop]=Number(slider.value);invalidate();
  if(tab===10)finalPreview=key.toUpperCase();
  // Avoid rebuilding the iframe with all embedded media on each pointer move.
  const card=$('#game').contentDocument?.querySelector('[data-screen="'+key+'"]');
  if(testing||!card){testing=false;if(first)preview()}
  else card.style.setProperty(textKey?'--'+textKey:'--scale',Number(slider.value)/100);
 });
 slider.addEventListener('change',()=>{dragging=false;preview()});
}
function select(parent,label,value,options,fn,mutates=true){parent.append(el('label',label));const n=el('select');n.setAttribute('aria-label',label);Object.entries(options).forEach(([v,t])=>{const option=el('option',t);option.value=v;n.append(option)});n.value=value;n.onchange=()=>mutates?change(()=>fn(n.value),true):fn(n.value);parent.append(n);return n}
function btn(parent,label,fn,cls=''){const b=el('button',label,cls);b.onclick=fn;parent.append(b);return b}
function group(parent,title,open=false){const details=el('details',undefined,'control-group');details.open=open;details.append(el('summary',title));const body=el('div',undefined,'group-body');details.append(body);parent.append(details);return body}
function selectedClient(){selectedOrder=Math.min(selectedOrder,project.orders.length-1);return project.orders[selectedOrder]}
function recipeOptions(){return Object.fromEntries(project.recipes.map(r=>[r.id,r.name]))}
function ingredientOptions(){return Object.fromEntries(project.ingredients.map(i=>[i.id,i.name]))}
function setRecipe(o,id){const r=project.recipes.find(r=>r.id===id);if(!r){if(id==='custom')o.recipeId='custom';return}o.recipeId=id;o.recipe=r.name;o.steps=[...r.steps];o.finished=r.image;o.message=(o.requestPrefix||'Приготовь мне, пожалуйста, пиццу')+' «'+r.name+'»!'}
function chooseIngredient(s){if(!project.ingredients.some(i=>i.id===selectedIngredient))selectedIngredient=project.ingredients[0]?.id;select(s,'Ингредиент',selectedIngredient,ingredientOptions(),v=>{selectedIngredient=v;previewTask='';panel();preview()},false);return project.ingredients.find(i=>i.id===selectedIngredient)}
async function readMedia(file,light=false){if(!file||file.size>20*1024*1024)throw Error('Максимальный размер файла — 20 МБ.');if(!/^image\/(png|jpeg|webp|gif)$|^audio\//.test(file.type))throw Error('Выберите PNG, JPG, WebP, GIF или аудиофайл.');const src=await new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(r.result);r.onerror=reject;r.readAsDataURL(file)});if(file.type==='image/gif'||file.type.startsWith('audio/'))return src;return compressImage(src,light?1100:1920,light?.76:.86)}
async function compressImage(src,max,quality){const im=new Image();im.src=src;await im.decode();const c=document.createElement('canvas'),ratio=Math.min(1,max/Math.max(im.width,im.height));c.width=Math.round(im.width*ratio);c.height=Math.round(im.height*ratio);c.getContext('2d').drawImage(im,0,0,c.width,c.height);const out=c.toDataURL('image/webp',quality);return out.length<src.length?out:src}
function upload(parent,label,get,set,audio=false){parent.append(el('label',label));const row=el('div',undefined,'upload-row'),n=el('input');n.type='file';n.accept=audio?'audio/*':'image/png,image/jpeg,image/webp,image/gif';n.onchange=async()=>{try{const f=n.files[0],src=await readMedia(f);change(()=>set(src));toast(`Загружено: ${(f.size/1024).toFixed(0)} КБ → ${(src.length*.75/1024).toFixed(0)} КБ`)}catch(e){toast(e.message)}};row.append(n);if(get())btn(row,'↺',()=>change(()=>set(''),true),'reset-upload');parent.append(row)}
function taskFields(s,task,save){
 const tools=group(s,'∑  Формулы LaTeX · '+PizzaMath.templates.length+' шаблонов');
 const fields=[];
 function add(parent,label,key,list=false){
  const n=field(parent,label,list?task[key].join('\n'):task[key],v=>save(key,list?PizzaMath.splitAnswers(v):v),'textarea');
  n.setAttribute('aria-label',label);
  const out=el('div',undefined,'formula-preview');
  parent.append(out);
  function refresh(){
   out.replaceChildren();
   const values=list?PizzaMath.splitAnswers(n.value):[n.value];
   for(const text of values){
    const rendered=PizzaMath.render(text);
    if(rendered?.invalid||(!rendered&&/\$[\\a-zA-Z{^]|\$\$/.test(text))){
     out.append(el('div','Проверьте команду, скобки и знаки $ в формуле.','formula-error'));
    }else if(rendered && ['accepted','reference','explanation'].includes(key)){
     const row=el('div');row.innerHTML=rendered.html;out.append(row);
    }
   }
  }
  refresh();n.addEventListener('input',refresh);
  fields.push({key,label,n,parent});
 }
 add(s,'Вопрос','question');
 if(['single','multiple','order'].includes(task.type)){
  add(s,task.type==='order'?'Карточки в правильном порядке':'Варианты — каждый с новой строки','options',true);
  if(task.type!=='order')field(s,'Правильные номера через запятую',task.correct.map(i=>i+1).join(', '),v=>save('correct',v.split(',').map(n=>Number(n.trim())-1)));
  field(s,'Перемешивать',task.shuffle,v=>save('shuffle',v),'checkbox');
 }
 if(task.type==='input'){
  add(s,'Допустимые ответы — с новой строки','accepted',true);
  s.append(el('p','Запишите равнозначные ответы на разных строках. Например, 1/2 и 0,5.','hint'));
  field(s,'Учитывать регистр',task.caseSensitive,v=>save('caseSensitive',v),'checkbox');
  field(s,'Нормализовать пробелы и ё/е',task.normalize,v=>save('normalize',v),'checkbox');
 }
 if(task.type==='oral')add(s,'Эталон самопроверки','reference');
 const more=group(s,'Объяснение и картинка');
 add(more,'Объяснение ошибки','explanation');
 upload(more,'Изображение вопроса',()=>task.image,v=>save('image',v));
 formulaPicker(tools,fields);
}
function formulaPicker(parent,fields){
 const picker=el('select'),sample=el('div',undefined,'formula-sample'),code=el('code');
 picker.setAttribute('aria-label','Шаблон формулы');
 let section;
 PizzaMath.templates.forEach(({section:label,name},index)=>{
  if(section?.label!==label){section=el('optgroup');section.label=label;picker.append(section)}
  const option=el('option',name);option.value=index;section.append(option);
 });
 picker.value='0';
 parent.append(el('label','Шаблон формулы'),picker,sample,code);
 const mode=select(parent,'Расположение','inline',{inline:'В строке $…$',block:'Отдельной строкой $$…$$'},update,false);
 mode.setAttribute('aria-label','Расположение формулы');
 const target=select(parent,'Куда вставить','question',Object.fromEntries(fields.map(f=>[f.key,f.label])),()=>{},false);
 target.setAttribute('aria-label','Куда вставить');
 fields.forEach(({n,key})=>n.addEventListener('focus',()=>target.value=key));
 function update(){
  const delimiter=mode.value==='block'?'$$':'$';
  const text=delimiter+PizzaMath.templates[picker.value].tex+delimiter;
  sample.innerHTML=PizzaMath.render(text).html;code.textContent=text;
 }
 picker.onchange=()=>{mode.value=PizzaMath.templates[picker.value].block?'block':'inline';update()};
 picker.onchange();
 btn(parent,'Вставить формулу',()=>{
  const {n,parent:container}=fields.find(f=>f.key===target.value);
  if(container.className==='group-body')container.parentElement.open=true;
  const start=n.selectionStart,end=n.selectionEnd;
  const before=n.value.slice(0,start),after=n.value.slice(end);
  const padBefore=before.endsWith('$')?' ':'',padAfter=after.startsWith('$')?' ':'';
  n.setRangeText(padBefore+code.textContent+padAfter,start,end,'end');
  n.dispatchEvent(new Event('input',{bubbles:true}));n.focus();
 },'primary');
 parent.append(el('p','Поставьте курсор в нужное поле или выделите текст для замены. После вставки можно менять буквы и числа.','hint'));
}
function fontPicker(parent){
 const fonts={...Object.fromEntries(Object.keys(GAME_FONTS).map(name=>[name,name])),...{'Arial, sans-serif':'Arial','Verdana, sans-serif':'Verdana','Georgia, serif':'Georgia','Tahoma, sans-serif':'Tahoma','Trebuchet MS, sans-serif':'Trebuchet MS','Times New Roman, serif':'Times New Roman','Courier New, monospace':'Courier New','Comic Sans MS, cursive':'Comic Sans MS','system-ui, sans-serif':'Системный'},
 'Palatino, serif':'Palatino','Impact, sans-serif':'Impact','Helvetica Neue, sans-serif':'Helvetica Neue','Menlo, monospace':'Menlo','Optima, sans-serif':'Optima'};
 if(!Object.hasOwn(fonts,project.style.font))fonts[project.style.font]=project.style.font;
 const picker=select(parent,'Шрифт игры',project.style.font,fonts,v=>project.style.font=v);
 picker.style.fontFamily=project.style.font;
 for(const option of picker.children)option.style.fontFamily=option.value;
}
function titleControls(s){
 field(s,'Название игры',project.title,v=>project.title=v);
 windowSize(s,'title','Размер названия','titleText');
 field(s,'Описание',project.description,v=>project.description=v,'textarea');
 windowSize(s,'title','Размер описания','descriptionText');
}
function panel(){
 const s=$('#settings'),scroll=s.scrollTop;s.replaceChildren();$('#tabs').replaceChildren();const nav=el('select');nav.setAttribute('aria-label','Раздел редактора');tabs.forEach((name,i)=>{const o=el('option',(i+1)+'. '+name);o.value=i;nav.append(o)});nav.value=tab;nav.onchange=()=>{tab=Number(nav.value);testing=false;panel();$('#settings').scrollTop=0;preview()};$('#tabs').append(nav);s.append(el('h2',tabs[tab]));
 if(tab===0){
  select(s,'Меню',project.dish,DISHES,switchMenu);
  s.append(el('p','В игру войдёт выбранное меню. Остальные сохранятся в проекте.','hint'));
  select(s,'Язык игры',project.language,GAME_LANGUAGES,v=>project.language=v);
  fontPicker(s);titleControls(s);
  field(s,'Громкость эффектов и музыки',project.volume,v=>project.volume=v,'range',{min:0,max:1,step:.05});s.append(el('p','Автосохранение включено. Скачивайте JSON для переноса проекта.','hint'));btn(s,'Новый проект',()=>projectChoice(project))}
 if(tab===1){field(s,'Показывать титульный экран',project.titleEnabled,v=>project.titleEnabled=v,'checkbox');windowSize(s,'title','Размер окна с названием');titleControls(s);const g=group(s,'Фон и меню');upload(g,'Фон титульного экрана',()=>project.screens.title,v=>project.screens.title=v||asset('interior'));upload(g,'Изображение меню',()=>project.screens.menu,v=>project.screens.menu=v||(project.dish==='pizza'?asset('menu'):project.recipes[0].image));}
 if(tab===2){select(s,'Заказ',String(selectedOrder),Object.fromEntries(project.orders.map((o,i)=>[i,(i+1)+'. '+o.name])),v=>{selectedOrder=Number(v);panel();preview()},false);const o=selectedClient();field(s,'Имя клиента',o.name,v=>o.name=v);select(s,'Блюдо',o.recipeId,{custom:'Свой рецепт',...recipeOptions()},id=>setRecipe(o,id));field(s,'Начало реплики',o.requestPrefix,v=>{o.requestPrefix=v;o.message=v+' «'+o.recipe+'»!'});field(s,'Реплика клиента',o.message,v=>o.message=v,'textarea');const actions=el('div',undefined,'row');btn(actions,'+ Заказ',()=>change(()=>{const n=clone(o);n.id='order-'+Date.now();project.orders.push(n);selectedOrder=project.orders.length-1},true));if(project.orders.length>1)btn(actions,'Удалить',()=>{askDelete('Удалить заказ?',()=>{project.orders.splice(selectedOrder,1);selectedOrder=0})});s.append(actions);const media=group(s,'Изображения клиента и блюда');upload(media,'Клиент / GIF',()=>o.client,v=>o.client=v||asset('customer-plain'));upload(media,'Готовое блюдо',()=>o.finished,v=>o.finished=v||project.recipes.find(r=>r.id===o.recipeId)?.image||project.screens.base);const ingredients=group(s,'Состав заказа');project.ingredients.forEach(i=>field(ingredients,i.name,o.steps.includes(i.id),v=>{o.recipeId='custom';o.steps=v?[...o.steps,i.id]:o.steps.filter(id=>id!==i.id)},'checkbox'));transforms(group(s,'Положение и размер клиента'),'customer');}
 if(tab===3){if(!project.recipes.some(r=>r.id===selectedRecipe))selectedRecipe=project.recipes[0].id;select(s,'Редактируемое блюдо',selectedRecipe,recipeOptions(),id=>{selectedRecipe=id;panel();preview()},false);const r=project.recipes.find(r=>r.id===selectedRecipe)||project.recipes[0];selectedRecipe=r.id;field(s,'Название',r.name,v=>{r.name=v;project.orders.filter(o=>o.recipeId===r.id).forEach(o=>setRecipe(o,r.id))});btn(s,'Выбрать для текущего клиента',()=>change(()=>setRecipe(selectedClient(),r.id),true),'primary');s.append(el('p','В игре меню кликабельное: выбранное блюдо заказывает клиент.','hint'));const media=group(s,'Изображение готового блюда');
 imageLibrary(media,true,src=>{r.image=src;project.orders.filter(o=>o.recipeId===r.id).forEach(o=>setRecipe(o,r.id))});
 upload(media,'Своя картинка',()=>r.image,v=>{r.image=v||asset(r.id)||asset('pizza-'+r.id)||project.screens.base;project.orders.filter(o=>o.recipeId===r.id).forEach(o=>setRecipe(o,r.id))});s.append(el('p',r.steps.length+' ингредиентов = '+r.steps.length+' заданий','hint'));const portions=group(s,'Дополнительные задания');select(portions,'Продукт для новой порции',selectedIngredient,Object.fromEntries(project.ingredients.filter(i=>!i.isBase).map(i=>[i.id,i.name])),v=>{selectedIngredient=v},false);btn(portions,'+ Порция с отдельным заданием',()=>addRecipePortion(r));const narration=group(s,'Озвучивание рецепта');upload(narration,'Своя запись заказа',()=>r.voiceAudio,v=>{r.voiceAudio=v;r.voiceText=(selectedClient().requestPrefix||'Приготовь мне, пожалуйста, пиццу')+' «'+r.name+'»!'},true);field(narration,'Текст записи',r.voiceText||'',v=>r.voiceText=v,'textarea');const compose=group(s,'Ингредиенты рецепта');project.ingredients.forEach(i=>field(compose,i.name,r.steps.includes(i.id),v=>{r.steps=v?[...r.steps,i.id]:r.steps.filter(id=>id!==i.id);project.orders.filter(o=>o.recipeId===r.id).forEach(o=>setRecipe(o,r.id))},'checkbox'));const acts=el('div',undefined,'row');btn(acts,'+ Блюдо',()=>change(()=>{const n=clone(r);n.id='recipe-'+Date.now();n.name='Новое блюдо';
 const serial=project.recipes.reduce((total,row)=>total+row.steps.length,100),template=defaultProject().tasks[0];
 n.tasks=n.steps.map((ingredientId,j)=>({...exampleTask(template,n.id+'-'+ingredientId,serial+j),ingredientId}));project.recipes.push(n);selectedRecipe=n.id},true));if(project.recipes.length>1)btn(acts,'Удалить',()=>{askDelete('Удалить рецепт?',()=>{project.recipes=project.recipes.filter(x=>x.id!==r.id);project.orders.filter(o=>o.recipeId===r.id).forEach(o=>setRecipe(o,project.recipes[0].id));selectedRecipe=project.recipes[0].id})});s.append(acts);}
 if(tab===4){if(!objectGeometry(selectedObject)||selectedObject==='customer'||selectedObject==='menu')selectedObject='receipt';select(s,'Заказ для раскладки',String(selectedOrder),Object.fromEntries(project.orders.map((o,i)=>[i,(i+1)+'. '+o.recipe])),v=>{selectedOrder=Number(v);panel();preview()},false);s.append(el('p','Перемещайте список ингредиентов, продукты и основу за рамку. Потяните угол, чтобы изменить размер.','hint'));const o=selectedClient();select(s,'Объект',selectedObject,{counter:'Столешница',pizza:'Основа / область сборки',tray:'Панель ингредиентов',receipt:'Список ингредиентов',...Object.fromEntries(o.steps.filter(id=>!project.ingredients.find(i=>i.id===id)?.isBase).flatMap(id=>{const i=project.ingredients.find(i=>i.id===id);return [['topping:'+id,i?.name||id],...(i?.copies||[]).map((_,n)=>['topping:'+id+':'+n,(i?.name||id)+' · копия '+(n+1)])]}))},v=>{selectedObject=v;panel();preview()},false);transforms(group(s,'Координаты и размер',true),selectedObject);const inventory=group(s,'Панель ингредиентов');field(inventory,'Число колонок',project.inventory.columns,v=>project.inventory.columns=Math.max(1,Math.min(5,Math.round(v))),'number',{min:1,max:5});field(inventory,'Квадратные ячейки',project.inventory.squareCells!==false,v=>project.inventory.squareCells=v,'checkbox');btn(inventory,'Сделать панель квадратной',()=>change(()=>{const tr=project.transform.tray;tr.w=Math.min(tr.w,78.75);tr.h=tr.w*16/9;selectedObject='tray'},true));s.append(el('p','Панель: ширина и высота меняются независимо за угловые маркеры. Квадратные ячейки подстраиваются под число колонок. Высота ниже используется, если квадратные ячейки выключены.','hint'));field(inventory,'Высота ячейки, px',project.inventory.cellHeight,v=>project.inventory.cellHeight=Math.max(60,Math.min(160,v)),'number',{min:60,max:160});const backgrounds=group(s,'Фон и пустой стол');for(const[k,title]of Object.entries({kitchen:'Фон кухни',counter:'Пустая столешница',base:'Основа'}))upload(backgrounds,title,()=>project.screens[k],v=>project.screens[k]=v||(k==='base'?project.ingredients.find(i=>i.isBase)?.image:asset(k==='kitchen'?'interior':'counter-deep')));}
 if(tab===5){const i=chooseIngredient(s);if(i){field(s,'Название',i.name,v=>i.name=v);s.append(el('p',i.isBase?'Эта картинка станет основой блюда.':'Выберите готовую картинку или загрузите свою. Для слоя на основе можно задать отдельное изображение.','hint'));const media=group(s,'Картинки ингредиента',true);
 imageLibrary(media,false,(src,key)=>{i.image=src;i.toppingImage=asset('topping-'+key)||src;if(i.isBase)project.screens.base=src});
 upload(media,'В панели (можно чашку)',()=>i.image,v=>{const same=i.image===i.toppingImage;i.image=v||asset(i.id)||asset('topping-'+i.id)||asset('cheese');if(same)i.toppingImage=i.image;if(i.isBase)project.screens.base=i.image});if(!i.isBase)upload(media,'На основе (без посуды)',()=>i.toppingImage,v=>i.toppingImage=v||asset('topping-'+i.id)||i.image);if(!i.isBase){transforms(group(s,'Раскладка на основе'),'topping:'+i.id);btn(s,'+ Копия продукта на основу',()=>change(()=>{i.copies=i.copies||[];i.copies.push({...clone(i.placement),x:Math.min(70,i.placement.x+5),y:Math.min(70,i.placement.y+5)});selectedObject='topping:'+i.id+':'+(i.copies.length-1)},true));if(i.copies?.length)btn(s,'Удалить последнюю копию',()=>change(()=>i.copies.pop(),true));}const actions=el('div',undefined,'row');btn(actions,'+ Ингредиент',addIngredient);btn(actions,'Удалить',()=>{askDelete('Удалить ингредиент, задание и убрать его из рецептов?',()=>{project.ingredients=project.ingredients.filter(j=>j.id!==i.id);project.tasks=project.tasks.filter(t=>t.id!==i.taskId);project.orders.forEach(o=>o.steps=o.steps.filter(id=>id!==i.id));project.recipes.forEach(r=>{r.steps=r.steps.filter(id=>id!==i.id);r.tasks=r.tasks?.filter(t=>t.ingredientId!==i.id)});selectedIngredient=project.ingredients[0]?.id})});s.append(actions)}}
 if(tab===6){
  field(s,'Продолжать игру после неверного ответа',project.gameplay.continueOnWrong,v=>project.gameplay.continueOnWrong=v,'checkbox');
  s.append(el('p','Для всех заданий. С галочкой ингредиент добавляется без баллов и бонуса. Без галочки нужно ответить правильно. Каждая ошибка отнимает одну жизнь.','hint'));
  recipeTaskPanel(s);
 }
 if(tab===7){const buttons=group(s,'Все кнопки',true);field(buttons,'Цвет кнопок',project.style.buttonBg,v=>{project.style.buttonBg=v;project.style.accent=v},'color');field(buttons,'Цвет букв',project.style.buttonText,v=>project.style.buttonText=v,'color');const row=el('div',undefined,'row');field(row,'Шрифт, px',project.style.buttonSize,v=>project.style.buttonSize=v,'number',{min:10,max:40});field(row,'Высота, px',project.style.buttonHeight,v=>project.style.buttonHeight=v,'number',{min:32,max:90});buttons.append(row);field(buttons,'Ширина: отступы по бокам',project.style.buttonPadding,v=>project.style.buttonPadding=v,'range',{min:4,max:60,step:1});field(buttons,'Свечение кнопок',project.style.buttonGlow,v=>project.style.buttonGlow=v,'checkbox');field(buttons,'Цвет свечения',project.style.glowColor,v=>project.style.glowColor=v,'color');field(buttons,'Сила свечения',project.style.glowSize,v=>project.style.glowSize=v,'range',{min:0,max:50,step:1});const answers=group(s,'Кнопки вариантов ответа');field(answers,'Фон вариантов',project.style.answerBg,v=>project.style.answerBg=v,'color');field(answers,'Цвет букв вариантов',project.style.answerText,v=>project.style.answerText=v,'color');const card=group(s,'Карточка и шрифт');field(card,'Фон карточки',project.style.card,v=>project.style.card=v,'color');field(card,'Скругление',project.style.radius,v=>project.style.radius=v,'range',{min:0,max:40});field(card,'Размер вопроса',project.style.questionSize,v=>project.style.questionSize=v,'number',{min:14,max:72});fontPicker(card)}
 if(tab===8){field(s,'Жизни',project.gameplay.lives,v=>project.gameplay.lives=Math.max(1,Math.min(10,v)),'number',{min:1,max:10});for(const[k,label]of Object.entries({timer:'Общий таймер игры',points:'Баллы',bonuses:'Бонусы',combo:'Множитель за серию',penalty:'Штраф за неверный ингредиент',strict:'Строго по рецепту',explain:'Объяснение после ошибки'}))field(s,label,project.gameplay[k],v=>project.gameplay[k]=v,'checkbox');const values=group(s,'Время и начисления');for(const[k,label]of Object.entries({seconds:'Время, секунды',pointsPerTask:'Баллы за задание',orderPoints:'Баллы за заказ'}))field(values,label,project.gameplay[k],v=>project.gameplay[k]=Math.max(1,v),'number',{min:1})}
 if(tab===9){field(s,'Звук включён',project.audio.enabled,v=>project.audio.enabled=v,'checkbox');field(s,'Встроенные звуковые эффекты',project.audio.builtIn,v=>project.audio.builtIn=v,'checkbox');field(s,'Клиент озвучивает заказ',project.audio.voice,v=>project.audio.voice=v,'checkbox');field(s,'Громкость эффектов и музыки',project.volume,v=>project.volume=v,'range',{min:0,max:1,step:.05});field(s,'Громкость речи',project.audio.voiceVolume,v=>project.audio.voiceVolume=v,'range',{min:0,max:1,step:.05});field(s,'Темп для новых текстов',project.audio.speechRate,v=>project.audio.speechRate=v,'range',{min:.65,max:1.1,step:.05});s.append(el('p','Готовые заказы используют отдельные русские аудиозаписи. Во время речи музыка и эффекты молчат. Для своих текстов можно загрузить запись во вкладке меню.','hint'));s.append(el('p','Щелчок, перенос, верный ответ, ошибка, готовность, выдача и финал работают без загрузки файлов.','hint'));btn(s,'▶ Прослушать встроенный эффект',playSample);for(const[k,label]of Object.entries({music:'Фоновая музыка',click:'Нажатие',order:'Заказ',pickup:'Захват ингредиента',drop:'Перенос на тесто',correct:'Правильный ответ',wrong:'Ошибка',ready:'Готовое блюдо',serve:'Выдача',win:'Победа',lose:'Поражение'})){const g=group(s,label);upload(g,'Заменить своим звуком',()=>project.audio[k],v=>project.audio[k]=v,true);if(project.audio[k])btn(g,'▶ Прослушать',()=>{const a=new Audio(project.audio[k]);a.volume=project.volume;a.play().catch(()=>toast('Не удалось воспроизвести'))})}}
 if(tab===10){
  for(const [key,title,show] of [['win','Победа','Показать победу'],['lose','Поражение','Показать поражение']]){
   const mode=key.toUpperCase(),g=group(s,title,finalPreview===mode);
   g.addEventListener('focusin',()=>{finalPreview=mode});
   g.parentElement.children[0].addEventListener('click',()=>{if(!g.parentElement.open){testing=false;finalPreview=mode;preview()}});
   windowSize(g,key,'Размер окна '+(key==='win'?'победы':'поражения'));
   field(g,'Заголовок',project.screens[key+'Title'],v=>project.screens[key+'Title']=v);
   windowSize(g,key,'Размер заголовка '+(key==='win'?'победы':'поражения'),key+'Text');
   field(g,'Текст',project.screens[key+'Text'],v=>project.screens[key+'Text']=v,'textarea');
   upload(g,'Картинка / GIF',()=>project.screens[key+'Image'],v=>project.screens[key+'Image']=v);
   btn(g,show,()=>{testing=false;finalPreview=mode;preview()});
  }
 }
 s.scrollTop=scroll;fitSidebar();
}
function addIngredient(){change(()=>{const id='ingredient-'+Date.now(),q={...clone(defaultProject().tasks[0]),id:'task-'+id,question:'Новый вопрос',type:'single',options:['Верный ответ','Другой ответ'],correct:[0]};project.ingredients.push({id,name:'Новый ингредиент',image:asset('cheese'),toppingImage:asset('topping-cheese'),taskId:q.id,placement:{x:10,y:10,w:80,h:80,rotation:0,opacity:1,z:5}});project.tasks.push(q);selectedIngredient=id},true)}
function addRecipePortion(recipe){const source=project.ingredients.find(i=>i.id===selectedIngredient&&!i.isBase)||project.ingredients.find(i=>!i.isBase);if(!source){toast('Сначала добавьте продукт.');return}change(()=>{const n=clone(source),id='portion-'+Date.now();n.id=id;n.name=source.name+' · новая порция';n.taskId='task-'+id;n.isBase=false;n.copies=[];n.placement={...clone(source.placement),x:20,y:20,w:45,h:45};const task=clone(project.tasks.find(t=>t.id===source.taskId)||defaultProject().tasks[0]);task.id=n.taskId;task.question='Новое задание: '+source.name;project.ingredients.push(n);project.tasks.push(task);recipe.steps.push(id);project.orders.filter(o=>o.recipeId===recipe.id).forEach(o=>setRecipe(o,recipe.id));selectedIngredient=id;},true);toast('Порция добавлена. Настройте её вопрос во вкладке «Задания».')}
function objectGeometry(key){if(key.startsWith('topping:')){const [,id,index]=key.split(':');const i=project.ingredients.find(i=>i.id===id);return index===undefined?i?.placement:i?.copies?.[Number(index)]}return project.transform[key]}
function transforms(parent,key){const tr=objectGeometry(key);if(!tr){parent.append(el('p','Выберите объект для настройки.','hint'));return}const grid=el('div',undefined,'coordinate-grid');for(const[k,label]of Object.entries({x:'X, %',y:'Y, %',w:'Ширина, %',h:'Высота, %',rotation:'Поворот',opacity:'Прозрачность',z:'Слой'})){const cell=el('div');field(cell,label,tr[k],v=>{tr[k]=k==='opacity'?Math.max(0,Math.min(1,v)):k==='w'||k==='h'?Math.max(3,Math.min(140,v)):v},'number',{step:k==='opacity'?.1:1});grid.append(cell)}parent.append(grid);btn(parent,'По центру',()=>change(()=>{tr.x=(100-tr.w)/2;tr.y=(100-tr.h)/2},true))}
function fitSidebar(){if(window.innerWidth<700){$('aside').style.height='';return}requestAnimationFrame(()=>{const frame=$('.frame').getBoundingClientRect(),main=$('main').getBoundingClientRect();$('aside').style.height=Math.max(300,frame.bottom-main.top)+'px'})}
function playSample(){try{const ctx=new(window.AudioContext||window.webkitAudioContext)();ctx.resume?.();[523,659,784].forEach((f,i)=>{const osc=ctx.createOscillator(),g=ctx.createGain(),at=ctx.currentTime+i*.12;osc.frequency.value=f;g.gain.setValueAtTime(project.volume*.12,at);g.gain.exponentialRampToValueAtTime(.001,at+.2);osc.connect(g);g.connect(ctx.destination);osc.start(at);osc.stop(at+.2)});setTimeout(()=>ctx.close(),1000)}catch(e){toast('Звуки недоступны в этом браузере')}}

function validate(p){const errors=[];if(!p||p.schemaVersion!==1)return ['Неподдерживаемая версия проекта.'];if(!Array.isArray(p.ingredients)||!Array.isArray(p.tasks)||!Array.isArray(p.orders)||!p.orders.length)return ['Проект должен содержать ингредиенты, задания и заказы.'];const ids=p.ingredients.map(i=>i.id);if(new Set(ids).size!==ids.length)errors.push('Повторяются идентификаторы ингредиентов.');[...p.orders,...(p.recipes||[]).map(r=>({...r,recipe:r.name}))].forEach((o,n)=>{if(!Array.isArray(o.steps)||!o.steps.length){errors.push(`Заказ ${n+1}: нет ингредиентов`);return}if(o.steps.filter(id=>p.ingredients.find(i=>i.id===id)?.isBase).length!==1)errors.push(`${o.recipe||o.name||'Рецепт'}: нужна ровно одна основа`);const seen=new Set();o.steps.forEach(id=>{const i=p.ingredients.find(i=>i.id===id),t=i&&selectedTask(p,o.recipeId?p.recipes?.find(r=>r.id===o.recipeId):o,i);if(!i||!t){errors.push(`Заказ ${n+1}: отсутствует ингредиент или задание (${id})`);return}if(seen.has(t.id))errors.push(`Заказ ${n+1}: повторяется задание`);seen.add(t.id);if(!t.question?.trim()||!types[t.type])errors.push(`${i.name}: заполните вопрос и тип`);if(['single','multiple','order'].includes(t.type)){if(!Array.isArray(t.options)||t.options.length<2||t.options.length>10||t.options.some(v=>typeof v!=='string'||!v.trim()))errors.push(`${i.name}: нужно 2–10 непустых вариантов`);if(t.type!=='order'&&(!Array.isArray(t.correct)||!t.correct.length||t.correct.some(v=>!Number.isInteger(v)||v<0||v>=t.options.length)||new Set(t.correct).size!==t.correct.length||(t.type==='single'&&t.correct.length!==1)))errors.push(`${i.name}: неверные номера правильных ответов`)}if(t.type==='input'&&(!Array.isArray(t.accepted)||!t.accepted.some(v=>v.trim())))errors.push(`${i.name}: нет допустимого ответа`);});});return errors}
function canRun(){const e=validate(project);$('#issues').textContent=e.join('\n');if(e.length)toast('Исправьте ошибки во вкладке «Задания»');return !e.length}
function safeJson(x){return JSON.stringify(x).replace(/</g,'\\u003c').replace(/\u2028/g,'\\u2028').replace(/\u2029/g,'\\u2029')}
function html(p,mode,editing=false,compact=false){let css=compact?PIZZA_CSS.replace(/\s+/g,' ').trim():PIZZA_CSS;let runtime=pizzeriaRuntime.toString();if(!editing){runtime=runtime.replace(/ function transform\(box,key,tr\)\{[\s\S]*?(?= function startAudio)/,'').replace('if(editing)transform(box,key,tr);','').replace('if(editing&&layoutVisible)transform(topping,key,tr);','').replace("if(editing)transform(tray,'tray',trayGeometry);",'').replace("if(editing)transform(slip,'receipt',tr);",'');css=css.replace(/[^{}]*\.editable[^{}]*\{[^{}]*\}/g,'');}
 const mathEntries=PizzaMath.prepare(p);
 if(mathEntries.length)css=PIZZA_KATEX_CSS+'\n'+css;
 const mathArg=mathEntries.length?','+safeJson(mathEntries):'';
 if(Object.hasOwn(GAME_FONTS,p.style.font))css=GAME_FONTS[p.style.font]+'\n'+css;
 let data=clone(p);delete data.menus;data.ui=gameStrings(data.language,data.dish);localizeMenu(data);let media={},counter=0,preamble='';if(compact){const refs=new Map();function pack(o){for(const[k,v]of Object.entries(o)){if(typeof v==='string'&&v.startsWith('data:')){if(!refs.has(v)){const id='@pizza-media-'+counter++;refs.set(v,id);media[id]=v}o[k]=refs.get(v)}else if(v&&typeof v==='object')pack(v)}}pack(data);preamble='const media='+safeJson(media)+';function unpack(o){for(const k of Object.keys(o)){const v=o[k];if(typeof v==="string"&&Object.prototype.hasOwnProperty.call(media,v))o[k]=media[v];else if(v&&typeof v==="object")unpack(v)}return o}';}const payload=compact?'unpack('+safeJson(data)+')':safeJson(data);return '<!doctype html><html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Пиццерия</title><style>'+css+'</style><body><div id="root"></div><script>'+preamble+'('+runtime+')('+payload+','+JSON.stringify(mode)+','+editing+mathArg+');<\/script></body></html>'}
function preview(mode){
 const normal=['TITLE','TITLE','CUSTOMER','MENU','PREP','PREP','TASK','TASK','PREP','PREP',finalPreview][tab];
 const copy=clone(project);if(!testing){copy.orders=[clone(selectedClient())];if(tab===6){if(selectedRecipe==='custom')copy.orders[0].recipeId='custom';else setRecipe(copy.orders[0],selectedRecipe)}if(tab===5||tab===6){if(!copy.orders[0].steps.includes(selectedIngredient))copy.orders[0].steps.push(selectedIngredient)}if(tab===6){const i=copy.ingredients.find(i=>i.id===selectedIngredient);copy.previewTaskId=i?.taskId;copy.previewIngredientId=i?.id;}}
 $('#screenLabel').textContent=testing?'Тест игры':tabs[tab];$('#game').srcdoc=html(copy,mode||(testing?(copy.titleEnabled?'TITLE':copy.recipes?.length?'MENU':'CUSTOMER'):normal),!testing,true);$('#test').textContent=testing?'↻ Начать заново':'▶ Тестировать';fitSidebar();
}
function runtimeProject(p){const q=clone(p);delete q.menus;const used=new Set([...q.orders.flatMap(o=>o.steps),...(q.recipes||[]).flatMap(r=>r.steps)]);if(!q.titleEnabled)q.screens.menu='';q.ingredients=q.ingredients.filter(i=>used.has(i.id));const taskIds=new Set(q.ingredients.map(i=>i.taskId));q.tasks=q.tasks.filter(t=>taskIds.has(t.id));for(const recipe of q.recipes||[])recipe.tasks=recipe.tasks?.filter(t=>recipe.steps.includes(t.ingredientId));
 if(!q.gameplay.explain)[...q.tasks,...(q.recipes||[]).flatMap(r=>r.tasks||[])].forEach(t=>delete t.explanation);delete q.createdAt;delete q.updatedAt;delete q.editorVersion;delete q.schemaVersion;delete q.previewTaskId;delete q.previewIngredientId;return q}
async function exportGame(light=optimized){if(!canRun())throw Error('Экспорт остановлен: исправьте задания.');const snapshot=clone(project),snapshotRevision=revision;const before=html(runtimeProject(snapshot),snapshot.titleEnabled?'TITLE':snapshot.recipes?.length?'MENU':'CUSTOMER'),q=runtimeProject(snapshot);if(light){const cache=new Map();async function walk(o){for(const[k,v]of Object.entries(o)){if(typeof v==='string'&&/^data:image\/(png|jpeg|webp);/.test(v)){if(!cache.has(v))cache.set(v,await compressImage(v,1100,.76));o[k]=cache.get(v)}else if(v&&typeof v==='object')await walk(v)}}await walk(q)}let out=html(q,q.titleEnabled?'TITLE':q.recipes?.length?'MENU':'CUSTOMER',false,light);if(out.length>before.length)out=before;exportHtml=out;exportRevision=snapshotRevision;const bytes=x=>new Blob([x]).size,a=bytes(before),b=bytes(out);if(light)toast(`${(a/1024).toFixed(0)} КБ → ${(b/1024).toFixed(0)} КБ · экономия ${Math.max(0,(1-b/a)*100).toFixed(1)}%${light?' · облегчённый экспорт':''}`);return out}
function embed(code){const attr=code.replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;').replace(/>/g,'&gt;');return '<iframe title="Пиццерия" style="width:100%;aspect-ratio:16/9;border:0" sandbox="allow-scripts" srcdoc="'+attr+'" allow="autoplay; fullscreen" allowfullscreen></iframe>'}
function download(data,name,type){const url=URL.createObjectURL(new Blob([data],{type})),a=el('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
$('#save').onclick=()=>download(JSON.stringify(project,null,2),'pizzeria-project.json','application/json');$('#load').onclick=()=>$('#import').click();$('#import').onchange=async()=>{try{const file=$('#import').files[0];;const q=migrateProject(JSON.parse(await file.text()));if(!q.screens||!q.style||!q.gameplay||!q.audio||!q.transform)throw Error('Файл не содержит настройки проекта.');const issues=validate(q);if(issues.length)throw Error(issues.join('\n'));validateMedia(q);change(()=>{project=q;selectedOrder=0;selectedIngredient=q.ingredients[0]?.id;selectedRecipe=q.recipes[0]?.id;testing=false},true);toast('Проект загружен')}catch(e){toast('Ошибка загрузки: '+e.message)}$('#import').value=''};
function validateMedia(q){function walk(o){for(const[k,v]of Object.entries(o)){if(typeof v==='string'&&['image','toppingImage','client','finished','title','kitchen','counter','base','menu','winImage','loseImage'].includes(k)&&v.startsWith('data:')&&!/^data:image\/(png|jpeg|webp|gif);base64,/.test(v))throw Error('Неподдерживаемое изображение');if(k==='voiceAudio'&&v&&!/^data:audio\/[\w.+-]+;base64,/.test(v))throw Error('Запись заказа должна быть встроена');if(v&&typeof v==='object')walk(v)}}walk(q);for(const [key,v] of Object.entries(q.audio))if(!['voiceURI'].includes(key)&&typeof v==='string'&&v&&!/^data:audio\/[\w.+-]+;base64,/.test(v))throw Error('Аудио должно быть встроено в проект')}
$('#download').onclick=async()=>{try{download(await exportGame(),'pizzeria-game.html','text/html')}catch(e){toast(e.message)}};$('#optimize').onclick=async()=>{const b=$('#optimize');b.disabled=true;b.textContent='Сжимаем…';try{optimized=true;await exportGame(true);}catch(e){toast(e.message)}finally{b.disabled=false;b.textContent='✦ Облегчить код'}};$('#copy').onclick=async()=>{try{if(!exportHtml||exportRevision!==revision)await exportGame();const code=embed(exportHtml);try{await navigator.clipboard.writeText(code);toast('Код скопирован')}catch(e){download(code,'genially.txt','text/plain');toast('Буфер обмена недоступен. Код сохранён в genially.txt.')}}catch(e){toast(e.message)}};
$('#test').onclick=()=>{if(canRun()){testing=true;preview()}};$('#preview').onclick=()=>{testing=false;preview()};
$('#undo').onclick=()=>{if(history.length){future.push(clone(project));project=history.pop();invalidate();panel();preview();persist()}};
$('#redo').onclick=()=>{if(future.length){history.push(clone(project));project=future.pop();invalidate();panel();preview();persist()}};
window.addEventListener('message',e=>{
 if(e.source!==$('#game').contentWindow||testing)return;
 if(e.data?.type==='pizza-recipe'){if(project.recipes.some(r=>r.id===e.data.recipeId)){change(()=>{setRecipe(selectedClient(),e.data.recipeId);selectedRecipe=e.data.recipeId;tab=2},true)}return}
 if(e.data?.type!=='pizza-transform')return;
 const {key,value}=e.data;if(!value||['x','y','w','h','rotation','opacity','z'].some(k=>typeof value[k]!=='number'||!Number.isFinite(value[k])))return;
 const tr=objectGeometry(key);if(!tr)return;checkpoint();Object.assign(tr,value);selectedObject=key;invalidate();panel();persist();
});
window.addEventListener('resize',fitSidebar);
function choiceDialog({label,title,detail,first,second,onFirst,onSecond,destructive=false}){
 const dialog=el('dialog',undefined,'editor-dialog');
 const heading=el('h2',title),info=el('p',detail);
 heading.id='choice-title';info.id='choice-detail';
 dialog.setAttribute('aria-labelledby',heading.id);
 dialog.setAttribute('aria-describedby',info.id);
 const badge=el('div',undefined,'dialog-label');
 if(!destructive){
  const pizza=el('img');pizza.src=asset('pizza-combo');pizza.alt='';
  badge.append(pizza);
 }
 badge.append(el('small',label));
 dialog.append(badge,heading,info);
 const actions=el('div',undefined,'dialog-actions');
 function choose(action){
  dialog.close();dialog.remove();action?.();
 }
 const safe=btn(actions,first,()=>choose(onFirst),destructive?'':'primary');
 btn(actions,second,()=>choose(onSecond),destructive?'danger':'');
 dialog.append(actions);
 dialog.addEventListener('cancel',e=>{e.preventDefault();choose(onFirst)});
 document.body.append(dialog);dialog.showModal();safe.focus();
}
function askDelete(title,remove){
 choiceDialog({label:'Удаление',title,detail:'Действие можно отменить кнопкой ↶ в редакторе.',
  first:'Отмена',second:'Удалить',destructive:true,onSecond:()=>change(remove,true)});
}
function projectChoice(saved){
 const date=new Date(saved.updatedAt);
 const detail=Number.isNaN(date.getTime())?'Проект сохранён в этом браузере.':
  'Последнее изменение — '+date.toLocaleString('ru-RU',{dateStyle:'long',timeStyle:'short'});
 choiceDialog({
  label:'Сохранённый проект',title:String(saved.title||'').trim()||'Без названия',detail,
  first:'Продолжить редактирование',second:'Начать новый проект',
  onFirst:()=>{
   if(saved===project)return;
   try{project=migrateProject(saved);panel();preview()}
   catch(e){toast('Не удалось восстановить проект. '+e.message)}
  },
  onSecond:()=>{
   // Keep the previous project available through Undo after starting over.
   if(saved!==project){
    try{project=migrateProject(saved)}catch{ /* A broken draft must not prevent a fresh start. */ }
   }
   change(()=>{
    project=defaultProject();tab=0;testing=false;selectedOrder=0;selectedIngredient='dough';
    selectedRecipe='combo';selectedObject='receipt';previewTask='';finalPreview='WIN';
    $('#issues').textContent='';
   },true);
   persist();
  }
 });
}
function persist(){
 clearTimeout(autosaveTimer);autosaveTimer=undefined;
 if(!db)return;
 try{
  const tx=db.transaction('projects','readwrite');
  tx.objectStore('projects').put(project,'autosave');
  tx.onerror=()=>toast('Не удалось сохранить проект. Скачайте его в формате JSON.');
 }catch{toast('Автосохранение недоступно. Скачайте проект в формате JSON.')}
}
window.addEventListener('pagehide',()=>{if(autosaveTimer)persist()});
function initStorage(){
 // Hold editing until we know whether the browser already has a saved project.
 document.body.inert=true;
 function unavailable(){
  document.body.inert=false;
  toast('Автосохранение недоступно. Скачивайте проект вручную.');
 }
 let req;
 try{req=window.indexedDB.open('pizzeria-editor',1)}catch{unavailable();return}
 req.onupgradeneeded=()=>req.result.createObjectStore('projects');
 req.onerror=unavailable;
 req.onblocked=()=>{req.onsuccess=()=>req.result.close();unavailable()};
 req.onsuccess=()=>{
  const storage=req.result;
  let read;
  try{read=storage.transaction('projects').objectStore('projects').get('autosave')}
  catch{storage.close();unavailable();return}
  read.onerror=()=>{storage.close();unavailable()};
  read.onsuccess=()=>{
   document.body.inert=false;db=storage;
   if(read.result)projectChoice(read.result);
   else persist();
  };
 };
}
document.head.append(el('style',PIZZA_KATEX_CSS+Object.values(GAME_FONTS).join('\n')));
panel();preview();initStorage();
