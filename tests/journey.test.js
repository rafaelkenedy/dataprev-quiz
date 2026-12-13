import test from 'node:test';
import assert from 'node:assert/strict';
import { credit, snapshot, dayNumber, practicePlan } from '../src/journey.js';
import { completeSimulation } from '../src/session.js';

const play = (game, day, ok = true, id = 'a') => credit(game, {}, [[id, ok]], day).game;

test('virada do ano usa dia civil local', () => {
  assert.equal(dayNumber(new Date(2027,0,1)) - dayNumber(new Date(2026,11,31,23,59)), 1);
});

test('meta compartilhada, nível e medalha disparam na passagem do limite', () => {
  const a = credit({xp: 90}, {}, [['a',true]], 1);
  assert.equal(a.reward.level, 2);
  assert.deepEqual(a.reward.unlocked, ['Primeiros passos']);
  const b = credit(a.game, {}, ['b','c','d','e'].map(id => [id,false]), 1);
  assert.equal(b.reward.goal, true);
  assert.equal(b.game.streak, 1);
  assert.deepEqual(b.reward.unlocked, []);
  assert.equal(credit(b.game, {}, [['f',true]], 1).reward.goal, false);
});

test('corrigir imediatamente não dá XP adicional nem comprova recuperação', () => {
  const game = play({}, 1, false);
  assert.equal(play(game, 1), game);
  const next = play(game, 2);
  assert.equal(next.xp, 20);
  assert.equal(next.recovered, 1);
  assert.equal(next.retained, 1);
  assert.equal(next.cards.a.due, 5);
  const repeat = play(next, 2, false);
  assert.equal(repeat.xp, next.xp);
  assert.equal(repeat.cards.a.due, 3);
  assert.equal(next.cards.a.due, 5);
});

test('somente revisões vencidas ampliam o intervalo e entram no indicador', () => {
  let game = play({}, 1);
  for (const gap of [3,7,14,30,30]) {
    const day = game.cards.a.due;
    game = play(game, day);
    assert.equal(game.cards.a.due, day + gap);
    game = play(game, day + 1);
    assert.equal(game.cards.a.due, day + gap);
  }
  game = play(game, game.cards.a.due, false);
  assert.equal(game.retained, 5);
  assert.equal(game.reviews, 6);
  assert.equal(game.cards.a.due, game.last + 1);
});

test('proteção cobre uma falta e recarrega em sete dias ativos', () => {
  let game = play({}, 1);
  assert.ok(snapshot(game, 3).pending);
  game = play(game, 3);
  assert.equal(game.streak, 2);
  assert.equal(game.shield, false);
  assert.ok(game.protectedDays[2]);
  assert.equal(play(game, 5).streak, 1);
  for (let day = 4; day <= 8; day++) game = play(game, day);
  assert.equal(game.shield, true);
  assert.equal(game.streak, 7);
  assert.equal(play(game, 11).streak, 1);
});

test('discursivas valem uma atividade por dia sem alterar retenção', () => {
  let game = {};
  for (const day of [1,1,2,3]) game = play(game, day, true, 'essay:1');
  assert.equal(game.xp, 60);
  assert.equal(game.essays, 3);
  assert.equal(game.reviews, 0);
});

test('sugestões priorizam erros antigos, respeitam pesos e reservam itens do simulado', () => {
  const pool = ['a','b','c','d','e'].map(id => ({id,weight:id === 'b' ? 1 : 2}));
  const progress = {stats:{c:{last:false}}, simulation:{list:[pool[3]]}, game:play({}, 1, true, 'e')};
  assert.deepEqual(practicePlan(pool, progress, 1).list.map(x => x.id), ['c','a']);
  assert.deepEqual(practicePlan(pool, progress, 2).list.map(x => x.id), ['c','e','a']);
  assert.deepEqual(practicePlan([], progress, 2).list, []);
});

test('simulado expirado só premia respostas válidas uma vez, no dia do prazo', () => {
  const deadline = +new Date(2026,0,1,20);
  const simulation = {id:'s', deadline, list:[{id:'a',ans:'A'},{id:'b',ans:'B'}],answers:{a:'A'}};
  const progress = completeSimulation({stats:{},simulation}, 's', deadline + 86400000);
  assert.equal(progress.game.xp, 10);
  assert.equal(progress.game.last, dayNumber(deadline));
  assert.equal(completeSimulation(progress, 's'), progress);
  assert.equal(play(progress.game, progress.game.last - 1), progress.game);
});
