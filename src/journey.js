// Datas civis locais evitam transformar um dia de horário de verão em dois.
const DAY = 86400000;
export function dayNumber(now = Date.now()) {
  const d = new Date(now);
  return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / DAY;
}

const gaps = [1, 3, 7, 14, 30];
export const goals = [5, 10, 15, 20];
export const level = xp => 1 + Math.floor(xp / 100);
export const medals = [
  ['Primeiros passos', 'activeDays', 1, 'dia de estudo'],
  ['De volta ao jogo', 'recovered', 5, 'erros superados'],
  ['Memória em dia', 'retained', 10, 'revisões certas no prazo ou depois'],
  ['Ritmo constante', 'activeDays', 7, 'dias de estudo'],
  ['Boa escrita', 'essays', 3, 'discursivas revisadas'],
];

export function snapshot(game = {}, day = dayNumber()) {
  const gap = day - game.last;
  const active = gap <= 1 || (gap === 2 && game.shield);
  return {
    goal: game.goal ?? 5, xp: game.xp ?? 0,
    done: game.days?.[day] ?? 0,
    streak: active ? game.streak : 0,
    shield: game.shield ?? true,
    pending: gap === 2 && game.shield,
  };
}

// O registro de pontos é independente da nota e das estatísticas originais.
export function credit(game = {}, stats, pairs, day = dayNumber()) {
  if (game.last > day) return { game, reward: { xp: 0 } };
  const start = snapshot(game, day);
  const cards = { ...game.cards };
  let xp = 0, count = 0, recovered = 0, reviews = 0, retained = 0, essays = 0;
  for (const [id, ok] of pairs) {
    const prior = cards[id];
    const essay = id.startsWith('essay:');
    if (prior && prior.day >= day) {
      // Corrigir de imediato não comprova retenção. Um erro antecipa a próxima revisão.
      if (!ok && prior.day === day) cards[id] = { day, step: 0, due: day + 1, missed: true };
      continue;
    }
    const due = prior && prior.due <= day;
    const repair = ok && (prior?.missed ?? (stats[id]?.last === false));
    if (essay) {
      essays++;
      cards[id] = { day };
      xp += 20;
    } else {
      if (due) {
        reviews++;
        if (ok) retained++;
      }
      if (repair) recovered++;
      xp += 5 + (ok ? 5 : 0) + (repair ? 5 : 0);
      const step = ok ? Math.min(gaps.length - 1, (prior?.step ?? 0) + (due ? 1 : 0)) : 0;
      cards[id] = { day, step, due: !ok || due || !prior ? day + gaps[step] : prior.due, missed: !ok };
    }
    count++;
  }
  if (!count) return { game: pairs.some(([id]) => cards[id] !== game.cards?.[id])
    ? { ...game, cards } : game, reward: { xp: 0 } };
  const first = !start.done;
  const streak = start.streak + Number(first);
  const activeDays = (game.activeDays ?? 0) + Number(first);
  const days = { ...game.days, [day]: start.done + count };
  const protectedDays = { ...game.protectedDays };
  if (start.pending) protectedDays[day - 1] = true;
  const shield = (start.shield && !start.pending) || (first && activeDays % 7 === 0);
  const next = {
    ...game, cards, days, protectedDays, shield, streak, activeDays, last: day,
    best: Math.max(streak, game.best ?? 0), xp: start.xp + xp,
    recovered: (game.recovered ?? 0) + recovered,
    reviews: (game.reviews ?? 0) + reviews,
    retained: (game.retained ?? 0) + retained,
    essays: (game.essays ?? 0) + essays,
  };
  return { game: next, reward: {
    xp, recovered, count, streak: first ? streak : 0,
    goal: start.done < start.goal && days[day] >= start.goal,
    level: level(next.xp) > level(start.xp) ? level(next.xp) : 0,
    unlocked: medals.filter(([,key,max]) => (game[key] ?? 0) < max && next[key] >= max)
      .map(([title]) => title),
    done: days[day], target: start.goal,
    due: pairs.length === 1 ? cards[pairs[0][0]].due : undefined,
    day,
  } };
}

export function practicePlan(pool, { game = {}, stats, simulation }, day) {
  const blocked = new Set(simulation && !simulation.finished ? simulation.list.map(x => x.id) : []);
  const available = pool.filter(q => !blocked.has(q.id) && game.cards?.[q.id]?.day !== day);
  const status = q => game.cards?.[q.id];
  const priority = q => {
    const card = status(q);
    if (card && card.due > day) return 4;
    if (card?.missed || stats[q.id]?.last === false) return 0;
    if (card) return 1;
    return stats[q.id] ? 3 : 2;
  };
  const sorted = available.filter(q => priority(q) < 4).sort((a,b) =>
    priority(a) - priority(b) || (status(a)?.due ?? 0) - (status(b)?.due ?? 0));
  const { goal, done } = snapshot(game, day);
  // A tela de resultados usa formato, peso e agrupamento da primeira questão.
  const first = sorted[0];
  const list = sorted.filter(q => q.format === first.format && q.weight === first.weight &&
    Boolean(q.eixo) === Boolean(first.eixo)).slice(0, Math.min(5, goal > done ? goal - done : 5));
  return { list, due: sorted.filter(q => priority(q) < 2).length,
    scheduled: list.filter(q => priority(q) < 2).length };
}
