import { formSchema } from '@/lib/types';
import { checkBotId } from 'botid/server';
import { start } from 'workflow/api';
import { workflowInbound } from '@/workflows/inbound';
import { createHash, randomBytes } from 'node:crypto';

export async function POST(request: Request) {
  if (!process.env.EXA_API_KEY) {
    return Response.json({ error: 'Lead research is not configured.' }, { status: 503 });
  }
  if (!process.env.GOOGLE_GENERATIVE_AI_API_KEY) {
    return Response.json({ error: 'The Gemini model is not configured.' }, { status: 503 });
  }

  const verification = await checkBotId();

  if (verification.isBot) {
    return Response.json({ error: 'Access denied' }, { status: 403 });
  }

  const body = await request.json();

  const parsedBody = formSchema.safeParse(body);
  if (!parsedBody.success) {
    return Response.json({ error: parsedBody.error.message }, { status: 400 });
  }

  const resultToken = randomBytes(32).toString('base64url');
  const resultTokenHash = createHash('sha256').update(resultToken).digest('hex');
  const run = await start(workflowInbound, [parsedBody.data, resultTokenHash]);

  return Response.json(
    { message: 'Form submitted successfully', runId: run.runId, resultToken },
    { status: 200, headers: { 'Cache-Control': 'no-store' } }
  );
}
