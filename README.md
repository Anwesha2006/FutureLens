# FutureLens

[Open the production app](https://futurelens-two.vercel.app) · Deployed December 31, 2026 (India).

The release uses the fitted model inside Next.js and the multilingual personalized letter templates. Gemini and a separate Python host are optional. The Vercel project is named `futurelens`. A CLI deployment does not configure continuous deployment from Git.

Explore an imagined 2027 through twelve questions and an optional note. The letter, six indices, monthly prompts and habit simulator support English, Hindi and Hinglish. A landing link and a 1080 × 1920 PNG can be shared without creating a public result.

## Run locally

Use Node 22.20 or newer in the 22 series and Python 3.12. Commands below use PowerShell from the repository root. Python is optional for the web app.

```powershell
Set-Location frontend
npm.cmd ci
npm.cmd run dev
```

Visit http://localhost:3000. For the production server, stop development first.

```powershell
npm.cmd run build
npm.cmd start -- --hostname 127.0.0.1 --port 3001
```

In a second terminal at the repository root, run the optional API.

```powershell
Set-Location backend
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements-dev.txt
.\.venv\Scripts\python.exe -m ml.train
.\.venv\Scripts\python.exe -m pytest -q
.\.venv\Scripts\python.exe -m uvicorn app.main:app --port 8000
```

The training command refreshes the joblib bundle, metrics and portable web model. These are already included. Load only trusted joblib files. On Linux or macOS use `python3.12`, `.venv/bin/python`, and `npm` in place of the Windows executables.

## Configuration

The default web installation needs no environment file. To use Python or Gemini, copy .env.example to frontend/.env.local and edit the server settings before starting Next. Set ALLOWED_ORIGINS in the Python host environment separately.

| Variable | Effect |
| --- | --- |
| ML_BACKEND_URL | Optional FastAPI origin such as http://127.0.0.1:8000. Empty uses the fitted portable estimator. Unhealthy configured services trigger rule scoring. |
| GEMINI_API_KEY | Optional server secret. Empty uses localized templates. |
| GEMINI_MODEL | Defaults to gemini-3.5-flash-lite. Select a model supporting [structured responses](https://ai.google.dev/api/generate-content). |
| SITE_URL | Optional canonical HTTPS origin for social previews. Defaults to the Vercel deployment origin or localhost. |
| ALLOWED_ORIGINS | Comma-separated Python CORS allowlist. Defaults to http://localhost:3000. |

Never use NEXT_PUBLIC_ for credentials. Gemini usage may be billable under your account. Set an appropriate provider quota before enabling it.

## Architecture and privacy

- frontend/app holds the single-page guest journey, opt-in per-tab session, accessible modal dialogs, results, simulator and Canvas export. The note stays in memory. Reloading restores quiz choices and finished letters only when the user enables saving. Unchecking saving clears the stored copy. Delete session clears app state and the session key.
- frontend/lib/engine.ts matches broad themes locally with English, Devanagari and Roman Hindi expressions. Theme matching is limited and can miss phrasing. No sensitive classification, analytics, database or login is used.
- POST /api/scenario receives the twelve structured answers and seed. With no backend configured, Next applies the fitted coefficients in lib/linear.json. Both implementations check agreement with transparent rules. A missing, incompatible or failed service falls back to the rules. On-device mode bypasses both server POSTs. The already loaded page can complete a quiz offline. An initial page load still needs a connection.
- POST /api/narrative accepts the validated brief defined in lib/story.ts. The Gemini adapter sends only profile focus, broad theme, indices, factor names and an optional redacted note with separate consent. Redaction is best effort. Do not enter private details. Provider and hosting retention policies apply. A saved generated letter could reflect a consented note. Turning off remote processing keeps all inputs on the device.
- Gemini output has a restricted schema for prose, ordered reflections and monthly prompts. No generated score is accepted. Invalid content, unavailable credentials, errors and timeouts use a personalized template. The quiz remains usable if the API fails. Switching languages generates a local version and preserves the original. The share renderer uses a curated title from the focus category and three original indices. It cannot read the letter or note. A card can still reveal the broad focus and scores. The shared link is the public origin.
- Routes bound input size to 4096 bytes, use no-store, and avoid retrying paid writes. Each Next endpoint permits twelve requests per minute per client per process on Vercel. Other hosts share a local bucket unless they supply a trusted proxy identity. For heavy traffic enforce distributed edge and provider limits. Direct request logs at a hosting platform are outside application storage.

## Reproducible simulation

The fixed seed 2027 generates 10,000 independent profiles. Each numerical answer is uniform over integers one to five. Four optional answers independently have a 15% skip rate. The API records missing fields and imputes three for each. The synthetic generator omits stage, identity, goals and text from learning. They cannot affect scores.

Each feature contributes its weight multiplied by (rating − 1) / 4. Round the sum to the nearest integer with ties upward. Weights sum to 100. These are design assumptions for reflection.

| Dimension | Inputs and weights | Dummy MAE | Linear MAE | Forest MAE |
| --- | --- | ---: | ---: | ---: |
| Career and learning | Learning 50, initiative 30, adaptability 20 | 18.07 | 0.00 | 4.89 |
| Goal readiness | Clarity 45, consistency 35, initiative 20 | 17.88 | 0.00 | 5.54 |
| Financial organization | Expense planning 65, consistency 25, clarity 10 | 19.32 | 0.00 | 4.30 |
| Relationships and support | Support 45, connection 40, adaptability 15 | 16.60 | 0.00 | 6.30 |
| Balance and rest | Restoration 65, connection 20, reflection 15 | 18.76 | 0.00 | 5.20 |
| Exploration | Initiative 50, adaptability 30, learning 20 | 17.82 | 0.00 | 4.87 |

A seeded 80/20 split precedes fitting imputation and regression in scikit-learn pipelines. MAE is mean absolute error on 2,000 held-out unrounded synthetic targets. Linear regression exactly recovers the linear design to reported precision. A dummy mean and 48-tree random forest serve as comparisons. Full metrics and library version are in backend/artifacts/metrics.json. These numbers provide no evidence of real-world forecasting accuracy. A simulation index is neither an event probability nor professional advice.

Each alternate path starts with the same original answers. The seeded generator advances in learning, consistency and initiative order for the optimistic and then challenging path. One quarter of draws select two steps and the rest select one. Adjust upward or downward within one to five. Manual sliders recalculate the four dependent dimensions locally, preserve the letter and show differences from the baseline. Reset restores the original.

## Smoke tests and verification

With both services running, open a new PowerShell session in the repository root.

```powershell
Invoke-RestMethod http://127.0.0.1:8000/health
$sample = (Get-Content -Raw shared/profiles.json | ConvertFrom-Json)[0]
$body = $sample | ConvertTo-Json -Depth 5
Invoke-RestMethod -Method Post -ContentType application/json -Body $body -Uri http://127.0.0.1:8000/v1/scenario
Invoke-RestMethod -Method Post -ContentType application/json -Body $body -Uri http://127.0.0.1:3001/api/scenario
$sample | Add-Member -NotePropertyName habits -NotePropertyValue @{ learning=4; consistency=3; initiative=5 }
Invoke-RestMethod -Method Post -ContentType application/json -Body ($sample | ConvertTo-Json -Depth 5) -Uri http://127.0.0.1:8000/v1/simulate
Set-Location frontend
$env:TEST_BACKEND="http://127.0.0.1:8000"
$env:TEST_URL="http://127.0.0.1:3001"
npm.cmd run lint
npm.cmd run typecheck
npm.cmd test
npm.cmd run e2e
```

Chrome is the default Playwright channel. Alternatively run `npx playwright install chromium` and set BROWSER_CHANNEL to chromium. Tests use sample data only. Browser captures are stored in the ignored .tools/screens directory. Do not run the browser suite against an account with a live paid key unless provider usage is intended. Native sharing is checked with a browser stub.

## Deployment

1. Set the Vercel project root to frontend and select Next.js with the package build script. The initial Vercel deployment used Node 26 and the local checks used Node 22. From frontend run `npx vercel login` followed by `npx vercel deploy --project futurelens --prod --verify`. Confirm the project and account shown. The frontend can run independently with its fitted estimator.
2. Optionally connect this repository as a Render Blueprint using render.yaml. Set ALLOWED_ORIGINS to the frontend HTTPS origin. The backend Dockerfile uses the supplied trusted bundle and listens on PORT. For local Docker testing run `docker build -t futurelens-api backend` followed by `docker run --rm -p 8000:8000 futurelens-api`. Check GET /health for synthetic-linear-v1.
3. Add the API origin as ML_BACKEND_URL and optional Gemini settings in Vercel server environment variables. Redeploy. Verify the HTTPS landing page, full quiz, model source and a downloaded card. A sleeping Python service may trigger fallback when its first response takes more than 2.4 seconds.
4. Roll back by promoting the previous working Vercel deployment. Unset ML_BACKEND_URL or GEMINI_API_KEY and redeploy to isolate an external outage.

P1 time capsules, check-ins, duo mode and voice narration are outside this release. Artwork was generated for FutureLens. Instrument Serif, Manrope and Noto Sans Devanagari are self-hosted via Fontsource. Icons use Lucide.
