import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, basename, dirname } from 'node:path';
import { pathToFileURL } from 'node:url';
import assert from 'node:assert/strict';

const programa = {
  eng: [5, 8, 4, 5, 4], arq: [7, 8, 4, 5, 5],
  dados: [9, 4, 9, 6], entrega: [6, 5, 6, 5, 6],
};
const campos = new Set(['id','eixo','item','tema','estilo','q','ans','exp','ctx','assunto']);
const assuntos = new Set(JSON.parse(readFileSync(new URL('../references/assuntos.json', import.meta.url), 'utf8')));

export function validar(itens) {
  assert(Array.isArray(itens) && itens.length, 'Lote vazio ou inválido');
  const ids = new Set(), textos = new Set();
  for (const x of itens) {
    const { id, eixo, item, tema, estilo, q, ans, exp, ctx } = x;
    assert(Object.keys(x).every(k => campos.has(k)), 'Campos desconhecidos em ' + id);
    if ('assunto' in x) assert(assuntos.has(x.assunto), 'Assunto fora da classificação da pesquisa em ' + id);
    assert([id,eixo,item,tema,estilo,q,ans,exp].every(s => typeof s === 'string' && s.trim()), 'Campo ausente em ' + id);
    assert(Object.hasOwn(programa,eixo) && new RegExp('^cgu26-' + eixo + '-[0-9]{3}$').test(id), 'ID ou eixo inválido ' + id);
    assert(!ids.has(id), 'ID repetido ' + id);
    ids.add(id);
    const [topico, subitem] = item.split('.').map(Number);
    assert(/^[1-5]\.[1-9]$/.test(item) && subitem <= programa[eixo][topico-1], 'Subitem inválido ' + id);
    assert(['C','E'].includes(ans) && ['direto','caso','codigo','norma'].includes(estilo), 'Chave ou estilo inválido ' + id);
    if (ctx !== undefined || ['codigo', 'caso'].includes(estilo)) assert(typeof ctx === 'string' && ctx.trim(), 'Contexto ausente ' + id);
    if (estilo === 'codigo') assert(/^```\r?\n[\s\S]+\n```$/m.test(ctx), 'Código sem bloco ' + id);
    assert(exp.trim().length >= 40 && !/gabarito\s*:/i.test(q), 'Verificar enunciado ou explicação ' + id);
    const texto = ((ctx || '') + ' ' + q).toLowerCase().replace(/\s+/g,' ').trim();
    assert(!textos.has(texto), 'Questão repetida ' + id);
    textos.add(texto);
  }
  return Object.fromEntries(['eixo','estilo','ans'].map(k => [k, Object.fromEntries(
    [...new Set(itens.map(x => x[k]))].map(v => [v,itens.filter(x => x[k] === v).length])
  )]));
}

const marcadores = {
  exclusao: /\b(apenas|somente|exclusivamente|unicamente)\b/,
  absoluto: /\b(sempre|nunca|jamais|qualquer|quaisquer|todos?|todas?|necessariamente|obrigatoriamente|independentemente|completamente)\b/,
  negacao: /\b(nao|nem)\b/,
  possibilidade: /\b(pode|podem|podera|poderao|poderia|poderiam)\b/,
  obrigacao: /\b(deve|devem|devera|deverao)\b/,
  justificativa: /\b(pois|porque|uma vez que|visto que|ja que)\b/,
  garantia: /\b(garante|garantem|elimina|eliminam|dispensa|dispensam|impede|impedem)\b/,
};

function sequencia(grupo) {
  let trocas = 0, alternados = 1, maior = 1;
  for (let i = 1; i < grupo.length; i++) {
    if (grupo[i].ans !== grupo[i - 1].ans) {
      trocas++;
      alternados++;
    } else alternados = 1;
    maior = Math.max(maior, alternados);
  }
  return { trocas, pares: grupo.length - 1, maiorAlternancia: maior };
}

