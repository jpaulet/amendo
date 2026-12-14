# Amendo · Open laws

**Read the rules that affect you, see how they change, and improve them together.**

Amendo treats rules the way open-source software treats code. Every text is versioned, every proposed change is a visible diff, and an AI helps you read and draft, pointing to the article it is talking about. A group can discuss a change and close the decision with an optional verifiable vote.

It is an early, working prototype built by one person. It is not a company product and it does not take sides on any law, party or candidate.

[![Amendo walkthrough (2 min)](https://img.youtube.com/vi/OOmSxuXVGvA/hqdefault.jpg)](https://youtu.be/OOmSxuXVGvA)

▶ **[Watch the 2-minute walkthrough](https://youtu.be/OOmSxuXVGvA)** · 🌐 **Live demo:** https://amendo-preview.vercel.app (password-protected while it is a preview; access on request)

---

## Why

Most people only read a law when they already have a problem. Legal texts are written for specialists, they change often, and generic AI chatbots answer without sources you can check. When a group wants to change its own rules, like the statutes of an association, the drafting usually ends up in a long document that only two or three people follow.

We already know how to write Wikipedia, Linux and open protocols together. Amendo tries to bring some of those practices to the rules we live under: history, diffs, review and open discussion.

## What you can do today

| | |
|---|---|
| ![Home](docs/screenshots/home.png) | ![Constitution](docs/screenshots/constitution.png) |
| **Start from a problem.** Write an idea in plain words and the AI turns it into a structured proposal that people can discuss. | **Read the law, article by article.** The Spanish Constitution of 1978 (Spanish and English), with a link to the official consolidated text. |
| ![Amendments](docs/screenshots/amendments.png) | ![Proposals](docs/screenshots/proposals.png) |
| **Propose an amendment as a diff.** Change the text of one article, see exactly what was added or removed, comment and vote. | **Follow proposals through stages.** Idea → Draft → Proposal → Approved, with a quality check before a proposal moves on. |

More in the demo:

- **AI drafting** with Claude, OpenAI or Gemini. Without an API key, the AI routes fall back to a clearly labelled mock, so the app runs with no paid service.
- **Verifiable voting** through the open-source [Vocdoni](https://github.com/vocdoni) protocol. Without credentials it runs in **SIMULATED** mode and labels every ballot as a demonstration.
- **Interface in English and Spanish**, with Catalan started.
- **Basic safety rails:** rate limits, an AI usage quota, a first-pass content moderation filter and an operator console.

![AI Lab](docs/screenshots/ai-lab.png)

## What is not there yet

I prefer to say this clearly:

- The legal corpus is only the Spanish Constitution for now. Catalan and Portuguese law are next.
- The AI uses hosted APIs today. Running it on **open models that a community can host itself** is planned work, not a feature yet.
- Citation checks are not systematic yet. The goal is that every answer cites the article and version, or says it cannot answer, and that this is measured with a **public accuracy test** reviewed by lawyers. A correct citation does not guarantee a correct reading, so the test has to check both.
- No real users yet. The first pilots are planned with associations or cooperatives rewriting their own statutes and with a school or university course.

## Roadmap (next 12 months)

1. **Corpus.** Versioned Spanish, Catalan and Portuguese legislation as open data, using official sources and identifiers (ELI).
2. **Understand.** A reading view with plain-language explanations on open models, always citing article and version, plus the public accuracy test.
3. **Propose and improve.** Proposals as diffs, comments and optional verifiable voting, tested in pilots with groups that can change their own rules.
4. **Share.** Version 1.0, a self-hosting guide, education materials and an honest report of what worked and what did not.

## Run it locally

Requirements: Node.js 20+ and PostgreSQL.

```bash
git clone https://github.com/jpaulet/amendo.git
cd amendo
npm install                 # also runs prisma generate
cp .env.example .env.local  # set DATABASE_URL and NEXTAUTH_SECRET; everything else is optional
npx prisma migrate deploy
npm run db:seed
npm run dev                 # http://localhost:3000
```

With only the database and the auth secret set, the app runs end to end: the AI uses its labelled mock, voting runs in SIMULATED mode and emails are logged instead of sent. See `.env.example` for every option.

## Tests

```bash
npm run test:ai          # amendment rules and ballot logic, no setup needed
npm run test:amendments  # amendment service, needs the database
npm run test:vocdoni     # voting provider, live and simulated paths
npm run test:e2e         # full user journey against a running instance
```

## Stack

Next.js 14 · React 19 · TypeScript · Tailwind CSS · PostgreSQL with Prisma · NextAuth · Vocdoni API client (`@vocdoni/api-client`, GPL-3.0-or-later)

```
app/          pages and API routes (amendments, proposals, law, voting, AI)
components/   UI, including the diff view and the ballot view
lib/          domain logic: amendments, proposal lifecycle, AI providers, voting providers, i18n
lib/laws/     legal texts (Spanish Constitution, ES and EN)
prisma/       schema, migrations and seed
test/         unit and integration tests
```

## Principles

- **Open by default.** Code, data and methods are public, so anyone can run their own instance.
- **Sources first.** The AI explains and helps to draft; it does not decide, and AI-written text is always marked. Amendo gives legal information, not legal advice.
- **Neutral.** Amendo does not campaign for or against any law, party or candidate. Decisions stay with the people or institutions that have the authority to make them.
- **Independent.** Amendo is a personal project. It uses Vocdoni's open-source protocol for optional voting, like any other open-source library, behind an interface that other voting systems can also use.

## Licence

- **Code:** [GNU AGPL-3.0](LICENSE). If you run a modified version as a service, you share your changes.
- **Legal texts:** official texts are public. Consolidated texts from the BOE are for information only; the official version is the one published in the *Boletín Oficial del Estado*.
- **Community content** (amendments, comments, guides): planned under CC BY-SA 4.0.

## Contributing

Issues and ideas are welcome, especially from people who work with rules every day: associations, cooperatives, teachers, legal clinics and civic tech groups. Open an issue to start a conversation.
