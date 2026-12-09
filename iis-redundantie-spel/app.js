const P='iisred_';
const st={get(k,d){try{const v=localStorage.getItem(P+k);return v===null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem(P+k,JSON.stringify(v))}catch(e){}},clear(){try{Object.keys(localStorage).filter(k=>k.startsWith(P)).forEach(k=>localStorage.removeItem(k))}catch(e){}}};
const $=(s,r=document)=>r.querySelector(s);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
function set(html){$('#app').innerHTML=html;window.scrollTo(0,0)}
const ROUTES={};
function route(){const h=(location.hash||'#/').slice(2).split('/');const r=ROUTES[h[0]||'']||ROUTES[''];r(h.slice(1))}
function scoreBadge(k,max){const s=st.get('score_'+k,null);return s===null?'':`<span class="badge">${s}/${max}</span>`}
ROUTES['']=()=>{
 const T=[['keten','Ketenpuzzel','Van URL tot webpagina · duo\'s',12],['stem','Stemkaart','Waar zit de fout?',5],['exit1','Exitcheck blok 1','5 vragen',5],['koppel','Concept koppelen','Redundantiemodellen',5],['status','Status','Plannen, Configureren, Probleem, Valideren',0],['fouten','Foutkaarten','Breek het bij je buur',0],['oefen','Extra oefenen','10 willekeurige vragen uit 30',10],['ticket','Exit ticket','Wat bleef werken?',0]];
 set(`<h1>IIS en redundante Windows Server-diensten</h1><p class="muted">Kies een werkvorm. Je resultaten blijven alleen op dit toestel.</p><div class="grid">${T.map(t=>`<a class="tile" href="#/${t[0]}"><b>${t[1]}${t[3]?scoreBadge(t[0],t[3]):''}</b><small>${t[2]}</small></a>`).join('')}</div><p><button class="btn sec" id="wis">Mijn resultaten wissen</button></p>`);
 $('#wis').onclick=()=>{if(confirm('Alle resultaten op dit toestel wissen?')){st.clear();route()}};
};
// ---------- Info ----------
function info(){
 const m=$('#modal');m.hidden=false;
 const tabs={Begrippen:()=>'<dl>'+Object.keys(DATA.gloss).sort().map(k=>`<dt><b>${esc(k)}</b></dt><dd>${esc(DATA.gloss[k])}</dd>`).join('')+'</dl>',
 'Waarom…?':()=>DATA.waarom.map(w=>`<h3>${esc(w.titel)}</h3><ul>${w.items.map(i=>`<li>${esc(i)}</li>`).join('')}</ul>`).join(''),
 Commando:()=>'<pre>'+esc(`Resolve-DnsName intranet.demo.local\nTest-NetConnection 10.0.30.10 -Port 443\nGet-Website | Select Name,State\nGet-WebBinding\nGet-WebAppPoolState -Name IntranetPool\nrepadmin /replsummary\ndcdiag /s:DC02\nGet-DhcpServerv4Failover -ComputerName DC01\nGet-DfsrBacklog -GroupName RG-Projecten -FolderName RF-Projecten -SourceComputerName FS01 -DestinationComputerName FS02\ndfsutil /pktinfo\nnltest /dsgetdc:demo.local`)+'</pre>',
 Netwerk:()=>'<p>Clientnetwerk 10.0.10.0/24 · Servernetwerk 10.0.20.0/24 · DMZ 10.0.30.0/24</p><p>DC01 .10 · DC02 .11 · FS01 .20 · FS02 .21 (servernetwerk) · WEB01 10.0.30.10 · pfSense .1 in elke zone · domein demo.local</p>'};
 const names=Object.keys(tabs);
 m.innerHTML='<div><div class="row"><b>ⓘ Info</b><button class="btn sec" id="cl" style="flex:none;width:auto;padding:4px 12px;margin:0">Sluiten</button></div><div class="tabs" style="margin-top:8px">'+names.map((n,i)=>`<button data-i="${i}" class="${i?'':'on'}">${n}</button>`).join('')+'</div><div id="tb"></div></div>';
 const show=i=>{$('#tb').innerHTML=tabs[names[i]]();m.querySelectorAll('.tabs button').forEach((b,j)=>b.classList.toggle('on',i==j))};
 m.querySelectorAll('.tabs button').forEach(b=>b.onclick=()=>show(+b.dataset.i));show(0);$('#cl').onclick=()=>m.hidden=true;
}
$('#infoBtn').onclick=info;
// ---------- quiz-engine (zelfstandige vragen met Situatie) ----------
function runQuiz(items,key,title,back){
 let i=0,score=0;
 function view(){
  if(i>=items.length){st.set('score_'+key,score);set(`<h1>${esc(title)}</h1><div class="card"><h2>Score: ${score} / ${items.length}</h2><div class="bar"><i style="width:${100*score/items.length}%"></i></div><button class="btn g" onclick="location.hash='#/${key==='oefen'?'oefen':key}';route()">Opnieuw</button><button class="btn sec" onclick="location.hash='#/'">Naar start</button></div>`);return}
  const q=items[i];const opts=shuffle([{o:q.a,ok:true,why:q.aw}].concat(q.w.map(x=>({o:x.o,ok:false,why:x.why}))));
  set(`<h1>${esc(title)}</h1><div class="bar"><i style="width:${100*i/items.length}%"></i></div><p class="muted">Vraag ${i+1} van ${items.length} · ${esc(q.t)}</p><div class="card">${q.s?`<div class="sit"><b>Situatie</b><br>${esc(q.s)}</div>`:''}<b>${esc(q.q)}</b><div id="o">${opts.map((o,k)=>`<button class="opt" data-k="${k}">${esc(o.o)}</button>`).join('')}</div><div id="fb"></div></div>`);
  document.querySelectorAll('#o .opt').forEach(b=>b.onclick=()=>{
   const o=opts[+b.dataset.k];document.querySelectorAll('#o .opt').forEach(x=>{x.disabled=true;if(opts[+x.dataset.k].ok)x.classList.add('ok')});
   if(o.ok)score++;else b.classList.add('bad');
   $('#fb').innerHTML=`<div class="fb ${o.ok?'ok':'bad'}"><b>${o.ok?'Juist.':'Niet juist.'}</b> ${o.ok?esc(q.aw):`${esc(o.why)}<br><br><b>Juist is:</b> ${esc(q.a)}. ${esc(q.aw)}`}</div><button class="btn g" id="nx">${i+1<items.length?'Volgende':'Resultaat'}</button>`;
   $('#nx').onclick=()=>{i++;view()};});
 }
 view();
}
ROUTES['oefen']=()=>runQuiz(shuffle(POOL).slice(0,10),'oefen','Extra oefenen');
ROUTES['exit1']=()=>runQuiz(DATA.exit1.map(i=>POOL[i]),'exit1','Exitcheck blok 1');
