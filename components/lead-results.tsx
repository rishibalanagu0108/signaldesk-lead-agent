'use client';

import { CheckCircle2, ExternalLink, Globe, Loader2, Sparkles, Target } from 'lucide-react';
import Markdown from 'react-markdown';
import { Button } from '@/components/ui/button';
import type { LeadResearchResult } from '@/lib/types';

const markdownStyle = 'space-y-3 text-sm leading-relaxed [&_h1]:font-semibold [&_h2]:font-semibold [&_h3]:font-semibold [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5 [&_a]:underline [&_a]:break-all';

type Props = {
  result: LeadResearchResult | null;
  pending: boolean;
  error: string | null;
  retry?: () => void;
};

export function LeadResults({ result, pending, error, retry }: Props) {
  return (
    <section className="min-w-0 space-y-5" aria-label="Lead research results">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-lg font-semibold">Research results</h2>
        {result && <span className="flex items-center gap-1.5 text-sm text-emerald-700 dark:text-emerald-400"><CheckCircle2 className="size-4" /> Complete</span>}
      </div>
      <div aria-live="polite">
        {!result && (
          <div className="rounded-xl border bg-card p-6">
            <div className="mb-3 flex items-center gap-2 font-medium">
              {pending ? <Loader2 className="size-5 animate-spin" /> : <Sparkles className="size-5" />}
              {pending ? 'Researching your lead…' : error ? 'Research status' : 'Ready to research'}
            </div>
            <p className="text-sm text-muted-foreground">
              {error ?? (pending
                ? 'Exa searches the web, then Gemini analyzes the lead and evaluates its sales potential.'
                : 'Submit a lead to see the live web sources, AI research report, and qualification decision here.')}
            </p>
            {retry && <Button className="mt-4" variant="outline" onClick={retry}>Check again</Button>}
          </div>
        )}
      </div>
      <div className="rounded-xl border bg-card p-5">
        <h3 className="mb-3 flex items-center gap-2 font-semibold"><Globe className="size-5 text-blue-600" /> Exa web research
          {result && <span className="ml-auto text-sm font-normal text-muted-foreground">{result.sources.length} sources</span>}
        </h3>
        {result ? (
          <div className="space-y-3">
            {result.sources.map((source, index) => (
              <article key={`${source.url}-${index}`} className="rounded-lg border p-3">
                {/^https?:\/\//i.test(source.url) ? (
                  <a className="flex items-start gap-1.5 break-words text-sm font-medium text-blue-700 underline-offset-4 hover:underline dark:text-blue-400" href={source.url} target="_blank" rel="noreferrer">
                    <span className="min-w-0">{source.title}</span><ExternalLink className="mt-0.5 size-3.5 shrink-0" />
                  </a>
                ) : <p className="text-sm font-medium break-words">{source.title}</p>}
                <p className="mt-1 break-all text-xs text-muted-foreground">{source.url}</p>
                {source.highlights.map((highlight, i) => <p key={i} className="mt-2 text-sm leading-relaxed">{highlight}</p>)}
              </article>
            ))}
            {result.sources.length === 0 && <p className="text-sm text-muted-foreground">Exa returned no sources for this lead.</p>}
          </div>
        ) : <p className="text-sm text-muted-foreground">Public web sources and available highlights.</p>}
      </div>
      <div className="rounded-xl border bg-card p-5">
        <h3 className="mb-3 flex items-center gap-2 font-semibold"><Sparkles className="size-5 text-violet-600" /> Gemini research report</h3>
        {result ? <div className={markdownStyle}><Markdown>{result.research}</Markdown></div> : <p className="text-sm text-muted-foreground">Company context, lead intent, and research insights.</p>}
      </div>
      <div className="rounded-xl border bg-card p-5">
        <h3 className="mb-3 flex items-center gap-2 font-semibold"><Target className="size-5 text-emerald-600" /> Lead qualification</h3>
        {result ? (
          <div className="space-y-3">
            <span className="inline-flex rounded-md bg-muted px-2.5 py-1 text-sm font-semibold">{result.qualification.category.replaceAll('_', ' ')}</span>
            <p className="text-sm leading-relaxed">{result.qualification.reason}</p>
          </div>
        ) : <p className="text-sm text-muted-foreground">Gemini's qualification decision and supporting reasoning.</p>}
      </div>
      {result?.emailDraft && (
        <div className="rounded-xl border bg-card p-5">
          <h3 className="mb-3 font-semibold">Gemini follow-up draft</h3>
          <div className={markdownStyle}><Markdown>{result.emailDraft}</Markdown></div>
        </div>
      )}
    </section>
  );
}
