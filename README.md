# FanPulse AI

Turn fan ideas into projects people join. FanPulse is a mobile-friendly creator workspace: link-in-bio hubs, interest groups, community pitches, private opportunities, discussion, votes, creator review, moderation, and action cards.

## Run and test

Requires Node 24 or newer. There are no npm dependencies.

```sh
npm test
npm start
```

Open http://localhost:3000. The homepage runs without keys; creating or recovering an account requires the email configuration below. The test suite supplies an isolated mock email transport automatically. It does not deliver to real inboxes. Local data lives in `data/fanpulse.sqlite`; backup it before replacing or migrating a deployed service. Do not publish that directory.

### Email verification and password reset

1. Create a Resend account and [verify a sender domain you control](https://resend.com/docs/dashboard/domains/introduction). Its [free tier](https://resend.com/pricing) is subject to quotas. A test sender isn't a public launch sender.
2. Copy `.env.example` to `.env`. Set `AUTH_OTP_SECRET` to a newly generated 32-byte secret (for example, `openssl rand -hex 32`), set a sending-only `RESEND_API_KEY`, and set `MAIL_FROM` to an address on the verified sender domain. For a hosted app use the host’s secret manager instead of committing an env file. Do not send credentials in chat or email.
3. Run `npm run build && node --env-file=.env scripts/server.mjs`. Create an account with a real mailbox you control. Verify its email once, then sign out and sign in again with the password. Test password recovery separately and confirm a second existing session is revoked. For a pre-verification account, the first successful password check requires email verification before issuing a new session.

Codes are single-use, expire after 10 minutes and stop after five incorrect attempts. The app stores a keyed digest, not the code. It rate-limits requests and has a provider quota guard. An absent sender fails closed. This is email ownership verification, not phishing-resistant MFA.

### Demo workflow

Create a test creator hub and group, then use a second verified test account to join, pitch, comment and vote. In the creator inbox, publish a pitch as an action; the fan can then volunteer. To test moderation, submit a report from the fan account and hide the pitch in the creator inbox. Hiding also hides the linked public action until restored. A report reason is stored privately and not shown publicly; the owner’s inbox shows the reason and count.

### Optional AI

Manual review is fully usable and labeled. For real triage set an authorized chat-completions-compatible `AI_API_URL`, `AI_API_KEY`, and `AI_MODEL`. Test with synthetic community pitches first. The server validates categories and verifies that cited evidence appears in the redacted input. Private offers never go to the model. Keep live AI off until terms, consent, and retention are reviewed. Never commit provider keys.

### Hosting and public launch

The same Worker targets Cloudflare D1 or the local Node/SQLite adapter. `npm run build` creates `dist/server/index.js` and copies the ordered schema migrations. For Sites, keep D1 bound as `DB` and apply migrations through its deployment workflow. For another Worker host, configure `dist/server/index.js` as the entry point, bind your D1 database as `DB`, and apply the SQL files under `drizzle/` in order. For a Node host, set HTTPS `APP_ORIGIN`, `HOST=0.0.0.0`, and durable storage for `DB_PATH`. Never use a disposable disk for production SQLite.

This code alone doesn't promise public, free, unlimited, or always-available service. A hosted deployment can run without your laptop, but provider limits and interruptions still apply. Before turning on public signup, verify live mail across two controlled mailboxes, recovery, and that one creator can't see another creator's private inbox. Set abuse limits and monitoring, backups with tested restores, a moderation contact and workflow, and a privacy notice with a deletion/retention process. Plan periodic security review and rotation of scoped secrets. No application can guarantee that it can't be hacked or leak data.
