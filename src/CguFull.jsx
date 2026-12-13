import React,{useState} from 'react';
import {titles} from './cgu-temas-mapa.js';
import {banks,fullExam,mapped,p1Topics,reinforcement,applied,advanced} from './cgu-full.js';
import {shuffle} from './session.js';
import {dayNumber} from './journey.js';

const realTopics = Object.entries(Object.groupBy([...banks.RealP1, ...banks.RealP2], q=>q.disc));
const topics = Object.entries(Object.groupBy(mapped,q=>q.disc)).flatMap(([disc,items])=>{
 const labels=titles[disc.slice(5)]?.split('|');
 return Object.entries(Object.groupBy(items,q=>q.item))
   .sort(([a],[b])=>a.localeCompare(b,'pt',{numeric:true}))
   .map(([code,qs],i)=>[disc+' · '+code+' · '+(labels?.[i]??qs.find(q=>q.tema)?.tema??qs[0].ctx),qs]);
});
export default function CguFull({onStart,stats,game,simulation}){
 const [key,setKey]=useState('P1');
 const pool=banks[key], today=dayNumber();
 const active=key==='Oficiais'?'P3':key.replace('Real','');
 const selected=topics.filter(([,qs])=>qs[0].block===active);
 const cases=applied.filter(q=>q.block===active);
 const latest=reinforcement.filter(q=>q.block===active);
 const pending=pool.filter(q=>!stats[q.id]);
 return <section className="card">
  <h2>Simulado completo · Cargo 4</h2>
  <p>170 itens autorais em 5 horas · P1 e P2 com 40 itens cada (±1) · P3 com 90 (±2). Em branco vale zero.</p>
  <button className="primary" disabled={simulation && !simulation.finished} onClick={()=>onStart(fullExam(),'simulado')}>Iniciar simulado completo</button>
  <details>
   <summary>P3 avançada · 32 itens autorais · {advanced.filter(q=>stats[q.id]).length} respondidos</summary>
   <p>Java e JavaScript, SQL, arquitetura e gestão da entrega. Cada acerto vale 2 pontos e cada erro desconta 2.</p>
   <div className="actions">
    <button className="primary" onClick={()=>onStart(shuffle(advanced),'treino')}>Treinar as 32 avançadas</button>
    {Object.entries(Object.groupBy(advanced,q=>q.disc)).map(([name,qs])=>
      <button className="secondary" key={name} onClick={()=>onStart(shuffle(qs),'treino')}>{name.slice(5)} ({qs.length})</button>)}
    <button className="secondary" disabled={simulation && !simulation.finished} onClick={()=>onStart(shuffle(advanced),'simulado')}>Simulado avançado · 64 pontos</button>
   </div>
  </details>
  <h3>Reforço por prova</h3>
  {key.startsWith("Real") && <p>Itens reais com gabarito definitivo. A classificação por prova da CGU é do Study. O simulado completo continua autoral.</p>}
  <label className="field">Banco
   <select value={key} onChange={e=>setKey(e.target.value)}>
    {['P1 · Básicos','P2 · Complementares','P3 · TI','P3 · STM, TCE-RN e Fapeal','P1 · Cebraspe · 6 concursos','P2 · Cebraspe · 3 concursos'].map((label,i)=>{
      const k=Object.keys(banks)[i];
      return <option key={k} value={k}>{label} · {banks[k].length} {i<3?'autorais':'reais'}</option>;
    })}
   </select>
  </label>
  <div className="actions">
   <button className="primary" onClick={()=>onStart(shuffle(pool),'treino')}>Treinar bloco</button>
   <button className="secondary" disabled={!pending.length} onClick={()=>onStart(shuffle(pending).slice(0,10),'treino')}>Até 10 inéditas · {pending.length} disponíveis</button>
  </div>
  <details>
   <summary>Cebraspe · Questões reais por tema e prova ({realTopics.reduce((n,[,qs])=>n+qs.length,0)})</summary>
   <p>TCU 2026, TCE-RS, PF, Ibama e TRF6 de 2025 e CGE-RJ de 2024. Os comentários são do Study. Cada resposta dá acesso ao caderno e ao gabarito definitivo.</p>
   <div className="actions">
    {realTopics.map(([name,items])=>(
      <button key={name} className="secondary" onClick={()=>onStart(shuffle(items),'treino')}>
        {name} · {items.filter(q=>stats[q.id]).length}/{items.length}
      </button>
    ))}
   </div>
  </details>
  <details>
   <summary>P1 · Treinos por tema · FGV · CPNU 2025</summary>
   <p>Seleção de múltipla escolha dos cadernos já disponíveis. Seu histórico é compartilhado com os originais.</p>
   <div className="actions">
    {Object.entries(p1Topics).map(([name,items])=>(
      <button key={name} className="secondary" onClick={()=>onStart(shuffle(items),'treino')}>
        {name} · {items.filter(q=>stats[q.id]).length}/{items.length}
      </button>
    ))}
   </div>
  </details>
  <button className="secondary" onClick={()=>onStart(shuffle(latest),'treino')}>Reforço autoral · {active} ({latest.length})</button>
  {!!cases.length && <div className="actions">
   <button className="secondary" onClick={()=>onStart(shuffle(cases),'treino')}>Casos aplicados · {active} · Autorais ({cases.length})</button>
  </div>}
  <details><summary>Mapa do edital · {active} · {selected.filter(([,qs])=>qs.some(q=>stats[q.id])).length}/{selected.length} subitens praticados</summary>
   <p>Mostrando {key==='Oficiais'?'P3':key.replace('Real','')}. Altere o banco acima para mudar de prova.</p>
   <p>Última resposta de cada item. Banco autoral por subitem. Cada cenário pode reunir várias afirmações. O saldo considera apenas itens respondidos.</p>
   {selected.map(([name,qs])=>{
     const answered=qs.filter(q=>stats[q.id]), n=answered.length;
     const ok=answered.filter(q=>stats[q.id].last).length;
     const due=qs.filter(q=>game?.cards?.[q.id]?.due<=today);
     return <details key={name}><summary>{name} · {n}/{qs.length} · {new Set(qs.map(q=>q.ctx||q.id)).size} cenários</summary>
      <p>{n?Math.round(100*ok/n)+'% de acertos · saldo '+(2*ok-n)*qs[0].weight:'Ainda sem respostas'} · {due.length} revisões</p>
      <button className="secondary" onClick={()=>onStart(shuffle(due.length?due:qs),'treino')}>{due.length?'Revisar':'Treinar tema'}</button>
     </details>;
   })}
  </details>
 </section>;
}
