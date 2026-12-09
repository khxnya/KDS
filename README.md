# Khanya Digital Studio

Khanya Digital Studio offers website design and development, 3D animation and visual content. Application development and automation are planned services. The public site includes self-initiated studio studies. The three workspaces share a static frontend and use Supabase Auth, Postgres, Storage and an Edge Function.

| Open | Purpose |
| --- | --- |
| `index.html` | Home, Services, Work, Studio and Contact. Studio Access links to the two staff logins. |
| `client.html` | Client sign-up, recovery, own projects, shared progress and project messages. |
| `developer.html` | Assigned jobs, checkpoints, files, handovers and conversations. |
| `admin.html` | Owner console for leads, project assignments, reviews, reports and Community Chat. |

## Run from a clean clone

Use Node 26, npm, Python 3 and Git. From the release branch you intend to verify, run:

```sh
npm ci
npm run check
npm test
npm run build
npm run dev
```

Open http://127.0.0.1:8000/. The dev server binds to loopback and serves only `dist/`. The regression suite uses synthetic Auth, mail and Storage fixtures and an embedded PostgreSQL database. A local preview uses the endpoints in its public configuration. Set staging values before signing in or submitting an enquiry. Build again after a configuration change.

## Configure each environment

Keep local regression tests offline from production. On staging, use a separate Supabase project, named test accounts, a controlled inbox and an access-controlled preview domain. Configure production only after owner approval. A site build or a Git push does not apply database changes.

| Browser field in `config.js` | Generator input | Expected value |
| --- | --- | --- |
| `supabaseUrl` | `KDS_SUPABASE_URL` | HTTPS project URL |
| `supabaseAnonKey` | `KDS_SUPABASE_PUBLIC_KEY` | Publishable key or legacy anon JWT |
| `enquiryEndpoint` | `KDS_ENQUIRY_ENDPOINT` | HTTPS endpoint for this environment’s contact-submit function |

The checkout includes browser settings. Preserve the intended target on an upgrade. For another environment, set all three variables and run `python3 scripts/configure.py` in its checkout. The generator preserves the previous file if required inputs are missing. The build validates literal settings and writes a browser-only config. Server credentials belong in the Edge Function environment. The host can serve KDS without Node, npm or a database on the web server.

## Package and deploy

From a clean committed checkout, run `python3 scripts/package.py`. It builds the static files, then creates `release/KDS-<commit>-host.zip`, a ZIP checksum and a per-file manifest. Compare the ZIP checksum before extraction. The directory containing the extracted `index.html` is the web root. Keep the manifest, SQL, setup helper, source, tests, backups and handover outside that directory.

Use [production setup](PRODUCTION-V8.md) for the database sequence, Edge settings and rollback. The [team setup guide](TEAM-SETUP.md) covers role provisioning, assignments, file sharing and upgrades. The build script lists the runtime assets explicitly. The v6, v7 and v8 modules operate together. The lockfile covers developer tooling. Browser pages load local assets without an npm runtime.

## Troubleshoot

- **No enquiry confirmation** — Check the allowed HTTPS origin, the browser endpoint, Edge deployment, rate-limit salt and contact migrations. The form retains the draft when the response cannot confirm a persisted submission. Check one lead and one owner notification using a controlled test submission.
- **Lead saved but inbox empty** — Check the private email alert state and the recipient account linked to Web3Forms. Provider acceptance and actual inbox receipt are separate checks. See the alert recovery instructions in the production guide.
- **Client email links** — In Supabase Auth, set the Site URL to the deployed KDS origin. Add the two exact client callback URLs to Redirect URLs, using the actual origin and installation directory: `client.html?auth_flow=signup` and `client.html?auth_flow=recovery`. For local testing, also add both URLs with the exact localhost port you use. The confirmation and recovery templates can link to `{{ .ConfirmationURL }}`. Test each with a new email on the target domain. Old or consumed links need a fresh email.
- **Login or recovery fails** — Check that Auth and public config use the same project, the role was provisioned in trusted app metadata, and redirects match the final domain. The owner requires verified MFA. Check developer membership and assignment. Sign out and back in after role changes.
- **Assets missing after deployment** — Check the manifest, web root, case-sensitive filenames and cached HTML/JS. A missing script should return 404. Keep all four HTML entry points reachable.
- **Adding a studio film** — Set the local source on `#studio-film` or configure the supported optional embed. Add licensed media and accessible captions/transcript and include local media in the public build manifest before packaging. The default study is the fallback.

Owner exports are application reports. Recovery also requires database backups, a separately restorable copy of Storage objects and provider configuration. Record restore evidence and real-domain smoke tests in the private handover.
