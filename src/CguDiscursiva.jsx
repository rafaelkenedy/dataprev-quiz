import React, { useState } from 'react';
import { additionalCases, tcuRubric } from './cgu-discursivas.js';
import { modelAnswers } from './cgu-respostas-modelo.js';
import { thematicCases } from './cgu-temas-discursiva.js';
import CguTimed from './CguTimed.jsx';
import { complementares } from './cgu-complementares.js';
import { desafios } from './cgu-desafios.js';
import { Reward } from './Journey.jsx';
import { PesquisaDiscursiva, Autoavaliacao } from './CguPesquisaDiscursiva.jsx';

const STORAGE_PREFIX = 'study-cgu-discursiva-v1:';
const MODEL_CHARACTERS_PER_LINE = 60;

const cases = [
  ...desafios,
  ...complementares,
  ...thematicCases,
  {
    id: 'tcu26-scrum',
    title: 'Scrum, TDD e DDD',
    group: 'Desenvolvimento e arquitetura',
    source: 'TCU 2026 · Auditoria de TI · Questão 3',
    rubric: tcuRubric + '#page=5',
    summary: 'Um órgão público contrata uma equipe para desenvolver um sistema. Durante a auditoria, verifica-se que o Product Owner se ocupa de remover impedimentos técnicos, enquanto o Scrum Master decide a prioridade do backlog. A equipe diz praticar TDD, mas só escreve os testes depois de implementar o código. A validação se concentra nas telas, com pouca atenção ao modelo e às regras de negócio.',
    prompts: [
      'Avalie a distribuição de responsabilidades no Scrum e indique a atribuição de cada papel.',
      'Avalie se a prática relatada corresponde a TDD e explique como o DDD ajudaria a auditoria a verificar se o sistema atende às regras de negócio.',
    ],
    criteria: [
      'Identifiquei a inversão de papéis e expliquei que o Product Owner responde pelo valor do produto e pela gestão do backlog.',
      'Expliquei o papel do Scrum Master na facilitação do Scrum e na remoção de impedimentos.',
      'Comparei a prática da equipe com o ciclo TDD: escrever um teste que falha, implementar o necessário para passar e refatorar.',
      'Relacionei a modelagem de domínio e a linguagem compartilhada entre as equipes à verificação das regras de negócio.',
    ],
  },
  {
    id: 'tcu26-mlops',
    title: 'Segurança em um pipeline de IA',
    group: 'Segurança e operação',
    source: 'TCU 2026 · Auditoria de TI · Questão 2',
    rubric: tcuRubric + '#page=3',
    summary: 'Um órgão usa IA generativa para consultar documentos internos na nuvem. Uma auditoria verifica que o serviço de inferência consegue ler arquivos fora do escopo previsto, que versões do modelo chegam à produção sem revisão de segurança e que os registros mostram acessos fora do comportamento esperado. Parte dos documentos sensíveis está sem classificação.',
    prompts: [
      'Identifique pelo menos duas falhas e explique como cada uma afeta a confidencialidade dos documentos.',
      'Proponha pelo menos duas medidas para corrigir o fluxo de implantação ou a operação do modelo. Relacione cada medida à falha que pretende reduzir.',
    ],
    criteria: [
      'Descrevi pelo menos duas falhas concretas do cenário e liguei cada uma ao risco de exposição dos documentos.',
      'Propus pelo menos duas medidas tecnicamente coerentes, como restringir permissões por serviço e verificar a segurança antes de promover uma versão.',
      'Mostrei como cada controle reduz a exposição no cenário, com medidas verificáveis e relacionadas ao funcionamento do pipeline.',
    ],
  },
  ...additionalCases,
];
const groups = [...new Set(cases.map(({ group }) => group))];

function readDraft(key) {
  try {
    return localStorage.getItem(key) ?? '';
  } catch {
    return '';
  }
}

