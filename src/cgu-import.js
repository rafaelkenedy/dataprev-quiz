export function textRows(items) {
  const rows = new Map();
  for (const item of items) {
    if (!item.str?.trim()) continue;
    const [x, y] = item.transform.slice(4);
    const baseline = Math.round(y);
    if (!rows.has(baseline)) rows.set(baseline, []);
    rows.get(baseline).push({ x, text: item.str.trim() });
  }
  return [...rows].sort(([a], [b]) => b - a)
    .map(([y, cells]) => ({ y, cells: cells.sort((a, b) => a.x - b.x) }));
}

function rowText(cells) {
  return cells.map(({ text }) => text).join(' ');
}

export function readAnswerKey(rows, first, last) {
  const answers = new Map();
  let numbers = [];
  for (const { cells } of rows) {
    const tokens = rowText(cells).replace(/^(?:Item|Gabarito)\s*/i, '').split(/\s+/)
      .filter((token) => token !== '0');
    if (tokens.length > 1 && tokens.every((token) => /^\d+$/.test(token))) {
      numbers = tokens.map(Number);
      continue;
    }
    if (!numbers.length || !tokens.length || !tokens.every((token) => /^[CEX]$/.test(token))) continue;
    if (numbers.length !== tokens.length) throw new Error('O gabarito tem uma linha com quantidade inesperada de respostas.');
    numbers.forEach((number, index) => {
      if (answers.has(number)) throw new Error('O gabarito tem numeração repetida.');
      answers.set(number, tokens[index]);
    });
    numbers = [];
  }
  const expected = last - first + 1;
  if (answers.size !== expected || !Array.from({ length: expected }, (_, index) => first + index).every((number) => answers.has(number))) {
    throw new Error(`O gabarito precisa conter as respostas dos itens ${first} a ${last}.`);
  }
  return answers;
}

export function readBooklet(pages, first, last) {
  const questions = new Map();
  let next = first;
  let current;
  let context = [];
  let afterExplanation = false;
  let explanation = false;
  for (const { rows, width, height, page } of pages) {
    // As instruções de capa podem ocupar toda a largura. Elas não são texto-base.
    const header = next === first && rows.find(({ cells }) =>
      /^[-–—\s]*CONHECIMENTOS ESPECÍFICOS[-–—\s]*$/i.test(rowText(cells)));
    if (header) context = [];
    for (const column of [0, 1]) {
      const left = column === 0 ? 0 : width / 2;
      const right = column === 0 ? width / 2 : width;
      const lines = rows.filter(({ y }) => y > 30 && y < (header ? header.y : height - 35))
        .map(({ cells }) => cells.filter(({ x }) => x >= left && x < right))
        .filter((cells) => cells.length > 0);
      const margin = Math.min(...lines.map((cells) => cells[0].x));
      for (const cells of lines) {
        const line = rowText(cells);
        if (/^JUSTIFICATIVA\s*[-–—:]/i.test(line)) {
          explanation = true;
          current = null;
          continue;
        }
        if (/^<FimJust>$/i.test(line.replace(/\s/g, ''))) {
          explanation = false;
          afterExplanation = true;
          continue;
        }
        if (explanation) continue;
        const match = /^(\d{1,3})\.?\s+(.*)$/.exec(line);
        if (match && Number(match[1]) === next && next === last + 1 && cells[0].x <= margin + 20) {
          return questions;
        }
        if (match && Number(match[1]) === next && next <= last && cells[0].x <= margin + 20) {
          current = { number: next, page, text: [match[2]], context: context.join(' ') };
          questions.set(next++, current);
          afterExplanation = false;
        } else if (match && Number(match[1]) < first && cells[0].x <= margin + 20) {
          current = null;
          context = [];
        } else if (/^(?:julgue|a respeito|acerca|em relação|com base|no que (?:se refere|diz respeito)|considerando)\b/i.test(line) && cells[0].x <= margin + 8 && current) {
          current = null;
          context = [line];
        } else if (!/^(?:espaço livre|cebraspe\s*[–-]|[-–—\s]*conhecimentos (?:básicos|gerais|específicos))/i.test(line)) {
          if (current) current.text.push(line);
          else if (afterExplanation) {
            context = [line];
            afterExplanation = false;
          } else if (context.length || /^\s*(?:julgue|a respeito|acerca|em relação|com base|no que|considerando)\b/i.test(line)) {
            context.push(line);
          }
        }
      }
    }
  }
  if (next !== last + 1) throw new Error(`O item ${next} não foi localizado. Confira se o PDF é o caderno indicado.`);
  return questions;
}

export async function pdfPages(pdf, data) {
  const loading = pdf.getDocument({ data });
  try {
    const doc = await loading.promise;
    const pages = [];
    for (let page = 1; page <= doc.numPages; page++) {
      const pdfPage = await doc.getPage(page);
      const { width, height } = pdfPage.getViewport({ scale: 1 });
      const { items } = await pdfPage.getTextContent();
      pages.push({ rows: textRows(items), width, height, page });
    }
    return pages;
  } finally {
    await loading.destroy();
  }
}

export function importCguExam(exam, bookletPages, keyPages) {
  const keyRows = keyPages.flatMap(({ rows }) => rows);
  const header = keyRows.map(({ cells }) => rowText(cells)).join(' ');
  if (!header.includes(exam.keyCode) || !/GABARITOS\s+OFICIAIS\s+DEFINITIVOS/i.test(header)) {
    throw new Error('Selecione o gabarito oficial definitivo do caderno indicado.');
  }
  const answers = readAnswerKey(keyRows, exam.first, exam.last);
  const questions = readBooklet(bookletPages, exam.first, exam.last);
  return [...questions.values()].filter(({ number }) => answers.get(number) !== 'X')
    .map(({ number, page, text, context }) => ({
      id: `prova-${exam.id}-${number}`,
      source: 'cebraspe',
      collection: 'cgu',
      weight: exam.weight,
      format: 'certo-errado',
      disc: 'outros',
      q: text.join(' ').replace(/[\\*`]/g, '\\$&'),
      ...(context && { ctx: context.replace(/[\\*`]/g, '\\$&') }),
      opts: ['Certo', 'Errado'],
      ans: answers.get(number),
      ref: `Cebraspe · ${exam.name} · Item ${number}`,
      bookletUrl: `${exam.booklet}#page=${page}`,
    }));
}
