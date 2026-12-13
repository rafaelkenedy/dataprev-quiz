import React,{useState,useEffect} from 'react';

const key='cgu-dupla-v1';
function read(){
  try{return JSON.parse(localStorage.getItem(key))}catch{return null}
}
export default function CguTimed({cases}){
 const [run,setRun]=useState(read);
 const [now,setNow]=useState(Date.now);
 const [error,setError]=useState(false);
 const closed=run && (run.sent || now>=run.end);
 useEffect(()=>{
   if(!run || closed)return;
   const timer=setInterval(()=>setNow(Date.now()),1000);
   return ()=>clearInterval(timer);
 },[run?.end,closed]);
 function save(value){
   setRun(value);
   try{localStorage.setItem(key,JSON.stringify(value));setError(false)}catch{setError(true)}
 }
 function begin(){
   const pick=pool=>pool[Math.floor(Math.random()*pool.length)].id;
   const start=Date.now();
   setNow(start);
   save({end:start+12600000,ids:[pick(cases.filter(c=>c.maxLines===30)),pick(cases.filter(c=>c.grade))],texts:['',''],marks:['','','','']});
 }
 if(!run)return <button className="secondary" onClick={begin}>Simular P4 · duas questões em 3h30</button>;
 const seconds=Math.max(0,Math.ceil((run.end-now)/1000));
 const notes=run.texts.map((s,i)=>{
   if(!s.trim())return 0;
   const [nc,ne]=run.marks.slice(i*2,i*2+2);
   if(nc===''||ne===''||nc<0||nc>[30,70][i]||ne<0||!Number.isInteger(+ne))return null;
   return Math.max(0,nc-[6,14][i]*ne/s.split('\n').length);
 });
 const total=notes.includes(null)?null:notes[0]+notes[1];
 return <details open><summary>Simulado P4 · {closed?'Entregue':Math.floor(seconds/60)+' min '+seconds%60+' s restantes'}</summary>
 {error && <p role="alert">Não foi possível salvar neste navegador.</p>}
 <p>Use Enter para contar linhas. As respostas do simulado são separadas dos rascunhos de treino.</p>
 {run.ids.map((id,i)=>{
   const c=cases.find(x=>x.id===id), max=[30,60][i], value=run.texts[i];
   return <section key={id}><h3>{c.title}</h3><p>{c.summary}</p>
   <ol>{c.prompts.map((p,j)=><li key={j}>{p.text??p} · {p.points} pontos</li>)}</ol>
   <label className="field">Q{i+1} · {value?value.split('\n').length:0}/{max} linhas
   <textarea rows={9} readOnly={closed} value={value} onChange={e=>{
     const texts=[...run.texts];texts[i]=e.target.value;
     if(Date.now()<run.end && texts[i].split('\n').length<=max)save({...run,texts});
   }}/></label>
   {closed && <><details><summary>Comparar com resposta-modelo</summary>{c.resposta.map((p,j)=><p key={j}>{p}</p>)}</details>
   {['Nota de conteúdo (0 a '+[30,70][i]+')','Erros de português'].map((label,j)=><label className="field" key={j}>{label}
    <input type="number" min="0" step={j?1:'any'} disabled={!value.trim()} value={run.marks[i*2+j]} onChange={e=>{
      const marks=[...run.marks];marks[i*2+j]=e.target.value;save({...run,marks});
    }}/></label>)}
   <p>Nota estimada · {notes[i]?.toFixed(2)??'Preencha os campos com valores válidos'}</p></>}
   </section>;
 })}
 {closed?<>{total!==null && <p>Autoavaliação · {total.toFixed(2)}/100 · {total>=50?'Mínimo atingido':'Abaixo de 50'}</p>}
 <button className="secondary" onClick={()=>confirm('Substituir as respostas anteriores por novo simulado?')&&begin()}>Nova dupla</button></>:
 <button className="primary" onClick={()=>confirm('Encerrar e bloquear as duas respostas?')&&save({...run,sent:true})}>Entregar discursivas</button>}
 </details>
}
