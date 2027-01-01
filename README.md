# FutureLens

[Open the production app](https://futurelens-two.vercel.app) · Deployed December 31, 2026 (India).

The workspace uses the fitted model inside Next.js and multilingual, answer-based stories. The link above points to the earlier release. Gemini and a separate Python host are optional. The Vercel project is named `futurelens`. A CLI deployment does not configure continuous deployment from Git.

The shared design uses DM Sans, printed shapes and high-contrast cards. The header toggle follows the operating system until the user selects a mode. Only the theme preference is saved in local storage. Card and board downloads reflect the current mode.

The five homepage previews use a public sample profile and work independently of saved answers. Open any card to explore it, then close the preview to start or resume the quiz.

Explore an imagined 2027 through ten questions in English, Hindi or Hinglish. Type a nickname, then tap one of five choices on each of nine screens. The second question asks “How do you identify?” and includes “Prefer not to say”. The previous 2026 recap is discarded when resuming an older session. Incomplete quizzes ask the new question, while old results use a neutral view until edited. Back returns to a previous answer. Edit answers reopens the final question with all choices retained and clears the old reveal, including any board and bingo edits.

## Results and optional board

The illustrated loader follows request progress, supports skipping motion and falls back to local results when a service fails. The story, three wishes, four imagined camera-roll moments and compact 70–110 word **Letter to myself** come first.

Scratch the foil with a mouse, pen or touch. The spoiler appears as soon as 45% of the surface is cleared, even during one continuous back-and-forth rub. Repeating the same path counts only newly cleared pixels. **Reveal spoiler** offers a keyboard-accessible alternative.

**Yes, create mine** opens a separate picker for one to three themes. Board generation starts only on confirmation. **Not now** continues to the rest of the results and leaves the option to return.

Both paths lead to five playful stats and an editable 3×3 bingo card. The squares suggest actions based on life stage, goals and preferences. Mark three in a row, column or diagonal to get bingo. Use the pencil to edit a square or restore its suggestion, then save. The remaining sections include six outlooks, monthly reflections, alternate scenarios, the habit simulator and score card.

The 36 original images in `frontend/public/vision` were generated for FutureLens with OpenAI image generation, cropped into independent WebP files and categorized by subject and palette. The quiz loads the same catalog for everyone. Two original SVG illustrations represent running and yoga without casting the viewer. Local rules in `frontend/lib/vision.ts` compose eight distinct images from the selected themes, quiz goals, stage and scenario settings. The main wish suggests an initial aesthetic. A per-board variation changes the arrangement and supporting photos. The selected identity is private context for the photographer behind the camera. Board prompts never assign appearance, colours, traits or interests by identity. Unspecified choices use neutral or first-person scenes. Solo photos require a manual selection.

Tap a photo to choose another scene. Switching aesthetics swaps palettes while retaining subjects. The preview and export use the same canvas. Choose a 1080 × 1920 wallpaper or 1080 × 1350 Instagram portrait. Native sharing sends only the PNG and falls back to downloading it when file sharing is unavailable. Canceling the share sheet does not start a download.

The renderer takes a validated image selection, layout and curated wording. It never draws the note, raw answers, letter, scores, or identifying details. The imagery and phrases may suggest interests, so review the preview before sharing. Opt-in tab storage includes the composition and edits. The separate legacy score card still includes three indices.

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

- The nickname is only used for on-screen personalization. Optional tab storage includes nickname, choices, progress, outlook, scratch state, board decisions, bingo marks and custom wording. Bingo edits stay in the tab and are excluded from server requests and exported images. Delete session clears the app state and session key. Disabling saving clears the stored copy.
- The quiz in `frontend/lib/quiz.ts` validates the nine single selections. The local reveal in `frontend/lib/reveal.ts` combines those choices into an imagined story, wish explanations, illustrated moments, a future-self letter and a spoiler tied to the requested category. The localized stats and bingo suggestions come from `frontend/lib/play.ts`. None of these need AI credentials.
- POST /api/scenario receives derived simulation settings and a seed. Each of the ten hypothetical numerical model inputs starts at three and becomes four when a related choice suggests a practice to explore. For example, a financial wish emphasizes expense planning. Calculation details show the contributing choices and weights. The model uses the same original structured input contract and fitted coefficients as before. Life stage, gender, nickname and spoiler preference do not affect scores. These settings are illustrative assumptions. They do not measure the user's actual habits.
- POST /api/narrative can supply three story scenes, five stat values, six fictional possibilities with recommendations, twelve monthly prompts and supporting image choices via Gemini. When available, the server passes the selected options including the exact identity choice, scene directions, focus, simulated indices and factor names. It excludes the nickname and bingo edits. The model chooses supporting images from a fixed catalogue. It cannot introduce image URLs or edit the calculated scores. The board is composed locally only after opting in and choosing themes. Invalid responses, missing credentials and timeouts use localized prompts. On-device mode bypasses both server POSTs. Initial page and asset loads still need a connection.
- Sharing the separate score card includes a curated theme and three original indices. The copied link is always the public home page.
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

Each alternate path starts with the same original answers. The seeded generator advances in learning, consistency and initiative order for the optimistic and then challenging path. One quarter of draws select two steps and the rest select one. Adjust upward or downward within one to five. Manual sliders recalculate the four dependent dimensions locally, preserve the story and show differences from the baseline. Reset restores the original.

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

Chrome is the default Playwright channel. Alternatively run `npx playwright install chromium` and set BROWSER_CHANNEL to chromium. Tests use sample data only. Browser captures are stored in the ignored .tools/screens directory. Do not run the browser suite against an account with a live paid key unless provider usage is intended. Native sharing and the unsupported-file fallback are checked with browser stubs. Tests cover both modes on desktop and mobile, structured provider fixtures, all five gender choices, 1,875 letter combinations, scratch coverage with mouse and touch, both board choices, language changes within a session and bingo edits. The browser suite saves scaled previews of both vision board formats and replacement results under .tools/screens.

## Deployment

1. For Git deployments, set the Vercel project Root Directory to `frontend`, select Next.js with the package build script and verify that the Production Branch is `main`. Push the intended commit to that branch and check the Production deployment source SHA and build logs. For manual CLI deployment, use the app directory as the project root with the corresponding project settings. The initial Vercel deployment used Node 26 and the local checks used Node 22. From frontend run `npx vercel login` followed by `npx vercel deploy --project futurelens --prod --verify`. Confirm the project and account shown. The frontend can run independently with its fitted estimator.
2. Optionally connect this repository as a Render Blueprint using render.yaml. Set ALLOWED_ORIGINS to the frontend HTTPS origin. The backend Dockerfile uses the supplied trusted bundle and listens on PORT. For local Docker testing run `docker build -t futurelens-api backend` followed by `docker run --rm -p 8000:8000 futurelens-api`. Check GET /health for synthetic-linear-v1.
3. Add the API origin as ML_BACKEND_URL and optional Gemini settings in Vercel server environment variables. Redeploy. Verify the HTTPS landing page, full quiz, model source and a downloaded card. A sleeping Python service may trigger fallback when its first response takes more than 2.4 seconds.
4. Roll back by promoting the previous working Vercel deployment. Unset ML_BACKEND_URL or GEMINI_API_KEY and redeploy to isolate an external outage.

P1 time capsules, check-ins, duo mode and voice narration are outside this release. Artwork was generated for FutureLens. DM Sans, Caveat, Manrope and Noto Sans Devanagari are self-hosted via Fontsource. Icons use Lucide.
