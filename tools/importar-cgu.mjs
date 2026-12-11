import fs from 'node:fs/promises';
import path from 'node:path';
import * as pdf from 'pdfjs-dist/legacy/build/pdf.mjs';
import { importCguExam, pdfPages } from '../src/cgu-import.js';
import { parseProva } from './import-provas.mjs';
import { formatBlocks } from './formatar.mjs';
import { renderFigures } from './figuras/render.mjs';
import { supplementarySources as source } from './cgu-fontes.mjs';

const folder = path.resolve(import.meta.dirname, '../../provas/cgu');
const pages = async (file) => pdfPages(pdf, new Uint8Array(await fs.readFile(path.join(folder, file + '.pdf'))));
const cgu = 'https://conhecimento.fgv.br/sites/default/files/concursos/';
const tcu = 'https://arquivos.qconcursos.com/prova/arquivo_prova/146630/cespe-cebraspe-2026-tcu-auditor-federal-de-controle-externo-area-de-controle-externo-orientacao-auditoria-de-tecnologia-da-informacao-prova.pdf';
const tcers = 'https://cdn.cebraspe.org.br/concursos/tce_rs_25/arquivos/';
const cebraspe = [
  { id: 'tcu26-ti', name: 'TCU 2026 · Específicos', file: 'tcu-2026-objetiva', booklet: tcu, key: 'tcu-2026-gabarito-especificos', first: 101, last: 200, weight: 2, keyCode: '142_TCUAUFC_001_01' },
  { id: 'tcers25-ti', name: 'TCE-RS 2025 · TI', file: 'tce-rs-2025-ti', booklet: tcers + 'DE7B045AFABB3135BF40C9921A2CAF11683F92EA6C9177DE24BEE3C028563F86.pdf', key: 'tce-rs-2025-gabarito-ti', first: 1, last: 100, weight: 2, keyCode: '117_TCERS_004_01' },
  { id: 'pcdf25-dev', name: 'PCDF 2025 · Desenvolvimento de Sistemas', file: 'pcdf25-dev', booklet: source['pcdf25-dev'], key: 'pcdf25-gabarito', first: 51, last: 120, weight: 2, keyCode: '021_PCDF_002_01' },
  { id: 'tceac24-ti', name: 'TCE-AC 2024 · Sistemas de Informação', file: 'tceac24-ti', booklet: source['tceac24-ti'], key: 'tceac24-gabarito', first: 51, last: 120, weight: 2, keyCode: '993_TCE_AC_011_01' },
];

const between = (a, b) => (number) => number >= a && number <= b;
const fgv = [
  { id: 'cgu22-manha', name: 'CGU 2022 · Manhã · Tipo 1', file: 'cgu-2022-manha', total: 30, block: 'Básicos', booklet: cgu + 'cgu_2021_auditor_federal_de_financas_e_controleaffc_tipo_1_manha.pdf' },
  { id: 'cgu22-ti', name: 'CGU 2022 · Tarde · TI · Tipo 1', file: 'cgu-2022-tarde-ti', total: 80, booklet: cgu + 'cgu_2021_auditor_federal_de_financas_e_controle_-_area_tecnologia_da_informacaoaffc-ti_tipo_1_tarde.pdf' },
  { id: 'stn24-transformacao', name: 'STN 2024 · AFFC · Transformação Digital', file: 'stn24-manha', total: 70, key: 'stn24-gabarito',
    keyTitle: /\(TRANSFORMAÇÃO DIGITAL\)\s*-\s*TIPO 1$/i, turn: / - MANHÃ$/i, heading: /^Cultura Digital$/i },
  { id: 'cge25-dev', name: 'CGE-SP 2025 · Auditor de Controle · TI', file: 'cgesp25-tarde', total: 60, key: 'cgesp25-gabarito',
    keyTitle: /Tecnologia da Informação\s*-\s*1\s*-\s*Turno Tarde$/i, select: between(1, 50) },
  { id: 'cge25-complementares', name: 'CGE-SP 2025 · Auditoria, Direito e Integridade', file: 'cgesp25-manha', total: 60, key: 'cgesp25-gabarito',
    keyTitle: /Tecnologia da Informação\s*-\s*1\s*-\s*Turno Manhã$/i, heading: /^Língua Portuguesa$/i,
    block: 'Complementares', select: (number) => between(21, 48)(number) || number >= 55 },
  { id: 'cpnu25-basicos', name: 'CPNU 2025 · Administração · Gerais', file: 'cpnu25-admin', total: 90, key: 'cpnu25-gabarito',
    keyTitle: /Bloco 5\s*-\s*Administração\s*-\s*TIPO 1$/i, heading: /^Conhecimentos Gerais$/i,
    block: 'Básicos', select: between(1, 30) },
  { id: 'cpnu25-complementares', name: 'CPNU 2025 · Administração · Políticas públicas e participação', file: 'cpnu25-admin', total: 90, key: 'cpnu25-gabarito',
    keyTitle: /Bloco 5\s*-\s*Administração\s*-\s*TIPO 1$/i, heading: /^Conhecimentos Gerais$/i,
    block: 'Complementares', select: (number) => between(43, 66)(number) || number >= 79 },
  { id: 'tcepa24-ia', name: 'TCE-PA 2024 · Auditor · IA e recuperação de informação', file: 'tcepa24-dados', total: 100, key: 'tcepa24-gabarito',
    keyTitle: /Área Administrativa\s*\/\s*Ciência de Dados\s*-\s*TIPO 1$/i,
    heading: /^Módulo I - Conhecimentos Gerais$/i, select: between(84, 90) },
];

