import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import { autorais, eixos, selecionarAutorais } from '../src/cgu-autorais.js';
import { answerKeys, createSession, completeSimulation, loadProgress, PROGRESS_KEY } from '../src/session.js';
import { validar } from '../.agents/skills/gerar-questoes-cebraspe-ti/scripts/validar.mjs';

test('P3 autoral cobre os quatro eixos e não reutiliza questões ou IDs das provas', () => {
  const lotes = Object.keys(eixos).flatMap(eixo => {
    const lote = JSON.parse(readFileSync(new URL('../src/cgu-autorais/' + eixo + '.json', import.meta.url)));
    assert(lote.every(q => q.eixo === eixo));
    const topicos = new Set(lote.map(q => q.item.split('.')[0]));
    assert.equal(topicos.size, eixo === 'dados' ? 4 : 5);
    return lote;
  });
  const resumo = validar(lotes);
  assert.equal(autorais.length, 90);
  assert.equal(resumo.ans.C + resumo.ans.E, 90);
  const oficiais = JSON.parse(readFileSync(new URL('../src/provas-cgu.json', import.meta.url))).flatMap(p => p.questions);
  for (const q of autorais) {
    assert(!oficiais.some(o => o.id === q.id || o.q === q.q));
    assert.deepEqual(answerKeys(q), ['C', 'E']);
    assert.deepEqual(q.opts, ['Certo', 'Errado']);
    assert.equal(q.source, 'autoral');
    assert.equal(q.collection, 'cgu');
    assert.equal(q.weight, 2);
    assert(q.ref.includes(q.item) && q.ref.includes(q.tema));
  }
});

test('retoma o simulado autoral e preserva filtros de erros e inéditas por eixo', () => {
  const [a,b,c] = autorais;
  const sim = createSession(autorais, 'simulado', 1000);
  assert.equal(sim.deadline, 1000 + Math.ceil(90 * 18000 / 170) * 1000);
  sim.answers[a.id] = a.ans;
  sim.answers[b.id] = b.ans === 'E' ? 'C' : 'E';
  const storage = {getItem: k => k === PROGRESS_KEY ? JSON.stringify({simulation: sim, stats: {}}) : null};
  const saved = loadProgress(storage);
  assert.equal(saved.simulation.id, sim.id);
  const finished = completeSimulation(saved, sim.id, 2000);
  assert.equal(finished.simulation.finished, 'entrega');
  const {wrong,unseen} = selecionarAutorais(a.eixo, finished.stats);
  assert.deepEqual(wrong, [b]);
  assert(unseen.includes(c) && !unseen.includes(a) && !unseen.includes(b));
  assert.equal(selecionarAutorais('todos', finished.stats).unseen.length, 88);
  assert.equal(selecionarAutorais('dados', finished.stats).wrong.length, 0);
  storage.getItem = () => JSON.stringify(finished);
  assert.equal(loadProgress(storage).simulation.finished, 'entrega');
  delete sim.list[0].eixo;
  storage.getItem = () => JSON.stringify({simulation: sim, stats: finished.stats});
  assert.equal(loadProgress(storage).simulation, null);
});

test('validador rejeita ID repetido, assertiva duplicada e subitem inexistente', () => {
  const item = {id:'cgu26-eng-099', eixo:'eng', item:'3.1', tema:'Exemplo', estilo:'direto',
    q:'Enunciado para teste.', ans:'E', exp:'Explicação fictícia exclusiva para o teste do validador.'};
  assert.throws(() => validar([item, item]), /ID repetido/);
  assert.throws(() => validar([item, {...item,id:'cgu26-eng-098'}]), /Questão repetida/);
  assert.throws(() => validar([{...item,item:'3.9'}]), /Subitem/);
});
