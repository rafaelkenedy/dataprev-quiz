import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { isDeepStrictEqual, parseArgs } from 'node:util';
import { DISCIPLINES } from '../src/questions.js';
import { EXAMES, extrairQuestoes } from './import-provas.mjs';
import { renderFigures } from './figuras/render.mjs';

const ROOT = path.resolve(import.meta.dirname, '..');
const BANK = path.join(ROOT, 'src', 'provas.json');
const PUBLIC = path.join(ROOT, 'public');

const readJson = (file) => JSON.parse(fs.readFileSync(file, 'utf8'));
const hash = (data) => createHash('sha256').update(data).digest('hex');
const bankText = (bank) =>
  '{"gabaritos": ' + JSON.stringify(bank.gabaritos, null, 2) +
  ',\n"questoes": ' + JSON.stringify(bank.questoes, null, 1) + '\n}\n';

function validateInputs(dir, keys) {
  const files = [];
  for (const { ano, source, subpasta, provas } of EXAMES) {
    const key = keys[source];
    const date = new Date(key?.data);
    if (!key || !/^[^/\\:]+\.pdf$/i.test(key.arquivo) ||
        !['preliminar', 'definitivo'].includes(key.tipo) ||
        !/^\d{4}-\d{2}-\d{2}$/.test(key.data) ||
        !Number.isFinite(+date) || date.toISOString().slice(0, 10) !== key.data) {
      throw new Error('Metadados do gabarito de ' + ano + ' inválidos em tools/gabaritos.json.');
    }
    files.push(...[key.arquivo, ...provas.map(([file]) => file)].map((file) => path.join(dir, subpasta, file)));
  }
  const invalid = files.filter((file) => {
    if (!fs.existsSync(file) || !fs.statSync(file).isFile()) return true;
    const fd = fs.openSync(file, 'r');
    try {
      const signature = Buffer.alloc(5);
      return fs.readSync(fd, signature) !== 5 || signature.toString('ascii') !== '%PDF-';
    } finally {
      fs.closeSync(fd);
    }
  });
  if (invalid.length) throw new Error('PDFs obrigatórios ausentes ou inválidos:\n' + invalid.join('\n'));
}

function imagePaths(questions) {
  return new Set(questions.flatMap((q) => [q.q, q.ctx || ''].flatMap((text) =>
    [...text.matchAll(/!\[[^\]]*\]\(([^)]+)\)/g)].map((match) => match[1]),
  )));
}

function validatePng(file) {
  const bytes = fs.readFileSync(file);
  if (bytes.length < 45 || bytes.subarray(0, 8).toString('hex') !== '89504e470d0a1a0a' ||
      bytes.toString('ascii', 12, 16) !== 'IHDR' || !bytes.readUInt32BE(16) || !bytes.readUInt32BE(20) ||
      bytes.subarray(-12).toString('hex') !== '0000000049454e44ae426082') {
    throw new Error('Figura PNG inválida: ' + file);
  }
  return bytes;
}

function validateCandidate(bank, stage) {
  const ids = new Set();
  const sources = new Set(EXAMES.map((ex) => ex.source));
  for (const q of bank.questoes) {
    if (!q.id || ids.has(q.id) || !sources.has(q.source) || !Object.hasOwn(DISCIPLINES, q.disc) ||
        typeof q.q !== 'string' || !q.q.trim() || !Array.isArray(q.opts) ||
        q.opts.length !== 5 || q.opts.some((opt) => typeof opt !== 'string' || !opt.trim()) ||
        !/^[A-E]$/.test(q.ans) || typeof q.ref !== 'string' || !q.ref.trim()) {
      throw new Error('Questão inválida ou repetida: ' + q.id);
    }
    ids.add(q.id);
  }
  for (const { ano, source, provas } of EXAMES) {
    const refs = new Set(bank.questoes.filter((q) => q.source === source)
      .flatMap((q) => q.ref.replace(/^FGV \d+ · /, '').split(', ').map((r) => r.replace(/ Q\d+$/, ''))));
    for (const [, , label] of provas) {
      if (!refs.has(label)) throw new Error('Caderno ausente no banco gerado: ' + ano + ' / ' + label);
    }
  }

  const images = imagePaths(bank.questoes);
  const files = fs.readdirSync(path.join(stage, 'figuras')).map((file) => 'figuras/' + file);
  if (images.size !== files.length || files.some((file) => !images.has(file))) {
    throw new Error('As imagens recortadas não coincidem com as referências do banco.');
  }
  for (const ref of images) {
    if (!/^figuras\/[\p{L}\p{N}_-]+\.png$/u.test(ref)) throw new Error('Referência de figura inválida: ' + ref);
    validatePng(path.join(stage, ref));
  }
}