const rowText = ({ cells }) => cells.map(({ text }) => text).join(' ');

function fgvKey(keyPages, exam) {
  const title = exam.keyTitle ?? /Tecnologia da Informação\s*[–-]\s*Tipo 1\b/i;
  for (const { rows } of keyPages) {
    const lines = rows.map(rowText);
    if (exam.turn && !lines.some((line) => exam.turn.test(line))) continue;
    const start = lines.findIndex((line) => title.test(line));
    if (start < 0) continue;
    const answers = [];
    for (let i = start + 1; i < lines.length && answers.length < exam.total; i += 2) {
      const numbers = lines[i].split(/\s+/);
      const letters = (lines[i + 1] ?? '').replace(/Nula/gi, '*').replace(/\s+/g, '');
      if (numbers.length !== letters.length || !numbers.every((n, index) => Number(n) === answers.length + index + 1)
        || !/^[A-E*]+$/.test(letters)) break;
      answers.push(...letters);
    }
    if (answers.length === exam.total) return answers;
  }
  throw new Error(`Gabarito de ${exam.name} com ${exam.total} respostas não encontrado.`);
}

const bank = [];
const regioes = {};
for (const exam of cebraspe) {
  const questions = importCguExam(exam, await pages(exam.file), await pages(exam.key));
  bank.push({ id: exam.id, name: exam.name, block: 'Específicos', questions });
}
const fgvKeyPages = await pages('cgu-2022-gabarito-definitivo');
for (const exam of fgv) {
  const answers = fgvKey(exam.key ? await pages(exam.key) : fgvKeyPages, exam);
  const { qs, L } = await parseProva(path.join(folder, exam.file + '.pdf'), {
    total: exam.total,
    heading: exam.heading ?? /^Conhecimentos (?:Básicos|Específicos)$/i,
    extraHeading: /^(?:(?:CONHECIMENTOS ESPECIALIZADOS\s+)?(?:Ciência de Dados|Desenvolvimento de Sistemas|Bancos? de Dados|Infraestrutura Tecnológica|Segurança da Informação)|Eixo Temático \d.*|Discursiva)$/i,
  });
  const questions = qs.flatMap((question) => {
    const ans = answers[question.n - 1];
    if (ans === '*' || (exam.select && !exam.select(question.n))) return [];
    if (question.broken || question.opts.some((option) => !option.trim())) {
      throw new Error(`${exam.name}, item ${question.n}: alternativas incompletas.`);
    }
    const id = `prova-${exam.id}-${question.n}`;
    const figures = (prefix, regions) => regions.map(({ after, parts }, index) => {
      const src = `figuras/${prefix}-${index + 1}.png`;
      regioes[src] = { pdf: path.join(folder, exam.file + '.pdf'), parts };
      return { after, src };
    });
    return [{
      id,
      collection: 'cgu',
      source: 'fgv-cgu',
      disc: exam.id === 'cgu22-ti' && question.n >= 49 && question.n <= 56 ? 'dev' : 'outros',
      q: formatBlocks(question.stemLines, L, figures(id, question.figs)),
      ...(question.ctx && { ctx: formatBlocks(question.ctx.lines, L, figures('contexto-' + id, question.ctx.figs)) }),
      opts: question.opts,
      ans,
      ref: `FGV · ${exam.name} · Questão ${question.n}`,
      bookletUrl: `${exam.booklet ?? source[exam.file]}#page=${question.page + 1}`,
    }];
  });
  bank.push({ id: exam.id, name: exam.name, block: exam.block ?? 'Específicos', questions });
}

