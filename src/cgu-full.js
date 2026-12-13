import exams from './provas-cgu.json' with {type:'json'};
import advancedRows from './cgu-avancadas.json' with {type:'json'};
import technicalCases from './cgu-aplicadas-ti.json' with {type:'json'};
import cases from './cgu-aplicadas.json' with {type:'json'};
import gaps from './cgu-lacunas.json' with {type:'json'};
import rows from './cgu-reforco.json' with {type:'json'};
import gerais from './cgu-gerais.json' with {type:'json'};
import official from './cgu-selecao.json' with {type:'json'};
import {lotes,eixos} from './cgu-autorais.js';
import {shuffle} from './session.js';

export const extras = rows.flatMap(([section,item,context,...claims],i)=>{
  const exp=claims.pop();
  const block=section.slice(0,2);
  const disc=block+' · '+(eixos[section.slice(3)] ?? section.slice(3));
  return claims.map((claim,j)=>({
    id:'affc-ref-'+i+'-'+j, block, disc, item, collection:'cgu', source:'autoral',
    format:'certo-errado', weight:block==='P3'?2:1, opts:['Certo','Errado'],
    ctx:context+'.', q:claim+'.', ans:j<2?'C':'E',
    exp,
    ref:'Study · Autoral · '+disc+' · '+item,
  }));
});
// Os atalhos preservam os IDs do CPNU e não entram outra vez na fila diária.
const cpnu = exams.filter(e=>e.id.startsWith('cpnu25-')).flatMap(e=>e.questions);
function subset(numbers) {
  return cpnu.filter(q=>numbers.includes(Number(q.id.split('-').at(-1))));
}
export const p1Topics = {
  'Estado e democracia': subset([3,4,5]),
  'Diversidade e desigualdades': subset([2,10,16,17,18,19,20]),
  'Ética e governança': subset([14,15]),
  'Políticas públicas': subset([1,6,7,8,9,53,54,55,56,57,58,59,60,61,62,63,64,65,66]),
};

const areas = ['P1 Estado e democracia','P1 Sociedade e diversidade','P1 Ética pública','P1 Administração e políticas públicas',
  'P2 Governança e integridade','P2 Transparência e ouvidoria','P2 Direito e responsabilização','P2 Evidências e IA','P2 Auditoria governamental'];
export const reinforcement = gaps.flatMap(({area,item,ctx,claims,exp,answers},i)=>{
  const section=areas[area] ?? 'P3 '+eixos[area];
  const block=section.slice(0,2), disc=block+' · '+section.slice(3);
  const codes=item.split('/');
  return claims.map((q,j)=>{
    const code=codes[j%codes.length];
    return {id:'affc-ampliacao-'+i+'-'+j,block,disc,item:code,collection:'cgu',source:'autoral',
      format:'certo-errado',weight:block==='P3'?2:1,opts:['Certo','Errado'],
      ctx:ctx+'.',q:q+'.',ans:answers[j],exp,ref:'Study · Reforço · '+disc+' · '+code};
  });
});
export const applied = [...cases, ...technicalCases.map(({area,...row})=>({
  ...row, disc:'P3 · '+eixos[area],
}))].map(row=>({
  ...row, id:'affc-caso-'+row.disc+'-'+row.item, block:row.disc.slice(0,2),
  collection:'cgu', source:'autoral', format:'certo-errado', weight:row.disc.startsWith('P3')?2:1,
  opts:['Certo','Errado'], ref:'Study · Caso aplicado · '+row.disc+' · '+row.item,
}));
export const advanced = advancedRows.map(({area,item,ans,ctx,code,q,exp},index)=>{
  const disc='P3 · '+eixos[area];
  return {
    id:'affc-avancada-'+(index+1), block:'P3', disc, item, ans, q, exp,
    collection:'cgu', source:'autoral', format:'certo-errado', weight:2, opts:['Certo','Errado'],
    ctx:code ? ctx+'\n\n```\n'+code+'\n```' : ctx,
    ref:'Study · Avançadas · '+disc+' · '+item,
  };
});
export const banks={P1:[],P2:[],P3:[],Oficiais:official,RealP1:gerais.filter(q=>q.block==="P1"),RealP2:gerais.filter(q=>q.block==="P2")};
for(const q of [...extras,...reinforcement,...applied,...advanced]) banks[q.block].push(q);
const prior=[...lotes.v1,...lotes.v2].map(q=>({...q,block:'P3',disc:'P3 · '+eixos[q.eixo]}));
export const mapped=[...extras,...reinforcement,...applied,...advanced,...prior];
function draw(pool){
  return shuffle(Object.values(Object.groupBy(pool,q=>q.ctx||q.id)).map(group=>shuffle(group)[0]));
}
export function fullExam(){
  return [...draw(banks.P1).slice(0,40),...draw(banks.P2).slice(0,40),...shuffle([...draw(banks.P3).slice(0,45),...shuffle(prior).slice(0,45)])];
}
export function score(list,answers){
  const scores={P1:0,P2:0,P3:0};
  for(const q of list) if(answers[q.id])scores[q.block]+=q.weight*(answers[q.id]===q.ans?1:-1);
  const {P1,P2,P3}=scores,total=P1+P2+P3;
  return {...scores,total,pass:P1>=8&&P2>=12&&P3>=54&&total>=78};
}
