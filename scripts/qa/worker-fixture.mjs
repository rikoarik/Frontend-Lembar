// Copied to the isolated backend checkout and preloaded into its real worker.
// This registers only an AI response fixture; queue, DB, storage and HTTP are real.
if (process.env.NODE_ENV !== 'test' || process.env.APP_ENV !== 'test' || process.env.AI_DRIVER !== 'mock') {
  throw new Error('The connected QA fixture must never run outside isolated tests');
}
const db = new URL(process.env.DATABASE_URL);
if (db.hostname !== '127.0.0.1' || db.port !== '55432' || db.pathname !== '/lembar_test') {
  throw new Error('The connected QA fixture requires disposable PostgreSQL');
}
const { registerMockFixture } = await import('./dist/infrastructure/ai/adapters/mock/MockAiAdapter.js');
registerMockFixture('question-generation-v1', (input) => {
  const sequence = Number(input.signals?.sequence ?? 0);
  return {
    ok: true,
    payload: {
      stem: 'QA Matematika: berapa hasil ' + (sequence + 2) + ' + 2?',
      options: [
        { key: 'A', text: String(sequence + 4) },
        { key: 'B', text: String(sequence + 5) },
        { key: 'C', text: String(sequence + 6) },
        { key: 'D', text: String(sequence + 7) },
      ],
      answer: 'A',
      explanation: 'QA deterministic explanation.',
      sourceIds: [],
      imageRecommended: false,
      imagePrompt: '',
      imageAlt: '',
    },
  };
});
