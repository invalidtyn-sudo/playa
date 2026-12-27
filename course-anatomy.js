/* Original, schematic front/back muscle-region drawings.
   The only source of muscle emphasis is primary_muscles / secondary_muscles
   explicitly attached to the exercise. No inference from exercise name. */
const courseAnatomy=(()=>{
 const names={
  chest:'Грудні',triceps:'Трицепси',delts:'Дельтоподібні',core:'М’язи живота та стабілізатори корпусу',
  obliques:'Косі м’язи живота',upper_back:'Верх спини',lats:'Найширші м’язи спини',
  traps:'Трапецієподібні',lower_back:'Розгиначі спини',biceps:'Біцепси',forearms:'Передпліччя та хват',
  quads:'Квадрицепси',hamstrings:'Задня поверхня стегна',glutes:'Сідничні',
  adductors:'Привідні м’язи стегна',hip_abductors:'Відвідні м’язи стегна',
  hip_flexors:'Згиначі стегна',calves:'Литкові',tibialis:'Передня великогомілкова'
 };
 const own=k=>typeof k==='string'&&Object.prototype.hasOwnProperty.call(names,k);
 const ids=(x,k)=>Array.isArray(x?.[k])?[...new Set(x[k].filter(v=>typeof v==='string'))]:[];
 function regions(x){
  const p=ids(x,'primary_muscles'),s=ids(x,'secondary_muscles').filter(v=>!p.includes(v));
  return {primary:p.filter(own),secondary:s.filter(own),unknown:[...p,...s].filter(k=>!own(k))}
 }
 function labels(x){
  const r=regions(x);
  return {primary:r.primary.map(k=>names[k]),secondary:r.secondary.map(k=>names[k]),unknown:r.unknown}
 }
 const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
 // Draw the left half of a region and reflect around x=62.
 const pair=d=>[d,d]; // the renderer mirrors the second path (rather than estimating a side).
 const front={
  chest:pair('M60 41Q45 38 37 47L35 62Q43 74 60 70Z'),
  delts:pair('M32 43Q21 45 18 58Q22 65 30 65L38 48Q36 44 32 43Z'),
  biceps:pair('M21 64Q27 65 29 69L24 89Q19 96 15 88L17 74Q18 65 21 64Z'),
  forearms:pair('M15 91Q19 97 23 93L16 111Q12 123 8 120Q6 111 9 101Z'),
  obliques:pair('M36 69L47 74L47 107L40 119L35 103Q31 87 36 69Z'),
  core:pair('M49 73L60 72L60 114L49 109Z'),
  hip_flexors:pair('M40 117L49 111L60 117L55 130L48 123Z'),
  hip_abductors:pair('M39 120L47 124L44 146L34 154L33 136Z'),
  adductors:pair('M53 132L61 132L57 166L50 178L47 153Z'),
  quads:pair('M46 128L52 133L46 173L42 188Q31 187 32 173L34 157Z'),
  tibialis:pair('M40 192L46 195L46 215L39 235L35 230L35 211Z'),
  calves:pair('M32 194L37 191L34 214L32 228L29 216Z'),
 };
 const back={
  delts:pair('M32 43Q21 45 18 58Q22 65 30 65L38 48Q36 44 32 43Z'),
  triceps:pair('M21 64Q27 65 29 69L24 89Q19 96 15 88L17 74Q18 65 21 64Z'),
  forearms:pair('M15 91Q19 97 23 93L16 111Q12 123 8 120Q6 111 9 101Z'),
  traps:pair('M60 32L48 40L40 44L43 53L60 68Z'),
  upper_back:pair('M41 54L57 68L49 83L40 76L35 64Z'),
  lats:pair('M36 76L48 83L51 98L42 107L35 91Z'),
  lower_back:pair('M54 74L60 70L60 114L51 109L53 97Z'),
  hip_abductors:pair('M36 112L46 116L46 126L34 132Z'),
  glutes:pair('M49 113Q54 117 61 116L60 131Q48 145 37 133L39 120Z'),
  adductors:pair('M53 139L60 132L57 171L51 179L48 163Z'),
  hamstrings:pair('M38 138L49 142L47 165L42 186Q32 185 32 172L34 154Z'),
  calves:pair('M36 192L44 191Q49 205 44 224L40 234L34 224Q28 203 36 192Z'),
 };
 const neutral='var(--course-anatomy-base,#d6d9d4)',
  pri='var(--course-anatomy-primary,#176cc2)',
  sec='var(--course-anatomy-secondary,#89c4e5)',
  line='var(--course-anatomy-line,#f9faf6)';
 const shape='M62 35L52 33L52 28Q45 24 45 15Q45 4 62 4Q79 4 79 15Q79 24 72 28L72 33L82 39Q97 42 105 55L110 84L117 110L119 119L122 126L117 135L112 132L108 139L104 135L106 127L102 126L105 120L105 112L96 93L92 69Q89 78 89 94L83 116L91 133L92 157L93 181L92 192L96 215L93 236L98 245L95 251L76 251L76 238L77 230L75 205L70 190L69 169L63 136L61 136L55 169L54 190L49 205L47 230L48 238L48 251L29 251L26 245L31 236L28 215L32 192L31 181L32 157L33 133L41 116L35 94Q35 78 32 69L28 93L19 112L19 120L22 126L18 127L20 135L16 139L12 132L7 135L2 126L5 119L7 110L14 84L19 55Q27 42 42 39Z';
 function svg(which,r){
  const geometry=which==='front'?front:back;
  const label=which==='front'?'Вигляд спереду':'Вигляд ззаду';
  const paint=k=>r.primary.includes(k)?pri:r.secondary.includes(k)?sec:neutral;
  const cls=k=>r.primary.includes(k)?'main':r.secondary.includes(k)?'secondary':'inactive';
  const layers=Object.entries(geometry).map(([k,paths])=>paths.map((d,i)=>
   '<path data-muscle="'+k+'" data-emphasis="'+cls(k)+'" d="'+d+'" '+(i?'transform="translate(124 0) scale(-1 1)" ':'')+'fill="'+paint(k)+'"/>').join('')).join('');
  return '<div class="course-anatomy-body"><svg role="img" aria-label="'+label+'" viewBox="0 0 124 258" xmlns="http://www.w3.org/2000/svg" style="display:block;width:100%;height:auto;max-height:255px">'
   +'<path d="'+shape+'" fill="'+neutral+'" stroke="'+line+'" stroke-width="1.5" stroke-linejoin="round"/>'
   +'<g stroke="'+line+'" stroke-width="1.4" stroke-linejoin="round" stroke-linecap="round">'+layers+'</g>'
   +(which==='front'?'<g stroke="'+line+'" stroke-width="1.5" fill="none"><path d="M50 86H60M64 86H74M50 98H60M64 98H74"/><path d="M62 71V113"/></g>':'')
   +'</svg><small class="course-anatomy-caption">'+label+'</small></div>';
 }
 function render(x){
  const r=regions(x),l=labels(x);
  if(!r.primary.length&&!r.secondary.length){
   return '<div class="course-anatomy course-anatomy-empty" role="status"><p>Окремі м’язові групи для цієї картки ще не зазначені.</p><small>Схему додамо разом з даними вправи.</small></div>';
  }
  const lineItem=(type,text,list,color)=>list.length?'<div class="course-anatomy-label"><span style="display:inline-block;flex:none;border-radius:50%;width:11px;height:11px;margin-right:6px;background:'+color+';" aria-hidden="true"></span><div><strong>'+text+'</strong><small style="display:block">'+list.map(esc).join(', ')+'</small></div></div>':'';
  return '<div class="course-anatomy" aria-label="Схематична карта м’язових груп"><div class="course-anatomy-figures" style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;text-align:center;max-width:340px;margin:0 auto;">'+svg('front',r)+svg('back',r)+'</div>'
   +'<div class="course-anatomy-labels" style="display:grid;gap:10px;margin-top:16px;">'
   +lineItem('primary','Основні',l.primary,pri)+lineItem('secondary','Допоміжні',l.secondary,sec)
   +(r.unknown.length?'<small>Для деяких позначених груп потрібне уточнення схеми.</small>':'')
   +'</div><small class="course-anatomy-note">Схематичне розташування, за даними картки вправи.</small></div>';
 }
 return {labels,render};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=courseAnatomy;