// Um mesmo nome publicado sempre identifica o mesmo conteúdo. O banco anterior
// continua apontando para figuras válidas antes e durante a substituição.
function prepareImages(bank, stage) {
  const moves = [];
  const references = new Map();
  for (const ref of imagePaths(bank.questoes)) {
    const from = path.join(stage, ref);
    const bytes = fs.readFileSync(from);
    const digest = hash(bytes);
    const existsSame = (target) => fs.existsSync(target) && fs.readFileSync(target).equals(bytes);
    let filename = ref;
    let to = path.join(PUBLIC, filename);
    if (fs.existsSync(to) && !existsSame(to)) {
      filename = ref.replace(/\.png$/, '-' + digest + '.png');
      to = path.join(PUBLIC, filename);
    }
    if (fs.existsSync(to) && !existsSame(to)) throw new Error('Colisão de conteúdo para figura: ' + filename);
    const create = !fs.existsSync(to);
    references.set(ref, filename);
    moves.push({ filename, from, to, create, digest });
  }
  const replace = (text) => text.replace(/(!\[[^\]]*\]\()([^)]+)(\))/g, (_match, before, ref, after) =>
    before + references.get(ref) + after);
  for (const q of bank.questoes) {
    q.q = replace(q.q);
    if (q.ctx) q.ctx = replace(q.ctx);
  }
  return moves;
}

function reportDiff(previous, next) {
  const oldQuestions = new Map(previous.questoes.map((q) => [q.id, q]));
  const newQuestions = new Map(next.questoes.map((q) => [q.id, q]));
  const added = next.questoes.filter((q) => !oldQuestions.has(q.id));
  const removed = previous.questoes.filter((q) => !newQuestions.has(q.id));
  const changes = next.questoes.filter((q) => oldQuestions.has(q.id) && !isDeepStrictEqual(oldQuestions.get(q.id), q));
  console.log('\nQuestões: ' + previous.questoes.length + ' → ' + next.questoes.length);
  console.log('Incluídas (' + added.length + '):');
  for (const q of added) console.log('  + ' + q.id + ' · ' + q.ans);
  console.log('Alteradas (' + changes.length + '):');
  for (const q of changes) {
    const old = oldQuestions.get(q.id);
    const fields = [...new Set([...Object.keys(old), ...Object.keys(q)])].filter((key) => !isDeepStrictEqual(old[key], q[key]));
    const description = fields.map((key) => {
      if (key === 'ans') return 'gabarito ' + old.ans + ' → ' + q.ans;
      if (key === 'q' || key === 'ctx') {
        const label = key === 'q' ? 'enunciado' : 'texto-base';
        const withoutImageHashes = (text) => text?.replace(/-[a-f0-9]{64}(?=\.png\))/g, '');
        return withoutImageHashes(old[key]) === withoutImageHashes(q[key]) ? 'figura no ' + label : label;
      }
      return key;
    });
    console.log('  ~ ' + q.id + ' · ' + description.join(', '));
  }
  console.log('Removidas (' + removed.length + '):');
  for (const q of removed) console.log('  - ' + q.id + ' · ' + q.ans);

  const oldImages = imagePaths(previous.questoes);
  const newImages = imagePaths(next.questoes);
  const addedImages = [...newImages].filter((image) => !oldImages.has(image));
  const removedImages = [...oldImages].filter((image) => !newImages.has(image));
  console.log('Figuras: ' + oldImages.size + ' → ' + newImages.size);
  for (const image of addedImages) console.log('  + ' + image);
  for (const image of removedImages) console.log('  - ' + image);

  const updatedKeys = Object.keys(next.gabaritos).filter((key) => !isDeepStrictEqual(previous.gabaritos[key], next.gabaritos[key]));
  for (const key of updatedKeys) {
    const describe = ({ arquivo, tipo, data }) => tipo + ', ' + data + ' (' + arquivo + ')';
    console.log('Gabarito oficial ' + key + ': ' + describe(previous.gabaritos[key]) + ' → ' + describe(next.gabaritos[key]));
    if (previous.gabaritos[key].sha256 !== next.gabaritos[key].sha256) console.log('  O conteúdo do PDF mudou.');
  }
  const changesInAnswers = changes.some((q) => oldQuestions.get(q.id).ans !== q.ans);
  return updatedKeys.length > 0 || changesInAnswers;
}

