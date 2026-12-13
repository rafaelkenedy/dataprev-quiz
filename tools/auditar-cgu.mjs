// Executar com node tools/auditar-cgu.mjs na raiz do quiz-app.
import {mapped, reinforcement, banks, applied} from '../src/cgu-full.js';
import exams from '../src/provas-cgu.json' with { type: 'json' };

const official = [...exams.flatMap(e=>e.questions).filter(q=>q.source==='cebraspe'),
  ...banks.RealP1,...banks.RealP2,...banks.Oficiais];
function profile(name, bank) {
  return ['C','E'].map(ans=>{
    const rows=bank.filter(q=>q.ans===ans);
    const avg=fn=>(rows.reduce((s,q)=>s+fn(q),0)/rows.length).toFixed(1);
    const words=s=>s.trim().split(/\s+/).filter(Boolean).length;
    return {name,ans,n:rows.length, palavras:avg(q=>words(q.q)),
      comContexto:avg(q=>words(q.q)+words(q.ctx??'')),
      possibilidade:avg(q=>/\b(pode|podem|ajuda|permite|favorece)\b/i.test(q.q)?100:0)+'%',
      absolutos:avg(q=>/garante|elimina|automaticamente|dispensa|sempre|comprova|exclusivamente|assegura|irrelevante/i.test(q.q)?100:0)+'%'};
  });
}
console.table([...profile('Cebraspe',official),...profile('Autorais',mapped),...profile('Reforço',reinforcement),...profile('Aplicadas P1/P2',applied.filter(q=>q.block!=='P3')),...profile('Aplicadas P3',applied.filter(q=>q.block==='P3'))]);
for(const block of ['P1','P2','P3']){
  const rows=mapped.filter(q=>q.block===block);
  const sets=Object.values(Object.groupBy(rows,q=>q.disc+'/'+q.item));
  console.log(block,rows.length,'itens,',sets.length,'subitens,',sets.filter(qs=>new Set(qs.map(q=>q.ctx||q.id)).size===1).length,'com um cenário');
}
