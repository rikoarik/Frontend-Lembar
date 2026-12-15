import { randomUUID } from 'node:crypto';
import { expect, test, type APIRequestContext, type BrowserContext } from 'playwright/test';

const origin = 'http://localhost:3100';
const password = 'QAonly-Password-123!';

function newAccount() {
  const suffix = randomUUID().replaceAll('-', '').slice(0, 10);
  const phone = '081' + String(parseInt(suffix.slice(0, 7), 16)).padStart(9, '0');
  return { username: 'qa_' + suffix, email: suffix + '@example.invalid', phone, password };
}

async function json(
  response: Awaited<ReturnType<APIRequestContext['get']>>,
  expected: number | number[],
  description: string,
) {
  const payload = await response.json().catch(() => null);
  const acceptable = Array.isArray(expected) ? expected : [expected];
  expect(acceptable, description + ' HTTP ' + response.status() + ' code=' + String(payload?.error?.code ?? '') + ' message=' + String(payload?.error?.message ?? '')).toContain(response.status());
  return payload;
}

async function register(context: BrowserContext) {
  const account = newAccount();
  const response = await context.request.post('/v1/auth/register', { data: account });
  await json(response, 201, 'register teacher through BFF');
  return account;
}

async function login(context: BrowserContext, account: ReturnType<typeof newAccount>) {
  await context.clearCookies();
  const response = await context.request.post('/v1/auth/login', {
    data: { identifier: account.email, password },
  });
  await json(response, 200, 'login through BFF');
  expect((await context.cookies()).some((cookie) => cookie.name === 'lembar_token' && cookie.httpOnly)).toBe(true);
}

test('@auth registration, invalid credentials, UI login, duplicate account and logout', async ({ browser }) => {
  const context = await browser.newContext({ baseURL: origin });
  try {
    const account = await register(context);
    await test.step('duplicate registration rejected', async () => {
      await json(await context.request.post('/v1/auth/register', { data: account }), 409, 'duplicate account');
    });
    await test.step('invalid login rejected', async () => {
      await context.clearCookies();
      await json(await context.request.post('/v1/auth/login', { data: { identifier: account.email, password: 'wrong-QA-123!' } }), 401, 'wrong password');
    });
    await test.step('real browser login and teacher dashboard', async () => {
      const page = await context.newPage();
      await page.goto('/masuk');
      await page.locator('form input[type="text"]').first().fill(account.email);
      await page.locator('form input[type="password"]').fill(password);
      const loginResponse = page.waitForResponse((r) => r.url().endsWith('/v1/auth/login') && r.request().method() === 'POST');
      await page.locator('form button[type="submit"]').click();
      expect((await loginResponse).status(), 'Browser login API response').toBe(200);
      const me = await json(await context.request.get('/v1/me'), 200, 'current user after browser login');
      expect(me.data.activeWorkspace?.id).toBeTruthy();
      await expect(page).toHaveURL(/\/app(?:\/|\?|$)/, { timeout: 30_000 });
      await expect(page.locator('body')).not.toContainText('Gagal memuat ringkasan. Coba lagi.');
      expect((await context.cookies()).some((cookie) => cookie.name === 'lembar_token' && cookie.httpOnly)).toBe(true);
    });
    await test.step('logout closes protected API access', async () => {
      await json(await context.request.post('/v1/auth/logout'), 200, 'logout');
      expect((await context.request.get('/v1/assessments')).status()).toBe(401);
    });
  } finally {
    await context.close();
  }
});

test('@upload PDF upload through Next BFF: valid PDF, content rejection and tenant isolation', async ({ browser }) => {
  const teacher = await browser.newContext({ baseURL: origin });
  const outsider = await browser.newContext({ baseURL: origin });
  try {
    await login(teacher, await register(teacher));
    await login(outsider, await register(outsider));
    const page = await teacher.newPage();
    await page.setContent('<h1>Materi Matematika QA</h1><p>Penjumlahan dua bilangan bulat.</p>');
    const pdf = await page.pdf({ format: 'A4' });
    const uploaded = await json(await teacher.request.post('/v1/uploads/sources/intake', {
      headers: { 'content-type': 'application/pdf' }, data: pdf,
    }), 201, 'PDF intake');
    expect(uploaded.data.uploadId).toBeTruthy();
    const id = uploaded.data.uploadId;
    await json(await teacher.request.post('/v1/uploads/sources/' + id + '/verify'), 200, 'verify PDF');
    await json(await teacher.request.post('/v1/uploads/sources/intake', {
      headers: { 'content-type': 'application/pdf' }, data: Buffer.from('not a PDF'),
    }), 415, 'reject fake PDF');
    expect([403, 404]).toContain((await outsider.request.get('/v1/uploads/sources/' + id)).status());
  } finally {
    await teacher.close();
    await outsider.close();
  }
});

