import { cookies } from 'next/headers';
import { NextResponse, type NextRequest } from 'next/server';
import {
  backendFetch,
  JWT_COOKIE,
  SESSION_COOKIE,
  TRIAL_DEVICE_COOKIE,
} from '@/src/lib/api/session';
import {
  normalizeQuestionTypeCounts,
  QUESTION_TYPES,
  type QuestionType,
  type QuestionTypeCounts,
} from '@/src/features/generate/types';

function claims(token: string): { userId?: string; workspaceId?: string } {
  try {
    return JSON.parse(Buffer.from(token.split('.')[1] ?? '', 'base64url').toString('utf8'));
  } catch {
    return {};
  }
}

function toQuestionTypeCounts(value: unknown): QuestionTypeCounts {
  const raw = value as Partial<Record<QuestionType, unknown>> | null | undefined;
  return {
    multiple_choice: Number(raw?.multiple_choice) || 0,
    short_answer: Number(raw?.short_answer) || 0,
    essay: Number(raw?.essay) || 0,
    true_false: Number(raw?.true_false) || 0,
  };
}

function pdfIds(body: Record<string, unknown>) {
  return [
    ...new Set(
      [body.sourceId, ...(Array.isArray(body.sourceIds) ? body.sourceIds : [])].filter(
        (id): id is string => typeof id === 'string' && !!id,
      ),
    ),
  ];
}
function sanitizeGenerationContext(body: Record<string, unknown>) {
  const sourceMode =
    body.sourceMode === 'pdf' || (body.sourceMode === 'pustaka' && body.sourceId)
      ? 'pdf'
      : body.sourceMode === 'katalog+pdf' || pdfIds(body).length > 0
        ? 'catalog_and_pdf'
        : 'catalog';
  const materialIds = Array.isArray(body.materialIds)
    ? body.materialIds
        .filter((id): id is string => typeof id === 'string' && id.length > 0)
        .slice(0, 50)
    : [];

  return {
    sourceMode,
    materialIds,
    ...(typeof body.materialText === 'string' && body.materialText.trim()
      ? { materialText: body.materialText.slice(0, 16000) }
      : {}),
    teacherFocus:
      typeof body.teacherFocus === 'string' ? body.teacherFocus.trim().slice(0, 500) : '',
    exampleQuestion:
      typeof body.exampleQuestion === 'string' ? body.exampleQuestion.trim().slice(0, 2_000) : '',
  };
}

function sanitizeImageGeneration(body: Record<string, unknown>) {
  const rawMaxImages = Number(body.imageMaxCount);
  const maxImages = Math.min(
    5,
    Math.max(1, Number.isFinite(rawMaxImages) ? Math.floor(rawMaxImages) : 2),
  );
  const style =
    body.imageStyle === 'diagram' || body.imageStyle === 'illustration' ? body.imageStyle : 'auto';

  return {
    mode: body.imageMode === 'auto' ? 'auto' : 'none',
    maxImages,
    style,
  };
}

function buildDifficultyDistribution(count: number, requested: string) {
  if (requested !== 'mixed') return Array.from({ length: count }, () => requested);

  // Keep a stable 30/40/30 mix so repeated generation is reproducible while
  // preserving a slightly larger middle band for the default teacher workflow.
  const easyCount = Math.round(count * 0.3);
  const hardCount = Math.round(count * 0.3);
  const mediumCount = count - easyCount - hardCount;
  return [
    ...Array.from({ length: easyCount }, () => 'easy'),
    ...Array.from({ length: mediumCount }, () => 'medium'),
    ...Array.from({ length: hardCount }, () => 'hard'),
  ];
}

function buildBlueprintItems(
  body: Record<string, unknown>,
  count: number,
  requestedDifficulty: string,
) {
  const normalizedCounts = normalizeQuestionTypeCounts(
    count,
    toQuestionTypeCounts(body.questionTypeCounts),
  );
  const difficulties = buildDifficultyDistribution(count, requestedDifficulty);
  const uploads = pdfIds(body);
  let sequence = 0;

  return QUESTION_TYPES.flatMap((questionType) =>
    Array.from({ length: normalizedCounts[questionType] }, () => ({
      sequence,
      questionType,
      difficulty: difficulties[sequence++] ?? 'medium',
      cognitiveLevel: null,
      topicHint: String(body.teacherFocus || body.subjectId || ''),
      outcomeId: null,
      sourceUploadId: uploads.length ? uploads[(sequence - 1) % uploads.length] : null,
    })),
  );
}

