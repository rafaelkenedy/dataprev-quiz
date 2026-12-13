import { credit, dayNumber } from './journey.js';

export const LETTERS = ['A', 'B', 'C', 'D', 'E'];
const CERTO_ERRADO = ['C', 'E'];
export const answerKeys = (question) => question.format === 'certo-errado' ? CERTO_ERRADO : LETTERS;
export const SECONDS_PER_QUESTION = 180;
const CGU_SECONDS_PER_ITEM = 5 * 60 * 60 / 170;
export const PROGRESS_KEY = 'dataprev-quiz-progress-v2';
const LEGACY_STATS_KEY = 'dataprev-quiz-stats-v1';

export function loadProgress(storage) {
  try {
    storage ??= globalThis.localStorage;
    const stored = JSON.parse(storage.getItem(PROGRESS_KEY));
    if (stored?.stats) {
      // Somente os simulados autorais antigos, sem eixo do edital, foram descontinuados.
      const first = stored.simulation?.list?.[0];
      if (first?.format === 'certo-errado' && first.source === 'autoral' && !first.eixo) {
        return { ...stored, simulation: null };
      }
      return stored;
    }
    return { stats: JSON.parse(storage.getItem(LEGACY_STATS_KEY)) || {}, simulation: null };
  } catch {
    return { stats: {}, simulation: null };
  }
}

export function recordAnswers(stats, pairs) {
  const next = { ...stats };
  for (const [qid, ok] of pairs) {
    const s = next[qid] || { a: 0, c: 0 };
    next[qid] = { a: s.a + 1, c: s.c + (ok ? 1 : 0), last: ok };
  }
  return next;
}

export function shuffle(list) {
  const shuffled = [...list];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

export function shuffleOptions(question) {
  if (question.format === 'certo-errado' || question.opts.every((option) => /^\d/.test(option))) return question;
  const order = shuffle(LETTERS);
  return {
    ...question,
    originalAnswer: question.originalAnswer ?? question.ans,
    opts: order.map((letter) => question.opts[LETTERS.indexOf(letter)]),
    ans: LETTERS[order.indexOf(question.ans)],
  };
}

export function createSession(list, mode, now = Date.now()) {
  const secondsPerQuestion = list[0]?.format === 'certo-errado' ? CGU_SECONDS_PER_ITEM : SECONDS_PER_QUESTION;
  return {
    list: list.map(shuffleOptions),
    mode,
    answers: {},
    idx: 0,
    revealed: {},
    ...(mode === 'simulado' && {
      id: globalThis.crypto?.randomUUID?.() ?? (now + '-' + Math.random().toString(36).slice(2)),
      deadline: now + Math.ceil(list.length * secondsPerQuestion) * 1000,
    }),
  };
}

export function remainingSeconds(simulation, now = Date.now()) {
  return Math.max(0, Math.ceil((simulation.deadline - now) / 1000));
}

export function completeSimulation(progress, simulationId, now = Date.now()) {
  const { simulation } = progress;
  if (!simulation || simulation.id !== simulationId || simulation.finished) return progress;
  const pairs = simulation.list.flatMap((question) =>
    answerKeys(question).includes(simulation.answers[question.id])
      ? [[question.id, simulation.answers[question.id] === question.ans]]
      : [],
  );
  const day = dayNumber(Math.min(now, simulation.deadline));
  const { game, reward } = credit(progress.game, progress.stats, pairs, day);
  return {
    ...progress, game,
    stats: recordAnswers(progress.stats, pairs),
    simulation: { ...simulation, reward, finished: now >= simulation.deadline ? 'prazo' : 'entrega' },
  };
}

export function scopedQuestions(questions, caderno, selected, stats, cadernos) {
  const scope = caderno === 'todos' ? questions : questions.filter((q) => cadernos(q).includes(caderno));
  const pool = scope.filter((q) => selected.has(q.disc));
  return {
    scope,
    pool,
    wrong: pool.filter((q) => stats[q.id]?.last === false),
    unseen: pool.filter((q) => !stats[q.id]),
  };
}
