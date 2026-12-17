# SignalDesk Lead Agent

AI-powered inbound lead research and qualification for sales teams. SignalDesk searches public web sources, synthesizes the findings with Gemini, and helps prioritize incoming inquiries.

[Live demo](https://signaldesk-lead-agent.vercel.app/) · [GitHub](https://github.com/rishibalanagu0108/signaldesk-lead-agent)

## Features

- Lead capture with contact details, company, and inquiry.
- Exa web research with clickable source URLs and available highlights.
- Gemini research report with company context and lead intent.
- Four qualification categories (qualified, unqualified, follow-up, and support), with a supporting reason.
- Follow-up email drafting for qualified and follow-up leads, with optional Slack human review.
- Results dashboard that updates automatically as the durable background workflow completes.
- BotID protection for new submissions and token-protected access to research results.

## Try the live demo

Open the live URL, enter a synthetic lead, and select **Research lead**. The dashboard displays the web sources, research report, and qualification decision when processing finishes. For example, use **Taylor Example**, `taylor@example.com`, and **Example Research Demo** with a message describing a fictional sales team evaluating lead qualification.

The production synthetic test returned two Exa sources, a 2,581-character Gemini research report, and an **UNQUALIFIED** decision for the explicitly fictional lead. Results vary by query and provider response. Automatic outbound email delivery is a stub.

## Architecture

```mermaid
flowchart LR
    A[Next.js lead form] --> B[BotID-protected API]
    B --> C[Vercel Workflow]
    C --> D[Exa web research]
    D --> E[Gemini research report]
    E --> F[Gemini qualification]
    F --> G[Results dashboard]
    F -->|Qualified or follow-up| H[Gemini email draft]
    H --> G
    H --> I[Optional Slack review]
```

**Stack** — Next.js, React, TypeScript, Tailwind CSS, Vercel Workflow, AI SDK, Google Gemini 3.5 Flash-Lite, Exa, Zod, and BotID.

## Local development

Use Node.js 22 or newer and pnpm 10.

```bash
git clone https://github.com/rishibalanagu0108/signaldesk-lead-agent.git
cd signaldesk-lead-agent
corepack pnpm install --frozen-lockfile
cp .env.example .env.local
corepack pnpm dev
```

On Windows PowerShell, use `Copy-Item .env.example .env.local` to copy the environment file. Fill in the required keys before submitting a lead. Open [http://localhost:3000](http://localhost:3000).

| Environment variable | Purpose |
| --- | --- |
| `GOOGLE_GENERATIVE_AI_API_KEY` | Gemini API key from [Google AI Studio](https://aistudio.google.com/api-keys). |
| `EXA_API_KEY` | Web search API key from [Exa](https://dashboard.exa.ai/). |
| `SLACK_BOT_TOKEN` | Optional Slack bot token for human review. |
| `SLACK_SIGNING_SECRET` | Optional Slack request verification secret. |
| `SLACK_CHANNEL_ID` | Optional channel for approval messages. |

To build for production, run `corepack pnpm build`.

## Deployment

Import the repository into Vercel using the Next.js preset and repository root. Configure the two required provider keys in Production environment variables, then deploy. Slack approval messages require a configured Slack app, its credentials, and an interactivity request URL ending in `/api/slack`.

## Upstream credit

This portfolio adaptation imports [Vercel’s Lead Agent](https://github.com/vercel-labs/lead-agent/tree/5b273e0cc7b1f2872d372cbecda13043a7267ede). Original copyright and license are in [LICENSE](LICENSE). The upstream documentation is preserved in [UPSTREAM.md](UPSTREAM.md). This repository starts with a source import so its commit history records changes made here. The original contributor history is in the linked upstream repository.
