# CloudWise

## 1. Project overview

Problem 2 · 25VA302 · [Your name] · [Roll number] · [Section]

Compare cloud plans and explore the cost and reliability of hourly scaling.

## 2. System parameters

See config.js. The supplied PDF specifies common settings. Confirm any roll-based override with faculty before committing. Run the tests again after any change and update the expected results for authorised variants.

- Target 70%, minimum 1, scale-up delay 1 hour. Repeat 24 hours for 30 days.
- Small, Medium and Large handle 100, 200 and 400 req/s at ₹4, ₹8 and ₹16 per hour. Reserve at 40% off for 720 hours.
- PaaS serves 150 req/s for ₹6/hour. SaaS is ₹150/user/month.
- On-site Large equivalent costs ₹240,000 over 36 months plus ₹3,000/month per server. Storage ₹2/GB-month and outbound ₹5/GB are added uniformly.
- engine.js rounds up at the target, starts pre-warmed at midnight, cancels excess pending requests and scales down immediately. Active hours determine reactive charges. A target miss means fewer active instances than desired. An SLA breach means demand exceeds physical capacity. A single Small at 71 req/s misses the target but can still serve the load.
- Mixed pricing assumes advance scheduling. Between consecutive hourly demand levels the cost varies linearly, so zero and each distinct demand level suffice. Break-even compares cumulative upfront purchase plus upkeep with pre-scaled on-demand compute. Common charges cancel. These modelling choices clarify points left open in the brief.

## 3. Technical architecture

![Deployment](docs/CloudWise-Architecture.png)

CloudWise provides a SaaS calculator. Vercel PaaS serves the React build. Render PaaS runs the Node/Express calculation and storage API. Atlas DBaaS keeps the scenario inputs independently of the stateless API. No object storage is required. A browser index lets each user find saved URLs again. Opening a shared URL adds it to that browser's list. Reports use the browser print dialog. Results are recalculated with the current rates.

## 4. Proof of zero cost

Planned services are GitHub Free, Vercel Hobby, Render Free and MongoDB Atlas Free. Use a college email and stop if asked for a card. After deployment, list actual tiers and confirm no card was entered or paid plan started only if true.

## 5. Scaling to 800 users

Static assets are cacheable. A cold API or a burst of simultaneous database saves could cause queuing first. Estimates need no database reads. Each process reuses a pool of ten database connections. Measure latency and errors under representative traffic. Rate-limit public writes before broader use. Stateless replicas could handle more traffic if authorised capacity becomes available. Keep total database connections bounded. This project has not been load-tested at 800 users.

## 6. Setup and API

Use Node.js 24 and npm. On Windows extract the ZIP and double-click Start-Windows.bat. Alternatively run npm ci once, then npm start and npm run dev in separate terminals in the project folder. Open http://localhost:5173. Run npm test and npm run build to verify. Demo mode without MONGO_URI uses temporary process memory. A server restart loses demo links. Use Atlas for assessment.

### Deployment checklist

1. Confirm the official window, variant and problem choice. Work individually, use your own public GitHub repo and make meaningful commits. Keep .env private. Use .env.example for variable names.
2. Create a free Atlas database with a dedicated database user scoped to the app database. Configure network access for the API host. Put the connection string including the database name in MONGO_URI on Render only.
3. Connect the repository root to a Render free web service. Build with npm ci, start with npm start. Set NODE_ENV to production, ROLL_NO to your full roll number and FRONTEND_URL to the exact Vercel origin without a trailing slash. The server uses PORT from its host. Verify RENDER_GIT_COMMIT matches GitHub or supply COMMIT_SHA from the deployed revision.
4. Import the same root in Vercel as Vite. Build with npm run build and publish dist. Set VITE_API_URL to the Render HTTPS origin without a trailing slash. Only this public variable goes in the frontend. Check FRONTEND_URL again once Vercel assigns the domain. Redeploy changed settings within the allowed window.
5. Verify /health, check Atlas connected, save a scenario, open its link in incognito and confirm it survives an API restart before submission. The dashboard can calculate locally during an API outage, so check the API separately.
6. Use sample data only. No account is required. Anyone with a scenario link can read it. Confirm with faculty how to enter a guest-access project in the test-login field. Follow the official seven-day availability rule and freeze deployment after submission. Clarify viva redeploy instructions with faculty.

### REST interface

- GET /health returns roll_no, problem, commit and database mode.
- POST /api/estimate accepts the JSON below. Returns service, deployment, reasons, five costs with compute, storage, transfer and total, sim and paas hourly records, mix, months and breakEven. Invalid input returns 400.
- POST /api/scenarios accepts the same JSON and returns 201 with id. GET /api/scenarios/{id} returns the workload or 404. Open /scenario/{id} on the frontend. Compare any two locally indexed records in the browser.

~~~json
{"name":"Exam rush","users":800,"storage":100,"dataOut":250,"size":"Small","traffic":[5,5,5,5,5,10,15,25,60,800,480,260,140,95,60,50,40,35,30,25,20,15,10,5],"osControl":false,"campusData":true,"publicCompute":true,"shared":false,"readyMade":false}
~~~

## 7. Important links

- Live demo [add URL]
- Health [add API URL ending in /health]
- Public GitHub [add URL]
- Video [add accessible 2–3 minute link]

## 8. Declaration

AI assistance included ChatGPT/Codex for planning, generating the implementation, documentation and local tests. Add any other assistance and describe your personal work accurately. Complete the individual-work declaration only when it is true.
