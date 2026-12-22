const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
const home=read('index.html'),experiences=read('experiences/index.html');
test('journey finder uses real existing catalog categories and native GET navigation',()=>{
  const form=home.match(/<form action="\/experiences\/#experience-results" method="get" class="journey-finder-form"[\s\S]*?<\/form>/)[0];
  assert.match(form,/name="scope" value="category"/);
  assert.match(form,/select name="search"/);assert.match(form,/select name="category"/);
  const options=form.match(/<select name="category"[\s\S]*?<\/select>/)[0];
  assert.deepEqual([...options.matchAll(/<option value="([^"]+)"/g)].map(m=>m[1]),['signature','trek','culture','food','village','wellness','festival','adventure']);
  assert.match(home,/<form class="journey-keyword-form" action="\/experiences\/#experience-results" method="get"/);
  assert.match(experiences,/params.get\("scope"\) === "category" && validCategories.has\(requestedCategory\)/);
});
test('category scoped results and ordinary all-catalog searches use correct data',()=>{
  const functions=experiences.slice(experiences.indexOf('    function getFilteredItems()'),experiences.indexOf('    function createCards('));
  const window={experienceDataV2:{signature:{items:[{id:'everest-signature',name:'Everest signature journey',location:'Everest'}]},trek:{items:[{id:'everest-trek',name:'Everest Trek',location:'Everest'},{id:'annapurna-trek',name:'Annapurna Trek',location:'Annapurna'}]},culture:{items:[{id:'patan',name:'Patan arts',location:'Kathmandu'}]}}};
  const ctx=vm.createContext({window,currentCategory:'trek',currentTrekFilter:'all',searchBox:{value:'Everest'},searchSelectedCategory:{checked:true},localItem:item=>item.id==='everest-trek'?{...item,name:'エベレスト・トレッキング'}:item});
  vm.runInContext(functions,ctx);
  const ids=()=>Array.from(vm.runInContext('getFilteredItems()',ctx),x=>x.item.id);
  assert.deepEqual(ids(),['everest-trek']);
  ctx.searchSelectedCategory.checked=false;assert.deepEqual(ids(),['everest-signature','everest-trek']);
  ctx.searchSelectedCategory.checked=true;ctx.searchBox.value='Kathmandu';assert.deepEqual(ids(),[]);
  ctx.searchBox.value='';assert.deepEqual(ids(),['everest-trek','annapurna-trek']);
  ctx.searchBox.value='エベレスト';assert.deepEqual(ids(),['everest-trek']);
});
test('visitor can turn off category restriction without losing search input',()=>{
  assert.match(experiences,/id="searchSelectedCategory"/);
  assert.match(experiences,/searchSelectedCategory.addEventListener\("change", renderResults\)/);
  assert.match(experiences,/Uncheck the category filter to search all experiences/);
});

