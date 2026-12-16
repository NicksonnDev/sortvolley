'use strict';
// Pure single-elimination engine. Team IDs are zero-based indices into the draw.
const Championship = (() => {
  const capacity = n => 2 ** Math.ceil(Math.log2(n));
  const key = (r,m) => `${r}:${m}`;
  function create(n, random) {
    if (!Number.isInteger(n) || n < 2 || n > 100) throw Error('Quantidade inválida');
    const shuffle = a => { for(let i=a.length-1;i>0;i--){const j=random(i+1);[a[i],a[j]]=[a[j],a[i]];}return a; };
    const size=capacity(n), teams=shuffle(Array.from({length:n},(_,i)=>i));
    const byePairs=new Set(shuffle(Array.from({length:size/2},(_,i)=>i)).slice(0,size-n));
    const seeds=[];
    for(let i=0;i<size/2;i++) {
      const a=teams.pop();
      if(byePairs.has(i)) seeds.push(...(random(2)?[a,null]:[null,a]));
      else seeds.push(a,teams.pop());
    }
    return {seeds,picks:{}};
  }
  function rounds(state) {
    const result=[]; let slots=state.seeds;
    for(let r=0;slots.length>1;r++){
      const matches=[];
      for(let i=0;i<slots.length;i+=2){
        const a=slots[i],b=slots[i+1],m=i/2,bye=r===0&&(a===null||b===null),ready=a!==null&&b!==null;
        const pick=state.picks[key(r,m)];
        const winner=bye?(a??b):ready&&(pick===a||pick===b)?pick:null;
        matches.push({a,b,winner,bye,ready});
      }
      result.push(matches);slots=matches.map(m=>m.winner);
    }
    return result;
  }
  function choose(state,r,m,team){
    const all=rounds(state), match=all[r]?.[m];
    if(!match?.ready || (team!==match.a&&team!==match.b))return false;
    if(match.winner===team)return false;
    state.picks[key(r,m)]=team;
    // Invalidate only dependent matches, retaining the independent half of the bracket.
    for(let i=r+1,j=Math.floor(m/2);i<all.length;i++,j=Math.floor(j/2))delete state.picks[key(i,j)];
    return true;
  }
  function restoreKnockout(raw,n){
    if(!raw||n<2||!Array.isArray(raw.seeds)||raw.seeds.length!==capacity(n))return null;
    const teams=raw.seeds.filter(v=>v!==null);
    if(teams.length!==n||new Set(teams).size!==n||teams.some(v=>!Number.isInteger(v)||v<0||v>=n))return null;
    for(let i=0;i<raw.seeds.length;i+=2)if(raw.seeds[i]===null&&raw.seeds[i+1]===null)return null;
    const state={seeds:raw.seeds.slice(),picks:{}};
    for(let r=0;r<Math.log2(state.seeds.length);r++){
      const row=rounds(state)[r];
      row.forEach((match,m)=>{const v=raw.picks?.[key(r,m)];if(match.ready&&(v===match.a||v===match.b))state.picks[key(r,m)]=v;});
    }
    return state;
  }
  function label(count){return ({1:'Final',2:'Semifinais',4:'Quartas de final',8:'Oitavas de final'})[count]||`Fase de ${count*2} times`;}
  // Group stage: balanced groups, two qualifiers per group. Ties are resolved explicitly.
  function groupCount(n){return 2 ** Math.floor(Math.log2(Math.max(1,n/3)));}
  function groupMatches(group){const out=[];for(let i=0;i<group.teams.length;i++)for(let j=i+1;j<group.teams.length;j++){const a=group.teams[i],b=group.teams[j],id=out.length,p=group.picks[id];out.push({id,a,b,winner:p===a||p===b?p:null});}return out;}
  function standings(group){const stats=group.teams.map(id=>({id,played:0,wins:0}));const map=new Map(stats.map(t=>[t.id,t]));for(const m of groupMatches(group))if(m.winner!==null){map.get(m.a).played++;map.get(m.b).played++;map.get(m.winner).wins++;}return stats.sort((a,b)=>b.wins-a.wins||a.id-b.id);}
  function qualification(group){const matches=groupMatches(group);if(matches.some(m=>m.winner===null))return {complete:false,qualified:[],pending:null};const remaining=standings(group),qualified=[];for(let rank=0;rank<2;rank++){const eligible=remaining.filter(t=>t.wins===remaining[0].wins).map(t=>t.id);const selected=eligible.length===1?eligible[0]:group.ties[rank];if(!eligible.includes(selected))return {complete:true,qualified,pending:{rank,eligible}};qualified.push(selected);remaining.splice(remaining.findIndex(t=>t.id===selected),1);}return {complete:true,qualified,pending:null};}
  function seedsForGroups(state){const qualifiers=state.groups.map(qualification);if(qualifiers.some(q=>q.qualified.length!==2))return null;const pairs=qualifiers.map(q=>q.qualified);if(pairs.length===1)return pairs[0];const first=[],second=[];for(let i=0;i<pairs.length;i+=2){first.push(pairs[i][0],pairs[i+1][1]);second.push(pairs[i+1][0],pairs[i][1]);}return first.concat(second);}
  function syncGroups(state){const seeds=seedsForGroups(state);if(!seeds){state.knockout=null;return;}if(!state.knockout||state.knockout.seeds.join(',')!==seeds.join(','))state.knockout={seeds,picks:{}};}
  function createGroups(n,random){if(!Number.isInteger(n)||n<3||n>100)throw Error('Fase de grupos exige 3 a 100 times');const ids=Array.from({length:n},(_,i)=>i);for(let i=n-1;i>0;i--){const j=random(i+1);[ids[i],ids[j]]=[ids[j],ids[i]];}const groups=Array.from({length:groupCount(n)},()=>({teams:[],picks:{},ties:{}}));ids.forEach((id,i)=>groups[i%groups.length].teams.push(id));return {format:'groups',groups,knockout:null};}
  function chooseGroup(state,g,m,id){const group=state.groups[g],match=group&&groupMatches(group)[m];if(!match||(id!==match.a&&id!==match.b)||id===match.winner)return false;group.picks[m]=id;group.ties={};syncGroups(state);return true;}
  function chooseTie(state,g,rank,id){const group=state.groups[g],q=group&&qualification(group);if(!q?.pending||q.pending.rank!==rank||!q.pending.eligible.includes(id))return false;group.ties[rank]=id;delete group.ties[rank+1];syncGroups(state);return true;}
  function restore(raw,n){if(raw?.format!=='groups')return restoreKnockout(raw,n);if(n<3||n>100||!Array.isArray(raw.groups)||raw.groups.length!==groupCount(n))return null;const sizes=raw.groups.map(g=>Array.isArray(g?.teams)?g.teams.length:0),ids=raw.groups.flatMap(g=>g?.teams||[]);if(sizes.some(size=>size<Math.floor(n/raw.groups.length)||size>Math.ceil(n/raw.groups.length))||ids.length!==n||new Set(ids).size!==n||ids.some(id=>!Number.isInteger(id)||id<0||id>=n))return null;const state={format:'groups',groups:raw.groups.map(g=>({teams:g.teams.slice(),picks:{},ties:{}})),knockout:null};state.groups.forEach((g,i)=>{const old=raw.groups[i];for(const m of groupMatches(g)){const p=old.picks?.[m.id];if(p===m.a||p===m.b)g.picks[m.id]=p;}for(let rank=0;rank<2;rank++){const q=qualification(g),p=old.ties?.[rank];if(q.pending?.rank===rank&&q.pending.eligible.includes(p))g.ties[rank]=p;}});syncGroups(state);if(state.knockout&&Array.isArray(raw.knockout?.seeds)&&raw.knockout.seeds.join(',')===state.knockout.seeds.join(',')){// IDs are original team indices, not contiguous qualifiers; validate picks against actual matches.
    for(let r=0;r<Math.log2(state.knockout.seeds.length);r++)rounds(state.knockout)[r].forEach((m,i)=>{const p=raw.knockout.picks?.[key(r,i)];if(m.ready&&(p===m.a||p===m.b))state.knockout.picks[key(r,i)]=p;});}return state;}
  function gameNumbers(all){let number=0;return all.map(row=>row.map(m=>m.bye?null:++number));}
  return {create,rounds,choose,restore,label,createGroups,groupMatches,standings,qualification,chooseGroup,chooseTie,gameNumbers};
})();
if(typeof module!=='undefined')module.exports=Championship;
