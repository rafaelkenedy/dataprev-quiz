import React, { useState } from 'react';
import { amostra, concretos, editalP4, gerais } from './cgu-pesquisa-discursiva.js';
import { pontuar } from './cgu-desafios.js';

const fmt = n => n.toLocaleString('pt-BR', {minimumFractionDigits: 2, maximumFractionDigits: 2});
const taxa = (n, total) => (100 * n / total).toLocaleString('pt-BR', {maximumFractionDigits: 1}) + '%';
const temas = Object.keys(gerais.porTema).sort((a,b) => (concretos.porTema[b] ?? 0) - (concretos.porTema[a] ?? 0)
  || gerais.porTema[b] - gerais.porTema[a]);

export function PesquisaDiscursiva() {
  const [filtro, setFiltro] = useState('todos');
  return <details className="p4-pesquisa">
    <summary>Pesquisa Cebraspe · {gerais.textos} textos e {gerais.quesitos} quesitos</summary>
    <p>A pesquisa abrange 10 concursos de nível superior em TI na janela de 12/12/2024 a 12/12/2026.
      A seleção prioriza desenvolvimento, dados, serviços e fiscalização de TI. Cada texto recebe um tema principal
      e conta uma vez, inclusive quando o mesmo concurso teve várias questões.</p>
    <p><strong>Oito casos aplicados</strong> exigem uma decisão, um diagnóstico ou um modelo para fatos concretos.
      Os demais são dez textos de discussão temática e três peças técnicas. A classificação é do Study.</p>
    <div className="table-wrap"><table>
      <caption>Incidência por tema principal</caption>
      <thead><tr><th>Tema</th><th>Textos ({gerais.textos})</th><th>Casos ({concretos.textos})</th></tr></thead>
      <tbody>{temas.map(tema => {
        const n = gerais.porTema[tema], c = concretos.porTema[tema] ?? 0;
        return <tr key={tema}><th>{tema === 'Operação' ? 'Operação e segurança' : tema}</th>
          <td>{n} · {taxa(n, gerais.textos)}</td><td>{c} · {taxa(c, concretos.textos)}</td></tr>;
      })}</tbody>
    </table></div>
    <p>Dados e operação somam 6 dos 8 casos. Mesmo retirando o TCE-MA, cujo padrão é preliminar,
      esses dois grupos reúnem 5 dos 7 casos restantes. As três peças tratam de contratação.
      Sem elas, a incidência de contratação cai de 5 em 21 para 2 em 18.</p>
    <p><strong>Concentração.</strong> Um dos cinco grupos, mesmo entre os líderes, reúne só 23,8% dos textos.
      É preciso somar quatro grupos para ultrapassar 80% (19/21). O TCU, o TCE-MS e o TCE-MA concentram
      10 dos 21 textos. Esta amostra intencional não estima probabilidades para a CGU.</p>
    <h3>O que diferenciou as respostas</h3>
    <p>Nos casos, a mediana foi de três quesitos. Dois textos tiveram dois, quatro tiveram três e dois tiveram quatro.
      Dos {concretos.quesitos} quesitos, {concretos.niveis[2]} usaram escala de 0 a 2,
      {' '}{concretos.niveis[3]} de 0 a 3 e {concretos.niveis[4]} de 0 a 4. Todos admitem crédito parcial.
      Os desafios usam um elemento de revisão por nível acima de zero. Essa adaptação didática não reproduz os pesos da banca.</p>
    <ul>
      <li><strong>TCU, questão 2.</strong> Relacione cada medida à falha e ao efeito sobre o sigilo. Enumerar ferramentas deixa essa relação implícita.</li>
      <li><strong>Infra S.A., questão 2.</strong> Mostre a consequência operacional e a financeira. Duas consequências financeiras deixam uma dimensão sem resposta.</li>
      <li><strong>TCE-MS, questão 3.</strong> Use um fato do cenário para explicar cada prática. Uma definição genérica recebe menos crédito.</li>
    </ul>
    <h3>Prioridade para a CGU</h3>
    <p>Se houver tempo para dois treinos, comece pelos desafios 01 e 02, um de cada grupo mais frequente.
      Depois, faça 04 e 05 para trabalhar engenharia e contratação. Complete com 03, 06, 07 e 08 para praticar cálculos, integração e modelagem.</p>
    <p>Vue, OAuth e Spring Batch constam do <a href={editalP4.replace('#page=34', '#page=55')} target="_blank" rel="noreferrer">programa do cargo 4</a> e não foram temas centrais destes textos.
      A ausência nesta seleção não justifica descartá-los. Os desafios combinam o programa da CGU com a estrutura dos casos.</p>
    <details>
      <summary>Consultar amostra e espelhos por prova</summary>
      <label className="field">Tipo de texto
        <select value={filtro} onChange={e => setFiltro(e.target.value)}>
          <option value="todos">Todos (21)</option><option value="caso">Casos (8)</option>
          <option value="tema">Discussões temáticas (10)</option><option value="peça">Peças (3)</option>
        </select>
      </label>
      <p className="muted">Cada número indica o conceito máximo de um quesito, na ordem do espelho. Na área 1 do Banrisul, as subdivisões com escala própria contam separadamente. Os três padrões do TCE-MA são preliminares.</p>
      <ol>{amostra.filter(x => filtro === 'todos' || x.tipo === filtro).map(x =>
        <li key={x.prova}><a href={x.url} target="_blank" rel="noreferrer">{x.prova}</a> · {x.data} · {x.tipo}
          <br />{x.foco} · {x.conceitos.join(' / ')}{x.preliminar && ' · preliminar'}</li>)}</ol>
    </details>
    <p><a href={editalP4} target="_blank" rel="noreferrer">Edital CGU · itens 9.1 e 9.7.6</a> · A situação-problema vale até 70 pontos em até 60 linhas.
      A questão de conhecimentos complementares vale 30 pontos em até 30 linhas. A nota mínima de 50 se aplica à soma das duas.</p>
  </details>;
}

