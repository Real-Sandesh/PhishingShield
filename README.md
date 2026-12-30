<h1 align="center">
  <img src="docs/phishingshield-banner.svg" width="100%" alt="PhishingShield">
</h1>

<p align="center">
  <strong>Check suspicious links and messages before you click.</strong><br>
  Scan locally in your browser and practice spotting scams in English or Nepali.
</p>

<p align="center">
  <strong><a href="https://getphishingshield.vercel.app/">Try the scanner →</a></strong>
  &nbsp; · &nbsp; <a href="https://getphishingshield.vercel.app/academy/lessons">Academy</a>
  &nbsp; · &nbsp; <a href="#quick-start">Quick start</a>
  &nbsp; · &nbsp; <a href="#privacy-and-saved-data">Privacy</a>
</p>

## Which link goes to PayPal?

Both addresses below contain `paypal.com`. Look at the **bold** part to see which domain each link actually uses.

<p align="center">
  <img src="docs/scanner-examples.png" width="800" alt="Five scanner examples. The mock sign-in highlights account-review.test, while the PayPal example highlights paypal.com.">
</p>

**Mock sign-in** points to the fictional domain `account-review.test`. The `paypal.com` at the front is a subdomain. Try comparing the two examples without opening either site or creating an account.

1. Open **Try an example** and choose **Mock sign-in**. The address appears in the scanner.
2. Leave **Live checks** off and select **Scan URL**. Look for the highlighted domain and the findings that contributed to the score.
3. Expand **Compare domains** and enter `paypal.com`. Then choose **Scan another** and repeat with the **PayPal** example.

<details>
<summary><strong>See the sample report and learn how to read the score</strong></summary>

<p align="center">
  <img src="docs/scan-report.png" width="640" alt="Mock sign-in report with a score of 95 out of 100, the actual domain, recovery guidance, and three warning signs.">
</p>

The local scanner assigns points to distinct warning signs and caps the total at 100. The mock sign-in scores **95/100** for a misleading subdomain, possible impersonation, and unencrypted HTTP. The score measures the strength of the signals the scanner found. It does not estimate the probability of fraud.

| Score | Result | How to use it |
| --- | --- | --- |
| 0–29 | Low risk | Few signals matched. Verify the destination before sharing sensitive information. |
| 30–59 | Suspicious | Read the findings and confirm the request through a separate channel. |
| 60–100 | High risk | Avoid the link. Use the official app or a trusted bookmark. |

Live reports also show confidence, which reflects how much evidence was available. Even a low score can miss a threat.

</details>

## Quick start

Install **Node.js 24.x** with npm. To start from a fresh checkout, run

```sh
git clone https://github.com/Real-Sandesh/phishingshield.git
cd phishingshield
npm ci
npm run dev
```

