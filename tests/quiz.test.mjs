import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { QUESTIONS } from '../src/questions.js';
import {
  LETTERS, PROGRESS_KEY, completeSimulation, createSession, loadProgress,
  remainingSeconds, scopedQuestions, shuffleOptions,
} from '../src/session.js';

const ROOT = path.join(import.meta.dirname, '..');
const BANK = path.join(ROOT, 'src', 'provas.json');
const question = {
  id: 'fgv-exemplo', ans: 'D', opts: ['alfa', 'beta', 'gama', 'delta', 'épsilon'],
  officialKey: { arquivo: 'chave.pdf', data: '2026-10-13', tipo: 'preliminar' },
};

test('IDs autorais são únicos e preservam o histórico das 102 questões existentes', () => {
  const ids = QUESTIONS.map((q) => q.id);
  const existing = ids.filter((id) => /^[a-z]+-(?:[1-9]|[1-9][0-9]|10[0-2])$/.test(id)).sort();
  assert.equal(new Set(ids).size, ids.length);
  assert.equal(existing.length, 102);
  const fingerprint = createHash('sha256').update(existing.join(',')).digest('hex');
  assert.equal(fingerprint, '3046761cbae8435f011c699389e7afe6e87085c5a3f29190e0a235e0b70fca87');
});

test('letra oficial acompanha a alternativa correta depois de refazer', () => {
  const first = shuffleOptions(question);
  const second = shuffleOptions(first);
  assert.equal(second.originalAnswer, 'D');
  assert.equal(second.opts[LETTERS.indexOf(second.ans)], 'delta');
  assert.deepEqual(second.officialKey, question.officialKey);
});

test('simulado retoma a mesma ordem, respostas, posição e vencimento absoluto', () => {
  const now = 500_000;
  const simulation = createSession([question, { ...question, id: 'q2' }], 'simulado', now);
  simulation.answers[question.id] = 'B';
  simulation.idx = 1;
  const stored = JSON.stringify({ simulation, stats: {} });
  const progress = loadProgress({ getItem: (key) => key === PROGRESS_KEY ? stored : null });
  assert.deepEqual(progress.simulation, simulation);
  assert.equal(remainingSeconds(progress.simulation, now + 25_000), 335);
  assert.equal(remainingSeconds(progress.simulation, progress.simulation.deadline + 5000), 0);
});

test('a entrega no prazo encerra uma vez e deixa questões em branco inéditas', () => {
  const simulation = createSession([question, { ...question, id: 'branca' }], 'simulado', 100);
  const answered = simulation.list[0];
  simulation.answers[answered.id] = answered.ans;
  const completed = completeSimulation({ simulation, stats: {} }, simulation.id, simulation.deadline);
  assert.equal(completed.simulation.finished, 'prazo');
  assert.deepEqual(completed.stats, { [answered.id]: { a: 1, c: 1, last: true } });
  assert.equal(completeSimulation(completed, simulation.id, simulation.deadline), completed);
});

test('histórico anterior à introdução do simulado continua disponível', () => {
  const history = { 'dev-1': { a: 2, c: 1, last: false } };
  const storage = { getItem: (key) => key === 'dataprev-quiz-stats-v1' ? JSON.stringify(history) : null };
  assert.deepEqual(loadProgress(storage), { stats: history, simulation: null });
});

test('atalhos usam os mesmos filtros de caderno e disciplina do bloco', () => {
  const selected = new Set(['dev']);
  const source = [
    { id: 'a', disc: 'dev', cadernos: ['Dev Software', 'Arquitetura'] },
    { id: 'b', disc: 'dev', cadernos: ['Dev Software'] },
    { id: 'c', disc: 'bd', cadernos: ['Dev Software'] },
    { id: 'd', disc: 'dev', cadernos: ['Arquitetura'] },
  ];
  const stats = { a: { last: false }, c: { last: false }, d: { last: false } };
  const { pool, wrong, unseen } = scopedQuestions(source, 'Dev Software', selected, stats, (q) => q.cadernos);
  assert.deepEqual(pool.map((q) => q.id), ['a', 'b']);
  assert.deepEqual(wrong.map((q) => q.id), ['a']);
  assert.deepEqual(unseen.map((q) => q.id), ['b']);
});

test('importação incompleta preserva o banco e as figuras', () => {
  const byName = (dir) => Object.fromEntries(fs.readdirSync(dir).map((name) => [name, fs.readFileSync(path.join(dir, name))]));
  const figures = path.join(ROOT, 'public', 'figuras');
  const previous = fs.readFileSync(BANK);
  const before = byName(figures);
  const out = spawnSync(process.execPath, ['tools/importar.mjs', 'package.json'], { cwd: ROOT, encoding: 'utf8' });
  assert.equal(out.status, 1);
  assert.match(out.stderr, /PDFs obrigatórios ausentes ou inválidos/);
  assert.deepEqual(fs.readFileSync(BANK), previous);
  assert.deepEqual(byName(figures), before);
});
