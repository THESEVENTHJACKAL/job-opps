# Decision Log

This log records the resolutions applied while scaffolding. ADRs in `docs/adr/` give the full reasoning for T1–T5. All defaults are **reversible** and must be re-opened if their reversal criteria are met.

## Technical questions (Technical PRD §21)

| ID | Question | Applied default | Status |
|---|---|---|---|
| T1 | Deployment region | Single region, configured via env; region chosen after legal review | Accepted — ADR-0001 |
| T2 | Session model | httpOnly cookie BFF session; no browser tokens | Accepted — ADR-0002 |
| T3 | Tenancy enforcement | App-layer authoritative; RLS templates deferred | Accepted — ADR-0003 |
| T4 | Verification evidence | JSONB evidence schema; type-specific defaults | Accepted — ADR-0004 |
| T5 | Profile visibility | `PRIVATE` default; application-first discovery | Accepted — ADR-0005 |
| T6 | Messaging start policy | Application / invitation / opt-in discovery only | Accepted via ADR-0005 |
| T7 | Salary display | Optional, `salary_disclosed` flag; NGN default, other currencies allowed | Accepted — product confirmation still needed |
| T8 | AI budget and quotas | Env-configurable daily quotas: seeker 50, employer 100; monthly cap via provider alert | Accepted — finance confirmation needed |
| T9 | File limits and scanning | PDF/DOC/DOCX ≤ 10 MB; images ≤ 5 MB; scan required before use | Accepted — vendor TBD |
| T10 | Search scale threshold | Postgres FTS first; dedicated search at p95 > 300ms after tuning | Accepted — measure after launch |
| T11 | Retention periods | Use Technical PRD §7.6 values as defaults | Pending legal review |
| T12 | WhatsApp integration | Disabled; opt-in only, P2 | Deferred |
| T13 | AI provider | Google Gemini via server-side REST adapter; deterministic stub when `GEMINI_API_KEY` is absent | User-selected — supersedes the source PRD's OpenAI example |

## Product questions (source PRD §19) — assumptions used by the scaffold

| Source Q | Assumption used | Must be confirmed by |
|---|---|---|
| Q1 Launch market | Nigeria-first, English, NGN display; other locations/currencies representable | Product |
| Q2 Job categories | Generic taxonomy; no category hard-coding in schema | Product |
| Q3 Verification evidence | See ADR-0004 | Product + legal |
| Q4 Profile visibility | See ADR-0005 | Product |
| Q5 Messaging | See ADR-0005 | Product + trust |
| Q6 Salary display | Optional with disclosure flag | Product |
| Q7 Monetization | None in MVP; no paid placement surfaces in scaffold | Product |
| Q8 AI budget | See T8 and T13; Gemini quota/budget still needs finance sign-off | Product + finance |
| Q9 Support operations | Admin queues scaffolded; staffing not assumed | Operations |
| Q10 Brand | Working name "Talent Opportunity Platform" used only as a placeholder | Product |

> Do not treat these assumptions as final product decisions. They exist so implementation can proceed without blocking on discovery.
