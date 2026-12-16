/* ============ RETORNO PARA OS ANÚNCIOS (só Zeferino's) ============
   Etapas do lead: entrou → estimate marcado → visita feita → fechou.
   Cada etapa é anotada uma vez (um único registro, coll adstages/all, com todos os leads) e devolvida à Meta (pelo ID do lead)
   e ao Google (arquivo com o gclid). Registros anteriores à instalação ficam com old:true e não
   são enviados, porque não sabemos a hora real em que aconteceram. */
const AD_STAGES=[['lead','Entrou'],['scheduled','Estimate marcado'],['visited','Visita feita'],['won','Fechou']];
const AD_GOOGLE={lead:'Lead',scheduled:'Estimate Scheduled',visited:'Visit Completed',won:'Deal Won'};
const AD_RANK={new:0,contacted:1,scheduled:2,visited:3,quoted:4,won:5};
const adM=()=>(S.adstages.all&&S.adstages.all.m)||{};
const adSave=()=>save('adstages','all',clone(S.adstages.all));
const adLeadId=c=>(String(c.project||'').match(/Meta lead ID:\s*(\d{15,17})\b/)||[])[1]||'';
const adGclid=c=>(String(c.project||'').match(/Google click ID:\s*([\w-]{10,200})/)||[])[1]||'';
const adOrigin=c=>adLeadId(c)||/^facebook lead ad/i.test(c.service||'')?'meta':adGclid(c)?'google':'site';
const adName=c=>{const m=String(c.project||'').match(/^📣.*?\((.+)\)\s*$/m);return m?m[1]:'Anúncio da Meta'};

function adWonDoc(id){
  const ds=Object.values(S.docs).filter(d=>d.clientId===id);
  return ds.find(d=>d.kind==='contract'&&['signed','done'].includes(d.status))
    ||ds.find(d=>d.kind==='estimate'&&d.status==='approved')
    ||ds.find(d=>d.kind==='invoice'&&['partial','paid'].includes(d.status))||null;
}
/* valor do trabalho: a invoice de depósito vale só 30%, então usa o documento de origem */
function adValue(c){
  if(+c.wonValue>0)return +c.wonValue;
  let d=adWonDoc(c.id);
  for(let i=0;d&&d.kind==='invoice'&&d.sourceId&&S.docs[d.sourceId]&&i<5;i++)d=S.docs[d.sourceId];
  return d?Math.max(0,totals(d).total):0;
}
function adReached(c){
  const v=Object.values(S.jobs).filter(j=>j.clientId===c.id&&j.type==='visit'&&j.status!=='cancelled');
  const won=c.leadStatus==='won'||!!adWonDoc(c.id);
  const visited=!!c.visitDone||v.some(j=>j.status==='done');
  return {lead:true,scheduled:visited||v.length>0,visited,won};
}

