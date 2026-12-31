function wrap(line: string) {
  const lines: string[] = [];
  let row = '';
  for (const word of line.split(/\s+/)) {
    if (row && row.length + word.length > 78) {
      lines.push(row);
      row = '';
    }
    row = row ? `${row} ${word}` : word;
  }
  return [...lines, row];
}

function literal(text: string) {
  return Array.from(text).map(character => {
    if (character === '€') return '\\200';
    if ('\\()'.includes(character)) return `\\${character}`;
    const code = character.charCodeAt(0);
    if (code > 255) return '-';
    return code >= 32 && code <= 126 ? character : `\\${code.toString(8).padStart(3, '0')}`;
  }).join('');
}

function pageContent(lines: string[], first: boolean) {
  const rows = lines.map((line, index) => {
    const size = first && index === 0 ? 20 : 11;
    return index === 0
      ? `/F1 ${size} Tf (${literal(line)}) Tj`
      : `${first && index === 1 ? '/F1 11 Tf ' : ''}0 -22 Td (${literal(line)}) Tj`;
  });
  return ['BT', '0.13 0.29 0.22 rg', '52 782 Td', ...rows, 'ET'].join('\n');
}

export function makePdf(lines: string[]) {
  const rows = lines.flatMap(line => line.split('\n').flatMap(wrap));
  const pages = Array.from({ length: Math.max(1, Math.ceil(rows.length / 30)) }, (_, index) =>
    pageContent(rows.slice(index * 30, (index + 1) * 30), index === 0),
  );
  const objects = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    `<< /Type /Pages /Kids [${pages.map((_, index) => `${4 + index * 2} 0 R`).join(' ')}] /Count ${pages.length} >>`,
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>',
    ...pages.flatMap((content, index) => [
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R >> >> /Contents ${5 + index * 2} 0 R >>`,
      `<< /Length ${content.length} >>\nstream\n${content}\nendstream`,
    ]),
  ];
  let pdf = '%PDF-1.4\n';
  const offsets = [0];
  objects.forEach((value, index) => {
    offsets.push(pdf.length);
    pdf += `${index + 1} 0 obj\n${value}\nendobj\n`;
  });
  const start = pdf.length;
  const xref = offsets.map((offset, index) =>
    `${String(offset).padStart(10, '0')} ${index ? '00000 n' : '65535 f'} \n`,
  ).join('');
  return `${pdf}xref\n0 ${offsets.length}\n${xref}trailer\n<< /Size ${offsets.length} /Root 1 0 R >>\nstartxref\n${start}\n%%EOF\n`;
}
