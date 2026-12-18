# Operations and troubleshooting

[Documentation index](README.md) · [Security](../SECURITY.md) · [Release workflow](version-control-workflow.md)

## Environment ownership

| Configuration | Owner/location | Notes |
|---|---|---|
| Public Firebase web settings | .env.example names; local ignored environment or production build settings | Public configuration is not authorization |
| App Check debug token | Local ignored environment and Firebase registration | Do not publish it in screenshots or logs |
| DeepSeek provider key (DEEPSEEK_API_KEY) | Server secret storage | Never prefix secrets with VITE_ or put them in browser data |
| Admin/superadmin roles | Firebase custom claims via authorized server handling | Local UI flags cannot grant privileges |
| Member unlock secrets | Firebase Functions secret bindings | See functions/README.md |
| Worker bindings/origins | wrangler.jsonc and deployed service configuration | Review source/deployed drift explicitly |

The frontend and Functions both run on Node 22, each with its own package. Use the appropriate lockfile in each package. A frontend build does not install or deploy Functions.

## Diagnose before changing configuration

| Symptom | First checks |
|---|---|
| App opened as a local file fails | Start Vite; use its HTTP URL |
| Cloud tools unavailable locally | Check valid .env.local values and restart Vite |
| Protected OCR rejected | Separate ID-token, App Check, origin, membership, and provider failures; inspect sanitized status. Since 16.6.20 the Admin OCR route (POST /) also needs a signed-in account with the `admin` claim (`admin_required` = signed in without it) and the BOH_OCR_RATE_LIMITER Durable Object (`rate_limit_unavailable` = binding missing) |
| Signed in but admin denied | Confirm the account's server claims and refresh its token; signing in is not admin approval |
| Firestore write rejected | Check the current deployed rules (`npm run rules:status`) and the exact path/schema; do not relabel every refusal as signed out |
| Rules deploy fails with 503 or 409 | Transient Rules API failure, not the rules file: retry per the [deploy runbook](firebase-deploy-runbook.md) until rules:status matches |
| Many size budgets unexpectedly fail | Run npm ci, rebuild, and compare toolchain versions before changing limits |
| Old chunks fail after a release | Inspect service-worker/current-version cache recovery and deployed references |
| Screenshot mismatch on CI | Check OS-specific baselines; do not accept a new image without visual review |
| Missing image flagged by a text search | Check dynamically constructed paths and post-build copy behavior |

For cloud testing, use the documented http://127.0.0.1:5174 local origin. Auth domains, App Check, and Worker CORS are separate settings. Preview Hosting success does not prove all three permit the preview hostname.

## Deployment boundaries

Pages deploys only dist/. Functions, Firestore rules/indexes, and Workers require their own reviewed deployment when changed. Follow the [Firebase deploy runbook](firebase-deploy-runbook.md) for rules and Functions deploys, including the 503 retry procedure and its incident log. The [Functions guide](../functions/README.md) maps current exports; [Firebase preview](firebase-preview-workflow.md) explains temporary Hosting verification. Consult wrangler.jsonc for current Worker bindings and migrations before a Worker deployment; preserve deployed migration history.

Do not run write-producing verification helpers as if they were read-only smoke tests. The Arcade verification commands intentionally create disposable records and need a working cleanup path. Explicitly scope such operations to a known project and record the outcome.

## Error and retention records

Client error reporting uses a bounded local queue and Firestore delivery. Each account may file ten reports per UTC hour (document ids `uid__hour__0`–`9`, enforced by the rules); further reports wait in the local queue for the next hour. Sanitize diagnostics before sharing them. Admin activity expiration timestamps and grant expiration checks are separate from TTL configuration: setting expiresAt does not itself enable server deletion. Verify any TTL policy in the service configuration, and never apply broad retention cleanup to roster, plan, or score data.

## Recovery record

For an incident, record the release/commit, affected service, account role, reproducible trigger, sanitized error, mitigation, and verification. Distinguish a code fix from a deployed fix. Keep private records out of public issues and reusable strategy knowledge.