let _adT=null,_adBusy=false,_adRetry=0;
function adQueue(){clearTimeout(_adT);_adT=setTimeout(adSync,1500)}
async function adApi(body){
  const {data}=await sb.auth.getSession();const tok=data&&data.session&&data.session.access_token;
  const r=await fetch('/api/fb-connect-zeferinos',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+tok},body:JSON.stringify(body)});
  const j=await r.json().catch(()=>({}));if(!r.ok)throw new Error(j.message||j.error||'erro '+r.status);return j;
}
function adRender(){
  const a=document.activeElement;
  if(['leads','config'].includes(S.view)&&!document.querySelector('.modal-bg')&&!(a&&/INPUT|TEXTAREA|SELECT/.test(a.tagName)))render();
}
async function adSync(){
  if(!USER||!S.loaded||S.offline||_adBusy)return;
  _adBusy=true;
  try{
    const first=!S.adstages.all,now=new Date().toISOString();let dirty=first;
    if(first)S.adstages.all={id:'all',base:now,m:{}};
    const M=adM();
    for(const id in M)if(!S.clients[id]){delete M[id];dirty=true}
    for(const c of Object.values(S.clients)){
      if(!c.lead)continue;
      const r=adReached(c),rec=M[c.id]||{id:c.id};let ch=false;
      for(const[k]of AD_STAGES){
        if(r[k]&&!rec[k]){
          rec[k]=k==='lead'?{at:c.leadDate||now}:first?{at:now,old:true}:{at:now};
          if(k==='won')rec[k].value=adValue(c);
          ch=true;
        }else if(!r[k]&&rec[k]&&!rec[k].sent&&!rec[k].old){delete rec[k];ch=true} // desmarcou antes de enviar
      }
      if(ch){M[c.id]=rec;dirty=true}
      // a etiqueta do lead acompanha a agenda e os documentos (só sobe, nunca desce)
      const st=r.won?'won':r.visited?'visited':r.scheduled?'scheduled':'';
      if(st&&c.leadStatus!=='lost'&&(AD_RANK[st]>(AD_RANK[c.leadStatus]??0))){c.leadStatus=st;await save('clients',c.id,clone(c))}
    }
    if(dirty){await adSave();adRender()}
    if(!S.adCfg){S.adCfg=await adApi({action:'ads-status'});adRender()}
    if(S.adCfg.on)await adSend();
  }catch(e){console.warn('adSync',e)}
  _adBusy=false;
}
async function adSend(){
  const lim=Date.now()-7*864e5+6e5,retry=Date.now()-_adRetry>6e5,ev=[];
  for(const rec of Object.values(adM())){
    const c=S.clients[rec.id];const leadId=c&&adLeadId(c);if(!leadId)continue;
    for(const[k]of AD_STAGES){const s=rec[k];
      if(!s||s.sent||s.old||(s.err&&!retry)||new Date(s.at).getTime()<lim)continue;
      ev.push({id:rec.id,leadId,stage:k,at:s.at,value:s.value||0})}
  }
  if(!ev.length)return;
  if(retry)_adRetry=Date.now();
  for(let i=0;i<ev.length;i+=20){
    const j=await adApi({action:'ads-events',events:ev.slice(i,i+20)});
    if(!j.on){S.adCfg={on:false};break}
    for(const r of j.results||[]){const s=(adM()[r.id]||{})[r.stage];if(!s)continue;
      if(r.ok){s.sent=new Date().toISOString();delete s.err}else s.err=r.error}
    await adSave();
  }
  adRender();
}

/* ---------- botões do lead ---------- */
function adVisitDone(id){
  const v=Object.values(S.jobs).filter(j=>j.clientId===id&&j.type==='visit'&&j.status!=='done'&&j.date<=today());
  v.forEach(j=>put('jobs',{...j,status:'done'}));
  put('clients',{...S.clients[id],visitDone:true,leadStatus:['new','contacted','scheduled'].includes(S.clients[id].leadStatus)?'visited':S.clients[id].leadStatus});toast('✅ Visita feita');
}
function adAskWon(id){
  const c=S.clients[id];if(!c)return;
  const docs=Object.values(S.docs).filter(d=>d.clientId===id&&d.kind!=='invoice').sort((a,b)=>(b.updatedAt||'').localeCompare(a.updatedAt||''));
  const v=adValue(c)||(docs[0]?totals(docs[0]).total:0);
  modal(`<h2>🏆 ${esc(c.name)} fechou?</h2><form id="wf"><div class="f"><label>Valor total do trabalho (US$)</label><input type="number" name="v" step="0.01" min="1" inputmode="decimal" required value="${v?v.toFixed(2):''}"></div>
  <p class="small muted">${adLeadId(c)?'Esse valor vai para a Meta e depois de enviado não dá para desfazer.':'Fica no seu relatório de leads.'}</p>
  <div class="row" style="justify-content:flex-end"><button type="button" class="btn" onclick="closeModal()">Cancelar</button><button class="btn a">Sim, fechou</button></div></form>`);
  $('#wf').onsubmit=e=>{e.preventDefault();const x=clone(S.clients[id]);x.wonValue=+new FormData(e.target).get('v')||0;x.leadStatus='won';closeModal();put('clients',x);toast('🏆 Fechado!')};
}
function adRail(c){
  const r=adReached(c),rec=adM()[c.id]||{};
  const last=r.won?3:r.visited?2:r.scheduled?1:0;
  const bars=AD_STAGES.map(([k,l],i)=>`<div style="flex:1;min-width:0"><div style="height:5px;border-radius:3px;background:${i<=last?'var(--ok)':'var(--line)'}"></div><div style="font-size:11px;line-height:1.25;margin-top:4px;color:${i<=last?'var(--ok)':'var(--mute)'};font-weight:${i<=last?600:400}">${l}</div></div>`).join('');
  let note='';
  if(adLeadId(c)&&S.adCfg&&S.adCfg.on){
    const ks=AD_STAGES.filter(([k])=>rec[k]&&!rec[k].old),sent=ks.filter(([k])=>rec[k].sent),bad=ks.filter(([k])=>rec[k].err&&!rec[k].sent);
    if(bad.length)note=`<span style="color:var(--bad)">A Meta recusou “${bad[0][1]}”: ${esc(rec[bad[0][0]].err)}</span>`;
    else if(sent.length)note=`Meta avisada: ${sent[sent.length-1][1].toLowerCase()}`;
  }
  const btns=c.leadStatus==='lost'?`<button class="btn sm" onclick="setLead('${c.id}','contacted')">Reabrir lead</button>`:r.won?'':
    `${r.visited?'':`<button class="btn sm" onclick="adVisitDone('${c.id}')">✅ Visita feita</button>`}<button class="btn sm" onclick="adAskWon('${c.id}')">🏆 Fechou</button><button class="btn sm ghost" onclick="setLead('${c.id}','lost')">Perdido</button>`;
  return `<div style="display:flex;gap:6px;margin-top:12px">${bars}</div>${note?`<div class="small muted" style="margin-top:6px;overflow-wrap:anywhere">${note}</div>`:''}${btns?`<div class="row" style="gap:6px;margin-top:10px">${btns}</div>`:''}`;
}

