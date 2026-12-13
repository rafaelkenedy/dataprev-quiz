// Executar com Node 22.13+ e JDK 21. Apenas os exemplos locais revisados.
import {DatabaseSync} from 'node:sqlite';
import {execFileSync} from 'node:child_process';
import {mkdtempSync,writeFileSync,rmSync,rmdirSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import assert from 'node:assert/strict';
import rows from '../src/cgu-avancadas.json' with {type:'json'};

const dir=mkdtempSync(join(tmpdir(),'study-java-'));
const db=new DatabaseSync(':memory:');
try {
  const java=rows.filter(r=>r.ctx.startsWith('Java 21'));
  const file=join(dir,'Study.java');
  writeFileSync(file,'import java.util.*; class Study { public static void main(String[] args){\n'+
    java.map(r=>'{\n'+r.code+'\n}').join('\n')+'\n}}');
  const out=execFileSync('java',[file],{encoding:'utf8'}).trim().split(/\r?\n/);
  assert.deepEqual(out,java.map(r=>r.expected));
  for(const r of rows.filter(r=>r.ctx.startsWith('JavaScript')))
    assert.equal(execFileSync(process.execPath,['-e',r.code],{encoding:'utf8'}).trim(),r.expected);
  const scalar=sql=>Object.values(db.prepare(sql).get())[0];
  const sql=rows.filter(r=>r.ctx.startsWith('SQL'));
  for(const r of sql) assert.equal(String(scalar(r.code)),r.expected);
  assert.equal(scalar(sql[1].code.split('WHERE NOT')[0]+'WHERE x NOT IN (SELECT x FROM p)'),0);
  assert.equal(scalar(sql[7].code.split('SELECT COUNT')[0]+'SELECT COUNT(DISTINCT v) FROM t'),1);
  assert.equal(rows.filter(r=>r.expected!==undefined).length,16);
  console.log('Java, JavaScript e SQL conferidos, inclusive duas consultas alternativas.');
} finally {
  db.close();
  rmSync(join(dir,'Study.java'),{force:true});
  rmdirSync(dir);
}
