import {
  humanFeedback,
  qualify,
  researchAgent,
  writeEmail
} from '@/lib/services';
import { FormSchema, QualificationSchema } from '@/lib/types';
import { getExa } from '@/lib/exa';

/**
 * step to qualify the lead
 */
export const stepQualify = async (data: FormSchema, research: string) => {
  'use step';

  const qualification = await qualify(data, research);
  console.info('[SignalDesk] stepQualify completed with Gemini:', qualification.category);
  return qualification;
};

/**
 * step to research the lead
 */
export const stepFindSources = async (data: FormSchema) => {
  'use step';

  const domain = data.email.slice(data.email.lastIndexOf('@') + 1);
  const query = [data.company?.trim(), domain].filter(Boolean).join(' ');
  const { results } = await getExa().searchAndContents(query, {
    numResults: 2,
    highlights: true
  });

  console.info('[SignalDesk] stepFindSources completed with Exa:', results.length, 'sources');
  return results.map(({ title, url, highlights }) => ({
    title: title ?? url,
    url,
    highlights: highlights ?? []
  }));
};

export const stepResearch = async (
  data: FormSchema,
  sources: Awaited<ReturnType<typeof stepFindSources>>
) => {
  'use step';

  const { text: research } = await researchAgent.generate({
    prompt: `Research the lead: ${JSON.stringify(data)}\nExa sources: ${JSON.stringify(sources)}`
  });

  console.info('[SignalDesk] stepResearch completed with Gemini:', research.length, 'characters');
  return research;
};

/**
 * step to write an email for the lead
 */
export const stepWriteEmail = async (
  research: string,
  qualification: QualificationSchema
) => {
  'use step';

  const email = await writeEmail(research, qualification);
  console.info('[SignalDesk] stepWriteEmail completed with Gemini:', email.length, 'characters');
  return email;
};

/**
 * step to get human feedback for the email
 */
export const stepHumanFeedback = async (
  research: string,
  email: string,
  qualification: QualificationSchema
) => {
  'use step';

  if (!process.env.SLACK_BOT_TOKEN || !process.env.SLACK_SIGNING_SECRET) {
    console.warn(
      '⚠️  SLACK_BOT_TOKEN or SLACK_SIGNING_SECRET is not set, skipping human feedback step'
    );
    return;
  }

  const slackMessage = await humanFeedback(research, email, qualification);
  return slackMessage;
};