/* ---------- funil ---------- */
function adFunnel(){
  const days=S.adDays||90,from=Date.now()-days*864e5;
  const list=Object.values(S.clients).filter(c=>c.lead&&new Date(c.leadDate||0).getTime()>=from);
  const sum=a=>a.reduce((o,c)=>{const r=adReached(c);o.n++;if(r.scheduled||r.won)o.s++;if(r.visited||r.won)o.v++;if(r.won){o.w++;o.$+=adValue(c)}return o},{n:0,s:0,v:0,w:0,$:0});
  const t=sum(list),g={};
  for(const c of list){const o=adOrigin(c);const k=o==='meta'?'Meta · '+adName(c):o==='google'?'Google Ads':'Site e outros';(g[k]=g[k]||[]).push(c)}
  const cell=(l,v)=>`<div style="flex:1;min-width:0"><div style="font-size:22px;font-weight:700">${v}</div><div class="small muted" style="line-height:1.25">${l}</div>${t.n&&l!=='Leads'?`<div class="small">${Math.round(v/t.n*100)}%</div>`:''}</div>`;
  const rows=Object.entries(g).map(([k,a])=>[k,sum(a)]).sort((a,b)=>b[1].$-a[1].$||b[1].n-a[1].n);
  return `<div class="card" style="margin-bottom:14px"><div class="row spread"><b>Do lead ao fechamento</b><select style="width:auto" onchange="S.adDays=+this.value;render()">${[30,90,365].map(d=>`<option value="${d}" ${d===days?'selected':''}>${d===365?'1 ano':d+' dias'}</option>`).join('')}</select></div>
  <div style="display:flex;gap:8px;margin-top:10px">${cell('Leads',t.n)}${cell('Estimate marcado',t.s)}${cell('Visita feita',t.v)}${cell('Fechou',t.w)}</div>
  <div class="small" style="margin-top:8px">Valor fechado: <b>${money(t.$)}</b></div>
  ${rows.length?`<details style="margin-top:8px" ${S.adOpen?'open':''} ontoggle="S.adOpen=this.open"><summary class="small" style="cursor:pointer">Ver por anúncio</summary><table style="margin-top:6px"><thead><tr><th>Origem</th><th class="num">Leads</th><th class="num">Fechou</th><th class="num">Valor</th></tr></thead><tbody>${rows.map(([k,x])=>`<tr><td style="overflow-wrap:anywhere">${esc(k)}</td><td class="num">${x.n}</td><td class="num">${x.w}</td><td class="num">${money(x.$)}</td></tr>`).join('')}</tbody></table></details>`:''}
  ${S.adCfg&&!S.adCfg.on?`<div class="row spread" style="margin-top:10px;gap:8px"><span class="small muted">Falta ligar a Meta para o anúncio aprender com esses resultados.</span><button class="btn sm a" onclick="go('config');setTimeout(()=>document.getElementById('adcfg')?.scrollIntoView(),50)">Ligar</button></div>`:''}</div>`;
}

