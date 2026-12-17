# SignalDesk Lead Agent

An inbound lead qualification and research workflow with response drafting and optional Slack review.

Use Node.js 22 and pnpm 10. Copy .env.example to .env.local, fill in the Gemini and Exa keys, then run pnpm install and pnpm dev. Set `GOOGLE_GENERATIVE_AI_API_KEY` with an [AI Studio](https://aistudio.google.com/api-keys) key from a Free Tier project. Gemini 3.5 Flash-Lite performs research synthesis, qualification and drafting. Exa retrieves and records web sources in the `stepFindSources` workflow trace. The Slack token, signing secret and channel ID enable approval messages. Outbound delivery remains a stub in the upstream template.

## Upstream credit

This portfolio adaptation imports [Vercel’s Lead Agent](https://github.com/vercel-labs/lead-agent/tree/5b273e0cc7b1f2872d372cbecda13043a7267ede). Original copyright and license are in [LICENSE](LICENSE). The upstream documentation is preserved in [UPSTREAM.md](UPSTREAM.md). This repository starts with a source import so its commit history records changes made here. The original contributor history is in the linked upstream repository.