export async function POST(request: NextRequest) {
  const jar = await cookies();
  const token = jar.get(JWT_COOKIE)?.value || jar.get(SESSION_COOKIE)?.value;
  const trialDeviceToken = jar.get(TRIAL_DEVICE_COOKIE)?.value;
  if (!token) {
    return NextResponse.json(
      {
        error: {
          code: 'AUTH_REQUIRED',
          message: 'Silakan masuk terlebih dahulu.',
          retryable: false,
        },
      },
      { status: 401 },
    );
  }

  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body) {
    return NextResponse.json(
      {
        error: {
          code: 'VALIDATION_FAILED',
          message: 'Konfigurasi soal wajib diisi.',
          retryable: false,
        },
      },
      { status: 400 },
    );
  }

  const jwt = claims(token);
  const workspaceId = jwt.workspaceId;
  const actorId = jwt.userId;
  if (!workspaceId || !actorId) {
    return NextResponse.json(
      {
        error: {
          code: 'AUTH_REQUIRED',
          message: 'Workspace atau pengguna tidak ditemukan.',
          retryable: false,
        },
      },
      { status: 401 },
    );
  }

  const idempotencyKey = request.headers.get('idempotency-key') || crypto.randomUUID();
  const count = Math.min(200, Math.max(1, Number(body.questionCount) || 1));
  if (pdfIds(body).length > count)
    return NextResponse.json(
      {
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Jumlah soal minimal sama dengan jumlah PDF.',
          retryable: false,
        },
      },
      { status: 400 },
    );
  const reviewMode = body.reviewMode === 'detail' ? 'detail' : 'quick';
  const requestedDifficulty = String(body.difficulty || 'medium');
  const blueprintItems = buildBlueprintItems(body, count, requestedDifficulty);
  const generationContext = sanitizeGenerationContext(body);
  const imageGeneration = sanitizeImageGeneration(body);

  const assessmentResponse = await backendFetch(
    `/v1/workspaces/${encodeURIComponent(workspaceId)}/assessments`,
    {
      method: 'POST',
      token,
      headers: {
        'Idempotency-Key': `${idempotencyKey}:assessment`,
        'x-actor-user-id': actorId,
      },
      body: JSON.stringify({
        title:
          `${String(body.subjectLabel || body.subjectId || 'Lembar soal')} ${String(body.gradeLabel || body.gradeId || '')}`.trim(),
        curriculumVersionId: String(
          body.curriculumVersionId || '11111111-1111-1111-1111-111111111111',
        ),
        gradeId: String(body.gradeId || ''),
        gradeLabel: typeof body.gradeLabel === 'string' ? body.gradeLabel : undefined,
        subjectId: String(body.subjectId || ''),
        subjectLabel: typeof body.subjectLabel === 'string' ? body.subjectLabel : undefined,
        assessmentType: typeof body.assessmentType === 'string' ? body.assessmentType : undefined,
        academicYear: typeof body.academicYear === 'string' ? body.academicYear : undefined,
        durationMinutes: Number.isFinite(Number(body.durationMinutes))
          ? Number(body.durationMinutes)
          : undefined,
        sourceUploadIds: pdfIds(body),
        reviewMode,
        generationContext,
        blueprintItems,
        imageGeneration,
      }),
    },
  );
  const assessmentPayload = (await assessmentResponse.json().catch(() => null)) as {
    assessment?: { id?: string };
    version?: { id?: string };
    blueprintItems?: unknown[];
    error?: unknown;
  } | null;
  if (
    !assessmentResponse.ok ||
    !assessmentPayload?.assessment?.id ||
    !assessmentPayload.version?.id
  ) {
    return NextResponse.json(
      (!assessmentResponse.ok && assessmentPayload?.error ? assessmentPayload : null) ?? {
        error: { code: 'UPSTREAM_ERROR', message: 'Gagal membuat asesmen.' },
      },
      { status: assessmentResponse.ok ? 502 : assessmentResponse.status },
    );
  }

  const jobResponse = await backendFetch('/v1/jobs', {
    method: 'POST',
    token,
    headers: trialDeviceToken ? { 'x-trial-device-token': trialDeviceToken } : undefined,
    body: JSON.stringify({
      workspaceId,
      actorId,
      operation: 'assessment_generation',
      idempotencyKey: `${idempotencyKey}:generation`,
      quotaUnits: 1,
      payload: {
        assessmentId: assessmentPayload.assessment.id,
        assessmentVersionId: assessmentPayload.version.id,
        reviewMode,
        blueprintSchemaVersion: '1.0',
        blueprintItems,
        generationContext,
        imageGeneration,
      },
    }),
  });
  const jobPayload = (await jobResponse.json().catch(() => null)) as {
    jobId?: string;
    status?: string;
    error?: unknown;
  } | null;
  if (!jobResponse.ok || typeof jobPayload?.jobId !== 'string' || !jobPayload.jobId.trim()) {
    return NextResponse.json(
      (!jobResponse.ok && jobPayload?.error ? jobPayload : null) ?? {
        error: { code: 'UPSTREAM_ERROR', message: 'Gagal memulai proses pembuatan soal.' },
      },
      { status: jobResponse.ok ? 502 : jobResponse.status },
    );
  }

  return NextResponse.json(
    {
      data: {
        status: 'accepted',
        jobId: jobPayload.jobId,
        assessmentId: assessmentPayload.assessment.id,
        compositionId: assessmentPayload.version.id,
      },
    },
    { status: jobResponse.status === 200 ? 200 : 202 },
  );
}
