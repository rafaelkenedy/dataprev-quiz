import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import { autorais, eixos, lotes, selecionarAutorais } from '../src/cgu-autorais.js';
import { answerKeys, createSession, completeSimulation, loadProgress, PROGRESS_KEY } from '../src/session.js';
import { analisar, validar } from '../.agents/skills/gerar-questoes-cebraspe-ti/scripts/validar.mjs';

function lerBateria(pasta) {
  return Object.keys(eixos).flatMap(eixo => {
    const lote = JSON.parse(readFileSync(new URL('../src/cgu-autorais/' + pasta + eixo + '.json', import.meta.url)));
    assert(lote.every(q => q.eixo === eixo));
    const topicos = new Set(lote.map(q => q.item.split('.')[0]));
    assert.equal(topicos.size, eixo === 'dados' ? 4 : 5);
    return lote;
  });
}

test('P3 autoral cobre os quatro eixos e não reutiliza questões ou IDs das provas', () => {
  const primeira = lerBateria('');
  const segunda = lerBateria('v2/');
  validar([...primeira, ...segunda]);
  assert.equal(lotes.v1.length, 90);
  assert.equal(autorais.length, 90);
  assert.deepEqual(lotes.v1.map(q => q.id), primeira.map(q => q.id));
  assert.deepEqual(autorais.map(q => q.id), segunda.map(q => q.id));
  const oficiais = JSON.parse(readFileSync(new URL('../src/provas-cgu.json', import.meta.url))).flatMap(p => p.questions);
  for (const q of [...lotes.v1, ...autorais]) {
    assert(!oficiais.some(o => o.id === q.id || o.q === q.q));
    assert.deepEqual(answerKeys(q), ['C', 'E']);
    assert.deepEqual(q.opts, ['Certo', 'Errado']);
    assert.equal(q.source, 'autoral');
    assert.equal(q.collection, 'cgu');
    assert.equal(q.weight, 2);
    assert(q.ref.includes(q.item) && q.ref.includes(q.tema));
  }
});

test('bateria 2 cobre as lacunas da primeira e respeita as faixas da auditoria', () => {
  const primeira = lerBateria('');
  const segunda = lerBateria('v2/');
  const antes = analisar(primeira);
  const depois = analisar(segunda);
  assert.equal(antes.cobertura.cobertos, 87);
  assert.equal(antes.estilos.norma, 4);
  assert.equal(antes.faixas.medios, 69);
  assert.equal(depois.cobertura.cobertos, 90);
  assert.equal(antes.concentracao, null);
  assert.equal(depois.concentracao.top7, 48);
  assert.deepEqual(depois.alertas, []);
  assert.deepEqual(depois.ans, { C: 47, E: 43 });
  assert.deepEqual(depois.estilos, { direto: 69, norma: 7, codigo: 9, caso: 5 });
  assert.deepEqual(depois.quartis, [24, 28, 33]);
  assert.equal(analisar([...primeira, ...segunda]).cobertura.cobertos, 111);
  assert.equal(lotes.revisao.length, 24);
  for (const q of lotes.revisao) {
    assert(antes.cobertura.lacunas[q.eixo].includes(q.item));
    assert(autorais.includes(q));
  }
});

test('revisão compartilha progresso com a segunda bateria e preserva a primeira', () => {
  const [antiga] = lotes.v1;
  const [nova] = lotes.revisao;
  const stats = { [antiga.id]: {last: false}, [nova.id]: {last: true} };
  assert.deepEqual(selecionarAutorais('todos', stats, 'v1').wrong, [antiga]);
  assert.equal(selecionarAutorais('todos', stats).wrong.length, 0);
  assert.equal(selecionarAutorais('todos', stats).unseen.length, 89);
  assert.equal(selecionarAutorais('todos', stats, 'revisao').unseen.length, 23);
  const simulation = createSession(lotes.v1, 'simulado', 1000);
  simulation.list = simulation.list.map(({lote, ...antigo}) => antigo);
  simulation.answers[antiga.id] = 'E';
  const salvo = loadProgress({getItem: () => JSON.stringify({simulation, stats})});
  assert.deepEqual(salvo.simulation, simulation);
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
