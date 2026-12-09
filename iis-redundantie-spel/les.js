// werkvormen tijdens de les
ROUTES['keten']=()=>{
 const K=DATA.keten;let order=[],step=1,sc=0;
 function v1(){const sh=window._ks||(window._ks=shuffle(K.map((k,i)=>i)));
  set(`<h1>Ketenpuzzel</h1><div class="card"><b>Stap 1 van 2 · Zet de stappen in de goede volgorde.</b><p class="muted">Tik de stappen één voor één aan, van eerste naar laatste. Gekozen: ${order.length}/${K.length}</p>${sh.map(i=>`<button class="opt ${order.includes(i)?'ok':''}" ${order.includes(i)?'disabled':''} data-i="${i}">${order.includes(i)?(order.indexOf(i)+1)+'. ':''}${esc(K[i].wat)}</button>`).join('')}<button class="btn sec" id="rs">Opnieuw beginnen</button></div>`);
  document.querySelectorAll('.opt').forEach(b=>b.onclick=()=>{order.push(+b.dataset.i);if(order.length==K.length)fin1();else v1()});$('#rs').onclick=()=>{order=[];v1()}}
 function fin1(){sc=order.filter((x,i)=>x==i).length;v2()}
 function v2(){const tests=shuffle(K.map(k=>k.test));
  set(`<h1>Ketenpuzzel</h1><div class="card"><b>Stap 2 van 2 · Welke test bewijst welke stap?</b><p class="muted">Volgorde: ${sc}/${K.length} juist geplaatst.</p>${K.map((k,i)=>`<div><b>${i+1}. ${esc(k.stap)}</b> <span class="muted">${esc(k.wat)}</span><select data-i="${i}"><option value="">Kies een test…</option>${tests.map(t=>`<option>${esc(t)}</option>`).join('')}</select></div>`).join('')}<button class="btn g" id="ok">Controleer</button><div id="r"></div></div>`);
  $('#ok').onclick=()=>{let s2=0,out='';document.querySelectorAll('select').forEach(s=>{const k=K[+s.dataset.i];const good=s.value===k.test;if(good)s2++;out+=`<div class="fb ${good?'ok':'bad'}">${good?'Juist':'Niet juist'}: ${esc(k.stap)} → <code>${esc(k.test)}</code></div>`});
   st.set('score_keten',sc+s2);$('#r').innerHTML=`<h2>Volgorde ${sc}/${K.length} · Tests ${s2}/${K.length}</h2>${out}<p class="muted">Een geslaagde ping bewijst niets over DNS, binding of de site zelf.</p>`}}
 window._ks=null;v1();
};
function pick(key,title,sub,items,opts){
 let i=0,sc=0;
 (function view(){
  if(i>=items.length){st.set('score_'+key,sc);set(`<h1>${title}</h1><div class="card"><h2>Score: ${sc} / ${items.length}</h2><button class="btn g" onclick="route()">Opnieuw</button><button class="btn sec" onclick="location.hash='#/'">Naar start</button></div>`);return}
  const it=items[i];const ord=shuffle(opts.map((o,k)=>k));set(`<h1>${title}</h1><p class="muted">${sub} · ${i+1} van ${items.length}</p><div class="card"><div class="sit">${esc(it[0])}</div><div id="o">${ord.map(k=>`<button class="opt" data-k="${k}">${esc(opts[k])}</button>`).join('')}</div><div id="fb"></div></div>`);
  document.querySelectorAll('#o .opt').forEach(b=>b.onclick=()=>{const k=+b.dataset.k,ok=k===it[1];if(ok)sc++;document.querySelectorAll('#o .opt').forEach(x=>{x.disabled=true;if(+x.dataset.k===it[1])x.classList.add('ok')});if(!ok)b.classList.add('bad');
   $('#fb').innerHTML=`<div class="fb ${ok?'ok':'bad'}"><b>${ok?'Juist.':'Niet juist.'}</b> ${ok?'':'Juist is: '+esc(opts[it[1]])+'. '}${esc(it[2])}</div><button class="btn g" id="nx">Volgende</button>`;$('#nx').onclick=()=>{i++;view()}})})();
}
ROUTES['stem']=()=>pick('stem','Stemkaart','Waar zit de fout?',DATA.stem.items,DATA.stem.opties);
ROUTES['koppel']=()=>pick('koppel','Concept koppelen','Welk concept hoort bij de situatie?',DATA.koppel.items,DATA.koppel.opties);
ROUTES['status']=()=>{const cur=st.get('status',null);
 set(`<h1>Status</h1><p class="muted">Kies je huidige status. De docent kijkt mee op je scherm.</p>${DATA.status.map(s=>`<button class="big" data-s="${s[0]}" style="background:${s[3]};width:100%;border:0;opacity:${cur&&cur!==s[0]?0.35:1}">${s[0]} · ${s[1]}<br><small style="font-size:13px;font-weight:400">${s[2]}</small></button>`).join('')}`);
 document.querySelectorAll('.big').forEach(b=>b.onclick=()=>{st.set('status',b.dataset.s);route()})};
ROUTES['fouten']=(a)=>{
 if(a[0]){const f=DATA.fouten.find(x=>x.id===a[0]);const sh=st.get('open_'+f.id,0);
  set(`<h1>${f.id} · ${esc(f.titel)} <span class="star">${'★'.repeat(f.ster)}</span></h1><div class="card"><b>Symptoom</b><p>${esc(f.symptoom)}</p><div id="h"></div><button class="btn sec" id="h1">Hint: welke laag?</button><button class="btn sec" id="h2">Toon de oplossing</button><p class="muted">Diagnoseladder: ${DATA.ladder.join(' → ')}</p><p class="muted">De docent of je buur breekt de omgeving; zijn commando staat bij de docent.</p></div><button class="btn" onclick="location.hash='#/fouten'">Terug</button>`);
  $('#h1').onclick=()=>{$('#h').innerHTML=`<div class="fb ok"><b>Laag:</b> ${esc(f.laag)}</div>`};
  $('#h2').onclick=()=>{$('#h').innerHTML=`<div class="fb ok"><b>Laag:</b> ${esc(f.laag)}<br><b>Oplossing:</b> ${esc(f.oplossing)}</div>`;st.set('open_'+f.id,1)};return}
 set(`<h1>Foutkaarten</h1><p class="muted">Eerst oriënteren, dan classificeren, dan bewijs vragen. Hint pas daarna.</p><div class="grid">${DATA.fouten.map(f=>`<a class="tile" href="#/fouten/${f.id}"><b>${f.id} <span class="star">${'★'.repeat(f.ster)}</span></b><small>${esc(f.titel)}</small></a>`).join('')}</div>`)};
ROUTES['ticket']=()=>{
 set(`<h1>Exit ticket</h1><div class="card">${DATA.ticket.map((q,i)=>`<b>${i+1}. ${esc(q)}</b><textarea data-i="${i}">${esc(st.get('ticket'+i,''))}</textarea>`).join('')}<button class="btn g" id="cp">Kopieer mijn antwoorden</button><div id="m" class="muted"></div></div>`);
 document.querySelectorAll('textarea').forEach(t=>t.oninput=()=>st.set('ticket'+t.dataset.i,t.value));
 $('#cp').onclick=()=>{const txt=DATA.ticket.map((q,i)=>`${i+1}. ${q}\n${st.get('ticket'+i,'')}`).join('\n\n');(navigator.clipboard?navigator.clipboard.writeText(txt):Promise.reject()).then(()=>$('#m').textContent='Gekopieerd.').catch(()=>$('#m').textContent='Kopiëren lukt niet; selecteer de tekst zelf.')}};
