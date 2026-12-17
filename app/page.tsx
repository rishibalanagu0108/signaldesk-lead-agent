import { LeadForm } from '@/components/lead-form';
import { Bot, Workflow } from 'lucide-react';

export default function Home() {
  return (
    <main className="mx-auto min-h-screen max-w-6xl px-4 py-8 sm:px-8">
      <header className="mb-8 flex items-start gap-3">
        <div className="rounded-xl bg-primary p-3 text-primary-foreground"><Bot className="size-6" /></div>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">SignalDesk Lead Agent</h1>
          <p className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground"><Workflow className="size-4" /> Web research and AI lead qualification</p>
        </div>
      </header>

      <LeadForm />
    </main>
  );
}