function publish(stageBank, images, original) {
  const lock = path.join(ROOT, '.importar-lock');
  const fd = fs.openSync(lock, 'wx');
  const created = [];
  try {
    if (!fs.readFileSync(BANK).equals(original)) throw new Error('O banco mudou durante a importação. Gere outra prévia.');
    for (const { from, to, create, digest } of images) {
      if (create) {
        fs.copyFileSync(from, to, fs.constants.COPYFILE_EXCL);
        created.push(to);
      } else if (hash(fs.readFileSync(to)) !== digest) {
        throw new Error('Uma figura publicada mudou durante a importação: ' + to);
      }
    }
    fs.renameSync(stageBank, BANK);
  } catch (error) {
    for (const file of created) fs.unlinkSync(file);
    throw error;
  } finally {
    fs.closeSync(fd);
    fs.unlinkSync(lock);
  }
}

async function main() {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: {
      aplicar: { type: 'string' },
      'atualizar-gabarito': { type: 'boolean' },
      verbose: { type: 'boolean' },
    },
  });
  if (positionals.length > 1) throw new Error('Informe apenas uma pasta de provas.');
  const dir = path.resolve(positionals[0] || path.join(ROOT, '..', 'provas'));
  const gabaritos = readJson(path.join(import.meta.dirname, 'gabaritos.json'));
  validateInputs(dir, gabaritos);

  const importedKeys = Object.fromEntries(EXAMES.map(({ source, subpasta }) => {
    const key = gabaritos[source];
    return [source, { ...key, sha256: hash(fs.readFileSync(path.join(dir, subpasta, key.arquivo))) }];
  }));
  const original = fs.readFileSync(BANK);
  const previous = JSON.parse(original);
  const stage = fs.mkdtempSync(path.join(ROOT, '.importar-'));
  try {
    const { questoes, regioes, report, dropped } = await extrairQuestoes(dir, gabaritos);
    const stageBank = path.join(stage, 'provas.json');
    console.log(report.join('\n'));
    if (values.verbose) console.log('\nFora do recorte:\n' + dropped.join('\n'));
    const next = { gabaritos: importedKeys, questoes };
    await renderFigures(stage, next, regioes);
    validateCandidate(next, stage);
    const moves = prepareImages(next, stage);
    const nextText = bankText(next);
    const keyChanged = reportDiff(previous, next);
    const reviewCode = hash(JSON.stringify([hash(original), hash(nextText), moves.map(({ filename, digest }) => [filename, digest])]));
    if (!values.aplicar) {
      console.log('\nPrévia validada. Para aplicar esta versão, execute novamente com:');
      console.log('  --aplicar=' + reviewCode + (keyChanged ? ' --atualizar-gabarito' : ''));
      return;
    }
    if (values.aplicar !== reviewCode) throw new Error('Código da prévia divergente. Gere outra prévia antes de aplicar.');
    if (keyChanged && !values['atualizar-gabarito']) {
      throw new Error('A importação altera o gabarito. Para aplicar, inclua --atualizar-gabarito.');
    }
    fs.writeFileSync(stageBank, nextText);
    publish(stageBank, moves, original);
    console.log('\nBanco e figuras atualizados.');
  } finally {
    fs.rmSync(stage, { recursive: true, force: true });
  }
}

try {
  await main();
} catch (error) {
  console.error('Importação interrompida: ' + error.message);
  process.exitCode = 1;
}