export function analisar(itens) {
  const resumo = validar(itens);
  const alertas = [];
  const tecnicos = itens.filter(x => x.estilo === 'norma' && /\b(RFC|WCAG|ISO)\b/i.test(x.q));
  const diretos = itens.filter(x => x.estilo === 'direto' || tecnicos.includes(x));
  const tamanhos = diretos.map(x => x.q.trim().split(/\s+/).length).sort((a,b) => a-b);
  const faixas = {
    curtos: tamanhos.filter(n => n < 24).length,
    medios: tamanhos.filter(n => n >= 24 && n <= 33).length,
    longos: tamanhos.filter(n => n > 33).length,
  };
  const quartis = tamanhos.length ? [0.25,0.5,0.75].map(p => tamanhos[Math.floor((tamanhos.length-1)*p)]) : [];
  const estilos = { direto: diretos.length, norma: (resumo.estilo.norma ?? 0) - tecnicos.length,
    codigo: resumo.estilo.codigo ?? 0, caso: resumo.estilo.caso ?? 0 };
  if (tecnicos.length) alertas.push('Padrões técnicos contados como diretos: ' + tecnicos.map(x => x.id).join(', '));

  // Não medir transições entre eixos nem incluir textos-base na contagem de palavras.
  const ordem = {}, lacunas = {};
  let trocas = 0, pares = 0, cobertos = 0, total = 0;
  for (const [eixo, limites] of Object.entries(programa)) {
    const grupo = itens.filter(x => x.eixo === eixo);
    const vistos = new Set(grupo.map(x => x.item));
    const todos = limites.flatMap((n,i) => Array.from({ length: n }, (_,j) => (i+1) + '.' + (j+1)));
    lacunas[eixo] = todos.filter(x => !vistos.has(x));
    cobertos += vistos.size;
    total += todos.length;
    if (!grupo.length) continue;
    const seq = sequencia(grupo);
    ordem[eixo] = seq;
    trocas += seq.trocas;
    pares += seq.pares;
    if (itens.length === 90 && seq.maiorAlternancia >= 7) alertas.push('Alternância longa em ' + eixo);
  }
  const pistas = {};
  for (const [nome, padrao] of Object.entries(marcadores)) {
    const grupo = itens.filter(x => padrao.test(x.q.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase()));
    const C = grupo.filter(x => x.ans === 'C').length;
    pistas[nome] = { C, E: grupo.length - C };
    if (grupo.length >= 5 && (!C || C === grupo.length)) alertas.push('Marcador associado a uma única chave: ' + nome);
  }

  // Os dados legados não tinham o campo assunto. Não estimar a concentração com base parcial.
  let concentracao = null;
  if (itens.every(x => x.assunto)) {
    const ranking = [...assuntos].map(nome => [nome, itens.filter(x => x.assunto === nome).length])
      .filter(([,n]) => n > 0).sort((a,b) => b[1] - a[1]);
    let soma = 0, ate80 = 0;
    while (soma < itens.length * 0.8) soma += ranking[ate80++][1];
    const top7 = ranking.slice(0, 7).reduce((acc, [,n]) => acc+n, 0);
    concentracao = { observados: ranking.length, top7, ate80, soma, ranking };
  }
  // As faixas da pesquisa são alertas para P3, nunca critérios de correção das respostas.
  if (itens.length === 90) {
    const comparar = (campo, valor, min, max) => {
      if (valor < min || valor > max) alertas.push(campo + ': ' + valor + ' fora de ' + min + '–' + max);
    };
    comparar('Certos', resumo.ans.C ?? 0, 40, 54);
    comparar('Diretos', estilos.direto, 63, 75);
    comparar('Artefatos', estilos.codigo, 5, 13);
    comparar('Normativos', estilos.norma, 5, 13);
    comparar('Casos', estilos.caso, 1, 6);
    if (concentracao) comparar('Itens nos sete assuntos líderes', concentracao.top7, 38, 49);
    comparar('Negações', pistas.negacao.C + pistas.negacao.E, 6, 15);
    if (diretos.length) {
      comparar('Mediana de palavras', quartis[1], 26, 29);
      comparar('% de diretos com 24–33 palavras', Math.round(1000*faixas.medios/diretos.length)/10, 41.5, 59.1);
      if (!faixas.curtos || !faixas.longos) alertas.push('Falta variedade de extensão');
    }
    if (cobertos < 90) alertas.push('Subitens repetidos: ' + (90-cobertos));
    if (pares && trocas/pares > 0.72) alertas.push('Alternância acima das três provas de referência');
  }
  return { totalItens: itens.length, eixo: resumo.eixo, ans: resumo.ans, estilos, faixas, quartis,
    cobertura: { cobertos, total, lacunas }, concentracao, trocas, pares, ordem, pistas, alertas };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const arquivos = process.argv.slice(2).flatMap(p => {
    const dir = basename(p) === '*.json' ? dirname(p) : p;
    return statSync(dir).isDirectory() ? readdirSync(dir).filter(f => f.endsWith('.json')).map(f => join(dir,f)) : [p];
  });
  const itens = arquivos.flatMap(p => JSON.parse(readFileSync(p,'utf8').replace(/^\uFEFF/, '')));
  console.log(JSON.stringify(analisar(itens),null,2));
}
