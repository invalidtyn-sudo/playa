const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const anatomy=require('../course-anatomy.js');
const context=vm.createContext({});
for(const file of ['library.js','library-import.js','fitness-expansion.js'])vm.runInContext(fs.readFileSync(path.join(root,file),'utf8'),context);
const ex=vm.runInContext('boxingLibrary.exercises.filter(x=>x.training_domains?.includes("fitness"))',context);
assert.equal(ex.length,233);
let count=0;
for(const x of ex){
 const {primary,secondary,unknown}=anatomy.labels(x),html=anatomy.render(x);
 assert.equal(unknown.length,0,x.id);
 assert.ok(primary.length||secondary.length,x.id);
 assert.equal((html.match(/<svg /g)||[]).length,2,x.id);
 for(const k of x.primary_muscles||[])assert.match(html,new RegExp('data-muscle="'+k+'" data-emphasis="main"'),x.id);
 for(const k of (x.secondary_muscles||[]).filter(k=>!x.primary_muscles?.includes(k)))assert.match(html,new RegExp('data-muscle="'+k+'" data-emphasis="secondary"'),x.id);
 count++;
}
assert.match(anatomy.render({title_ru:'Отжимание'}),/ще не зазначені/);
assert.doesNotMatch(anatomy.render({name:'Pushup',muscle_groups:['chest']}),/data-emphasis="main"/);
assert.match(anatomy.render({primary_muscles:['chest'],secondary_muscles:['chest','delts','unknown']}),/data-muscle="chest" data-emphasis="main"/);
assert.doesNotMatch(anatomy.render({primary_muscles:['chest'],secondary_muscles:['chest']}),/data-muscle="chest" data-emphasis="secondary"/);
assert.equal(anatomy.labels({primary_muscles:['constructor','foo','<script>']}).unknown.length,3);
console.log('course anatomy: '+count+' canonical fitness exercises, all declared regions represented, fallback and overlap checks passed');
