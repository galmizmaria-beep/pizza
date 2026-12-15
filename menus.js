'use strict';
const DISHES={pizza:'Пицца',soup:'Суп',salad:'Салат',dessert:'Десерт',shake:'Коктейль'};
const FOOD={
 soup:{items:{broth:'Бульон',carrot:'Морковь',potato:'Картофель',peas:'Зелёный горошек'},
  recipes:[['soup-vegetable','Овощной суп','broth carrot potato'],['soup-pea','Гороховый суп','broth carrot peas']]},
 salad:{items:{lettuce:'Листья салата',cucumber:'Огурцы','cherry-tomatoes':'Помидоры черри',feta:'Фета'},
  recipes:[['salad-garden','Летний салат','lettuce cucumber cherry-tomatoes'],['salad-greek','Греческий салат','lettuce cucumber cherry-tomatoes feta']]},
 dessert:{items:{sponge:'Бисквит',cream:'Сливки',strawberries:'Клубника',chocolate:'Шоколад'},
  recipes:[['cake-berry','Клубничный торт','sponge cream strawberries'],['cake-chocolate','Шоколадный торт','sponge cream chocolate']]},
 shake:{items:{milk:'Молоко',banana:'Банан',blueberries:'Черника',mango:'Манго'},
  recipes:[['shake-blueberry','Черничный коктейль','milk banana blueberries'],['shake-mango','Манговый коктейль','milk banana mango']]}
};
function exampleTask(template,id,n){
 const a=n+2,b=n%5+1,answer=a+b;
 return {...clone(template),id,type:'single',question:'Сколько будет '+a+' + '+b+'?',options:[answer-1,answer,answer+1].map(String),correct:[1],accepted:[String(answer)],reference:String(answer),image:''};
}
function seedRecipeTasks(p){
 const seen=new Set();
 let n=1;
 for(const recipe of p.recipes){
  recipe.tasks=[];
  for(const id of recipe.steps){
   if(seen.has(id)){
    const task=exampleTask(p.tasks[0],recipe.id+'-'+id,n++);
    task.ingredientId=id;recipe.tasks.push(task);
   }
   seen.add(id);
  }
 }
 return p;
}
function starterMenu(kind){
 const p=defaultProject();
 if(kind==='pizza')return p;
 const {items,recipes}=FOOD[kind];
 p.dish=kind;
 p.title=DISHES[kind]+' знаний';
 p.description='Выполни задания и собери все ингредиенты!';
 p.recipes=recipes.map(([id,name,steps])=>({id,name,steps:steps.split(' '),image:asset(id)}));
 const template=p.tasks[0],ids=Object.keys(items);
 p.tasks=ids.map((id,n)=>exampleTask(template,'task-'+id,40+n+Object.keys(DISHES).indexOf(kind)*5));
 const placements=[[0,0,100,100],[18,26,38,38],[45,29,39,39],[35,49,32,32]];
 p.ingredients=ids.map((id,n)=>{
  const [x,y,w,h]=placements[n];
  return {id,name:items[id],taskId:p.tasks[n].id,isBase:n===0,image:asset(id),toppingImage:asset(id),copies:[],placement:{x,y,w,h,z:n+3,rotation:0,opacity:1}};
 });
 const first=p.recipes[0];
 p.orders=[{...p.orders[0],recipeId:first.id,recipe:first.name,steps:[...first.steps],finished:first.image,requestPrefix:'Приготовь, пожалуйста,',message:'Приготовь, пожалуйста, «'+first.name+'»!'}];
 p.screens.base=asset(ids[0]);p.screens.menu=first.image;p.screens.winImage=first.image;
 p.screens.winText='Заказ готов. Спасибо за вкусный урок!';
 p.transform.pizza={x:38,y:23,w:38,h:67,rotation:0,opacity:1,z:6};
 return seedRecipeTasks(p);
}
// Keep only inactive menu data here. Shared appearance and gameplay stay on the project.
function menuState(p){
 const {recipes,orders,ingredients,tasks,title,description,inventory}=p;
 const {base,menu,winImage,winText}=p.screens;
 const {pizza,tray,receipt}=p.transform;
 return {recipes,orders,ingredients,tasks,title,description,inventory,screens:{base,menu,winImage,winText},transform:{pizza,tray,receipt,menu:p.transform.menu}};
}
function switchMenu(kind){
 if(!Object.hasOwn(DISHES,kind)||project.dish===kind)return;
 const menus=project.menus??={};
 menus[project.dish]=menuState(project);
 const {screens,transform,...rest}=menus[kind]||menuState(starterMenu(kind));
 delete menus[kind];
 Object.assign(project,rest,{dish:kind});
 Object.assign(project.screens,screens);Object.assign(project.transform,transform);
 selectedOrder=0;selectedIngredient=project.ingredients[0]?.id;selectedRecipe=project.recipes[0]?.id;
 selectedObject='receipt';testing=false;
}
function imageLibrary(parent,finished,set){
 const entries={};
 const pizza=defaultProject();
 if(finished)for(const r of pizza.recipes)entries['pizza-'+r.id]=r.name;
 else for(const i of pizza.ingredients)entries[i.id]=i.name;
 for(const kind of Object.values(FOOD)){
  if(finished)for(const [id,name] of kind.recipes)entries[id]=name;
  else Object.assign(entries,kind.items);
 }
 const gallery=group(parent,'Готовые изображения · '+Object.keys(entries).length);
 gallery.classList.add('food-library');
 const details=gallery.parentElement;
 details.addEventListener('toggle',()=>{
  if(!details.open||gallery.children.length)return;
  for(const [key,name] of Object.entries(entries)){
   const src=asset(key)||asset('topping-'+key);
   const tile=btn(gallery,'',()=>change(()=>set(src,key),true));
   const img=el('img');img.src=src;img.alt='';img.loading='lazy';
   tile.append(img,el('span',name));
  }
 });
}
function selectedTask(p,recipe,i){
 return recipe?.tasks?.find(t=>t.ingredientId===i.id)||p.tasks.find(t=>t.id===i.taskId);
}
function recipeTaskPanel(s){
 const options=recipeOptions();
 if(project.orders.some(o=>o.recipeId==='custom'))options.custom='Свой заказ';
 if(!Object.hasOwn(options,selectedRecipe))selectedRecipe=project.recipes[0]?.id||'custom';
 select(s,project.dish==='pizza'?'Пицца':'Блюдо',selectedRecipe,options,id=>{selectedRecipe=id;panel();preview()},false);
 const recipe=project.recipes.find(r=>r.id===selectedRecipe);
 const items=recipe?recipe.steps.map(id=>project.ingredients.find(i=>i.id===id)).filter(Boolean):project.ingredients;
 if(!items.length){s.append(el('p','Добавьте ингредиенты в рецепт.','hint'));return}
 if(!items.some(i=>i.id===selectedIngredient))selectedIngredient=items[0].id;
 select(s,'Ингредиент',selectedIngredient,Object.fromEntries(items.map(i=>[i.id,i.name])),id=>{selectedIngredient=id;panel();preview()},false);
 const i=items.find(i=>i.id===selectedIngredient);
 const source=selectedTask(project,recipe,i);
 if(!source){btn(s,'Создать задание',()=>change(()=>{const q=clone(defaultProject().tasks[0]);q.id='task-'+i.id;i.taskId=q.id;project.tasks.push(q)},true));return}
 // Make a recipe-specific copy on the first edit, keeping old projects intact.
 const task=recipe?clone(source):source;
 function save(key,value){
  task[key]=value;
  if(recipe){
   task.id=recipe.id+'-'+i.id;task.ingredientId=i.id;
   recipe.tasks=(recipe.tasks||[]).filter(t=>t.ingredientId!==i.id);
   recipe.tasks.push(task);
   checkRepeat();
  }
 }
 const hint=el('p',undefined,'hint');
 function checkRepeat(){
  const similar=project.recipes.filter(r=>r!==recipe&&r.steps.some(id=>{
   const ing=project.ingredients.find(n=>n.id===id);
   return ing&&selectedTask(project,r,ing)?.question?.trim()===task.question.trim();
  }));
  hint.textContent=similar.length?'Такой вопрос есть и в других рецептах — '+similar.map(r=>r.name).join(', ')+'.':'Изменения относятся только к этому блюду.';
 }
 if(recipe){checkRepeat();s.append(hint)}
 windowSize(s,'task','Размер окна задания');
 select(s,'Тип задания',task.type,types,v=>save('type',v));
 taskFields(s,task,save);
}
