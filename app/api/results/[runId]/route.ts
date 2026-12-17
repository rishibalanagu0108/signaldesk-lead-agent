import { createHash, timingSafeEqual } from 'node:crypto';
import { getRun } from 'workflow/api';
import type { LeadWorkflowResult } from '@/lib/types';

const headers = { 'Cache-Control': 'no-store' };

export async function GET(
  request: Request,
  { params }: { params: Promise<{ runId: string }> }
) {
  const { runId } = await params;
  const token = request.headers.get('authorization')?.match(/^Bearer ([A-Za-z0-9_-]{43})$/)?.[1];
  const unavailable = () => Response.json({ error: 'Results unavailable.' }, { status: 404, headers });

  if (!token || !/^wrun_[A-Za-z0-9]+$/.test(runId)) {
    return unavailable();
  }

  try {
    const run = getRun<LeadWorkflowResult>(runId);
    const status = await run.status;

    if (status !== 'completed') {
      return Response.json({ status }, { headers });
    }

    const result = await run.returnValue;
    if (!result || !/^[a-f0-9]{64}$/.test(result.resultTokenHash)) {
      return unavailable();
    }

    const expected = Buffer.from(result.resultTokenHash, 'hex');
    const actual = createHash('sha256').update(token).digest();
    if (!timingSafeEqual(expected, actual)) {
      return unavailable();
    }

    const { sources, research, qualification, emailDraft } = result;
    return Response.json({
      status,
      result: { sources, research, qualification, emailDraft }
    }, { headers });
  } catch {
    return Response.json({ error: 'Could not retrieve workflow results.' }, { status: 503, headers });
  }
}
