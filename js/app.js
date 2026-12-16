'use strict';
const $=id=>document.getElementById(id), KEY='volei-sorteador-v1';
let players=[],settings={teamCount:2,teamSize:6},lastResult=null,storedResult=null,storageOK=true;
try{const raw=localStorage.getItem(KEY);if(raw){const saved=JSON.parse(raw);if(Array.isArray(saved.players))players=saved.players.filter(p=>p&&typeof p.id==='string'&&typeof p.name==='string'&&p.name.trim()).map(p=>({id:p.id,name:p.name,selected:p.selected!==false}));if(saved.settings)settings={...settings,...saved.settings};storedResult=saved.result||null;}}catch{storageOK=false;}
settings.mode=settings.mode==='sand'||settings.mode==='court'?settings.mode:(Number(settings.teamSize)===2?'sand':'court');
$('teamCount').value=settings.teamCount;$('teamSize').value=settings.teamSize;
document.querySelector(`input[name=mode][value=${settings.mode}]`).checked=true;
function save(){try{localStorage.setItem(KEY,JSON.stringify({players,settings,result:lastResult}));storageOK=true;}catch{storageOK=false;}if(!storageOK)$('playerStatus').textContent='O navegador não permite salvar localmente. Os dados podem ser perdidos ao fechar.';}
function invalidate(){lastResult=null;champRoundIndex=0;renderChampionship();$('resultPanel').hidden=true;$('formationPanel').hidden=true;$('resultEmpty').hidden=false;$('formationEmpty').hidden=false;$('result').replaceChildren();$('courtDiagram').replaceChildren();if($('shareDialog').open)$('shareDialog').close();}
function selected(){return players.filter(p=>p.selected);}
function validNum(v){return Number.isInteger(v)&&v>=1&&v<=100;}
function config(){return {count:Number($('teamCount').value),size:Number($('teamSize').value),n:selected().length};}
function updateCapacity(){const {count,size,n}=config(),el=$('capacity');const valid=validNum(count)&&validNum(size);const needed=valid?count*size:0;$('capacityRatio').textContent=valid?`${Math.min(n,needed)} / ${needed}`:'—';$('capacityProgress').max=needed||1;$('capacityProgress').value=Math.min(n,needed);el.classList.toggle('error',!valid||n<count*size);$('draw').disabled=!valid||n<count*size;if(!valid){el.textContent='Informe valores inteiros entre 1 e 100.';return;}const required=count*size;if(n<required)el.textContent=`${n} de ${required} jogadores necessários. Faltam ${required-n}.`;else if(n>required)el.textContent=`${required} vagas • ${n-required} na reserva.`;else el.textContent=`Tudo pronto: ${n} jogadores para ${count} ${count===1?'time':'times'}.`;}
function render(){const list=$('players');list.replaceChildren();$('empty').hidden=players.length>0;$('selectTools').hidden=!players.length;$('playerCount').textContent=`${selected().length}/${players.length} selecionados`;for(const p of players){const li=document.createElement('li'),label=document.createElement('label'),check=document.createElement('input'),name=document.createElement('span'),remove=document.createElement('button');check.type='checkbox';check.checked=p.selected;check.addEventListener('change',()=>{p.selected=check.checked;invalidate();save();$('playerCount').textContent=`${selected().length}/${players.length} selecionados`;updateCapacity();});name.textContent=p.name;label.append(check,name);remove.type='button';remove.className='remove';remove.textContent='×';remove.setAttribute('aria-label','Excluir '+p.name);remove.addEventListener('click',()=>{players=players.filter(x=>x.id!==p.id);invalidate();save();render();});li.append(label,remove);list.append(li);}updateCapacity();}
function newId(){return typeof crypto!=='undefined'&&typeof crypto.randomUUID==='function'?crypto.randomUUID():Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);}
$('addForm').addEventListener('submit',e=>{e.preventDefault();const input=$('playerName'),name=input.value.trim().replace(/\s+/g,' ');if(!name)return;if(players.some(p=>p.name.toLocaleLowerCase('pt-BR')===name.toLocaleLowerCase('pt-BR'))){$('playerStatus').textContent='Já existe um jogador com esse nome. Use um sobrenome ou apelido para diferenciar.';return;}players.push({id:newId(),name,selected:true});input.value='';$('playerStatus').textContent='Jogador adicionado.';invalidate();save();render();const viewport=$('playerListViewport');viewport.scrollTop=viewport.scrollHeight;input.focus({preventScroll:true});});
for(const [id,val] of [['selectAll',true],['selectNone',false]])$(id).addEventListener('click',()=>{players.forEach(p=>p.selected=val);invalidate();save();render();});
for(const id of ['teamCount','teamSize'])$(id).addEventListener('input',()=>{invalidate();const {count,size}=config();if(validNum(count)&&validNum(size)){settings={...settings,teamCount:count,teamSize:size};}save();updateCapacity();});
document.querySelectorAll('[data-target][data-delta]').forEach(button=>button.addEventListener('click',()=>{const input=$(button.dataset.target),value=Number(input.value);input.value=Math.min(100,Math.max(1,(validNum(value)?value:1)+Number(button.dataset.delta)));input.dispatchEvent(new Event('input',{bubbles:true}));}));
function randomInt(max){if(typeof crypto!=='undefined'&&crypto.getRandomValues){const range=4294967296,limit=range-range%max,buf=new Uint32Array(1);do{crypto.getRandomValues(buf);}while(buf[0]>=limit);return buf[0]%max;}return Math.floor(Math.random()*max);}
function shuffle(arr){for(let i=arr.length-1;i>0;i--){const j=randomInt(i+1);[arr[i],arr[j]]=[arr[j],arr[i]];}return arr;}
const POSITIONS={court:[[{id:'4',name:'Entrada'},{id:'3',name:'Meio'},{id:'2',name:'Saída'}],[{id:'5',name:'Fundo esquerdo'},{id:'6',name:'Fundo central'},{id:'1',name:'Fundo direito'}]],sand:[[{id:'1',name:'Lado esquerdo'},{id:'2',name:'Lado direito'}]]};
const ROLE={ball:{label:'Bola / primeiro saque',short:'Primeiro saque',path:'<circle cx="12" cy="12" r="9"/><path d="M12 12C8 10 6 7 7 4M12 12c5-1 7-4 7-7M12 12c-1 5 1 8 4 8M9 10C6 12 4 12 3 11M15 11c2 4 4 5 6 5M11 16c-4 1-5 3-5 4"/>'},court:{label:'Escolha do lado',short:'Escolhe o lado',path:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M12 4v16M8 4v16M16 4v16"/>'}};
function icon(role,cls){const el=document.createElement('span');el.className=cls;el.title=ROLE[role].label;el.setAttribute('aria-hidden','true');el.innerHTML=`<svg viewBox="0 0 24 24" focusable="false">${ROLE[role].path}</svg>`;return el;}
function roleFor(i){return lastResult&&lastResult.teams.length>=2&&i>=0&&i<2?(i===lastResult.ball?'ball':'court'):null;}
function makeTeam(title,members,reserve=false,i=-1){const card=document.createElement('div'),head=document.createElement('div'),titleBox=document.createElement('div'),h=document.createElement('h3'),count=document.createElement('span'),ul=document.createElement('ul');card.className='team'+(reserve?' reserve':'');head.className='team-head';titleBox.className='team-title';h.textContent=title;titleBox.append(h);const role=roleFor(i);if(!reserve&&role){const roleIcon=icon(role,'role-icon');roleIcon.dataset.role=role;roleIcon.removeAttribute('aria-hidden');roleIcon.setAttribute('role','img');roleIcon.setAttribute('aria-label',ROLE[role].label);titleBox.append(roleIcon);}count.className='count';count.textContent=members.length+' '+(members.length===1?'jogador':'jogadores');head.append(titleBox,count);card.append(head);for(const p of members){const li=document.createElement('li');li.textContent=p.name;ul.append(li);}card.append(ul);return card;}
function renderTeams(){$('result').replaceChildren();lastResult.teams.forEach((team,i)=>$('result').append(makeTeam('Time '+(i+1),team,false,i)));if(lastResult.reserve.length)$('result').append(makeTeam('Reserva',lastResult.reserve,true));$('resultCount').textContent=lastResult.teams.length+' '+(lastResult.teams.length===1?'time':'times');}
function renderFormation(){const index=Number($('formationTeam').value),team=lastResult.teams[index],assign=lastResult.lineups[index],mode=lastResult.mode,rows=POSITIONS[mode],diagram=$('courtDiagram');diagram.className='court-diagram '+mode;diagram.replaceChildren();const net=document.createElement('div'),body=document.createElement('div'),base=document.createElement('div');net.className='court-net';net.textContent='REDE';body.className='court-rows';base.className='court-baseline';base.textContent='FUNDO DA QUADRA';diagram.append(net,body,base);const positions=rows.flat();for(const row of rows){const line=document.createElement('div');line.className='court-row';for(const position of row){const cell=document.createElement('div'),number=document.createElement('span'),label=document.createElement('label'),select=document.createElement('select');cell.className='position';number.className='position-number';number.textContent=position.id;label.className='position-name';label.textContent=position.name;select.className='position-select';select.id='position-'+position.id;label.htmlFor=select.id;select.setAttribute('aria-label',`Posição ${position.id} — ${position.name}`);select.append(new Option('Selecionar',''));for(const p of team)select.append(new Option(p.name,p.id));select.value=assign[position.id]||'';select.addEventListener('change',()=>{const id=select.value,old=assign[position.id];if(id){const previous=Object.keys(assign).find(key=>key!==position.id&&assign[key]===id);if(previous){if(old)assign[previous]=old;else delete assign[previous];}assign[position.id]=id;}else delete assign[position.id];save();renderFormation();document.getElementById(select.id)?.focus({preventScroll:true});});cell.append(number,label,select);line.append(cell);}body.append(line);}const assigned=Object.values(assign),bench=team.filter(p=>!assigned.includes(p.id));$('formationCount').textContent=`${assigned.length}/${positions.length} posições`;$('formationHelp').textContent='Toque em uma posição para escolher ou trocar um jogador.';$('formationBench').textContent=bench.length?'Sem posição: '+bench.map(p=>p.name).join(', '):'Todos os jogadores deste time estão posicionados.';$('clearFormation').disabled=!assigned.length;}
function showResult(go=false){renderTeams();$('resultPanel').hidden=false;$('formationPanel').hidden=false;$('resultEmpty').hidden=true;$('formationEmpty').hidden=true;$('formationTeam').replaceChildren(...lastResult.teams.map((_,i)=>new Option('Time '+(i+1),String(i))));$('formationTeam').value='0';renderFormation();$('shareStatus').textContent='';if($('shareDialog').open)$('shareDialog').close();champRoundIndex=0;renderChampionship();if(go)navigate('times');}
function draw(){const {count,size,n}=config();if(!validNum(count)||!validNum(size)||n<count*size)return;const shuffled=shuffle(selected().slice());const teams=Array.from({length:count},(_,i)=>shuffled.slice(i*size,(i+1)*size)),reserve=shuffled.slice(count*size);lastResult={teams,reserve,mode:settings.mode,ball:count>=2?randomInt(2):null,lineups:teams.map(()=>({})),championship:null};save();showResult(true);}
for(const mode of document.querySelectorAll('input[name=mode]'))mode.addEventListener('change',()=>{if(!mode.checked)return;settings.mode=mode.value;$('teamSize').value=mode.value==='sand'?2:6;$('teamSize').dispatchEvent(new Event('input',{bubbles:true}));});
$('draw').addEventListener('click',draw);
$('formationTeam').addEventListener('change',renderFormation);
$('clearFormation').addEventListener('click',()=>{if(!lastResult)return;lastResult.lineups[Number($('formationTeam').value)]={};save();renderFormation();});
function resultText(){
  if(!lastResult)return '';
  const r=lastResult, positions=POSITIONS[r.mode].flat();
  const header=['🏐 SortVoley — Sorteio de times',`Modalidade: ${r.mode==='court'?'Quadra':'Areia'}`,`${r.teams.length} ${r.teams.length===1?'time':'times'} · ${r.teams[0].length} jogadores por time`];
  const sections=r.teams.map((team,i)=>{
    const role=roleFor(i), assign=r.lineups[i];
    const lines=[`TIME ${i+1}${role==='ball'?' — 🏐 Primeiro saque':role==='court'?' — Escolhe o lado':''}`];
    for(const pos of positions){const player=team.find(p=>p.id===assign[pos.id]); lines.push(`${pos.id} · ${pos.name}: ${player?player.name:'Não definido'}`);}
    const unassigned=team.filter(p=>!Object.values(assign).includes(p.id));
    if(unassigned.length)lines.push('Sem posição definida: '+unassigned.map(p=>p.name).join(', '));
    return lines.join('\n');
  });
  if(r.reserve.length)sections.push('RESERVA\n'+r.reserve.map(p=>'• '+p.name).join('\n'));
  return [...header, '', sections.join('\n\n')].join('\n');
}
function restoreResult(){try{const r=storedResult,{count,size,n}=config();if(!r||r.mode!==settings.mode||!Array.isArray(r.teams)||r.teams.length!==count||r.teams.some(t=>!Array.isArray(t)||t.length!==size)||!Array.isArray(r.reserve)||!Array.isArray(r.lineups)||r.lineups.length!==count||(count>=2&&r.ball!==0&&r.ball!==1))return;const ids=[...r.teams.flat(),...r.reserve].map(p=>p.id),current=new Map(selected().map(p=>[p.id,p]));if(ids.length!==n||new Set(ids).size!==n||ids.some(id=>!current.has(id)))return;const teams=r.teams.map(t=>t.map(p=>current.get(p.id))),lineups=teams.map((team,i)=>{const used=new Set(),out={};for(const pos of POSITIONS[r.mode].flat()){const id=r.lineups[i]?.[pos.id];if(team.some(p=>p.id===id)&&!used.has(id)){out[pos.id]=id;used.add(id);}}return out;});lastResult={teams,reserve:r.reserve.map(p=>current.get(p.id)),mode:r.mode,ball:r.ball,lineups,championship:Championship.restore(r.championship,count)};showResult();}catch{lastResult=null;}}
$('share').addEventListener('click',()=>{
  if(!lastResult)return;
  $('manualCopy').value=resultText();$('shareStatus').textContent='';
  $('shareDialog').showModal();
});
$('closeShare').addEventListener('click',()=>$('shareDialog').close());
async function copyResult(){
  const text=$('manualCopy').value;
  if(navigator.clipboard&&navigator.clipboard.writeText){try{await navigator.clipboard.writeText(text);$('shareStatus').textContent='Resultado copiado.';return;}catch{}}
  const area=$('manualCopy');area.focus();area.select();area.setSelectionRange(0,text.length);
  $('shareStatus').textContent='Selecione e copie o texto para compartilhar.';
}
$('copyShare').addEventListener('click',copyResult);
$('sendShare').addEventListener('click',async()=>{
  const text=$('manualCopy').value;
  if(navigator.share){try{await navigator.share({title:'SortVoley — Sorteio de times',text});return;}catch(e){if(e.name==='AbortError')return;}}
  await copyResult();
});
const PAGES=['inicio','jogadores','formacao','times','escalacao','campeonato'];
function currentPage(){const name=location.hash.slice(1);return PAGES.includes(name)?name:'inicio';}
function renderPage(){const page=currentPage();document.body.dataset.page=page;for(const name of PAGES)$('page-'+name).hidden=name!==page;document.querySelectorAll('[data-nav]').forEach(link=>{if(link.dataset.nav===page)link.setAttribute('aria-current','page');else link.removeAttribute('aria-current');});if(page==='campeonato')renderChampionship();$('appMain').scrollTop=0;window.scrollTo(0,0);}
function navigate(page){if(!PAGES.includes(page))return;if(location.hash==='#'+page)renderPage();else location.hash=page;}
window.addEventListener('hashchange',renderPage);
document.querySelectorAll('[data-page]').forEach(button=>button.addEventListener('click',()=>navigate(button.dataset.page)));
let champRoundIndex=0;
const BRACKET={width:144,gap:30,step:136,card:112,header:38,pad:12};
let champView='groups',champGroupIndex=0;
function el(tag,cls,text){const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e;}
function groupGameCount(state){return state.groups.reduce((sum,g)=>sum+Championship.groupMatches(g).length,0);}
function renderGroups(state){
  const gIndex=Math.min(champGroupIndex,state.groups.length-1),group=state.groups[gIndex],q=Championship.qualification(group),matches=Championship.groupMatches(group),body=$('champGroupBody'),top=body.scrollTop;
  const selector=$('champGroupSelect');selector.replaceChildren(...state.groups.map((g,i)=>new Option(`Grupo ${i+1} · ${g.teams.length} times`,String(i))));selector.value=String(gIndex);
  body.replaceChildren();body.append(el('h3','group-title','Classificação'));
  const table=el('table','group-table'),head=el('thead'),hr=el('tr');for(const label of ['Time','J','V','D','Situação'])hr.append(el('th','',label));head.append(hr);table.append(head);const tbody=el('tbody');
  for(const t of Championship.standings(group)){const row=el('tr'),rank=q.qualified.indexOf(t.id);for(const text of [`Time ${t.id+1}`,t.played,t.wins,t.played-t.wins,rank>=0?`${rank+1}º classificado`:'—'])row.append(el('td','',text));if(rank>=0)row.className='qualified';tbody.append(row);}table.append(tbody);body.append(table);
  if(q.pending){const tie=el('div','group-tie');tie.append(el('strong','','Desempate necessário'),el('p','',`Há empate em vitórias pela ${q.pending.rank+1}ª posição. Defina o classificado conforme o critério combinado entre as equipes.`));for(const id of q.pending.eligible){const button=el('button','secondary',`Time ${id+1}`);button.type='button';button.addEventListener('click',()=>{if(Championship.chooseTie(state,gIndex,q.pending.rank,id)){save();renderChampionship();$('champStatus').textContent='Desempate registrado.';}});tie.append(button);}body.append(tie);}
  if(q.qualified.length===2)body.append(el('p','group-qualified',`Classificados: Time ${q.qualified[0]+1} (1º) e Time ${q.qualified[1]+1} (2º).`));
  body.append(el('h3','group-title','Partidas do grupo'));
  const offset=state.groups.slice(0,gIndex).reduce((sum,g)=>sum+Championship.groupMatches(g).length,0);
  for(const m of matches){const box=el('article','group-match');box.append(el('small','group-match-label',`Jogo ${offset+m.id+1}`));for(const id of [m.a,m.b]){const b=el('button','champ-team',`Time ${id+1}`);b.type='button';b.setAttribute('aria-pressed',String(m.winner===id));if(m.winner===id)b.append(el('span','champ-mark','✓'));b.addEventListener('click',()=>{if(m.winner!==null&&m.winner!==id&&state.knockout&&Object.keys(state.knockout.picks).length&&!window.confirm('Corrigir o resultado? Se a classificação mudar, o mata-mata será reiniciado.'))return;if(Championship.chooseGroup(state,gIndex,m.id,id)){save();renderChampionship();$('champStatus').textContent=`Time ${id+1} venceu o jogo ${offset+m.id+1}.`;}});box.append(b);}body.append(box);}
  if(state.knockout){const go=el('button','primary','Ir para o mata-mata');go.type='button';go.addEventListener('click',()=>{champView='bracket';renderChampionship();});body.append(go);}body.scrollTop=top;
}

function renderChampionship(){
  const n=lastResult?.teams.length||0,state=lastResult?.championship;
  $('champCount').textContent=n?`${n} ${n===1?'time':'times'}`:'';
  $('champEmpty').hidden=!!state;$('champActive').hidden=!state;
  $('champStart').hidden=n<2;$('champGo').hidden=n>=2;
  $('champFormatOptions').hidden=n<2||!!state;
  $('champFormat').options[1].disabled=n<3;if(n<3)$('champFormat').value='knockout';
  $('champFormatHelp').textContent=$('champFormat').value==='groups'?'Todos jogam entre si no grupo. Dois times de cada grupo avançam.':'Perdeu, está eliminado. Classificações diretas são sorteadas quando necessário.';
  $('champHelp').textContent=n>=2?'Os confrontos serão sorteados entre os times já formados.':'Sorteie pelo menos dois times para começar.';
  if(!state){$('champFormatLabel').textContent='Escolha o formato';$('champMatches').replaceChildren();$('champStages').replaceChildren();$('champStatus').textContent='';return;}
  const grouped=state.format==='groups',knockout=grouped?state.knockout:state;
  $('champFormatLabel').textContent=grouped?'Grupos + mata-mata':'Eliminação direta';
  if(grouped&&!knockout)champView='groups';
  const groupsVisible=grouped&&champView==='groups';
  $('champViewTabs').hidden=!grouped;$('champViewBracket').disabled=!knockout;
  $('champViewGroups').setAttribute('aria-pressed',String(groupsVisible));$('champViewBracket').setAttribute('aria-pressed',String(!groupsVisible));
  $('champGroups').hidden=!groupsVisible;$('champStages').hidden=groupsVisible;$('champViewport').hidden=groupsVisible;
  $('champHint').textContent=groupsVisible?'Toque no vencedor de cada jogo. Resolva eventuais empates na classificação.':'Toque no vencedor. Deslize a chave para ver as próximas fases.';
  const rounds=knockout?Championship.rounds(knockout):[], final=rounds.length?rounds.at(-1)[0].winner:null;
  const groupDone=grouped?state.groups.reduce((sum,g)=>sum+Championship.groupMatches(g).filter(m=>m.winner!==null).length,0):0;
  const offset=grouped?groupGameCount(state):0;
  const done=groupDone+rounds.flat().filter(m=>m.ready&&m.winner!==null).length,total=grouped?offset+state.groups.length*2-1:n-1;
  const summary=$('champSummary');summary.classList.toggle('champion',final!==null);summary.replaceChildren();
  const label=document.createElement('span'), value=document.createElement('strong');
  label.textContent=final!==null?'CAMPEÃO':'PARTIDAS CONCLUÍDAS';value.textContent=final!==null?`Time ${final+1}`:`${done} / ${total}`;summary.append(label,value);
  if(final!==null){const roster=document.createElement('small');roster.textContent=lastResult.teams[final].map(p=>p.name).join(' · ');summary.append(roster);}
  if(groupsVisible){renderGroups(state);return;}
  const numbers=Championship.gameNumbers(rounds).map(row=>row.map(num=>num===null?null:num+offset));
  const board=$('champMatches'), viewport=$('champViewport'), stages=$('champStages');
  const left=viewport.scrollLeft,top=viewport.scrollTop;
  const {width,gap,step,card,header,pad}=BRACKET, pitch=width+gap;
  const columns=rounds.length+1, boardWidth=pad*2+columns*width+(columns-1)*gap;
  const boardHeight=header+rounds[0].length*step+pad;
  const center=(r,i)=>header+(i+.5)*2**r*step;
  const x=r=>pad+r*pitch;
  const roundLabel=(r)=>r===rounds.length?'Campeão':r===0&&rounds[0].some(m=>m.bye)?'Preliminar':Championship.label(rounds[r].length);
  board.replaceChildren();stages.replaceChildren();
  board.style.width=boardWidth+'px';board.style.height=boardHeight+'px';
  const ns='http://www.w3.org/2000/svg', wires=document.createElementNS(ns,'svg');
  wires.setAttribute('viewBox',`0 0 ${boardWidth} ${boardHeight}`);wires.setAttribute('aria-hidden','true');wires.setAttribute('class','bracket-wires');
  function wire(d,active){const path=document.createElementNS(ns,'path');path.setAttribute('d',d);if(active)path.setAttribute('class','advanced');wires.append(path);}
  rounds.forEach((matches,r)=>matches.forEach((m,i)=>{
    const sourceX=x(r)+width, targetX=x(r+1), y=center(r,i), nextY=r===rounds.length-1?y:center(r+1,Math.floor(i/2));
    wire(`M ${sourceX} ${y} H ${sourceX+gap/2} V ${nextY} H ${targetX}`,m.winner!==null);
  }));
  board.append(wires);
  for(let r=0;r<columns;r++){
    const title=document.createElement('h3');title.className='bracket-heading';title.textContent=roundLabel(r);title.style.left=x(r)+'px';title.style.width=width+'px';board.append(title);
    const jump=document.createElement('button');jump.type='button';jump.className='bracket-jump';jump.textContent=roundLabel(r);jump.addEventListener('click',()=>{viewport.scrollLeft=x(r)-pad;const row=rounds[r];const first=row?.findIndex(m=>m.ready&&m.winner===null)??-1;viewport.scrollTop=Math.max(0,center(Math.min(r,rounds.length-1),Math.max(0,first))-viewport.clientHeight/2);});stages.append(jump);
  }
  rounds.forEach((matches,r)=>matches.forEach((match,i)=>{
    const box=document.createElement('article');box.className='bracket-match';box.style.left=x(r)+'px';box.style.top=(center(r,i)-card/2)+'px';box.style.width=width+'px';box.style.height=card+'px';box.setAttribute('aria-label',match.bye?'Classificação direta':`${roundLabel(r)}, jogo ${numbers[r][i]}`);
    if(match.bye){box.classList.add('bracket-direct');box.style.height='64px';box.style.top=(center(r,i)-32)+'px';box.append(el('small','bracket-match-label','Classificação direta'),el('strong','bracket-direct-name',`Time ${match.winner+1}`));board.append(box);return;}
    box.append(el('small','bracket-match-label',`Jogo ${numbers[r][i]}`));
    [match.a,match.b].forEach((id,j)=>{
      const button=document.createElement('button');button.type='button';button.className='bracket-team';
      const isWinner=id!==null&&id===match.winner;button.disabled=!match.ready;button.setAttribute('aria-pressed',String(isWinner));
      const name=document.createElement('span');name.textContent=id===null?`Venc. jogo ${numbers[r-1][i*2+j]}`:`Time ${id+1}`;
      const mark=document.createElement('span');mark.className='bracket-mark';mark.textContent=isWinner?'✓':'';mark.setAttribute('aria-hidden','true');button.append(name,mark);
      if(match.bye&&isWinner)button.title='Classificação direta';
      if(match.ready)button.addEventListener('click',()=>{
        if(match.winner!==null&&match.winner!==id&&r<rounds.length-1&&!window.confirm('Alterar o vencedor? Os resultados dependentes desta partida serão apagados.'))return;
        if(Championship.choose(knockout,r,i,id)){save();renderChampionship();$('champStatus').textContent=`Time ${id+1} ${r===rounds.length-1?'é o campeão!':'classificado.'}`;if(r===rounds.length-1){viewport.scrollLeft=x(r+1)-pad;viewport.scrollTop=Math.max(0,center(r,i)-viewport.clientHeight/2);}}
      });box.append(button);
    });board.append(box);
  }));
  const champion=document.createElement('div');champion.className='bracket-champion'+(final!==null?' decided':'');champion.style.left=x(rounds.length)+'px';champion.style.top=(center(rounds.length-1,0)-card/2)+'px';champion.style.width=width+'px';champion.style.height=card+'px';
  champion.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 3h8v6a4 4 0 0 1-8 0V3ZM8 5H4v2a4 4 0 0 0 4 4m8-6h4v2a4 4 0 0 1-4 4M12 13v5m-5 3h10m-9 0v-3h8v3"/></svg>';
  const champName=document.createElement('strong');champName.textContent=final!==null?`Time ${final+1}`:'A definir';champion.append(champName);board.append(champion);
  viewport.scrollLeft=left;viewport.scrollTop=top;
}

function startChampionship(){if(!lastResult||lastResult.teams.length<2)return;lastResult.championship=$('champFormat').value==='groups'&&lastResult.teams.length>=3?Championship.createGroups(lastResult.teams.length,randomInt):Championship.create(lastResult.teams.length,randomInt);champView='groups';champGroupIndex=0;champRoundIndex=0;save();renderChampionship();$('champViewport').scrollLeft=0;$('champViewport').scrollTop=0;$('champStatus').textContent='Chaveamento sorteado.';}
$('champStart').addEventListener('click',startChampionship);
$('champReset').addEventListener('click',()=>{if(window.confirm('Iniciar outro campeonato? Os resultados atuais serão apagados.')){$('champFormat').value=lastResult.championship.format==='groups'?'groups':'knockout';lastResult.championship=null;champView='groups';champGroupIndex=0;save();renderChampionship();}});
$('champFormat').addEventListener('change',renderChampionship);
$('champGroupSelect').addEventListener('change',()=>{champGroupIndex=Number($('champGroupSelect').value);$('champGroupBody').scrollTop=0;renderChampionship();});
$('champViewGroups').addEventListener('click',()=>{champView='groups';renderChampionship();});
$('champViewBracket').addEventListener('click',()=>{if(lastResult?.championship?.knockout){champView='bracket';renderChampionship();}});
render();restoreResult();renderPage();if(!storageOK)$('playerStatus').textContent='O navegador pode não permitir salvar dados localmente.';