Open [localhost:5174](http://localhost:5174/). Vite serves the app and forwards `/api` requests to the Node server at `127.0.0.1:8791`. Running `npm run dev` again prints the link to the running app. **Ctrl+C** in the original terminal stops both. If PowerShell blocks `npm`, use `npm.cmd`.

The default setup supports browser scans, the Academy, simulations, and local accounts. You can skip `.env` unless you want [optional integrations](#configuration).

## Explore the app

| If you want to… | Start here |
| --- | --- |
| Check a message | **Email** and **SMS** highlight suspicious phrases in context. Expand a finding to see why it matters. |
| Check a destination | **URL** breaks down the hostname. **QR code** decodes an uploaded image locally. **Batch** checks up to 25 URLs, one per line. |
| Save or act on a result | Copy a summary, download a PDF or redacted JSON, or open **I already clicked a link** for recovery steps. |
| Practice a decision | Try **Practice lab** for short challenges or **Simulation** for interactive exercises using fictional data. |
| Decide what to study next | **Dashboard** shows your weekly activity, learning streak, quiz scores, common warning signs, and a topic to revisit. |
| Change the interface | **Settings** offers English and नेपाली, light and dark themes, and a system theme option. |

**Keyboard shortcuts** · `Ctrl+K` or `⌘K` opens the command menu. Press `/` to focus the scanner.

### Academy

**10 lessons · 10 quizzes · 125 questions · 5 scenarios**

Follow the learning roadmap or choose a topic. The two Nepal-focused lessons each include 15 questions with explanations in English and Nepali.

| Lesson | Practice |
| --- | --- |
| [QR payments in Nepal](https://getphishingshield.vercel.app/academy/lessons/qr-nepal) | Check a shop’s QR sticker, confirm the payee and amount, and recognize a fake refund request. |
| [Foreign employment offers in Nepal](https://getphishingshield.vercel.app/academy/lessons/jobs-nepal) | Verify a recruiter, compare an offer with a contract, and spot suspicious deposit requests. |

- **Progress.** Sign in to resume unfinished quizzes. Answering every question completes the quiz and its lesson regardless of score. Scenarios require a correct answer.
- **Review.** Expand **Review missed questions** to retry just those questions. Practice leaves the saved score unchanged.
- **Certificate.** Finish all 25 activities to download a PDF from the dashboard. It records self-paced completion and carries no independent accreditation.
- **Offline use.** Open the production app once over HTTPS or localhost and let it finish loading. Reopen `/academy/lessons` offline or install the app from a supported browser’s menu. The [service worker](offline-worker.js) caches public files and excludes API responses. Offline guest progress is temporary.

> [!IMPORTANT]
> Use fictional details in **Two VMs**. The exercise runs in two browser panels on the same origin, with no operating-system isolation. The second panel clears the fields before sending a scripted event. The first displays a fixed mask, time, and an optional provider label. Reloading clears the simulation score.

## Privacy and saved data

**Local scans run in your browser.** The scanner can inspect a URL without contacting its destination. Messages, QR images, and batch inputs stay on your device.

**Live URL checks are optional.** Enabling them sends the URL to the backend, which may contact the destination, follow redirects, and consult DNS, registration, and reputation providers. Eligible root-page reports can be cached for up to 60 seconds. Keep private URLs, reset links, and access tokens out of live checks.

| Mode | What the app saves |
| --- | --- |
| Guest | Browser preferences. Scan history and Academy attempts are temporary. |
| Signed in | Academy progress, aggregate scan counts, and up to six recent local scan summaries per account in this browser. Summaries contain local record IDs, timestamps, scan types, and finding IDs. They exclude original inputs, batches, and live reports. |
| Private mode | Disables live checks and new scan records. Academy progress still saves for signed-in learners. |
| Optional cloud sync | On Supabase deployments, **Settings → Sync now** merges completed results on demand. Use it on each device. Scan history, message text, and unfinished answers stay local. |

### What happens when I clear history?

**Clearing History preserves your learning progress.** Choose the control that matches what you want to remove.

| Control | Effect |
| --- | --- |
| **History → Clear all history** | Removes saved scan reports and hides Academy entries from recent activity on this device. Keeps quiz drafts, scores, achievements, certificates, and dashboard totals. Individual and filtered deletions follow the same rule. |
| **Settings → Reset progress** | Removes local Academy records and achievements. Keeps saved scans. |
| **Settings → Clear all data** | Clears local activity, progress, scan totals, and preferences. The online account and cloud copy remain. |
| **Settings → Remove cloud copy** | Removes synced results from the account. Local results remain on each device. |

Sync stores the latest completed result per quiz and favors a successful scenario attempt when available. To start fresh everywhere, remove the cloud copy and reset progress on each device before syncing again. Signing out hides local records but leaves them in browser storage. Use a separate browser profile on shared computers.

[Read the privacy policy](https://getphishingshield.vercel.app/privacy) · [Report a security concern](SECURITY.md)

## Developer guide

[Configuration](#configuration) · [Testing](#testing) · [Deployment](#deployment) · [Project structure](#project-structure)

### Configuration

For local development, place only the variables you need in the root `.env` and restart the server. Keep credentials out of Git, screenshots, frontend code, and all `VITE_` variables.

<details>
<summary><strong>Local origins, sign-in, and reputation services</strong></summary>

```dotenv
APP_ORIGIN=http://localhost:5174
PHISHGUARD_ORIGIN=http://localhost:5174
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
RESEND_API_KEY=
AUTH_EMAIL_FROM=
GOOGLE_SAFE_BROWSING_API_KEY=
URLHAUS_AUTH_KEY=
VIRUSTOTAL_API_KEY=
```

- Set `APP_ORIGIN` to the exact frontend origin without a trailing slash. `PHISHGUARD_ORIGIN` optionally overrides the live-check allowlist with comma-separated origins.
- Create an account with a username (3–32 letters, numbers or underscores), email address and 15–128 character password. Gmail and other email providers work. Sign in with your username or email and the same password. Both identifiers are case-insensitive. Editing your display name keeps your username unchanged.
- New sign-ups check email ownership across Google and password accounts. Gmail dots, plus tags and the googlemail.com domain count as the same inbox for duplicate checks. Use the exact registered address for sign-in and recovery. Existing duplicates keep separate profiles and activity. Older accounts without an email still sign in by username.
- For local email confirmation and **Forgot password?**, configure a [Resend sending domain](https://resend.com/docs/dashboard/domains/introduction), set `RESEND_API_KEY` and `AUTH_EMAIL_FROM` to a server-side sending key and a verified sender address, then restart the API. Codes expire after 10 minutes or five failed attempts. A restart clears pending codes. A password reset ends local sessions for that account.
- Without mail settings, local development accepts unverified emails. When Google is configured, **Forgot password? → Verify with Google** lets a Gmail or Google Workspace user prove ownership of a matching password account and set a new password within five minutes. This uses the existing callback and a single-use HttpOnly cookie. It never creates a profile or changes a Google password. Use only test accounts in this mode. Before enabling recovery on an existing database, verify that stored addresses belong to the account owners. Google-only users should continue with Google.
- For local Google sign-in, create a [Google web client](https://console.cloud.google.com/auth/clients) with origin `http://localhost:5174` and redirect URI `http://localhost:5174/api/auth/google/callback`. Set both Google credentials and restart. Google sign-in cannot create another local profile for an email in use.
- The Node API verifies Google ID tokens and uses PKCE for the authorization code exchange. SQLite stores profiles and salted scrypt password verifiers in `server/data/accounts.sqlite`. Sessions expire after eight hours or an API restart. Run `npm run accounts` only in a private terminal because it displays profiles.
- DNS, RDAP, TLS, and static page checks work without reputation keys. Review the provider terms before enabling [Google Safe Browsing](https://developers.google.com/safe-browsing/reference/rest/v5/urls/search), [URLhaus](https://urlhaus.abuse.ch/api/), or [VirusTotal](https://docs.virustotal.com/reference/url-info). `VT_API_KEY` is a legacy alias for `VIRUSTOTAL_API_KEY`.

</details>

<details>
<summary><strong>Live inspection API and limits</strong></summary>

`POST /api/check-url` accepts a JSON body with a public HTTP or HTTPS URL and explicit consent. The following is an example request body.

```json
{
  "url": "https://www.nrb.org.np/",
  "consent": true
}
```

The [handler](server/handler.js) validates the request. The inspection service checks DNS answers, connects to a validated address, and rechecks redirects. It reads up to 256 KiB of static HTML without running page scripts or submitting forms. See the [response types](server/types.d.ts).

The service allows eight redirects, six concurrent inspections per process, and 12 requests per minute per socket address. Outbound requests have a five-second timeout within a shared 14-second deadline. Clients behind the same reverse proxy may share a limit.

</details>

### Testing

Start with `npm run verify`. It runs lint, Node tests, the production build, and checks for exposed secrets in the build and Git history. Use `npm audit` separately to review dependencies.

Browser suites use an installed copy of Chrome. Run the server in one terminal and the corresponding checks in another.

| Server | Command | Coverage |
| --- | --- | --- |
| `npm run dev` | `npm run test:browser` | Account flows, QR decoding, scanning, Academy, touch controls, and simulations |
| `npm run dev` | `npm run test:language` | Language switching, persistence, and mobile navigation |
| `npm run preview` after `npm run build` | `npm run test:reliability` | Competing tabs, delayed session and sync responses, storage failures, filters, and batch validation |
| `npm run dev` | `npm run test:layouts` | Responsive routes and Academy activities from 320 to 1920 pixels |
| `npm run dev` | `npm run test:report` | Example selection, local-only scans, report layout, and accessibility |
| `npm run dev` | `npm run test:accessibility` | Academy workflows, responsive checks, and axe audits on mobile and desktop |
| `npm run dev` | `node check-language.cjs` | English and Nepali switching and persistence |
| `npm run preview` after `npm run build` | `npm run test:features` | PDF downloads, quiz retries, history deletion, certificates, simulated sync, and offline lessons |

The feature suite expects `http://localhost:4173` by default. Set `DETECTION_URL` if the preview uses another port. To include axe in the layout suite, set `AXE=true` first. In PowerShell, use `$env:AXE='true'`.

### Deployment

Build with `npm ci` and `npm run build`. Serve `dist/` over HTTPS. Static hosting supports local checks and lessons. Live checks and sign-in need API routes.

<details>
<summary><strong>Vercel with Supabase Auth</strong></summary>

The default [Vercel configuration](vercel.json) routes authentication to [the Supabase handler](api/cloud-auth.js). Without cloud credentials the app remains usable as a guest. Local SQLite accounts and browser activity do not migrate automatically.

1. Choose Node.js 24.x and the Vite preset. Set `APP_ORIGIN` to the exact public HTTPS frontend origin, including for the live inspection function.
2. Create a [Supabase project](https://supabase.com/dashboard). Enable email sign-in and confirmation. Set the Site URL to your frontend origin and allow its exact `/api/auth/google/callback` URL. Both Google sign-in and email confirmation use this route. Open confirmation links in the browser that started registration.
3. Configure [custom SMTP](https://supabase.com/docs/guides/auth/auth-smtp) for public registration and recovery. The default mail service limits recipients to project team members. In [Auth email templates](https://supabase.com/docs/guides/auth/auth-email-templates), replace the **Reset password** link with a code, for example `<p>Your PhishingShield reset code is <strong>{{ .Token }}</strong>. If you did not request this, ignore this email.</p>` Keep the sign-up confirmation template separate. Choose a short OTP expiry and configure the project's Auth rate limits.
4. For [Google sign-in](https://supabase.com/docs/guides/auth/social-sign-in/auth-google), register the callback shown by Supabase, typically `https://<project-ref>.supabase.co/auth/v1/callback`, with Google. Put the Google credentials in the Supabase provider settings and enable the provider. **Forgot password?** offers **Verify with Google** first and uses the same callback. Select the Google account matching your password account. Supabase may create a profile for a new Google identity. Google-only users should use **Continue with Google**. Resetting a password requires a verified matching Google identity and an email identity. Complete the reset within five minutes in the same browser.
5. Before deploying, run the [username migration](server/account-usernames.sql) once in the Supabase SQL editor. Test on a staging project first. The migration reserves new usernames, checks for duplicate mailboxes across providers and restricts email lookup to the server. It preserves existing accounts. Test password reset with a disposable email account and confirm that a Google account cannot register a second profile. Existing email-only users continue signing in by email. Display names do not become usernames.
6. Configure the following server variables in Vercel and redeploy. Replace the example origin with your own and omit trailing slashes.

| Variable | Value |
| --- | --- |
| `APP_ORIGIN` | `https://getphishingshield.vercel.app` |
| `SUPABASE_URL` | Project URL from Supabase Connect |
| `SUPABASE_SECRET_KEY` | Server-only secret key from the same project's API Keys page. Required for registration, username sign-in and email recovery codes. Never expose it through a `VITE_` variable. |
| `SUPABASE_PUBLISHABLE_KEY` | Publishable key beginning with `sb_publishable_` |
| `SUPABASE_GOOGLE_ENABLED` | `true` only when Google sign-in is configured |
| `SUPABASE_ATOMIC_PROGRESS` | Set to `true` after applying the Academy migration below |

**Concurrent sync on multiple devices.** Pause sync traffic, back up the database and run [the one-time migration](server/academy-progress.sql) as a project administrator in the Supabase SQL editor. It copies existing results to an account-scoped table. Enable `SUPABASE_ATOMIC_PROGRESS=true` on every instance, redeploy and retire old instances before resuming sync. Verify with two devices and a test account. The first successful sync or cloud removal clears that user's old metadata copy. Keep the flag enabled afterward, since older deployments cannot read the new table. Without the migration, metadata writes are serialized only within one running server process.

The server uses the publishable key for Supabase Auth and reserves the secret key for username resolution. Store secrets only in the deployment's server environment. Secure HTTP-only cookies maintain sessions. Without the migration or server secret, new registrations and username sign-in are unavailable. Existing email and Google sign-in still work.

In a private window, check that `/api/auth/session` returns HTTP 200, `emailAuth: true`, and a null user. Then register with a new username and email, confirm the email, and sign in once with each identifier. Check that both show the same profile and progress after a refresh. Verify logout and any enabled providers. A guest response alone cannot verify credentials.

</details>

<details>
<summary><strong>Persistent Node and SQLite backend</strong></summary>

Run `npm run api` on a persistent host with `NODE_ENV=production`, the frontend `APP_ORIGIN`, and any Google credentials. Mount a private, backed-up volume at `server/data/`. Place a reverse proxy with HTTPS in front of the loopback listener. Use the frontend callback URL with Google and forward the original Origin header and cookies.

For a Vercel frontend with external authentication, replace the example below with your trusted API origin. This rewrites `vercel.json`. Review the diff before publishing.

```sh
npm run vercel:config -- https://api.example.org
```

Run `npm run vercel:config` without arguments to restore Supabase routing. The generator reads [public/_headers](public/_headers). The live inspection function still needs the public frontend `APP_ORIGIN`.

Before public use, restrict outbound access, block private services and metadata endpoints, disable callback query and request-body logging, and enforce shared gateway quotas. Use one account service process until session state is shared. Verify deep links, cookies, API routes, and OAuth callbacks on the target host.

</details>

### Project structure

| Location | What lives here |
| --- | --- |
| [src/App.jsx](src/App.jsx) | React routes, navigation, preferences, and account state |
| [src/components/detection](src/components/detection) | Scanner, QR decoding, scoring, domain comparison, and reports |
| [src/academy](src/academy) · [src/simulation](src/simulation) | Course content, quizzes, learning progress, and interactive exercises |
| [src/activityHistory.js](src/activityHistory.js) · [src/Activity.jsx](src/Activity.jsx) | History visibility, aggregate counts, dashboard, and settings |
| [src/messages.json](src/messages.json) · [lesson translations](src/academy/lessonTranslations.json) | Nepali interface and course translations |
| [server](server) · [api](api) | Node API, SQLite accounts, live inspection, and Vercel functions |
| [vite.config.js](vite.config.js) · [offline-worker.js](offline-worker.js) | Builds, development proxy, and offline cache |
| [public](public) | App icons, manifest, QR worker, and [jsQR license](public/vendor/jsQR-LICENSE.txt) |

For separate development processes, use `npm run dev:local` for Vite and `npm run api` for the Node service.

## Security

Report vulnerabilities privately using [SECURITY.md](SECURITY.md). Keep real credentials, private links, session data, and unredacted reports out of public issues. The [security audit report](SECURITY_AUDIT_REPORT.md) documents test results, limitations, and deployment checks.
