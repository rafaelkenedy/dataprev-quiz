import test from 'node:test';
import assert from 'node:assert/strict';
import {banks,fullExam,score,mapped} from '../src/cgu-full.js';
import {createSession} from '../src/session.js';
import {complementares} from '../src/cgu-complementares.js';
test('Cargo 4 · banco, origens e respostas',()=>{
 assert.deepEqual(Object.values(banks).map(x=>x.length),[160,160,184,5]);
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
