/** Display-only compatibility for legacy published CMS text, not URLs or stored data. */
export function publicBrandCopy(value: string): string {
  return value
    .replace(
      /\bLembar\b(?![.\/@-]|\s+(?:soal|kerja|ujian|jawaban|dokumen|penilaian|hasil)\b)/g,
      'Forma Class',
    )
    .replace(/^(\s*)lembar(?=\s*(?:$|[—–:|])|\s+untuk\s+sekolah)/i, '$1Forma Class')
    .replace(
      /\b(harga|paket|tentang|platform|layanan|aplikasi|akun|tim|workspace|asisten(?: AI)?|generator soal(?: AI)?|terbaru|the)\s+lembar\b(?![.\/@-]|\s+(?:soal|kerja|ujian|jawaban)\b)/gi,
      '$1 Forma Class',
    )
    .replace(/([—–|]\s+)lembar\b(?![.\/@-])/gi, '$1Forma Class');
}
