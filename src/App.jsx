import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { DISCIPLINES, SPECIFIC, SOURCES, SOURCE_INFO, bySource, provasOf, cadernos, isOfficial, officialKeyLabel } from './bank.js';
import RichText, { Inline, plainText } from './RichText.jsx';
import Cgu from './Cgu.jsx';
import { score, p1Topics } from './cgu-full.js';
import { eixos } from './cgu-autorais.js';
import comentariosCgu from './comentarios-cgu.json';
import { Journey, Reward } from './Journey.jsx';
import { credit, level } from './journey.js';

import {
  answerKeys, PROGRESS_KEY, SECONDS_PER_QUESTION, completeSimulation, createSession,
  loadProgress, recordAnswers, remainingSeconds, scopedQuestions, shuffle,
} from './session.js';

const p1Labels = new Map(Object.entries(p1Topics).flatMap(([name,items]) =>
  items.map(q => [q.id, 'P1 · ' + name])));
function discipline(q) {
  if (q.block || q.keyUrl) return q.disc;
  if (q.eixo) return eixos[q.eixo];
  if (p1Labels.has(q.id)) return p1Labels.get(q.id);
  if (q.id.startsWith('prova-cpnu25-')) return 'CPNU · Administração';
  return DISCIPLINES[q.disc] ?? q.disc;
}

const SOURCE_KEY = 'dataprev-quiz-source';
const CADERNO_KEY = 'dataprev-quiz-caderno';

function AnswerNotes({ question }) {
  const comentario = question.collection === 'cgu' ? comentariosCgu[question.id] : question.studyComment;
  return (
    <>
      {isOfficial(question) && question.officialKey && (
        <p>{officialKeyLabel(question.officialKey)}. Letra no caderno original: <b>{question.originalAnswer ?? question.ans}</b>.</p>
      )}
      {question.source === 'fgv-cgu' && (
        <p>Gabarito definitivo da FGV. Letra no caderno original: <b>{question.originalAnswer ?? question.ans}</b>.</p>
      )}
      {(question.source === 'cgu-esaf' || question.source === 'cgu-universidade') && (
        <p>Gabarito definitivo. Letra no caderno original: <b>{question.originalAnswer ?? question.ans}</b>.</p>
      )}
      {comentario && <p className="exp"><b>Comentário de estudo</b> · {comentario}</p>}
      {question.keyUrl && <p><a href={question.bookletUrl} target="_blank" rel="noreferrer">Caderno</a> · <a href={question.keyUrl} target="_blank" rel="noreferrer">Gabarito</a></p>}
      {question.exp && <p className="exp">{question.exp}</p>}
      {question.ref && <p className="ref">{question.ref}</p>}
    </>
  );
}

// Enunciado: texto-base compartilhado (quando houver) em destaque, depois o enunciado da questão.
// Figuras, listas, código e tabelas vêm na própria marcação do texto (ver RichText.jsx).
function QuestionBody({ qq }) {
  return (
    <>
      {qq.ctx && (
        <section className="ctx">
          <div className="ctx-label">Texto-base</div>
          <RichText text={qq.ctx} />
        </section>
      )}
      <RichText text={qq.q} className="stem" />
      {qq.bookletUrl && <a href={qq.bookletUrl} target="_blank" rel="noreferrer">Consultar a página do caderno original</a>}
    </>
  );
}

const readLocal = (key, fallback) => {
  try {
    return localStorage.getItem(key) || fallback;
  } catch {
    return fallback;
  }
};
const writeLocal = (key, value) => {
  try {
    localStorage.setItem(key, value);
  } catch {
    /* preferência é só conveniência */
  }
};

