import type { FormSchema, LeadWorkflowResult } from '@/lib/types';
import {
  stepFindSources,
  stepHumanFeedback,
  stepQualify,
  stepResearch,
  stepWriteEmail
} from './steps';

/**
 * workflow to handle the inbound lead
 * - research the lead
 * - qualify the lead
 * - if the lead is qualified or follow up:
 *   - write an email for the lead
 *   - get human feedback for the email
 *   - send the email to the human for approval
 * - if the lead is not qualified or follow up:
 *   - take other actions here based on other qualification categories
 */
export const workflowInbound = async (
  data: FormSchema,
  resultTokenHash: string
): Promise<LeadWorkflowResult> => {
  'use workflow';

  const sources = await stepFindSources(data);
  const research = await stepResearch(data, sources);
  const qualification = await stepQualify(data, research);
  let emailDraft: string | null = null;

  if (
    qualification.category === 'QUALIFIED' ||
    qualification.category === 'FOLLOW_UP'
  ) {
    emailDraft = await stepWriteEmail(research, qualification);
    await stepHumanFeedback(research, emailDraft, qualification);
  }

  return { sources, research, qualification, emailDraft, resultTokenHash };
};