test('@assessment teacher generate → actual worker → review → PDF → guest exam → results → revoke', async ({ browser }) => {
  const teacher = await browser.newContext({ baseURL: origin });
  const outsider = await browser.newContext({ baseURL: origin });
  const student = await browser.newContext({ baseURL: origin });
  try {
    await login(teacher, await register(teacher));
    await login(outsider, await register(outsider));
    let assessmentId = '';
    let jobId = '';
    let shareToken = '';
    let questions: Array<{ id: string; stem: string; answerKey: string }> = [];
    await test.step('submit generation via BFF and wait for real worker', async () => {
      const created = await json(await teacher.request.post('/v1/generate/submit', {
        headers: { 'idempotency-key': randomUUID() },
        data: {
          curriculumVersionId: '11111111-1111-1111-1111-111111111111',
          gradeId: 'official-grade-paud-paud',
          gradeLabel: 'PAUD',
          subjectId: 'subject-matematika',
          subjectLabel: 'Matematika QA',
          assessmentType: 'practice',
          academicYear: '2026/2027',
          durationMinutes: 30,
          questionCount: 2,
          questionTypeCounts: { multiple_choice: 2, short_answer: 0, essay: 0, true_false: 0 },
          difficulty: 'medium',
          reviewMode: 'quick',
          sourceMode: 'catalog',
          teacherFocus: 'penjumlahan sederhana',
          imageMode: 'none',
        },
      }), [200, 202], 'generate');
      assessmentId = created.data.assessmentId;
      jobId = created.data.jobId;
      expect(assessmentId).toBeTruthy();
      expect(jobId).toBeTruthy();
      await expect.poll(async () => {
        const job = await json(await teacher.request.get('/v1/jobs/' + jobId), 200, 'job progress');
        if (['failed', 'cancelled', 'dead_letter', 'partially_succeeded'].includes(job.data.status)) {
          throw new Error('Generation terminal state ' + job.data.status + ': ' + String(job.data.error?.code ?? ''));
        }
        return job.data.status;
      }, { timeout: 90_000, intervals: [500, 1000, 2000] }).toBe('succeeded');
      const detail = await json(await teacher.request.get('/v1/assessments/' + assessmentId), 200, 'read generated assessment');
      questions = detail.data.questions;
      expect(questions).toHaveLength(2);
      expect(questions.every((q) => q.answerKey === 'A')).toBe(true);
    });
    await test.step('review, finalize and cross-tenant protection', async () => {
      await json(await teacher.request.post('/v1/assessments/' + assessmentId + '/questions/bulk-accept', {
        data: { questionIds: questions.map((q) => q.id) },
      }), 200, 'accept questions');
      await json(await teacher.request.post('/v1/assessments/' + assessmentId + '/finalize', {
        data: { acknowledged: true },
      }), 200, 'finalize assessment');
      expect([403, 404]).toContain((await outsider.request.get('/v1/assessments/' + assessmentId)).status());
      expect([403, 404]).toContain((await outsider.request.get('/v1/jobs/' + jobId)).status());
    });
    await test.step('download real teacher and student PDF', async () => {
      for (const copy of ['teacher', 'student']) {
        const download = await teacher.request.get('/v1/assessments/' + assessmentId + '/download?copy=' + copy);
        expect(download.status(), copy + ' PDF status').toBe(200);
        expect(download.headers()['content-type']).toContain('application/pdf');
        expect((await download.body()).subarray(0, 5).toString()).toBe('%PDF-');
      }
    });
    await test.step('create share and confirm no answer keys in public response', async () => {
      const shared = await json(await teacher.request.post('/v1/shares', { data: { assessmentId, ttlSeconds: 3600 } }), 201, 'share link');
      shareToken = shared.data.token;
      expect(shareToken).toBeTruthy();
      const view = await json(await student.request.get('/v1/public/shares/' + shareToken), 200, 'public assessment');
      expect(view.data.questions).toHaveLength(2);
      for (const question of view.data.questions) {
        expect(question).not.toHaveProperty('answer');
        expect(question).not.toHaveProperty('answerKey');
        expect(question).not.toHaveProperty('explanation');
      }
      expect((await student.cookies()).some((cookie) => cookie.name === 'lembar_token')).toBe(false);
    });
    await test.step('student starts, autosaves and submits via real browser', async () => {
      const page = await student.newPage();
      await page.goto('/attempt/' + shareToken);
      await page.getByPlaceholder('Nama lengkap').fill('QA Student');
      await page.getByPlaceholder('cth. 5A').fill('5A');
      await page.getByRole('button', { name: 'Mulai asesmen' }).click();
      await expect(page.getByRole('radio', { name: /^A\./ }).first()).toBeVisible();
      const save = page.waitForResponse((r) => r.request().method() === 'PUT' && r.url().includes('/answers'), { timeout: 20_000 });
      await page.getByRole('radio', { name: /^A\./ }).first().check();
      expect((await save).status()).toBe(200);
      await page.reload();
      await expect(page.getByRole('radio', { name: /^A\./ }).first()).toBeChecked();
      await page.getByRole('button', { name: 'Berikutnya' }).click();
      await page.getByRole('radio', { name: /^A\./ }).first().check();
      await page.getByRole('button', { name: 'Kirim jawaban', exact: true }).click();
      await expect(page.getByRole('heading', { name: 'Jawaban terkirim' })).toBeVisible();
    });
    await test.step('teacher receives score and exports CSV; outsiders cannot access rows', async () => {
      const results = await json(await teacher.request.get('/v1/assessments/' + assessmentId + '/results'), 200, 'teacher results');
      expect(results.data).toEqual(expect.arrayContaining([expect.objectContaining({ guestName: 'QA Student', rawScore: 2, maxScore: 2 })]));
      const csv = await teacher.request.get('/v1/assessments/' + assessmentId + '/results.csv');
      expect(csv.status()).toBe(200);
      expect(await csv.text()).toContain('QA Student');
      expect((await student.request.get('/v1/assessments/' + assessmentId + '/results')).status()).toBe(401);
      const denied = await outsider.request.get('/v1/assessments/' + assessmentId + '/results');
      if (denied.status() === 200) expect((await denied.json()).data).toEqual([]);
      else expect([403, 404]).toContain(denied.status());
    });
    await test.step('revoke link and deny subsequent public reads', async () => {
      const revoked = await teacher.request.delete('/v1/shares/' + shareToken + '/revoke');
      expect([200, 204]).toContain(revoked.status());
      expect([403, 404, 410]).toContain((await student.request.get('/v1/public/shares/' + shareToken)).status());
    });
  } finally {
    await teacher.close();
    await outsider.close();
    await student.close();
  }
});