// As provas universitárias têm marcações diferentes. Extraímos só os itens
// diretamente ligados à stack do edital, mantendo o número e a página originais.
const springExams = [
  { id: 'ufes24-spring', name: 'UFES 2024 · Spring Security e Spring Data JPA', file: 'ufes24-ti', key: 'ufes24-gabarito',
    board: 'UFES', page: 10, numbers: [21, 22], marker: /^(\d+)ª\s+QUESTÃO\.\s*(.*)$/i },
  { id: 'uem25-spring', name: 'UEM · Edital 175/2025 · Spring', file: 'uem25-ti', key: 'uem25-gabarito',
    board: 'UEM', page: 5, numbers: [17], marker: /^Questão\s+(\d+)\s*[–—-]+\s*(.*)$/i, rightColumn: true },
];
for (const exam of springExams) {
  const booklet = (await pages(exam.file))[exam.page - 1];
  const key = (await pages(exam.key))[0].rows.map(rowText).join('\n');
  if (!/GABARITO\s+(?:OFICIAL\s+)?DEFINITIVO/.test(key)) {
    throw new Error(`Gabarito definitivo não encontrado para ${exam.name}.`);
  }
  const questions = [];
  let current;
  let option = -1;
  for (const row of booklet.rows) {
    const line = rowText(exam.rightColumn
      ? { cells: row.cells.filter(({ x }) => x >= booklet.width / 2) }
      : row);
    if (!line) continue;
    const start = exam.marker.exec(line);
    if (start) {
      const number = Number(start[1]);
      current = null;
      option = -1;
      if (!exam.numbers.includes(number)) continue;
      const ans = new RegExp(`(?:^|\\s)0?${number}\\s+([A-E])(?=\\s|\\*|$)`, 'm').exec(key)?.[1];
      current = {
        id: `prova-${exam.id}-${number}`,
        collection: 'cgu',
        source: 'cgu-universidade',
        disc: 'dev',
        q: start[2],
        opts: [],
        ans,
        ref: `${exam.board} · Questão ${number}`,
        bookletUrl: `${source[exam.file]}#page=${exam.page}`,
      };
      questions.push(current);
    } else if (current) {
      const mark = /^([A-E])\)\s*(.*)$/.exec(line);
      if (mark && mark[1] === 'ABCDE'[option + 1]) {
        current.opts.push(mark[2]);
        option++;
      } else if (option < 0) current.q += ' ' + line;
      else if (!/^\d+$|^(?:Concurso Público|Caderno de Prova)/i.test(line)) current.opts[option] += ' ' + line;
    }
  }
  if (questions.length !== exam.numbers.length || questions.some((q) => !q.ans || q.opts.length !== 5)) {
    throw new Error(`Itens incompletos para ${exam.name}.`);
  }
  bank.push({ id: exam.id, name: exam.name, block: 'Específicos', questions });
}

const historic = {
  id: 'cgu12-esaf', name: 'CGU 2012 · ESAF · Desenvolvimento de Sistemas', total: 60,
  keyTitle: /^Área:\s*Tecnologia da Informação\s*\/\s*Desenvolvimento de Sistemas da Informação$/i,
};
const historicNumbers = new Set([8, 10, 11, 12, 13, 14, 15, 19, 20, 21, 24, 37, 42, 46, 49, 50, 51, 55]);
const historicKey = fgvKey(await pages('cgu12-gabarito'), historic);
const { loadLines } = await import('./pdf-layout.mjs');
const historicBook = await loadLines(path.join(folder, historic.id + '.pdf'));
const historicQuestions = [];
let currentHistoric;
for (const line of historicBook.lines) {
  const start = /^(\d{1,2})\s*[-–]\s+(.*)$/.exec(line.text);
  if (start) {
    currentHistoric = null;
    const number = Number(start[1]);
    if (!historicNumbers.has(number) || historicKey[number - 1] === '*') continue;
    currentHistoric = {
      id: `prova-${historic.id}-${number}`,
      source: 'cgu-esaf', collection: 'cgu', disc: number >= 49 ? 'bd' : 'dev',
      q: start[2], opts: [], ans: historicKey[number - 1],
      ref: `ESAF · CGU 2012 · Questão ${number}`,
      bookletUrl: `${source[historic.id]}#page=${line.page + 1}`,
    };
    historicQuestions.push(currentHistoric);
  } else if (currentHistoric) {
    const option = /^([a-e])\)\s+(.*)$/i.exec(line.text);
    if (option && option[1].toLowerCase() === 'abcde'[currentHistoric.opts.length]) {
      currentHistoric.opts.push(option[2]);
    } else if (!currentHistoric.opts.length) currentHistoric.q += ' ' + line.text;
    else if (!/^[\p{Lu} ]{12,}$/u.test(line.text)) {
      currentHistoric.opts[currentHistoric.opts.length - 1] += ' ' + line.text;
    }
  }
}
if (historicQuestions.length !== historicNumbers.size || historicQuestions.some(({ opts }) => opts.length !== 5)) {
  throw new Error('Seleção histórica da ESAF incompleta.');
}
bank.push({ id: historic.id, name: historic.name, block: 'Específicos', questions: historicQuestions });

const all = bank.flatMap(({ questions }) => questions);
if (new Set(all.map(({ id }) => id)).size !== all.length || all.some(({ q }) => !q?.trim())) {
  throw new Error('Banco com questão duplicada ou enunciado vazio.');
}
const root = path.resolve(import.meta.dirname, '..');
const stage = await fs.mkdtemp(path.join(root, '.importar-cgu-'));
try {
  await renderFigures(stage, { questoes: all }, regioes);
  await fs.cp(path.join(stage, 'figuras'), path.join(root, 'public/figuras'), { recursive: true });
} finally {
  if (path.dirname(stage) === root && path.basename(stage).startsWith('.importar-cgu-')) {
    await fs.rm(stage, { recursive: true, force: true });
  }
}
await fs.writeFile(path.join(import.meta.dirname, '../src/provas-cgu.json'), JSON.stringify(bank, null, 2) + '\n');
for (const { name, questions } of bank) console.log(`${name}: ${questions.length}`);
