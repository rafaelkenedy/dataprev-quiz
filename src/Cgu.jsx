import React, { useState } from 'react';
import exams from './provas-cgu.json';
import { shuffle } from './session.js';
import { lotes, eixos, selecionarAutorais } from './cgu-autorais.js';
import CguFull from './CguFull.jsx';
import CguDiscursiva from './CguDiscursiva.jsx';

const cgu2026 = 'https://www.cebraspe.org.br/concursos/cgu_26_affc';
const blocks = ['Específicos', 'Básicos', 'Complementares'];

const materiais = [
  {
    name: 'CGU 2022',
    role: 'Auditor Federal de Finanças e Controle · Tecnologia da Informação',
    summary: 'FGV · Prova anterior da CGU, aplicada em 20/03/2022. Cadernos Tipo 1, com questões de múltipla escolha.',
    links: [
      ['Manhã · básicos e discursiva', 'https://conhecimento.fgv.br/sites/default/files/concursos/cgu_2021_auditor_federal_de_financas_e_controleaffc_tipo_1_manha.pdf'],
      ['Tarde · caderno de TI', 'https://conhecimento.fgv.br/sites/default/files/concursos/cgu_2021_auditor_federal_de_financas_e_controle_-_area_tecnologia_da_informacaoaffc-ti_tipo_1_tarde.pdf'],
      ['Gabarito definitivo retificado', 'https://conhecimento.fgv.br/sites/default/files/concursos/cgu2021_gabarito_definitivo_retificado_20.04.2022.pdf'],
      ['Página da FGV', 'https://conhecimento.fgv.br/concursos/concursocgu21'],
    ],
  },
  {
    name: 'TCU 2026',
    role: 'Auditor Federal de Controle Externo · Auditoria de Tecnologia da Informação',
    summary: 'Cebraspe · Aplicada em 22/02/2026. A objetiva reúne 200 itens de certo ou errado. O caderno está disponível em cópia no Qconcursos.',
    links: [
      ['Caderno objetivo', 'https://arquivos.qconcursos.com/prova/arquivo_prova/146630/cespe-cebraspe-2026-tcu-auditor-federal-de-controle-externo-area-de-controle-externo-orientacao-auditoria-de-tecnologia-da-informacao-prova.pdf'],
      ['Gabarito definitivo de básicos', 'https://cdn.cebraspe.org.br/concursos/TCU_25_AUFC/arquivos/FC2383E92E294F91C8C350498AC15C7A00B7B145773F86084285F93A425AC852.pdf'],
      ['Gabarito definitivo de específicos', 'https://cdn.cebraspe.org.br/concursos/TCU_25_AUFC/arquivos/D599023DB31F3467DB9CC03BE3D58BFE91CD7351624DDF045C0FDB71B3569A51.pdf'],
      ['Página do Cebraspe', 'https://www.cebraspe.org.br/concursos/tcu_25_aufc'],
    ],
  },
  {
    name: 'TCE-RS 2025',
    role: 'Auditor de Controle Externo · Tecnologia da Informação',
    summary: 'Cebraspe · Aplicada em 19/10/2025. O caderno de TI inclui itens de certo ou errado sobre Java, Hibernate e estruturas de dados.',
    links: [
      ['Caderno de conhecimentos gerais', 'https://cdn.cebraspe.org.br/concursos/tce_rs_25/arquivos/A07A9AB36794D46172971974AB0E10DD59F725E5E98C1B038920626F1434115E.pdf'],
      ['Gabarito definitivo de gerais', 'https://cdn.cebraspe.org.br/concursos/TCE_RS_25/arquivos/ED939BAF5B74F70525E21D4DA001CD500810EF5A5D2FC68B75B1935797F5D7D7.pdf'],
      ['Caderno de TI', 'https://cdn.cebraspe.org.br/concursos/tce_rs_25/arquivos/DE7B045AFABB3135BF40C9921A2CAF11683F92EA6C9177DE24BEE3C028563F86.pdf'],
      ['Gabarito definitivo de TI', 'https://cdn.cebraspe.org.br/concursos/tce_rs_25/arquivos/8A75D46D7873A4767936A670A6468C132E6E8EE2B8CF2A5AD2D7615EDD29F7D9.pdf'],
      ['Padrão definitivo da discursiva', 'https://cdn.cebraspe.org.br/concursos/tce_rs_25/arquivos/248965FA539108F622B4408875D19534A21A101C9B39AB6527B384C57B77E602.pdf'],
    ],
  },
];

