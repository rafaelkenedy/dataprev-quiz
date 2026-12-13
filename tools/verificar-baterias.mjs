// Executa apenas exemplos locais selecionados. Requer Node 22.13+ e JDK 21.
import { DatabaseSync } from 'node:sqlite';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, writeFileSync, rmSync, rmdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import assert from 'node:assert/strict';
import { mapped } from '../src/cgu-full.js';

const source = new Map(mapped.filter(q=>q.lote).map(q=>[q.id,q]));
function snippet(id, answer) {
  const row=source.get('cgu26-'+id);
  assert.equal(row.ans,answer,id);
  const code=row.ctx.split('```')[1];
  assert.ok(code,id);
  return code;
}
const dir=mkdtempSync(join(tmpdir(),'study-baterias-'));
const file=join(dir,'Check.java');
const db=new DatabaseSync(':memory:');
try {
  const run=(body)=>writeFileSync(file,
    'import java.util.*; class Check { public static void main(String[] args) throws Exception {\n'+body+'\n}}');
  run([
    snippet('eng-004','E'),snippet('eng-005','C'),
    snippet('eng-006','C').replace('System.out.print(e.getMessage());',
      'System.out.print(e.getMessage()+":"+e.getSuppressed()[0].getMessage());'),
    snippet('eng-105','E')
  ].map(code=>'{\n'+code+'\nSystem.out.println();\n}').join('\n'));
  assert.deepEqual(execFileSync('java',[file],{encoding:'utf8'}).trim().split(/\r?\n/),
    ['B','16','leitura:fechamento','-126']);
  run(snippet('eng-106','E'));
  const invalid=spawnSync('javac',['-XDrawDiagnostics','-d',dir,file],{encoding:'utf8'});
  assert.equal(invalid.status,1);
  assert.match(invalid.stderr,/compiler.err.prob.found.req/);
  const js=code=>execFileSync(process.execPath,['-e',code],{encoding:'utf8'}).trim();
  assert.equal(js(snippet('eng-017','C')),'132');
  assert.equal(js(snippet('eng-108','C')+`
    for (const v of [[],[-1],[0,0,1,1,1,4],[2,2,2]]) {
      for (let x=-2;x<=5;x++)
        if(posicao(v,x)!==v.filter(n=>n<=x).length) throw Error('Busca incorreta');
    }
    console.log('ok');`),'ok');
  // O exemplo de savepoint do PostgreSQL usa o subconjunto aceito também pelo SQLite.
  db.exec('CREATE TABLE lote(id INTEGER PRIMARY KEY);'+snippet('dados-007','E'));
  assert.deepEqual(db.prepare('SELECT id FROM lote ORDER BY id').all().map(r=>r.id),[10,30]);
  const result=id=>db.prepare(snippet(id,'C')).all();
  const unit=result('dados-008').find(r=>r.id===2);
  assert.deepEqual([unit.linhas,unit.pagas],[1,0]);
  assert.equal(db.prepare(snippet('dados-009','E')).all().length,0);
  db.exec(snippet('dados-108','E'));
  assert.deepEqual(Object.values(db.prepare('SELECT * FROM conta').get()),[70,90]);
  assert.equal(Object.values(result('dados-109')[0])[0],3);
  const distinct=result('dados-110');
  assert.equal(distinct.length,4);
  assert.equal(distinct.filter(r=>r.codigo===null).length,2);
  console.log('13 itens conferidos — 5 Java, 2 JavaScript e 6 SQL.');
} finally {
  db.close();
  for(const name of ['Check.java','Check.class']) rmSync(join(dir,name),{force:true});
  rmdirSync(dir);
}