function Exercise({ exercise, reviewEssay }) {
  const [reward, setReward] = useState(null);
  const key = STORAGE_PREFIX + exercise.id;
  const [draft, setDraft] = useState(() => readDraft(key));
  const [reviewing, setReviewing] = useState(false);
  const [storageError, setStorageError] = useState(false);
  const maxLines = exercise.maxLines ?? 60;
  const lines = draft ? draft.split('\n').length : 0;
  const tooLong = lines > maxLines;
  const canReview = Boolean(draft.trim()) && !tooLong;
  const modelAnswer = exercise.resposta ?? modelAnswers[exercise.id];
  const modelLines = modelAnswer.reduce(
    (total, paragraph) => total + Math.ceil(paragraph.length / MODEL_CHARACTERS_PER_LINE),
    0,
  );
  const origin = exercise.rubric
    ? [exercise.source, exercise.booklet ? 'Adaptação para treino' : 'Adaptação baseada no padrão de resposta']
    : ['Simulado autoral', 'Pontuação sugerida para treino'];

  function updateDraft(event) {
    const value = event.target.value;
    setReward(null);
    setDraft(value);
    try {
      localStorage.setItem(key, value);
      setStorageError(false);
    } catch {
      setStorageError(true);
    }
  }

  return (
    <>
      {!exercise.grade && <p className="muted">
        {origin[0]} · {exercise.kind ?? 'Situação-problema'} · {origin[1]}
      </p>}
      {exercise.booklet && <a href={exercise.booklet} target="_blank" rel="noreferrer">Abrir enunciado original</a>}
      {exercise.grade && <div className="p4-ficha">
        <h3>{exercise.title}</h3>
        <p>Desafio autoral · Até 60 linhas · 70 pontos</p>
        <p>{exercise.mapa}</p>
        <p className="muted">O Study sugere 66 pontos nos quesitos e 4 para apresentação e estrutura.</p>
      </div>}
      <p>{exercise.summary}</p>
      {!exercise.rubric && <p>Considerando a situação apresentada, redija um texto dissertativo que atenda aos itens a seguir.</p>}
      <ol>
        {exercise.prompts.map((prompt) => {
          if (typeof prompt === 'string') return <li key={prompt}>{prompt}</li>;
          return (
            <li key={prompt.text}>
              {prompt.text} <strong>({prompt.points} pontos)</strong>
            </li>
          );
        })}
      </ol>
      <label className="field">
        Sua resposta
        <textarea rows={12} value={draft} onChange={updateDraft}
          aria-describedby="cgu-discursiva-lines" aria-invalid={tooLong} />
      </label>
      <p id="cgu-discursiva-lines" className={tooLong ? 'bad' : 'muted'}>
        {lines}/{maxLines} linhas. O contador usa as quebras inseridas com Enter.
        {exercise.originalLines && ` A prova original permitia até ${exercise.originalLines} linhas. O treino usa o limite da situação-problema da CGU.`}
        {tooLong && ' Reduza o texto para abrir a revisão.'}
      </p>
      {storageError && <p role="alert">O rascunho está na tela, mas o navegador não conseguiu salvá-lo.</p>}
      <button type="button" className="secondary" disabled={!reviewing && !canReview}
        aria-expanded={reviewing} aria-controls="cgu-discursiva-review" onClick={() => setReviewing(!reviewing)}>
        {reviewing ? 'Ocultar critérios' : 'Revisar minha resposta'}
      </button>
      <div id="cgu-discursiva-review" hidden={!reviewing}>
        {exercise.grade ? <Autoavaliacao grade={exercise.grade} armadilha={exercise.armadilha} /> : <fieldset>
          <legend>Conferência da resposta</legend>
          {exercise.criteria.map((criterion) => (
            <label key={criterion}><input type="checkbox" /> {criterion}</label>
          ))}
        </fieldset>}
        <button type="button" className="secondary" disabled={!canReview || !!reward}
          onClick={() => setReward(reviewEssay(exercise.id))}>Concluí a revisão da resposta</button>
        <Reward reward={reward} />
        {exercise.rubric && (
          <a href={exercise.rubric} target="_blank" rel="noreferrer">
            {exercise.preliminary ? 'Ver padrão preliminar do Cebraspe' : 'Ver padrão definitivo do Cebraspe'}
          </a>
        )}
        {exercise.references && (
          <>
            <h3>{exercise.rubric ? 'Resoluções comentadas' : 'Referências de estudo'}</h3>
            <ul>
              {exercise.references.map(({ label, url, detail }) => (
                <li key={url}>
                  {detail && `${detail} `}
                  <a href={url} target="_blank" rel="noreferrer">{label}</a>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
      <details className="cgu-resposta-modelo">
        <summary>Resposta-modelo · cerca de {modelLines} linhas</summary>
        <p className="muted">Exemplo autoral para prática rápida. A estimativa usa {MODEL_CHARACTERS_PER_LINE} caracteres por linha e varia com a letra e o espaço da folha.</p>
        {modelAnswer.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
        {exercise.grade && <p><strong>Ponto de atenção.</strong> {exercise.armadilha}</p>}
      </details>
    </>
  );
}

export default function CguDiscursiva({ reviewEssay }) {
  const [caseId, setCaseId] = useState(cases[0].id);
  const exercise = cases.find(({ id }) => id === caseId);
  return (
    <section className="card cgu-discursiva" aria-labelledby="cgu-situacao-problema">
      <h2 id="cgu-situacao-problema">Treino de situação-problema</h2>
      <p>{desafios.length} desafios técnicos e {complementares.length} novos desafios complementares com resposta-modelo e autoavaliação. Escreva para revisar pelos critérios ou abra a resposta diretamente para uma leitura rápida.</p>
      <CguTimed cases={cases} />
      <PesquisaDiscursiva />
      <details>
        <summary>Método de rascunho de um aprovado da CGU</summary>
        <p>Pedro Henrique Ton Tiussi ficou em 1º lugar em Auditor de TI (DF) na CGU 2022, organizada pela FGV. A nota oficial da discursiva foi de <strong>54,50 pontos</strong> (36 na dissertação e 18,50 na questão).</p>
        <p>Ele montava um roteiro com os pontos que responderia a cada comando e depois comparava com o comentário do professor. Na prova, anotou só os tópicos e ensaiou mentalmente as ligações entre eles antes de escrever a versão definitiva.</p>
        <ul>
          <li><a href="https://concursos.estrategia.com/portal/depoimento/concurso-cgu-aprovado-pedro-henrique-ton-tiussi/" target="_blank" rel="noreferrer">Entrevista ao Estratégia Concursos</a></li>
          <li><a href="https://conhecimento.fgv.br/sites/default/files/concursos/206_cgu_-_resultado_definitivo_prova_discursiva_2022-06-08.pdf#page=31" target="_blank" rel="noreferrer">Resultado definitivo da discursiva na FGV</a></li>
        </ul>
      </details>
      <label className="field">
        <span id="cgu-discursiva-caso">Caso</span>
        <select aria-labelledby="cgu-discursiva-caso" value={caseId} onChange={(event) => setCaseId(event.target.value)}>
          {groups.map((group) => (
            <optgroup key={group} label={group}>
              {cases.filter((exercise) => exercise.group === group).map(({ id, title }) => (
                <option key={id} value={id}>{title}</option>
              ))}
            </optgroup>
          ))}
        </select>
      </label>
      <Exercise key={caseId} exercise={exercise} reviewEssay={reviewEssay} />
    </section>
  );
}
