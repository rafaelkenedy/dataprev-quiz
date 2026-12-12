import test from 'node:test';
import assert from 'node:assert/strict';
import { amostra, aplicados, concretos, gerais } from '../src/cgu-pesquisa-discursiva.js';
import { desafios, pontuar } from '../src/cgu-desafios.js';
import { modelAnswers } from '../src/cgu-respostas-modelo.js';

test('P4 conta textos separadamente dos quesitos e das peças', () => {
  assert.equal(gerais.textos, 21);
  assert.equal(gerais.quesitos, 75);
  assert.equal(new Set(amostra.map(x => x.prova)).size, 21);
  assert.equal(amostra.filter(x => x.tipo === 'peça').length, 3);
  assert.equal(amostra.filter(x => x.preliminar).length, 3);
  assert.equal(concretos.quesitos, 24);
  assert.deepEqual(concretos.porTamanho, {2:2, 3:4, 4:2});
  assert.deepEqual(concretos.niveis, {2:7, 3:12, 4:5});
  for (const item of amostra) {
    const url = new URL(item.url);
    assert.equal(url.hostname, 'cdn.cebraspe.org.br');
    assert.match(url.hash, /^#page=\d+$/);
  }
});

test('cada desafio espelha a estrutura de um caso distinto, com resposta e 70 pontos', () => {
  assert.equal(new Set(desafios.map(d => d.id)).size, 8);
  assert.deepEqual(new Set(desafios.map(d => d.references[0].url)), new Set(aplicados.map(x => x.url)));
  for (const d of desafios) {
    assert(!Object.hasOwn(modelAnswers, d.id));
    const caso = aplicados.find(x => x.url === d.references[0].url);
    assert.deepEqual(d.grade.slice(0,-1).map(x => x.checks.length), caso.conceitos);
    assert.deepEqual(d.prompts.map(x => x.points), d.grade.slice(0,-1).map(x => x.points));
    assert.equal(d.grade.reduce((s,x) => s+x.points, 0), 70);
    assert(d.resposta.length >= 3 && d.armadilha.length > 40);
    assert(d.resposta.reduce((s,p) => s+Math.ceil(p.length/60),0) <= d.maxLines);
    const todos = new Set(d.grade.flatMap((x,i) => x.checks.map((_,j) => i + '-' + j)));
    assert.equal(pontuar(d.grade, todos, 0, 60).nota, 70);
    assert.equal(pontuar(d.grade, todos, 3, 42).nota, 69);
    assert.equal(pontuar(d.grade, new Set(), 5, 20).nota, 0);
  }
});

test('desconto só com erros e linhas inteiros válidos, sem arredondar parcelas antes da soma', () => {
  const g = desafios[0].grade;
  for (const [ne, tl] of [[-1,30],[2.2,50],[0,61],[0,0],[NaN,30],[1,2.5]]) {
    assert.equal(pontuar(g, new Set(), ne, tl).nota, null);
  }
  const parcial = pontuar(g, new Set(['0-1','0-2']), 1, 35);
  assert.equal(parcial.conteudo, 52/3);
  assert.equal(parcial.nota, 52/3 - 14/35);
});
