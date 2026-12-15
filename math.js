'use strict';
// Templates from the 11 sections of Светлана Быкова's «Шпаргалка по LaTeX».
const PizzaMath=(()=>{
 const sections=[
  ['Вставка формул',['Теорема Пифагора','a^2+b^2=c^2'],['Крупная дробь','\\frac{a}{b}',true]],
  ['Дроби',['Обыкновенная','\\frac{a}{b}'],['С выражениями','\\frac{x+1}{y-2}'],['Три четверти','\\frac{3}{4}']],
  ['Степени и индексы',['Квадрат','x^2'],['Десятая степень','x^{10}'],['Индекс','a_n'],['Составной индекс','a_{n+1}'],['Сумма','x_1+x_2']],
  ['Корни',['Квадратный корень','\\sqrt{x}'],['Корень из суммы','\\sqrt{a+b}'],['Корень n-й степени','\\sqrt[n]{a}']],
  ['Скобки и модуль',['Круглые скобки','\\left( \\frac{a}{b} \\right)'],['Квадратные скобки','\\left[ x+1 \\right]'],['Модуль','\\left|x\\right|']],
  ['Знаки и символы',['Умножение ×','\\times'],['Умножение ·','\\cdot'],['Деление ÷','\\div'],['Плюс-минус ±','\\pm'],['Не равно ≠','\\neq'],['Меньше или равно ≤','\\leq'],['Больше или равно ≥','\\geq'],['Бесконечность ∞','\\infty'],['Число π','\\pi'],['Приблизительно ≈','\\approx']],
  ['Суммы и пределы',['Сумма','\\sum_{i=1}^{n} i',true],['Предел','\\lim_{x \\to 0} f(x)',true],['Проценты','25\\%']],
  ['Геометрия',['Угол','\\angle ABC'],['Градусы','90^\\circ'],['Треугольник','\\triangle ABC'],['Параллельность','a \\parallel b'],['Перпендикулярность','a \\perp b'],['Отрезок','\\overline{AB}']],
  ['Текст в формуле',['Сантиметры','\\text{см}'],['Площадь','S=24\\text{ см}^2'],['Скорость','v=60\\text{ км/ч}'],['Время','t=3\\text{ ч}']],
  ['Готовые шаблоны',['Корни уравнения','\\frac{-b \\pm \\sqrt{b^2-4ac}}{2a}',true],['Квадратное уравнение','ax^2+bx+c=0'],['Площадь','S=ab'],['Периметр','P=2(a+b)'],['Объём','V=abc']],
  ['Система уравнений',['Два уравнения','\\begin{cases} x+y=5 \\\\ x-y=1 \\end{cases}',true]]
 ];
 const templates=sections.flatMap(([section,...rows])=>rows.map(([name,tex,block=false])=>({section,name,tex,block})));
 const delimiters=()=>/(?<!\\)(\${1,2})(?!\$)([\s\S]+?)(?<!\\)\1(?!\$)/g;
 function splitAnswers(text){
  // A line break copied inside a formula belongs to the same answer.
  const flatten=s=>s.replace(/\r?\n/g,' ');
  const lines=text.replace(delimiters(),flatten)
   .replace(/\\begin\{cases\}[\s\S]*?\\end\{cases\}/g,flatten)
   .replace(/\\left\b[\s\S]*?\\right\b/g,flatten)
   .split(/\r?\n/);
  const items=[];
  let braces=0;
  for(const line of lines){
   if(braces)items[items.length-1]+=' '+line;
   else items.push(line);
   for(const c of line.match(/(?<!\\)[{}]/g)||[])braces=Math.max(0,braces+(c==='{'?1:-1));
  }
  return items;
 }
 function standalone(text){
  const outside=text.replace(/\\text\{[^{}]*\}/g,'').trim();
  return !text.includes('$') && /\\[a-zA-Z%]|[\^_]|^[a-zA-Z]\s*=/.test(text.trim())
   && !/[а-яё]|[<>]/i.test(outside) && !/[A-Za-z]{4,}/.test(outside.replace(/\\[a-zA-Z]+|\{cases\}/g,''));
 }
 const escape=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
 function render(text){
  if(typeof text!=='string'||!text)return null;
  let invalid=false;
  function formula(tex,displayMode,original){
   try{
    if(!tex.trim())throw Error();
    const html=katex.renderToString(tex.trim(),{displayMode,trust:false,throwOnError:true,strict:'ignore',maxExpand:500,maxSize:20});
    return '<span dir="ltr" class="pizza-math'+(displayMode?' math-block':'')+'">'+html+'</span>';
   }catch{
    invalid=true;
    return escape(original);
   }
  }
  if(standalone(text))return {html:formula(text,false,text),invalid};
  if(!text.includes('$'))return null;
  let html='',pos=0;
  for(const match of text.matchAll(delimiters())){
   html+=escape(text.slice(pos,match.index))+formula(match[2],match[1]==='$$',match[0]);
   pos=match.index+match[0].length;
  }
  return pos?{html:html+escape(text.slice(pos)),invalid}:null;
 }
 function prepare(p){
  // Generate trusted markup afresh. Never use HTML fields supplied by imported projects.
  const strings=new Set([p.title,p.description,p.screens.winTitle,p.screens.winText,p.screens.loseTitle,p.screens.loseText]);
  for(const o of p.orders)strings.add(o.message);
  for(const task of [...p.tasks,...(p.recipes||[]).flatMap(r=>r.tasks||[])]){
   strings.add(task.question);strings.add(task.explanation);strings.add(task.reference);
   for(const option of task.options||[])strings.add(option);
  }
  const entries=[];
  for(const text of strings){
   const result=render(text);
   if(result)entries.push([text,result.html]);
  }
  return entries;
 }
 return {templates,render,prepare,splitAnswers};
})();