export function Autoavaliacao({ grade, armadilha }) {
  const [marcados, setMarcados] = useState(new Set());
  const [linhas, setLinhas] = useState('');
  const [erros, setErros] = useState('');
  const { parcelas, conteudo, nota } = pontuar(grade, marcados, erros === '' ? NaN : Number(erros), Number(linhas));
  function marcar(chave) {
    const novo = new Set(marcados);
    if (novo.has(chave)) novo.delete(chave);
    else novo.add(chave);
    setMarcados(novo);
  }
  return <div className="p4-nota">
    <p><strong>Ponto de atenção.</strong> {armadilha}</p>
    <p>Marque só os elementos que você desenvolveu. A divisão de pontos é didática, com parcelas iguais dentro de cada quesito. A avaliação é sua.</p>
    {grade.map(({ label, points, checks }, i) =>
      <fieldset key={label}>
        <legend>{label} · {fmt(parcelas[i])} de {points}</legend>
        {checks.map((check, j) => {
          const chave = i + '-' + j;
          return <label key={chave}><input type="checkbox" checked={marcados.has(chave)} onChange={() => marcar(chave)} /> {check}</label>;
        })}
      </fieldset>)}
    <p><strong>Conteúdo estimado · {fmt(conteudo)} / 70</strong></p>
    <div className="p4-campos">
      <label className="field">Linhas na folha (1 a 60)
        <input type="number" min="1" max="60" step="1" value={linhas} onChange={e => setLinhas(e.target.value)} /></label>
      <label className="field">Erros de português
        <input type="number" min="0" step="1" value={erros} onChange={e => setErros(e.target.value)} /></label>
    </div>
    <p aria-live="polite">{nota === null ? 'Preencha os dois campos com números inteiros válidos para simular a nota.' : <strong>Simulação · {fmt(nota)} / 70</strong>}</p>
    <p className="muted">NQ2 = conteúdo − 14 × erros ÷ linhas efetivamente escritas, com piso zero.
      Fuga ao tema ou ausência de texto zera a questão. A banca desconsidera o que ultrapassar a linha 60.
      {' '}<a href={editalP4} target="_blank" rel="noreferrer">Conferir regra no edital</a></p>
  </div>;
}