function Links({ items }) {
  return (
    <ul className="cgu-links">
      {items.map(([label, url]) => (
        <li key={url}><a href={url} target="_blank" rel="noreferrer">{label}</a></li>
      ))}
    </ul>
  );
}

function TreinoAutoral({ onStart, stats, simulation, onResume }) {
  const [lote, setLote] = useState('v2');
  const [eixo, setEixo] = useState('todos');
  const autorais = lotes[lote];
  const { questions, wrong, unseen } = selecionarAutorais(eixo, stats, lote);
  const running = simulation && !simulation.finished;
  const saved = simulation?.list[0]?.eixo;
  const done = questions.length - unseen.length;
  return (
    <section className="card cgu-autoral" aria-labelledby="cgu-autoral">
      <h2 id="cgu-autoral">Treino autoral · P3 de TI</h2>
      <p>Questões de certo ou errado criadas pelo Study com base no edital do cargo 4. Cada resposta inclui uma explicação e o subitem do edital.</p>
      <label className="field">
        Bateria
        <select value={lote} onChange={event => setLote(event.target.value)}>
          <option value="v2">Bateria 2 · Nova ({lotes.v2.length})</option>
          <option value="v1">Bateria 1 · Anterior ({lotes.v1.length})</option>
          <option value="revisao">Revisão · Subitens novos ({lotes.revisao.length})</option>
        </select>
      </label>
      {lote === 'revisao' && <p className="muted">Recorte da bateria 2 com os subitens ausentes da primeira. As respostas também contam na bateria 2.</p>}
      <label className="field">
        Eixo do edital
        <select value={eixo} onChange={(event) => setEixo(event.target.value)}>
          <option value="todos">Todos os eixos ({autorais.length})</option>
          {Object.entries(eixos).map(([id, name]) => (
            <option key={id} value={id}>{name} ({autorais.filter(q => q.eixo === id).length})</option>
          ))}
        </select>
      </label>
      <p className="muted" aria-live="polite">{done} de {questions.length} respondidas · {done - wrong.length} acertos na última tentativa</p>
      <div className="bar"><div style={{ width: `${100 * done / questions.length}%` }} /></div>
      <div className="actions">
        <button className="primary" onClick={() => onStart(shuffle(questions), 'treino')}>Treinar ({questions.length})</button>
        {questions.length > 10 && <button className="secondary" onClick={() => onStart(shuffle(questions).slice(0, 10), 'treino')}>Treino rápido (10)</button>}
        <button className="secondary" disabled={!unseen.length} onClick={() => onStart(shuffle(unseen), 'treino')}>Inéditas ({unseen.length})</button>
        <button className="secondary" disabled={!wrong.length} onClick={() => onStart(shuffle(wrong), 'treino')}>Refazer erros ({wrong.length})</button>
        <button className="secondary" disabled={Boolean(running)} onClick={() => onStart(shuffle(questions), 'simulado')}>Simulado ({questions.length})</button>
        {saved && <button className="secondary" onClick={onResume}>
          {running ? 'Retomar simulado autoral' : 'Ver resultado autoral'}
        </button>}
      </div>
      {saved && <p className="muted">Simulado salvo · Bateria {simulation.list[0].lote ?? 1} · {simulation.list.length} itens</p>}
      <p className="muted">Simulado com tempo proporcional aos itens selecionados. Acerto +2, erro −2 e em branco 0. Correção ao entregar.</p>
    </section>
  );
}

