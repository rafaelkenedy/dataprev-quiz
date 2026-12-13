import React, { useEffect, useState } from 'react';
import { ALL_QUESTIONS } from './bank.js';
import {shuffle} from './session.js';
import {banks} from './cgu-full.js';
import exams from './provas-cgu.json';
import { lotes } from './cgu-autorais.js';
import { dayNumber, goals, level, medals, practicePlan, snapshot } from './journey.js';
import './journey.css';

const cgu = [...exams.flatMap(x => x.questions), ...lotes.v2, ...lotes.v1, ...shuffle(Object.values(banks).flat())];
const weekdays = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

function Peaks() {
  return <svg className="peak-art" viewBox="0 0 300 160" aria-hidden="true">
    <circle cx="200" cy="75" r="61" fill="#92ffe1" opacity=".08"/>
    <circle cx="200" cy="75" r="46" fill="#ffd675"/>
    <path fill="#347d91" d="M0 140 77 61 109 92 132 73 198 123 267 65 320 110V170H0Z"/>
    <path fill="#6ddace" d="M28 167 163 40 269 163Z"/>
    <path fill="#227b86" d="m163 40 106 123h-95l-28-45 32-14-28-27Z"/>
    <path fill="#f4fffa" d="m115 85 48-45 36 42-22-9-12 9-11-17-19 19 2-10Z"/>
    <path fill="#143d59" d="m0 96 96 41 73 23H0Zm97 69 203-65v65Z"/>
    <path d="M163 42V10" stroke="#fff" strokeWidth="2.5"/>
    <path fill="#ff9277" d="M164 10h32l-8 8 8 8h-32Z"/>
    <path d="M78 27v12m-6-6h12m183 3v10m-5-5h10M111 18v6m-3-3h6" stroke="#fff" strokeWidth="2" strokeLinecap="round"/>
  </svg>;
}

export function Reward({ reward }) {
  if (!reward) return null;
  if (!reward.xp) return <p className="reward-note">Repetição de hoje · XP já contabilizado.</p>;
  const messages = ['+' + reward.xp + ' XP'];
  if (reward.recovered) messages.push(reward.recovered === 1 ? 'Erro superado' : reward.recovered + ' erros superados');
  if (reward.goal) messages.push('Meta do dia concluída!');
  if (reward.done < reward.target) messages.push('Meta ' + reward.done + '/' + reward.target);
  for (const title of reward.unlocked ?? []) messages.push('★ ' + title);
  if (reward.level) messages.push('Nível ' + reward.level + ' alcançado!');
  if (reward.streak) messages.push(reward.streak === 1 ? 'Sequência iniciada' : reward.streak + ' dias de sequência');
  if (reward.due) messages.push(reward.due === reward.day + 1 ? 'Revisão amanhã' : 'Revisão em ' + (reward.due - reward.day) + ' dias');
  return <div className={'reward' + (reward.goal || reward.level || reward.unlocked?.length ? ' celebrate' : '')} role="status">
    <span aria-hidden="true">✦ </span>{messages.join(' · ')}
  </div>;
}

