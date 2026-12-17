'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
import { z } from 'zod';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet
} from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { formSchema, type LeadResearchResult } from '@/lib/types';
import { LeadResults } from '@/components/lead-results';
import { toast } from 'sonner';

export function LeadForm() {
  const [run, setRun] = useState<{ runId: string; resultToken: string } | null>(null);
  const [pending, setPending] = useState(false);
  const [result, setResult] = useState<LeadResearchResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [canRetry, setCanRetry] = useState(false);

  useEffect(() => {
    if (!run || !pending) return;
    const controller = new AbortController();
    const deadline = Date.now() + 180_000;
    let timer: ReturnType<typeof setTimeout>;

    function stop(message: string, retry: boolean) {
      setError(message);
      setCanRetry(retry);
      setPending(false);
    }

    async function poll() {
      try {
        const response = await fetch(`/api/results/${run!.runId}`, {
          headers: { Authorization: `Bearer ${run!.resultToken}` },
          cache: 'no-store',
          signal: controller.signal
        });
        if (controller.signal.aborted) return;
        if (!response.ok) {
          if (response.status === 404) return stop('These research results are unavailable.', false);
          throw new Error('Status request failed');
        }
        const data = await response.json();
        if (data.status === 'completed') {
          setResult(data.result);
          setError(null);
          setPending(false);
          return;
        }
        if (data.status === 'failed' || data.status === 'cancelled') {
          return stop('The research workflow ended before it could produce results. You can submit again.', false);
        }
      } catch {
        if (controller.signal.aborted) return;
      }
      if (controller.signal.aborted) return;
      if (Date.now() >= deadline) {
        return stop('The results are taking longer than expected. Check again to resume waiting.', true);
      }
      timer = setTimeout(poll, 2500);
    }

    void poll();
    return () => {
      controller.abort();
      clearTimeout(timer);
    };
  }, [run, pending]);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: '',
      name: '',
      phone: '',
      company: '',
      message: ''
    }
  });

  async function onSubmit(data: z.infer<typeof formSchema>) {
    try {
      const response = await fetch('/api/submit', {
        method: 'POST',
        body: JSON.stringify(data)
      });
      const submission = await response.json().catch(() => null);
      if (!response.ok) {
        toast.error(response.status === 503 && submission?.error
          ? submission.error
          : 'Form submission failed');
        return;
      }
      setResult(null);
      setError(null);
      setCanRetry(false);
      setRun({ runId: submission.runId, resultToken: submission.resultToken });
      setPending(true);
      toast.success('Lead submitted. Research started.');
    } catch {
      toast.error('Form submission failed. Please try again.');
    }
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,420px)_minmax(0,1fr)] lg:items-start">
      <div className="rounded-xl border bg-card p-5 sm:p-6">
        <h2 className="mb-5 text-lg font-semibold">New lead</h2>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <FieldSet>
          <FieldLegend>Contact Information</FieldLegend>
          <FieldDescription>
            Please provide your contact details so we can reach you.
          </FieldDescription>
          <FieldGroup>
            <Controller
              name="email"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="email">
                    Business Email <span className="text-destructive">*</span>
                  </FieldLabel>
                  <Input
                    {...field}
                    id="email"
                    type="email"
                    aria-invalid={fieldState.invalid}
                    placeholder="john@company.com"
                    autoComplete="email"
                  />
                  <FieldDescription>
                    Please use your work email address.
                  </FieldDescription>
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />

            <div className="grid grid-cols-2 gap-4">
              <Controller
                name="name"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="name">
                      Name <span className="text-destructive">*</span>
                    </FieldLabel>
                    <Input
                      {...field}
                      id="name"
                      aria-invalid={fieldState.invalid}
                      placeholder="John Doe"
                      autoComplete="name"
                    />
                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </Field>
                )}
              />

              <Controller
                name="phone"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="phone">Phone</FieldLabel>
                    <Input
                      {...field}
                      id="phone"
                      type="tel"
                      aria-invalid={fieldState.invalid}
                      placeholder="(555) 123-4567"
                      autoComplete="tel"
                    />
                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </Field>
                )}
              />
            </div>

            <Controller
              name="company"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="company">Company</FieldLabel>
                  <Input
                    {...field}
                    id="company"
                    aria-invalid={fieldState.invalid}
                    placeholder="Acme Inc."
                    autoComplete="organization"
                  />
                  <FieldDescription>
                    Optional: Tell us where you work.
                  </FieldDescription>
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
          </FieldGroup>
        </FieldSet>

        <FieldSet>
          <FieldLegend>Your Message</FieldLegend>
          <FieldDescription>
            Tell us about your project or inquiry.
          </FieldDescription>
          <FieldGroup>
            <Controller
              name="message"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="message">
                    Message <span className="text-destructive">*</span>
                  </FieldLabel>
                  <Textarea
                    {...field}
                    id="message"
                    aria-invalid={fieldState.invalid}
                    placeholder="Tell us about your project or inquiry..."
                    rows={6}
                    className="resize-none"
                  />
                  <FieldDescription>
                    {field.value.length}/500 characters
                  </FieldDescription>
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
          </FieldGroup>
        </FieldSet>

        <div className="flex gap-3">
          <Button type="button" variant="outline" onClick={() => form.reset()} disabled={pending}>
            Reset
          </Button>
          <Button type="submit" disabled={form.formState.isSubmitting || pending}>
            {form.formState.isSubmitting ? 'Submitting...' : pending ? 'Researching…' : 'Research lead'}
          </Button>
        </div>
      </form>
      </div>
      <LeadResults result={result} pending={pending} error={error} retry={canRetry ? () => {
        setError(null);
        setCanRetry(false);
        setPending(true);
      } : undefined} />
    </div>
  );
}