function fmtTime(s) {
  const m = Math.floor(s / 60);
  return `${String(m).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}

const hashDiscursiva = '#cgu-situacao-problema';
const hashDaCgu = () => ['#cgu', hashDiscursiva].includes(window.location.hash);

export default function App() {
  const [progress, setProgress] = useState(() => loadProgress());
  const latest = useRef(progress);
  const [screen, setScreen] = useState('home');
  const [section, setSection] = useState(() => hashDaCgu() ? 'cgu' : 'dataprev');
  const [mode, setMode] = useState('treino');
  const [training, setTraining] = useState(null);
  const [viewedSimulationId, setViewedSimulationId] = useState(null);
  const [remaining, setRemaining] = useState(null);
  const [storageError, setStorageError] = useState(false);
  const { stats, simulation } = progress;
  const viewedSimulation = simulation?.id === viewedSimulationId ? simulation : null;
  const session = mode === 'simulado' ? viewedSimulation : training;
  const activeScreen = screen === 'quiz' && !session ? 'home' : screen;

  useEffect(() => {
    const openSection = () => {
      if (hashDaCgu() && activeScreen === 'home') setSection('cgu');
    };
    window.addEventListener('hashchange', openSection);
    return () => window.removeEventListener('hashchange', openSection);
  }, [activeScreen]);

  useEffect(() => {
    if (section === 'cgu' && window.location.hash === hashDiscursiva) {
      document.getElementById('cgu-situacao-problema')?.scrollIntoView();
    }
  }, [section]);

  const updateProgress = useCallback((update) => {
    const next = update(latest.current);
    if (next === latest.current) return;
    latest.current = next;
    setProgress(next);
    try {
      localStorage.setItem(PROGRESS_KEY, JSON.stringify(next));
      setStorageError(false);
    } catch {
      setStorageError(true);
    }
  }, []);

  useEffect(() => {
    const sync = (event) => {
      if (event.key !== PROGRESS_KEY) return;
      latest.current = loadProgress();
      setProgress(latest.current);
    };
    window.addEventListener('storage', sync);
    return () => window.removeEventListener('storage', sync);
  }, []);

  const closeSimulation = useCallback((id) => {
    updateProgress((state) => completeSimulation(state, id));
  }, [updateProgress]);

  const simulationId = simulation?.id;
  const deadline = simulation?.deadline;
  const finished = simulation?.finished;
  useEffect(() => {
    if (!simulationId || finished) return;
    const tick = () => {
      const seconds = remainingSeconds({ deadline });
      setRemaining(seconds);
      if (!seconds) closeSimulation(simulationId);
    };
    tick();
    const interval = setInterval(tick, 250);
    document.addEventListener('visibilitychange', tick);
    window.addEventListener('focus', tick);
    return () => {
      clearInterval(interval);
      document.removeEventListener('visibilitychange', tick);
      window.removeEventListener('focus', tick);
    };
  }, [simulationId, deadline, finished, closeSimulation]);

  const start = (list, nextMode) => {
    if (!list.length || (nextMode === 'simulado' && latest.current.simulation && !latest.current.simulation.finished)) return;
    const next = createSession(list, nextMode);
    setSection(list[0].collection === 'cgu' ? 'cgu' : 'dataprev');
    if (nextMode === 'simulado') {
      setViewedSimulationId(next.id);
      setRemaining(remainingSeconds(next));
      updateProgress((state) => ({ ...state, simulation: next }));
    } else {
      setTraining(next);
    }
    setMode(nextMode);
    setScreen('quiz');
  };

  const resume = () => {
    const saved = latest.current.simulation;
    if (!saved) return;
    setSection(saved.list[0].collection === 'cgu' ? 'cgu' : 'dataprev');
    const seconds = remainingSeconds(saved);
    setRemaining(seconds);
    if (!seconds) closeSimulation(saved.id);
    setViewedSimulationId(saved.id);
    setMode('simulado');
    setScreen('quiz');
  };

  const setSession = useCallback((update) => {
    if (mode === 'treino') {
      setTraining(update);
      return;
    }
    updateProgress((state) => {
      const saved = state.simulation;
      if (!saved || saved.id !== simulationId || saved.finished) return state;
      if (!remainingSeconds(saved)) return completeSimulation(state, saved.id);
      return { ...state, simulation: update(saved) };
    });
  }, [mode, simulationId, updateProgress]);

  const recordTrainingAnswer = useCallback((id, correct) => {
    const pairs = [[id, correct]];
    const { game, reward } = credit(latest.current.game, latest.current.stats, pairs);
    updateProgress(state => ({ ...state, game, stats: recordAnswers(state.stats, pairs) }));
    return reward;
  }, [updateProgress]);

  const reviewEssay = (id) => {
    const result = credit(latest.current.game, latest.current.stats, [['essay:' + id, true]]);
    if (result.reward.xp) updateProgress(state => ({ ...state, game: result.game }));
    return result.reward;
  };

  const finish = useCallback(() => {
    if (mode === 'simulado') closeSimulation(simulationId);
    else setScreen('result');
  }, [mode, simulationId, closeSimulation]);

  const showResult = screen === 'result' || (activeScreen === 'quiz' && mode === 'simulado' && finished);

  return (
    <div className="app">
      <header className="topbar">
        <span className="brand">Study</span>
        <span className="sub">{section === 'cgu' ? 'CGU · Cebraspe' : 'DATAPREV · FGV'}</span>
        {activeScreen !== 'home' && <span className="quiz-xp">Nív. {level(progress.game?.xp ?? 0)} · {progress.game?.xp ?? 0} XP</span>}
        {activeScreen !== 'home' && (
          <button className="ghost" onClick={() => setScreen('home')}>Início</button>
        )}
      </header>
      {storageError && <p role="alert" className="hint">O navegador não conseguiu salvar o progresso neste dispositivo.</p>}
      {activeScreen === 'home' && (
        <>
          <nav className="study-nav" aria-label="Concursos">
            <button type="button" aria-pressed={section === 'dataprev'} onClick={() => setSection('dataprev')}>DATAPREV</button>
            <button type="button" aria-pressed={section === 'cgu'} onClick={() => setSection('cgu')}>CGU</button>
          </nav>
          <Journey progress={progress} section={section} start={start}
            setGoal={goal => updateProgress(s => ({ ...s, game: { ...s.game, goal } }))} />
          <div hidden={section !== 'dataprev'}>
            <Home stats={stats} onStart={start} simulation={simulation} onResume={resume}
              onDiscard={() => updateProgress((state) => ({ ...state, simulation: null }))}
              onReset={() => updateProgress((state) => ({ ...state, stats: {}, game: undefined }))} />
          </div>
        </>
      )}
      <div hidden={activeScreen !== 'home' || section !== 'cgu'}>
        <Cgu game={progress.game} onStart={start} stats={stats} simulation={simulation} onResume={resume} reviewEssay={reviewEssay} />
      </div>
      {activeScreen === 'quiz' && session && !showResult && (
        <Quiz session={session} remaining={remaining} setSession={setSession} onFinish={finish} recordTrainingAnswer={recordTrainingAnswer} />
      )}
      {showResult && session && <Result session={session} onRestart={start} />}
    </div>
  );
}

function Home({ stats, onStart, onReset, simulation, onResume, onDiscard }) {
  const [selected, setSelected] = useState(() => new Set(Object.keys(DISCIPLINES)));
  const [count, setCount] = useState(20);
  const [mode, setMode] = useState('treino');
  const [source, setSource] = useState(() => {
    const s = readLocal(SOURCE_KEY, 'fgv2026');
    return s in SOURCES ? s : 'todas';
  });
  const [caderno, setCaderno] = useState(() => readLocal(CADERNO_KEY, 'todos'));
  const chooseSource = (s) => {
    setSource(s);
    writeLocal(SOURCE_KEY, s);
  };
  const chooseCaderno = (c) => {
    setCaderno(c);
    writeLocal(CADERNO_KEY, c);
  };
  const ofSource = useMemo(() => bySource(source), [source]);
  const provas = useMemo(() => provasOf(ofSource), [ofSource]);
  const activeCaderno = provas.includes(caderno) ? caderno : 'todos';
  const { scope, pool, wrong, unseen } = useMemo(
    () => scopedQuestions(ofSource, activeCaderno, selected, stats, cadernos),
    [ofSource, activeCaderno, selected, stats],
  );
  const specificBlock = scope.filter((q) => SPECIFIC.has(q.disc));
  const specificCount = Math.min(30, specificBlock.length);
  const unseenCount = Math.min(20, unseen.length);
  const simulationInProgress = simulation && !simulation.finished;

  const byDisc = useMemo(() => {
    const m = {};
    for (const qq of scope) {
      const d = (m[qq.disc] ||= { total: 0, seen: 0, correct: 0, attempts: 0 });
      d.total++;
      const s = stats[qq.id];
      if (s) {
        d.seen++;
        d.correct += s.c;
        d.attempts += s.a;
      }
    }
    return m;
  }, [stats, scope]);

  const toggle = (d) => {
    const s = new Set(selected);
    s.has(d) ? s.delete(d) : s.add(d);
    setSelected(s);
  };

  return (
    <main className="home">
      <section className="card">
        <h2>Novo bloco de questões</h2>
        <div className="field source">
          Banco de questões
          <div className="seg">
            {Object.entries(SOURCES).map(([key, label]) => (
              <button key={key} className={source === key ? 'active' : ''} onClick={() => chooseSource(key)}>
                {label} ({bySource(key).length})
              </button>
            ))}
          </div>
          <span className="hint small">
            {SOURCE_INFO[source].text}{' '}
            {SOURCE_INFO[source].url && <a href={SOURCE_INFO[source].url} target="_blank" rel="noreferrer">Fonte: FGV</a>}
          </span>
        </div>
        {provas.length > 1 && (
          <label className="field caderno">
            Caderno (perfil)
            <select value={activeCaderno} onChange={(e) => chooseCaderno(e.target.value)}>
              <option value="todos">Todos os cadernos</option>
              {provas.map((p) => (
                <option key={p} value={p}>{p} ({ofSource.filter((qq) => cadernos(qq).includes(p)).length})</option>
              ))}
            </select>
          </label>
        )}
        <div className="disc-head">
          <span>Disciplinas</span>
          <span className="links">
            <button className="link" onClick={() => setSelected(new Set(Object.keys(DISCIPLINES)))}>todas</button>
            <button className="link" onClick={() => setSelected(new Set(SPECIFIC))}>só específicas (peso 2,5)</button>
            <button className="link" onClick={() => setSelected(new Set())}>nenhuma</button>
          </span>
        </div>
        <div className="discs">
          {Object.entries(DISCIPLINES).map(([key, label]) => {
            const d = byDisc[key] || { total: 0, seen: 0, correct: 0, attempts: 0 };
            const pct = d.attempts ? Math.round((100 * d.correct) / d.attempts) : null;
            return (
              <label key={key} className={`disc ${selected.has(key) ? 'on' : ''}`}>
                <input type="checkbox" checked={selected.has(key)} onChange={() => toggle(key)} />
                <span className="disc-name">
                  {label}
                  {SPECIFIC.has(key) && <span className="tag">2,5</span>}
                </span>
                <span className="disc-meta">
                  {d.seen}/{d.total}
                  {pct !== null && <b className={pct >= 70 ? 'good' : pct >= 50 ? 'mid' : 'bad'}> · {pct}%</b>}
                </span>
              </label>
            );
          })}
        </div>

        <div className="row">
          <label className="field">
            Quantidade
            <select value={count} onChange={(e) => setCount(Number(e.target.value))}>
              {[10, 20, 30, 50].map((v) => <option key={v} value={v}>{v}</option>)}
              <option value={9999}>Todas</option>
            </select>
          </label>
          <div className="field">
            Modo
            <div className="seg">
              <button className={mode === 'treino' ? 'active' : ''} onClick={() => setMode('treino')}>Treino</button>
              <button className={mode === 'simulado' ? 'active' : ''} onClick={() => setMode('simulado')}>Simulado (3 min/q)</button>
            </div>
          </div>
        </div>
        <p className="hint">
          {mode === 'treino'
            ? 'Treino: correção logo após cada resposta e comentários de estudo quando disponíveis.'
            : 'Simulado: cronômetro e correção apenas no final, como na prova.'}
        </p>
        <button className="primary" disabled={!pool.length || (mode === 'simulado' && simulationInProgress)} onClick={() => onStart(shuffle(pool).slice(0, count), mode)}>
          Começar ({Math.min(count, pool.length)} questões)
        </button>
      </section>

      <section className="card side">
        <h2>Atalhos</h2>
        {simulation && (
          <>
            <button className="secondary" onClick={onResume}>
              {simulationInProgress ? 'Retomar simulado' : 'Ver resultado do último simulado'}
            </button>
            {simulationInProgress && (
              <button className="link danger" onClick={() => confirm('Descartar o simulado em andamento?') && onDiscard()}>
                Descartar simulado
              </button>
            )}
          </>
        )}
        <button className="secondary" disabled={!wrong.length} onClick={() => onStart(shuffle(wrong), 'treino')}>
          Refazer as que errei ({wrong.length})
        </button>
        <button className="secondary" disabled={!unseen.length} onClick={() => onStart(shuffle(unseen).slice(0, 20), 'treino')}>
          {unseenCount > 0 ? `${unseenCount} questões inéditas` : 'Questões inéditas'} ({unseen.length} restantes)
        </button>
        <button className="secondary" disabled={!specificCount || simulationInProgress} onClick={() => onStart(shuffle(specificBlock).slice(0, specificCount), 'simulado')}>
          {specificCount ? `Simulado: ${specificCount} específicas (${specificCount * SECONDS_PER_QUESTION / 60} min)` : 'Simulado de específicas'}
        </button>
        <div className="kbd-help">
          <b>Teclado:</b> <kbd>A</kbd>–<kbd>E</kbd> ou <kbd>1</kbd>–<kbd>5</kbd> respondem · <kbd>Enter</kbd> avança · <kbd>←</kbd> <kbd>→</kbd> navegam
        </div>
        <div className="totals">
          {pool.length} questões nos filtros · {pool.length - unseen.length} já respondidas
        </div>
        {Object.keys(stats).length > 0 && (
          <button className="link danger" onClick={() => confirm('Apagar histórico, XP, sequência, metas e revisões das duas abas?') && onReset()}>
            zerar histórico
          </button>
        )}
      </section>
    </main>
  );
}

function Quiz({ session, remaining, setSession, onFinish, recordTrainingAnswer }) {
  const { list, idx, answers, revealed, mode } = session;
  const cur = list[idx];
  const keys = answerKeys(cur);
  const chosen = answers[cur.id];
  const isRevealed = mode === 'treino' && revealed[cur.id];
  const answeredCount = Object.keys(answers).length;

  // Volta ao topo ao trocar de questão (importante no celular)
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [idx]);

  const choose = useCallback((letter) => {
    if (mode === 'treino' && revealed[cur.id]) return;
    const reward = mode === 'treino' && recordTrainingAnswer(cur.id, letter === cur.ans);
    setSession((s) => ({
      ...s,
      ...(reward && { rewards: { ...s.rewards, [cur.id]: reward } }),
      answers: { ...s.answers, [cur.id]: letter },
      revealed: mode === 'treino' ? { ...s.revealed, [cur.id]: true } : s.revealed,
    }));
  }, [mode, revealed, cur, setSession, recordTrainingAnswer]);

  const go = useCallback((delta) => {
    setSession((s) => ({ ...s, idx: Math.min(Math.max(s.idx + delta, 0), s.list.length - 1) }));
  }, [setSession]);

  const next = useCallback(() => {
    if (idx === list.length - 1) onFinish();
    else go(1);
  }, [idx, list.length, onFinish, go]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.target.tagName === 'SELECT' || e.ctrlKey || e.metaKey || e.altKey) return;
      const k = e.key.toUpperCase();
      const numberKey = keys[['1', '2', '3', '4', '5'].indexOf(e.key)];
      if (keys.includes(k)) choose(k);
      else if (numberKey) choose(numberKey);
      else if (e.key === 'Enter' && chosen) next();
      else if (e.key === 'ArrowRight') go(1);
      else if (e.key === 'ArrowLeft') go(-1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [choose, next, go, chosen, keys]);

  return (
    <main className="quiz">
      <div className="quiz-head">
        <span className="badge">{discipline(cur)}</span>
        {cur.block && cur.source === "autoral" && !cur.eixo && <span className="badge">Autoral · Study</span>}
        {cur.eixo && <span className="badge">Autoral · Study · Bateria {cur.lote ?? 1}</span>}
        {isOfficial(cur) && <span className="badge official">{cur.collection === 'cgu' ? cur.ref : `${cur.ref.match(/^FGV \d+/)[0]} · ${cadernos(cur)[0]}`}</span>}
        <span className="progress-text">Questão {idx + 1} de {list.length}</span>
        {mode === 'simulado' && (
          <span className={`timer ${remaining < 300 ? 'low' : ''}`}>⏱ {fmtTime(remaining)}</span>
        )}
      </div>
      <div className="bar"><div style={{ width: `${(100 * answeredCount) / list.length}%` }} /></div>

      <article className="card question">
        <QuestionBody qq={cur} />
        <ol className="opts">
          {cur.opts.map((text, i) => {
            const L = keys[i];
            let cls = 'opt';
            if (chosen === L) cls += ' chosen';
            if (isRevealed) {
              if (L === cur.ans) cls += ' correct';
              else if (L === chosen) cls += ' wrong';
            }
            return (
              <li key={L}>
                <button className={cls} onClick={() => choose(L)} disabled={isRevealed}>
                  <span className="letter">{L}</span>
                  <span className="opt-text"><Inline text={text} /></span>
                </button>
              </li>
            );
          })}
        </ol>

        {isRevealed && (
          <div className={`feedback ${chosen === cur.ans ? 'ok' : 'ko'}`}>
            <strong>{chosen === cur.ans ? 'Correto!' : `Resposta incorreta. Gabarito: ${cur.format === 'certo-errado' ? cur.opts[keys.indexOf(cur.ans)] : cur.ans}`}</strong>
            <Reward reward={session.rewards?.[cur.id]} />
            <AnswerNotes question={cur} />
          </div>
        )}
      </article>

      <div className="nav">
        <button className="secondary" onClick={() => go(-1)} disabled={idx === 0}>← Anterior</button>
        {mode === 'simulado' && (
          <button className="ghost" onClick={() => confirm(`Entregar com ${answeredCount}/${list.length} respondidas?`) && onFinish()}>
            Entregar simulado
          </button>
        )}
        <button className="primary" onClick={next} disabled={mode === 'treino' && !chosen}>
          {idx === list.length - 1 ? 'Finalizar' : 'Próxima →'}
        </button>
      </div>

      {mode === 'simulado' && (
        <div className="grid">
          {list.map((qq, i) => (
            <button
              key={qq.id}
              className={`cell ${answers[qq.id] ? 'done' : ''} ${i === idx ? 'here' : ''}`}
              onClick={() => setSession((s) => ({ ...s, idx: i }))}
            >
              {i + 1}
            </button>
          ))}
        </div>
      )}
    </main>
  );
}

function Result({ session, onRestart }) {
  const { list, answers, mode } = session;
  const earned = Object.values(session.rewards ?? {}).reduce((sum, r) => sum + r.xp, 0);
  const certoErrado = list[0].format === 'certo-errado';
  const autoralCgu = Boolean(list[0].eixo && !list[0].block);
  const full=list.length===170 && list.every(q=>q.block);
  const audit=full && score(list,answers);

  const results = list.map((qq) => ({ qq, given: answers[qq.id], ok: answers[qq.id] === qq.ans }));
  const correct = results.filter((r) => r.ok).length;
  const pct = Math.round((100 * correct) / list.length);

  // Pontuação no formato da prova: específicas valem 2,5, gerais valem 1
  const pts = results.reduce((s, r) => s + (r.ok ? (SPECIFIC.has(r.qq.disc) ? 2.5 : 1) : 0), 0);
  const maxPts = results.reduce((s, r) => s + (SPECIFIC.has(r.qq.disc) ? 2.5 : 1), 0);

  const byDisc = {};
  for (const r of results) {
    const d = (byDisc[discipline(r.qq)] ||= { ok: 0, total: 0 });
    if (r.qq.block) d.net=(d.net??0)+(r.given?(r.ok?1:-1)*r.qq.weight:0);
    d.total++;
    if (r.ok) d.ok++;
  }
  const wrong = results.filter((r) => r.given && !r.ok);
  const blanks = results.filter((r) => !r.given).length;
  const review = mode === 'simulado' ? results : wrong;

  return (
    <main className="result">
      <section className="card score">
        <div className={`big ${pct >= 70 ? 'good' : pct >= 50 ? 'mid' : 'bad'}`}>{pct}%</div>
        <div>
          <p><b>{correct}</b> de {list.length} corretas{mode === 'simulado' && ` · ${blanks} em branco`}</p>
          {mode === 'treino' ? <p className="quiz-xp">+{earned} XP neste treino</p> :
            session.reward?.xp > 0 && <Reward reward={session.reward} />}
          {session.finished === 'prazo' && <p className="muted">Simulado encerrado pelo prazo.</p>}
          {full ? <div><p>P1 {audit.P1}/40 (mín. 8) · P2 {audit.P2}/40 (mín. 12) · P3 {audit.P3}/180 (mín. 54)</p>
            <strong>{audit.total}/260 (mín. 78) · {audit.pass?'Mínimos atingidos':'Abaixo dos mínimos'}</strong></div> : certoErrado
            ? <p className="muted">Saldo líquido: {results.reduce((s,r)=>s+(r.given?(r.ok?1:-1)*(r.qq.weight??2):0),0)} / {list.reduce((s,q)=>s+(q.weight??2),0)} pontos</p>
            : list[0].collection !== 'cgu' && <p className="muted">Pontos com peso da prova: {pts.toLocaleString('pt-BR')} / {maxPts.toLocaleString('pt-BR')} ({Math.round((100 * pts) / maxPts)}%) · Corte do edital: 50% (57,5/115)</p>}
        </div>
        <div className="actions">
          {wrong.length > 0 && (
            <button className="primary" onClick={() => onRestart(shuffle(wrong.map((r) => r.qq)), 'treino')}>
              Refazer as {wrong.length} erradas
            </button>
          )}
          <button className="secondary" onClick={() => onRestart(full ? list : shuffle(list), mode)}>Repetir bloco</button>
        </div>
      </section>

      <section className="card">
        <h2>{autoralCgu ? 'Por eixo do edital · Treino autoral' : 'Por disciplina'}</h2>
        <div className="bydisc">
          {Object.entries(byDisc).map(([k, d]) => {
            const p = Math.round((100 * d.ok) / d.total);
            return (
              <div key={k} className="bd-row">
                <span>{k}{d.net!=null && <small> · saldo {d.net}</small>}</span>
                <div className="bar small"><div className={p >= 70 ? 'good' : p >= 50 ? 'mid' : 'bad'} style={{ width: `${p}%` }} /></div>
                <span className="num">{d.ok}/{d.total}</span>
              </div>
            );
          })}
        </div>
      </section>

      {review.length > 0 && (
        <section className="card">
          <h2>{mode === 'simulado' ? 'Revisão do simulado' : 'Revisão das erradas'}</h2>
          {review.map(({ qq, given, ok }) => (
            <details key={qq.id} className="review">
              <summary>
                <span className="badge small">{discipline(qq)}</span> {plainText(qq.q).slice(0, 160)}
                {plainText(qq.q).length > 160 && '…'}
              </summary>
              <QuestionBody qq={qq} />
              <p>
                Sua resposta: <b className={ok ? 'good' : given ? 'bad' : 'muted'}>{given ? <>{given}) <Inline text={qq.opts[answerKeys(qq).indexOf(given)]} /></> : 'em branco'}</b>
              </p>
              <p>Gabarito: <b className="good">{qq.ans}) <Inline text={qq.opts[answerKeys(qq).indexOf(qq.ans)]} /></b></p>
              <AnswerNotes question={qq} />
            </details>
          ))}
        </section>
      )}
    </main>
  );
}