export function Journey({ progress, section, start, setGoal }) {
  const [day, setDay] = useState(dayNumber);
  useEffect(() => {
    const refresh = () => setDay(dayNumber());
    const timer = setInterval(refresh, 30000);
    window.addEventListener('focus', refresh);
    return () => { clearInterval(timer); window.removeEventListener('focus', refresh); };
  }, []);
  const { game = {} } = progress;
  const { xp, goal, done, streak, shield, pending } = snapshot(game, day);
  const { list, due, scheduled } = practicePlan(section === 'cgu' ? cgu : ALL_QUESTIONS, progress, day);
  const awards = medals.map(([title,key,max,unit]) => [title,game[key] ?? 0,max,unit]);
  const complete = done >= goal;
  const poolLabel = section === 'cgu' ? 'CGU' : 'DATAPREV';
  return <section className="journey" aria-label="Jornada de estudos">
    <div className="summit">
      <Peaks/>
      <div className="summit-content">
        <div className="summit-line"><span>NÍVEL {level(xp)}</span> <b>✦ {xp} XP</b></div>
        <h2>{pending ? 'Retome sua sequência' : complete ? 'Meta do dia concluída!' : done ? 'Continue de onde parou' : 'Sua missão de hoje'}</h2>
        <label className="mission-label">Meta diária
          <select aria-label="Meta diária" value={goal} onChange={e => setGoal(Number(e.target.value))}>
            {goals.map(g => <option key={g} value={g}>{g} atividades</option>)}
          </select>
          <strong>{done} / {goal}</strong>
        </label>
        <progress value={Math.min(done, goal)} max={goal} aria-label="Atividades de hoje"/>
      </div>
    </div>
    <div className="rhythm">
      <div className="streak-title"><strong>{streak} {streak === 1 ? 'dia' : 'dias'} de sequência</strong>
        <small>{pending ? 'Estude hoje para usar a proteção' : shield ? 'Proteção disponível' : 'Recorde de ' + game.best + ' dias'}</small></div>
      <div className="week" aria-label="Últimos sete dias">
        {Array.from({ length: 7 }, (_,i) => {
          const d = day - 6 + i;
          const name = i === 6 ? 'Hoje' : weekdays[new Date(d * 86400000).getUTCDay()];
          const n = game.days?.[d], saved = game.protectedDays?.[d];
          return <span key={d} aria-label={name + (saved ? ' protegido' : ' · ' + (n ?? 0) + ' atividades')}>
            <b className={n ? 'studied' : saved ? 'saved' : i === 6 ? 'today' : ''}>{n ? '✓' : saved ? '◇' : '·'}</b>{name}</span>;
        })}
      </div>
    </div>
    <div className="next-step">
      <div><strong>{poolLabel} · {due ? due + (due === 1 ? ' revisão disponível' : ' revisões disponíveis') : 'Prática livre'}</strong>
        <small>{!list.length ? 'Sem itens pendentes. Você ainda pode escolher um caderno abaixo.' :
          scheduled ? 'Os erros vêm primeiro. Este bloco inclui ' + scheduled + (scheduled === 1 ? ' revisão.' : ' revisões.') :
          'Bloco sugerido entre os cadernos da aba, sem filtros.'}</small></div>
      {!!list.length && <button className="go-study" onClick={() => start(list, 'treino')}>
        {scheduled ? 'Revisar' : complete ? 'Praticar mais' : 'Começar'} · {list.length} {list.length === 1 ? 'questão' : 'questões'} →</button>}
    </div>
    <details className="awards">
      <summary>Conquistas ({awards.filter(([,n,max]) => n >= max).length}/{awards.length}) · {100 - xp % 100} XP para o próximo nível</summary>
      <div className="badges">{awards.map(([title, n, max, unit]) =>
        <div key={title} className={n >= max ? 'earned' : ''}><strong>{n >= max ? '★' : '☆'} {title}</strong>
          <small>{Math.min(n,max)}/{max} · {unit}</small></div>)}</div>
      <p><b>Recorde de {game.best ?? 0} dias</b> · {game.activeDays ?? 0} dias estudados · {game.recovered ?? 0} erros superados</p>
      <p>{game.reviews ? 'Acertos em revisões agendadas ou atrasadas na primeira tentativa do dia: ' + game.retained + ' de ' + game.reviews + ' (' + Math.round(100 * game.retained / game.reviews) + '%).' :
        'Seu índice de retenção aparece após a primeira revisão agendada.'}</p>
      <p>As duas abas compartilham a meta. Cada questão diferente vale 5 XP por dia, mais 5 pelo acerto e 5 por recuperar um erro anterior. Cada discursiva revisada vale 20 XP por dia. Simulados contam na entrega.</p>
      <p>Uma atividade mantém a sequência. A proteção cobre uma falta quando você volta no dia seguinte. Você começa com uma proteção e repõe uma a cada sete dias estudados, sem acumular.</p>
      <p>Erros voltam amanhã. Acertos em revisões agendadas ampliam o intervalo de 1 para 3, 7, 14 e 30 dias. O histórico antigo ajuda a escolher questões, mas não gera XP retroativo.</p>
    </details>
  </section>;
}
