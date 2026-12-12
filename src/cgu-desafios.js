import dados from './cgu-desafios.json' with { type: 'json' };
import { aplicados } from './cgu-pesquisa-discursiva.js';

const in94 = 'https://www.gov.br/governodigital/pt-br/contratacoes-de-tic/legislacao/processo-de-contratacao-de-solucoes-de-tic-regido-pela-lei-ndeg-14-133-de-2021/processo-de-contratacao-de-solucoes-de-tic-regido-pela-lei-ndeg-14-133-de-2021';

export const desafios = dados.map(({ base, mapa, itens, resposta, legal, ...dadosCaso }, index) => {
  const fonte = aplicados.find(x => x.prova === base);
  const references = [{
    label: fonte.prova + (fonte.preliminar ? ' · preliminar' : ' · definitivo'),
    url: fonte.url,
    detail: 'Referência de estrutura do Cebraspe.',
  }];
  if (legal) references.push({ label: 'IN SGD/ME nº 94/2022', url: in94 });
  return {
    ...dadosCaso,
    title: String(index + 1).padStart(2, '0') + ' · ' + dadosCaso.title,
    group: 'Novos desafios · CGU P4 · 60 linhas',
    maxLines: 60,
    mapa, references, resposta,
    prompts: itens.map(([points, text]) => ({ text, points })),
    grade: [
      ...itens.map(([points, , checks], i) => ({ label: 'Quesito ' + (i + 1), points, checks })),
      { label: 'Apresentação e estrutura', points: 4, checks: [
        'Organizei a resposta na ordem dos comandos, com transições claras.',
        'Revisei legibilidade, parágrafos, margens e limite de linhas.',
      ] },
    ],
  };
});

// As frações por elemento são uma convenção didática. Só o desconto linguístico segue o edital.
export function pontuar(grade, marcados, erros, linhas) {
  const parcelas = grade.map(({ points, checks }, i) =>
    points * checks.filter((_, j) => marcados.has(i + '-' + j)).length / checks.length);
  const conteudo = parcelas.reduce((s, n) => s + n, 0);
  const valido = Number.isInteger(linhas) && linhas >= 1 && linhas <= 60 &&
    Number.isInteger(erros) && erros >= 0;
  return { parcelas, conteudo, nota: valido ? Math.max(0, conteudo - 14 * erros / linhas) : null };
}
