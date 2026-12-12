import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, basename, dirname } from 'node:path';
import { pathToFileURL } from 'node:url';
import assert from 'node:assert/strict';

const programa = {
  eng: [5, 8, 4, 5, 4], arq: [7, 8, 4, 5, 5],
  dados: [9, 4, 9, 6], entrega: [6, 5, 6, 5, 6],
};
const campos = new Set(['id','eixo','item','tema','estilo','q','ans','exp','ctx']);

export function validar(itens) {
  assert(Array.isArray(itens) && itens.length, 'Lote vazio ou inválido');
  const ids = new Set(), textos = new Set();
  for (const x of itens) {
    const { id, eixo, item, tema, estilo, q, ans, exp, ctx } = x;
    assert(Object.keys(x).every(k => campos.has(k)), 'Campos desconhecidos em ' + id);
    assert([id,eixo,item,tema,estilo,q,ans,exp].every(s => typeof s === 'string' && s.trim()), 'Campo ausente em ' + id);
    assert(Object.hasOwn(programa,eixo) && new RegExp('^cgu26-' + eixo + '-[0-9]{3}$').test(id), 'ID ou eixo inválido ' + id);
    assert(!ids.has(id), 'ID repetido ' + id);
    ids.add(id);
    const [topico, subitem] = item.split('.').map(Number);
    assert(/^[1-5]\.[1-9]$/.test(item) && subitem <= programa[eixo][topico-1], 'Subitem inválido ' + id);
    assert(['C','E'].includes(ans) && ['direto','caso','codigo','norma'].includes(estilo), 'Chave ou estilo inválido ' + id);
    if (ctx !== undefined || estilo === 'codigo') assert(typeof ctx === 'string' && ctx.trim(), 'Contexto ausente ' + id);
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

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const arquivos = process.argv.slice(2).flatMap(p => {
    const dir = basename(p) === '*.json' ? dirname(p) : p;
    return statSync(dir).isDirectory() ? readdirSync(dir).filter(f => f.endsWith('.json')).map(f => join(dir,f)) : [p];
  });
  const itens = arquivos.flatMap(p => JSON.parse(readFileSync(p,'utf8').replace(/^\uFEFF/, '')));
  console.log(itens.length, validar(itens));
  for (const [nome, padrao] of Object.entries({
    possibilidade: /\b(pode|podem|poderá|poderão) /i,
    justificativa: /\b(pois|porque|uma vez que|visto que|já que)\b/i,
    exclusividade: /\b(apenas|somente|exclusivamente|unicamente)\b/i,
  })) {
    const grupo = itens.filter(x => padrao.test(x.q));
    const certos = grupo.filter(x => x.ans === 'C').length;
    if (grupo.length) console.log(nome, certos, 'C', grupo.length - certos, 'E');
  }
}