export default function Cgu({ onStart, stats, simulation, onResume, reviewEssay, game }) {
  const [examId, setExamId] = useState(exams[0].id);
  const exam = exams.find((entry) => entry.id === examId);
  const { questions } = exam;
  const wrong = questions.filter((question) => stats[question.id]?.last === false);
  const unseen = questions.filter((question) => !stats[question.id]);
  const runningSimulation = simulation && !simulation.finished;
  const savedCguSimulation = simulation?.list[0]?.collection === 'cgu';
  return (
    <main className="cgu" aria-labelledby="cgu-title">
      <section className="card cgu-intro">
        <h1 id="cgu-title">CGU 2026 · Desenvolvimento de Sistemas</h1>
        <p className="muted">Auditor Federal de Finanças e Controle · Cargo 4 · Cebraspe</p>
        <p>Prova marcada para 13/12/2026, com 170 itens de certo ou errado e duas questões discursivas.</p>
        <a href="#cgu-situacao-problema">Ir ao treino de situação-problema · P4</a>
        <Links items={[
          ['Edital atualizado', 'https://cdn.cebraspe.org.br/concursos/CGU_26_AFFC/arquivos/41192B02866ED9B1554EDD62CD891996C8B532B2F5F37C8EC30B391371C7F8BF.pdf'],
          ['Horários e instruções', 'https://cdn.cebraspe.org.br/concursos/CGU_26_AFFC/arquivos/8F5DACF3155199D4EF02DD128723D764F9A3CD68C561832A14AEE524827B27CF.pdf'],
          ['Página do concurso e local de prova', cgu2026],
        ]} />
      </section>
      <CguFull {...{onStart, stats, game, simulation}} />
      <TreinoAutoral {...{ onStart, stats, simulation, onResume }} />
      <section className="card" aria-labelledby="cgu-treino">
        <h2 id="cgu-treino">Questões das provas</h2>
        <label className="field">
          Caderno
          <select value={examId} onChange={(event) => setExamId(event.target.value)}>
            {blocks.map((block) => (
              <optgroup key={block} label={block}>
                {exams.filter((entry) => entry.block === block).map(({ id, name }) => (
                  <option key={id} value={id}>{name}</option>
                ))}
              </optgroup>
            ))}
          </select>
        </label>
        <p>{questions.length} questões com gabarito definitivo e comentários de estudo do Study.</p>
        <p className="muted">No treino, a explicação aparece após a resposta. No simulado, abra cada questão na revisão após a entrega.</p>
        <div className="actions">
          <button className="primary" onClick={() => onStart(questions, 'treino')}>Começar treino</button>
          <button className="secondary" disabled={!unseen.length} onClick={() => onStart(shuffle(unseen), 'treino')}>
            Inéditas ({unseen.length})
          </button>
          <button className="secondary" disabled={!wrong.length} onClick={() => onStart(shuffle(wrong), 'treino')}>
            Refazer erros ({wrong.length})
          </button>
          <button className="secondary" disabled={Boolean(runningSimulation)} onClick={() => onStart(questions, 'simulado')}>
            Simulado
          </button>
          {!simulation?.list[0]?.eixo && (runningSimulation || savedCguSimulation) && (
            <button className="secondary" onClick={onResume}>
              {runningSimulation ? 'Retomar simulado em andamento' : 'Ver último resultado CGU'}
            </button>
          )}
        </div>
        {questions[0].format === 'certo-errado' && (
          <p className="muted">O simulado usa a pontuação de específicos da CGU 2026: +2 por acerto, −2 por erro e zero em branco.</p>
        )}
      </section>
      <CguDiscursiva reviewEssay={reviewEssay} />
      <section className="card" aria-labelledby="cgu-discursiva">
        <h2 id="cgu-discursiva">Discursiva técnica · PCDF 2025</h2>
        <p>Pratique a questão real de DevOps sobre o modelo CALMS. Use o padrão de resposta definitivo da banca para comparar sua resposta.</p>
        <Links items={[
          ['Enunciado da discursiva', 'https://arquivos.qconcursos.com/prova/arquivo_prova/126074/cespe-cebraspe-2025-pc-df-gestor-de-apoio-as-atividades-policiais-civis-especialidade-analista-de-informatica-desenvolvimento-de-sistemas-discursiva-prova.pdf'],
          ['Padrão definitivo do Cebraspe', 'https://cdn.cebraspe.org.br/concursos/pc_df_24_adm/arquivos/PADR%C3%83O%20DEFINITIVO%20DE%20RESPOSTA%20-%20PROVA%20DISCURSIVA_CARGO_2_INFORM%C3%81TICA_%20DESENVOLVIMENTO%20DE%20SISTEMAS.pdf'],
          ['Resolução comentada · Darlan Venturelli (Gran)', 'https://blog.grancursosonline.com.br/comentando-a-prova-discursiva-para-a-pcdf/'],
        ]} />
      </section>
      <section aria-labelledby="cgu-provas">
        <h2 id="cgu-provas">Provas anteriores</h2>
        <div className="cgu-provas">
          {materiais.map(({ name, role, summary, links }) => (
            <article className="card" key={name}>
              <h3>{name}</h3>
              <p><strong>{role}</strong></p>
              <p className="muted">{summary}</p>
              <Links items={links} />
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
