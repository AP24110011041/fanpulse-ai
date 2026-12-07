# FanPulse AI

Turn fan ideas into projects people join. FanPulse is a mobile-friendly creator workspace: link-in-bio hubs, interest groups, community pitches, private opportunities, discussion, votes, creator review, moderation, and action cards.

## Run and test

Requires Node 24 or newer. There are no npm dependencies.

```sh
npm test
npm start
```

Open http://localhost:3000. The homepage runs without keys; creating or recovering an account requires the Firebase configuration below. The test suite supplies an isolated mock email transport automatically. It does not deliver to real inboxes. Local data lives in `data/fanpulse.sqlite`; backup it before replacing or migrating a deployed service. Do not publish that directory.

### Firebase first-time email verification

A new user signs up with email and password. Firebase sends a one-time **verification link** from its own domain. After verification, the user signs in with the password. This is not Firebase’s passwordless email-link sign-in feature. The app does not store Firebase passwords, ID tokens, or refresh tokens.

1. In [Firebase Console](https://console.firebase.google.com/), create a project on the **Spark** plan. Analytics is optional and not needed for FanPulse.
2. Open **Authentication → Sign-in method** and enable **Email/Password**. Leave passwordless **Email link** disabled. Enforce a minimum 12-character password in **Authentication → Settings → Password policy**. Keep email enumeration protection on.
3. Under **Authentication → Settings → Authorized domains**, add the site's hostname without `https://`; for local development add `localhost` when testing locally.
4. In **Authentication → Templates**, choose **Customize action URL** and set it to the exact hosted FanPulse origin followed by `/auth/action`. The handler confirms verification links and resets passwords on the app’s own origin; password reset revokes FanPulse sessions. Whenever possible, name the project FanPulse and use the built-in Firebase sending domain. No purchased domain or custom SMTP is needed.
5. Get the **Web API Key** from **Project settings → General** and configure it as `FIREBASE_WEB_API_KEY` in your host. Do not commit real config, Firebase service-account keys, or any passwords. For local testing, copy `.env.example` to `.env` and run `npm run build && node --env-file=.env scripts/server.mjs`.
6. Keep the Site private while you verify two real mailboxes you control, confirm returning sign-in, test password reset and check that the earlier session stops working. The app fails closed without Firebase configuration. See [Firebase Authentication limits](https://firebase.google.com/docs/auth/limits); Spark quotas are not unlimited.

A FanPulse session lasts up to an hour. The app’s own password reset revokes FanPulse sessions immediately; external administrative changes can take up to that session lifetime to reach the app. Legacy preview accounts are deliberately **not linked automatically** by a matching email. Treat any old preview data as private and audit or separate it before allowing public access. No Firebase service-account key is needed.

### Demo workflow

Create a test creator hub and group, then use a second verified test account to join, pitch, comment and vote. In the creator inbox, publish a pitch as an action; the fan can then volunteer. To test moderation, submit a report from the fan account and hide the pitch in the creator inbox. Hiding also hides the linked public action until restored. A report reason is stored privately and not shown publicly; the owner’s inbox shows the reason and count.

### Optional AI

Manual review is fully usable and labeled. For real triage set an authorized chat-completions-compatible `AI_API_URL`, `AI_API_KEY`, and `AI_MODEL`. Test with synthetic community pitches first. The server validates categories and verifies that cited evidence appears in the redacted input. Private offers never go to the model. Keep live AI off until terms, consent, and retention are reviewed. Never commit provider keys.

### Hosting and public launch

The same Worker targets Cloudflare D1 or the local Node/SQLite adapter. `npm run build` creates `dist/server/index.js` and copies the ordered schema migrations. For Sites, keep D1 bound as `DB` and apply migrations through its deployment workflow. For another Worker host, configure `dist/server/index.js` as the entry point, bind your D1 database as `DB`, and apply the SQL files under `drizzle/` in order. For a Node host, set HTTPS `APP_ORIGIN`, `HOST=0.0.0.0`, and durable storage for `DB_PATH`. Never use a disposable disk for production SQLite.

This code alone doesn't promise public, free, unlimited, or always-available service. A hosted deployment can run without your laptop, but provider limits and interruptions still apply. Before turning on public signup, verify live mail across two controlled mailboxes, recovery, and that one creator can't see another creator's private inbox. Set abuse limits and monitoring, backups with tested restores, a moderation contact and workflow, and a privacy notice with a deletion/retention process. Plan periodic security review and rotation of scoped secrets. No application can guarantee that it can't be hacked or leak data.
