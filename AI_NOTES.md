# AI notes

How Claude was used to build this project. Updated as the work goes on.

## How I used Claude

- **Planning.** Claude read the brief and proposed the stack and a staged plan (foundation → landing → centrepiece → reservation flow → polish). I reviewed and approved each choice.
- **Foundation (stage 1).** Claude Code set up the monorepo, wrote `CLAUDE.md`, the design tokens, ESLint/Prettier and CI, committing in small steps.

## Key prompts

> _To be filled in: 3–5 prompts that shaped the project. `CLAUDE.md` is the standing prompt for every session._

## Where Claude got it wrong, and the fix

| What happened                                                                                                                             | Fix                                                                             |
| ----------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| Reached for the latest TypeScript (7.0), which `typescript-eslint` does not support yet (`<6.1`).                                         | Pinned `typescript@~6.0.3` in every package.                                    |
| Used `baseUrl` for the `@/*` alias; TypeScript 6 rejects it as deprecated (TS5101).                                                       | Removed `baseUrl`, `paths` resolve relative to the tsconfig.                    |
| Annotated the `haze` text colour as 4.5:1 contrast without measuring; the real value was 4.25:1, below WCAG AA.                           | Measured every text token with a script and lifted `haze` to `#7e7c77` (4.8:1). |
| `export *` from the shared package pulled the whole Zod schema into the landing bundle (300 kB → 220 kB once fixed).                      | Marked `@veyra/shared` as `"sideEffects": false`.                               |
| Fastify 5 types the error handler argument as `unknown`; the first version assumed `FastifyError`, and then assumed `code` always exists. | Typed the handler as `Error & Partial<FastifyError>`.                           |

## What I wrote or changed by hand

> _To be filled in by Peter._
