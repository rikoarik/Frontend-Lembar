import { beforeEach, describe, expect, it, vi } from 'vitest';

const { cookieGet, backendFetch } = vi.hoisted(() => ({
  cookieGet: vi.fn(),
  backendFetch: vi.fn(),
}));

vi.mock('next/headers', () => ({
  cookies: vi.fn(async () => ({ get: cookieGet })),
}));
vi.mock('@/src/lib/api/session', async (importOriginal) => {
  const original = await importOriginal<typeof import('@/src/lib/api/session')>();
  return { ...original, backendFetch };
});

function jwt(workspaceId = 'workspace-1') {
  const header = Buffer.from(JSON.stringify({ alg: 'none', typ: 'JWT' })).toString('base64url');
  const payload = Buffer.from(JSON.stringify({ userId: 'user-1', workspaceId })).toString(
    'base64url',
  );
  return `${header}.${payload}.signature`;
}

describe('POST /v1/generate/submit blueprint distribution', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    cookieGet.mockImplementation((name: string) =>
      name === 'lembar_token' ? { value: jwt() } : undefined,
    );
  });

  it('builds blueprintItems from questionTypeCounts instead of hardcoding multiple_choice', async () => {
    const { POST } = await import('./route');

    backendFetch
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({ assessment: { id: 'assessment-1' }, version: { id: 'version-1' } }),
          { status: 201, headers: { 'content-type': 'application/json' } },
        ),
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ jobId: 'job-1', status: 'queued' }), {
          status: 202,
          headers: { 'content-type': 'application/json' },
        }),
      );

    const request = new Request('http://localhost/api/v1/generate/submit', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'idempotency-key': 'idem-1' },
      body: JSON.stringify({
        curriculumVersionId: 'cv-1',
        gradeId: 'grade-1',
        subjectId: 'subject-1',
        assessmentType: 'promotion',
        academicYear: '2026/2027',
        gradeLabel: 'Kelas 4',
        subjectLabel: 'Matematika',
        durationMinutes: 90,
        difficulty: 'hard',
        questionCount: 7,
        questionTypeCounts: {
          multiple_choice: 2,
          short_answer: 2,
          essay: 2,
          true_false: 1,
        },
        sourceMode: 'katalog+pdf',
        materialIds: ['material-1', 'material-2'],
        teacherFocus: 'pecahan',
        materialText: 'Pecahan senilai memiliki nilai yang sama.',
        exampleQuestion: 'Gunakan konteks pembagian kue yang berbeda.',
        sourceId: 'upload-1',
        sourceIds: ['upload-1', 'upload-2'],
        imageMode: 'auto',
        imageMaxCount: 4,
        imageStyle: 'diagram',
      }),
    });

    const response = await POST(request as never);

    expect(response.status).toBe(202);
    const assessmentBody = JSON.parse(
      String((backendFetch.mock.calls[0]?.[1] as RequestInit).body),
    );
    const jobBody = JSON.parse(String((backendFetch.mock.calls[1]?.[1] as RequestInit).body));
    const expected = [
      'multiple_choice',
      'multiple_choice',
      'short_answer',
      'short_answer',
      'essay',
      'essay',
      'true_false',
    ];

    expect(assessmentBody).toMatchObject({
      assessmentType: 'promotion',
      academicYear: '2026/2027',
      gradeLabel: 'Kelas 4',
      subjectLabel: 'Matematika',
      durationMinutes: 90,
      imageGeneration: { mode: 'auto', maxImages: 4, style: 'diagram' },
      generationContext: {
        sourceMode: 'catalog_and_pdf',
        materialIds: ['material-1', 'material-2'],
        teacherFocus: 'pecahan',
        materialText: 'Pecahan senilai memiliki nilai yang sama.',
        exampleQuestion: 'Gunakan konteks pembagian kue yang berbeda.',
      },
    });
    expect(assessmentBody.blueprintItems).toHaveLength(7);
    expect(
      assessmentBody.blueprintItems.map((item: { questionType: string }) => item.questionType),
    ).toEqual(expected);
    expect(
      assessmentBody.blueprintItems.map((item: { sequence: number }) => item.sequence),
    ).toEqual([0, 1, 2, 3, 4, 5, 6]);
    expect(
      assessmentBody.blueprintItems.every(
        (item: { difficulty: string }) => item.difficulty === 'hard',
      ),
    ).toBe(true);
    expect(
      assessmentBody.blueprintItems.every(
        (item: { sourceUploadId: string | null }, i: number) =>
          item.sourceUploadId === (i % 2 ? 'upload-2' : 'upload-1'),
      ),
    ).toBe(true);
    expect(assessmentBody.sourceUploadIds).toEqual(['upload-1', 'upload-2']);
    expect(jobBody.payload.blueprintItems).toEqual(assessmentBody.blueprintItems);
    expect(jobBody.payload.generationContext).toEqual(assessmentBody.generationContext);
    expect(jobBody.payload.imageGeneration).toEqual({
      mode: 'auto',
      maxImages: 4,
      style: 'diagram',
    });
  });

  it('creates a deterministic easy/medium/hard mix instead of collapsing mixed difficulty to medium', async () => {
    const { POST } = await import('./route');

    backendFetch
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            assessment: { id: 'assessment-mixed' },
            version: { id: 'version-mixed' },
          }),
          { status: 201, headers: { 'content-type': 'application/json' } },
        ),
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ jobId: 'job-mixed', status: 'queued' }), {
          status: 202,
          headers: { 'content-type': 'application/json' },
        }),
      );

    await POST(
      new Request('http://localhost/api/v1/generate/submit', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          curriculumVersionId: 'cv-1',
          gradeId: 'grade-1',
          subjectId: 'subject-1',
          questionCount: 10,
          difficulty: 'mixed',
          questionTypeCounts: {
            multiple_choice: 10,
            short_answer: 0,
            essay: 0,
            true_false: 0,
          },
        }),
      }) as never,
    );

    const assessmentBody = JSON.parse(
      String((backendFetch.mock.calls[0]?.[1] as RequestInit).body),
    );
    expect(
      assessmentBody.blueprintItems.map((item: { difficulty: string }) => item.difficulty),
    ).toEqual([
      'easy',
      'easy',
      'easy',
      'medium',
      'medium',
      'medium',
      'medium',
      'hard',
      'hard',
      'hard',
    ]);
  });

  it('clamps questionCount and keeps a single surviving type when counts collapse to one type', async () => {
    const { POST } = await import('./route');

    backendFetch
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({ assessment: { id: 'assessment-2' }, version: { id: 'version-2' } }),
          { status: 201, headers: { 'content-type': 'application/json' } },
        ),
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ jobId: 'job-2', status: 'queued' }), {
          status: 202,
          headers: { 'content-type': 'application/json' },
        }),
      );

    const request = new Request('http://localhost/api/v1/generate/submit', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        curriculumVersionId: 'cv-1',
        gradeId: 'grade-1',
        subjectId: 'subject-1',
        assessmentType: 'practice',
        difficulty: 'mixed',
        questionCount: 0,
        questionTypeCounts: {
          multiple_choice: 0,
          short_answer: 0,
          essay: 1,
          true_false: 0,
        },
        imageMode: 'unsupported',
        imageMaxCount: 0,
        imageStyle: 'photo',
      }),
    });

    await POST(request as never);

    const assessmentBody = JSON.parse(
      String((backendFetch.mock.calls[0]?.[1] as RequestInit).body),
    );
    expect(assessmentBody.blueprintItems).toEqual([
      expect.objectContaining({
        sequence: 0,
        questionType: 'essay',
        difficulty: 'medium',
        sourceUploadId: null,
      }),
    ]);
    expect(assessmentBody.imageGeneration).toEqual({
      mode: 'none',
      maxImages: 1,
      style: 'auto',
    });
    const jobBody = JSON.parse(String((backendFetch.mock.calls[1]?.[1] as RequestInit).body));
    expect(jobBody.payload.imageGeneration).toEqual(assessmentBody.imageGeneration);
  });
});
