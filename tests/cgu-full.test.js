import test from 'node:test';
import assert from 'node:assert/strict';
import {banks,fullExam,score,mapped,p1Topics} from '../src/cgu-full.js';
import {createSession} from '../src/session.js';
import {complementares} from '../src/cgu-complementares.js';
test('Cargo 4 · banco, origens e respostas',()=>{
 assert.deepEqual(Object.values(banks).map(x=>x.length),[160,160,184,5,48,33]);
 assert.equal(new Set(mapped.map(q=>q.id)).size,684);
 for(const q of Object.values(banks).flat())assert.ok(q.exp&&q.q&&['C','E'].includes(q.ans));
 assert.ok(banks.Oficiais.every(q=>q.keyUrl.startsWith('https://cdn.cebraspe.org.br/')&&q.bookletUrl));
 assert.equal(complementares.length,16);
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
 assert.equal(new Set(qs.map(q=>q.exp)).size,126);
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