/* ---------- Config ---------- */
function adConfig(){
  const on=S.adCfg&&S.adCfg.on,g=adGoogleRows().length;
  return `<div class="card" id="adcfg" style="margin-bottom:14px"><div class="row spread"><b>Resultado dos leads para os anúncios</b>${on?'<span class="tag t-done">Meta ligada</span>':'<span class="tag">Meta desligada</span>'}</div>
  <p class="small muted" style="margin:6px 0 10px">O app avisa a Meta quem marcou estimate, recebeu a visita e fechou. Só vai o número do lead, a etapa e o valor. Nome, telefone e e-mail não são enviados.</p>
  ${on?`<div class="row spread"><span class="small">Conjunto de dados ${esc(S.adCfg.dataset||'')}</span><button class="btn sm d" onclick="adDisconnect()">Desligar</button></div>`:
  `<form onsubmit="adConnect(event)" autocomplete="off"><div class="f"><label>ID do conjunto de dados da Zeferino's</label><input name="dataset" inputmode="numeric" required></div><div class="f"><label>Token de acesso (começa com EAA)</label><input name="token" type="password" autocomplete="off" required></div><button class="btn a">Ligar a Meta</button></form>
  <p class="small muted" style="margin-top:8px">Use um conjunto de dados só da Zeferino's. O pixel do site é dividido com a Eva e misturaria os resultados.</p>`}
  <div style="border-top:1px solid var(--line);margin-top:14px;padding-top:12px"><div class="row spread"><div><b>Google Ads</b><div class="small muted">${g?g+' resultado(s) para enviar ao Google':'Nenhum lead do Google Ads ainda'}</div></div><button class="btn sm" ${g?'':'disabled'} onclick="adGoogleCsv()">Baixar arquivo</button></div></div></div>`;
}
async function adConnect(e){
  e.preventDefault();const f=new FormData(e.target),b=e.target.querySelector('button');b.disabled=true;b.textContent='Ligando…';
  try{S.adCfg=await adApi({action:'ads-connect',dataset:f.get('dataset').trim(),token:f.get('token').trim()});document.activeElement&&document.activeElement.blur();render();toast('Meta ligada');adQueue()}
  catch(x){b.disabled=false;b.textContent='Ligar a Meta';toast(x.message)}
}
async function adDisconnect(){if(!confirm('Parar de avisar a Meta?'))return;try{S.adCfg=await adApi({action:'ads-disconnect'});render()}catch(x){toast(x.message)}}

/* ---------- Google: arquivo de conversões offline ---------- */
function adGoogleRows(){
  const out=[],lim=Date.now()-90*864e5;
  for(const rec of Object.values(adM())){const c=S.clients[rec.id],g=c&&adGclid(c);if(!g)continue;
    for(const[k]of AD_STAGES){const s=rec[k];if(!s||s.old||new Date(s.at).getTime()<lim)continue;out.push([g,AD_GOOGLE[k],adTime(s.at),k==='won'&&s.value?s.value.toFixed(2):'',k==='won'&&s.value?'USD':''])}}
  return out;
}
function adTime(iso){const p=Object.fromEntries(new Intl.DateTimeFormat('en-US',{timeZone:'America/New_York',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'}).formatToParts(new Date(iso)).map(x=>[x.type,x.value]));return `${p.month}/${p.day}/${p.year} ${p.hour}:${p.minute}:${p.second}`}
function adGoogleCsv(){
  const csv=['Parameters:TimeZone=America/New_York','Google Click ID,Conversion Name,Conversion Time,Conversion Value,Conversion Currency',...adGoogleRows().map(r=>r.join(','))].join('\n');
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));a.download='google-ads-resultados.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);
}
