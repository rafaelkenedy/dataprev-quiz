import assert from 'node:assert/strict';
import test from 'node:test';
import { readAnswerKey, readBooklet, textRows } from '../src/cgu-import.js';
import provas from '../src/provas-cgu.json' with { type: 'json' };
import comentarios from '../src/comentarios-cgu.json' with { type: 'json' };

test('todas as questões oficiais da CGU têm explicação própria sem antecipar o gabarito', () => {
  const itens = provas.flatMap(p => p.questions);
  assert.deepEqual(Object.keys(comentarios).sort(), itens.map(q => q.id).sort());
  assert.equal(new Set(Object.values(comentarios)).size, itens.length);
  for (const q of itens) {
    assert(comentarios[q.id].trim().length > 35, q.id);
    assert.doesNotMatch((q.q + (q.ctx ?? '')).replace(/\s/g, ''), /JUSTIFICATIVA[-–—:](Certo|Errado)/i);
  }
});

const item = (str, x, y) => ({ str, transform: [1, 0, 0, 1, x, y] });

test('lê a numeração, os acertos e a anulação do gabarito', () => {
  const rows = textRows([
    item('Item', 25, 600), item('101', 50, 600), item('102', 80, 600), item('103', 110, 600),
    item('Gabarito', 25, 585), item('C', 50, 585), item('X', 80, 585), item('E', 110, 585),
  ]);
  assert.deepEqual([...readAnswerKey(rows, 101, 103)], [[101, 'C'], [102, 'X'], [103, 'E']]);
  assert.throws(() => readAnswerKey(rows, 101, 104), /101 a 104/);
});

test('mantém a ordem das colunas e a página original dos itens', () => {
  const rows = textRows([
    item('Julgue os itens a seguir.', 36, 700),
    item('101', 36, 682), item('Enunciado de teste', 62, 682),
    item('em duas linhas.', 62, 670),
    item('102. Segundo enunciado.', 36, 640),
    item('103 Terceiro enunciado.', 310, 700),
  ]);
  const pages = [{ rows, width: 600, height: 800, page: 2 }];
  const questions = readBooklet(pages, 101, 103);
  assert.deepEqual([...questions.keys()], [101, 102, 103]);
  assert.equal(questions.get(101).text.join(' '), 'Enunciado de teste em duas linhas.');
  assert.equal(questions.get(103).context, 'Julgue os itens a seguir.');
  assert.equal(questions.get(103).page, 2);
  assert.throws(() => readBooklet(pages, 101, 104), /item 104/);
});

test('ignora as colunas de preenchimento de um gabarito do Cebraspe', () => {
  const rows = textRows([
    item('Item 119 120 0 0', 25, 600),
    item('Gabarito E C 0 0', 25, 585),
  ]);
  assert.deepEqual([...readAnswerKey(rows, 119, 120)], [[119, 'E'], [120, 'C']]);
});

test('não mostra a justificativa embutida e preserva o código da questão seguinte', () => {
  const rows = textRows([
    item('1 Enunciado um.', 36, 700),
    item('JUSTIFICA TIVA - Certo.', 36, 680),
    item('Trecho que revela a resposta.', 36, 660),
    item('<Fi mJust>', 36, 640),
    item('const exemplo = true;', 36, 620),
    item('Com base no código, julgue o item.', 36, 600),
    item('2 Enunciado dois.', 36, 580),
  ]);
  const questions = readBooklet([{ rows, width: 600, height: 800, page: 1 }], 1, 2);
  assert.deepEqual(questions.get(1).text, ['Enunciado um.']);
  assert.match(questions.get(2).context, /^const exemplo = true;/);
});
