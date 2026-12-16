'use strict';
const el=id=>document.getElementById(id), tabs=document.querySelectorAll('[data-mode]');
const actor=new URL(planner.actorUrl);
actor.searchParams.set('fpr',planner.affiliateRef);
if(el('actor'))el('actor').href=actor.href;
let mode='json';
const ids={ios:'',android:''};
function update(){
 const store=el('store').value, country=el('country').value, lang=el('country').selectedOptions[0].dataset.lang;
 const ios=store==='ios', app=el('app').value.trim();
 ids[store]=el('app').value;
 el('app').placeholder=ios?'e.g. 570060128':'e.g. com.duolingo';
 const seen=new Set(), words=[];
 for(const s of el('words').value.split(/[,，\n]/)){
   const word=s.trim().replace(/\s+/g,' '), key=word.toLowerCase();
   if(word&&!seen.has(key)){words.push(word);seen.add(key)}
 }
 const valid=ios?/^\d{6,12}$/.test(app):/^[a-zA-Z]\w*(\.[a-zA-Z]\w*)+$/.test(app);
 const error=!words.length?'Enter a keyword.':words.length>20?'Keep up to 20 unique keywords.':app&&!valid?
 (ios?'Use a 6–12 digit App Store ID.':'Use the Android package name.'):'';
 el('limit').textContent=words.length+' / 20';
 el('message').textContent=error||(app?'Tracking one app.':'Blank ID returns a list of competing apps.');
 const data={keywords:words,apps:app?[app]:[],countries:[country],stores:[store]};
 if(!ios)data.language=lang;
 const json='{\n'+Object.entries(data).map(([k,v])=>'  "'+k+'": '+JSON.stringify(v).replace(/","/g,'", "')).join(',\n')+'\n}';
 const payload=JSON.stringify(data).replaceAll("'","'\\''");
 const cmd='curl -fsS "https://api.apify.com/v2/acts/'+actor.pathname.slice(1).replace('/','~')+'/run-sync-get-dataset-items" -H "Authorization: Bearer $APIFY_TOKEN" -H "Content-Type: application/json" --data-raw \''+payload+"'";
 const list=[
 'Repeat every week at the same local time for '+country.toUpperCase()+' / '+(ios?'iOS (iPhone)':'Android ('+lang+')')+'.',
 'Run the saved input for '+(app||'competitor discovery')+'.',
 'Export dated results for '+words.join(', ')+'.',
 app?'Compare rank and previousRank per term. Mark null as outside the checked results.':'Compare the top five app IDs per term with last week. Flag new arrivals.',
 'Note releases and listing edits. Choose one change to test and keep the same queries next week.'
 ].map(x=>'[ ] '+x).join('\n');
 for(const t of tabs)t.setAttribute('aria-pressed',t.dataset.mode===mode);
 el('caption').textContent=error||({json:'Apify Actor input',cli:'Shell requires APIFY_TOKEN',week:'Weekly ASO review'})[mode];
 el('json').textContent=error||({json,cli:cmd,week:list})[mode];
 el('copy').disabled=!!error;
 el('copy').textContent='Copy '+({json:'JSON',cli:'CLI',week:'list'})[mode];
}
for(const t of tabs)t.onclick=()=>{mode=t.dataset.mode;update()};
el('store').onchange=()=>{el('app').value=ids[el('store').value];update()};
el('country').onchange=el('words').oninput=el('app').oninput=update;
el('clear').onclick=()=>{el('words').value='';update();el('words').focus()};
function wireCopy(button,id){
  const b=el(button),target=el(id);
  let timer;
  b.onclick=async()=>{
    const value=target.textContent;
    clearTimeout(timer);
    try{await navigator.clipboard.writeText(value)}
    catch{
      const range=document.createRange(),s=getSelection();
      range.selectNodeContents(target);s.removeAllRanges();s.addRange(range);
      if(!document.execCommand('copy')){b.textContent='Select & copy';return}
      s.removeAllRanges();
    }
    b.textContent='Copied';
    timer=setTimeout(update,1600);
  };
}
wireCopy('copy','json')
update();
if(el('query')){
  function filter(){
    let count=0;
    const q=el('query').value.trim().toLowerCase(),type=el('filter').value;
    for(const a of document.querySelectorAll('[data-type]')){
      a.hidden=!!((type&&type!==a.dataset.type)||!a.textContent.toLowerCase().includes(q));
      if(!a.hidden)count++;
    }
    el('count').textContent=count+(count===1?' guide':' guides');
    el('empty').hidden=!!count;
  }
  el('query').oninput=el('filter').onchange=filter;
}
