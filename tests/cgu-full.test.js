import test from 'node:test';
import assert from 'node:assert/strict';
import {banks,fullExam,score,mapped,p1Topics} from '../src/cgu-full.js';
import {createSession} from '../src/session.js';
import {complementares} from '../src/cgu-complementares.js';
test('Cargo 4 · banco, origens e respostas',()=>{
 assert.deepEqual(Object.values(banks).map(x=>x.length),[260,296,401,5,48,33]);
 assert.equal(new Set(mapped.map(q=>q.id)).size,1137);
 for(const q of Object.values(banks).flat())assert.ok(q.exp&&q.q&&['C','E'].includes(q.ans));
 assert.ok(banks.Oficiais.every(q=>q.keyUrl.startsWith('https://cdn.cebraspe.org.br/')&&q.bookletUrl));
 assert.equal(complementares.length,26);
 assert.ok(complementares.every(x=>x.maxLines===30&&x.resposta.length===3));
});
test('Cargo 4 · duração, composição e notas',()=>{
 const qs=fullExam();
 assert.equal(new Set(qs.map(q=>q.id)).size,170);
 assert.equal(createSession(qs,'simulado',0).deadline,18000000);
 const mark=n=>Object.fromEntries(qs.slice(n).map(q=>[q.id,q.ans]));
 assert.deepEqual(score(qs,mark(0)),{P1:40,P2:40,P3:180,total:260,pass:true});
 assert.equal(score(qs,mark(33)).pass,false);
 assert.equal(score(qs,mark(32)).pass,true);
 const a=Object.fromEntries([...qs.slice(0,8),...qs.slice(40,52),...qs.slice(80,107)].map(q=>[q.id,q.ans]));
 assert.equal(score(qs,a).pass,false);
 a[qs[107].id]=qs[107].ans;a[qs[108].id]=qs[108].ans;
 assert.equal(score(qs,a).pass,true);
 a[qs[109].id]=qs[109].ans==='C'?'E':'C';
 assert.equal(score(qs,a).total,76);
});
test('Itens reais de P1 e P2 mantêm referência, comentário e gabarito',()=>{
 const pool=[...banks.RealP1,...banks.RealP2];
 assert.equal(new Set(pool.map(q=>q.id)).size,81);
 for(const q of pool){
  assert.equal(q.source,'cebraspe');
  assert.equal(q.weight,1);
  assert.match(q.bookletUrl,/#page=\d+$/);
  assert.match(q.keyUrl,/^https:\/\/cdn.cebraspe.org.br/);
  assert.ok(q.exp.length>45);
 }
});
test('Reforço mantém justificativas e evita pistas textuais predominantes',()=>{
 const qs=[...banks.P1,...banks.P2,...banks.P3];
 assert.equal(new Set(qs.map(q=>q.exp)).size,430);
 for(const marker of [/\b(pode|podem|ajuda|permite|favorece)\b/i,/garante|elimina|automaticamente|dispensa|sempre|comprova|exclusivamente|assegura|irrelevante/i]){
   const count=ans=>qs.filter(q=>q.ans===ans&&marker.test(q.q)).length;
   assert.ok(Math.abs(count('C')-count('E'))<15);
 }
});
test('P1 · atalhos mantêm os itens oficiais do CPNU sem duplicações',()=>{
 const qs=Object.values(p1Topics).flat();
 assert.deepEqual(Object.values(p1Topics).map(x=>x.length),[3,7,2,19]);
 assert.equal(new Set(qs.map(x=>x.id)).size,31);
 assert.ok(qs.every(q=>q.source==='fgv-cgu' && q.opts.length===5));
});
import {titles} from '../src/cgu-temas-mapa.js';
import {reinforcement,applied,advanced} from '../src/cgu-full.js';
test('O mapa inclui os códigos do edital por disciplina e preserva questões únicas',()=>{
 const codes=[
  [1,1,1,1,1,2,2,3,4],[1,1,1,1,1],[1,2,2,2,1],[1,1,1,1,1],
  [1,2,2,2,3],[2,2,3,4,3],[2,2,4,2,1],[2,2,2,3,3],[4,3,2,2,2],
  [5,8,4,5,4],[7,8,4,5,5],[9,4,9,6],[6,5,6,5,6]
 ];
 const groups=Object.groupBy(mapped,q=>q.disc);
 assert.equal(Object.keys(groups).length,13);
 const axes=['Engenharia de software e programação','Arquitetura e integração de sistemas','Persistência, integração e proteção de dados','Desenvolvimento seguro, qualidade e gestão da entrega'];
 [...Object.keys(titles),...axes].forEach((name,i)=>{
  const qs=groups[(i<4?'P1':i<9?'P2':'P3')+' · '+name];
  const expected=codes[i].flatMap((n,k)=>Array.from({length:n},(_,j)=>(k+1)+'.'+(j+1)));
  if(i===5)expected.push('4.2.1','5.3.1');
  assert.deepEqual(new Set(qs.map(q=>q.item)),new Set(expected));
  if(i<9)assert.equal(titles[name].split('|').length,expected.length);
  else assert.ok(expected.every(code=>qs.filter(q=>q.item===code).length>=2));
 });
 assert.equal(new Set(reinforcement.map(q=>q.q)).size,265);
 for(let i=0;i<20;i++){
   const qs=fullExam();
   assert.deepEqual(['P1','P2','P3'].map(b=>qs.filter(q=>q.block===b).length),[40,40,90]);
   assert.equal(new Set(qs.map(q=>q.id)).size,170);
 }
});
test('Casos aplicados cobrem os 76 subitens antes limitados a um cenário',()=>{
 const key=q=>q.disc+'/'+q.item;
 const groups=qs=>Object.values(Object.groupBy(qs,key));
 const single=qs=>groups(qs).filter(group=>new Set(group.map(q=>q.ctx||q.id)).size===1);
 const previous=mapped.filter(q=>!applied.includes(q) && !advanced.includes(q));
 const basic=applied.filter(q=>q.block!=='P3');
 const technical=applied.filter(q=>q.block==='P3');
 const two=groups(previous.filter(q=>q.block==='P3')).filter(g=>new Set(g.map(q=>q.ctx||q.id)).size===2);
 assert.equal(technical.length,80);
 assert.deepEqual(new Set(technical.map(key)),new Set(two.map(g=>key(g[0]))));
 assert.ok(technical.every(q=>q.weight===2 && q.exp && q.ctx));
 assert.equal(technical.filter(q=>q.ans==='C').length,40);
 assert.ok(groups(mapped.filter(q=>q.block==='P3')).every(g=>new Set(g.map(q=>q.ctx||q.id)).size>=3));
 assert.equal(basic.length,76);
 assert.deepEqual(new Set(basic.map(key)),new Set(single(previous).map(group=>key(group[0]))));
 assert.equal(single(mapped).length,0);
 assert.equal(basic.filter(q=>q.ans==='C').length,38);
 assert.equal(new Set(applied.map(q=>q.ctx)).size,156);
});
test('P3 avançada inclui oito questões por eixo, com peso e contexto preservados',()=>{
 assert.deepEqual(Object.values(Object.groupBy(advanced,q=>q.disc)).map(a=>a.length),[8,8,8,8]);
 assert.equal(advanced.filter(q=>q.ans==='C').length,16);
 assert.equal(advanced.filter(q=>q.ctx.includes('```')).length,19);
 assert.ok(advanced.every(q=>banks.P3.includes(q)&&mapped.includes(q)&&!('expected' in q)));
 assert.equal(score(advanced,Object.fromEntries(advanced.map(q=>[q.id,q.ans]))).P3,64);
});
test('Cada questão autoral preserva sua referência, resposta e justificativa',()=>{
 const texts=new Set();
 for(const q of mapped){
  assert.ok(q.id && q.item && q.disc && q.ref.includes(q.item),q.id);
  assert.equal(q.weight,q.block==='P3'?2:1,q.id);
  assert.ok(['C','E'].includes(q.ans),q.id);
  assert.deepEqual(q.opts,['Certo','Errado'],q.id);
  assert.ok(q.exp.trim().length>30 && q.q.trim().length>10,q.id);
  const text=q.q.normalize('NFC').toLowerCase().replace(/\s+/g,' ').trim();
  assert.ok(!texts.has(text),q.id);
  texts.add(text);
 }
});

test('CGU · cada afirmação revisada apresenta sua própria justificativa',()=>{
 const reviewed=mapped.filter(x=>/^affc-(ref-(118|125)|ampliacao-(22|69))-/.test(x.id));
 assert.equal(reviewed.length,15);
 assert.equal(new Set(reviewed.map(x=>x.exp)).size,15);
 const explanation=id=>mapped.find(x=>x.id===id).exp;
 assert.match(explanation('affc-ampliacao-22-2'),/ato decisório/);
 assert.match(explanation('affc-ref-125-3'),/rastreabilidade/);
 const estado=mapped.filter(x=>/^affc-ref-[0-9]-/.test(x.id));
 assert.equal(estado.length,40);
 assert.equal(new Set(estado.map(x=>x.exp)).size,40);
 assert.match(explanation('affc-ref-3-2'),/falsos positivos/);
 assert.match(explanation('affc-ref-6-3'),/conluio/);
 assert.ok(explanation('affc-ref-10-0').length>30);
});
