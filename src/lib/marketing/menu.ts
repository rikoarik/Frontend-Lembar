export const menu = {
  products: {
    generator: '/generator-soal-ai',
    pdf: '/pdf-ke-soal',
    review: '/review-soal',
    print: '/cetak-soal',
    exam: '/ujian-online',
    bank: '/bank-soal',
    report: '/analisis-hasil',
  },
  solutions: { teacher: '/untuk-guru', school: '/untuk-sekolah', bimbel: '/untuk-bimbel' },
  resources: { blog: '/blog', help: '/bantuan', faq: '/faq', contact: '/kontak' },
  company: { about: '/tentang', security: '/keamanan-data', privacy: '/privasi', terms: '/syarat' },
} as const;
export const pages = {
  ...menu.products,
  ...menu.solutions,
  examples: '/contoh-soal',
  pricing: '/harga',
  ...menu.resources,
  ...menu.company,
};
export const exampleTopics = [
  { subject: 'math', path: '/contoh-soal/matematika/kelas-5/pecahan' },
  { subject: 'science', path: '/contoh-soal/ipa/kelas-5/siklus-hidup-kupu-kupu' },
  { subject: 'language', path: '/contoh-soal/bahasa-indonesia/kelas-5/ide-pokok' },
] as const;
