# Mona — L10 Full Stack Portfolio & Cloud API

**Student:** Mona  
**Program:** Technology Management, Bar-Ilan University  
**Course:** Generative AI (Dr. Yoram Segal)  
**Assignment:** L10 — Full Stack

### Live Production Links

- **Production Website (Cloudflare Pages):** [https://mona-portfolio-8jn.pages.dev](https://mona-portfolio-8jn.pages.dev)
- **Production Worker API (Cloudflare Workers):** [https://mona-l10-api.monaazab577.workers.dev](https://mona-l10-api.monaazab577.workers.dev)
- **Temporary Quick Tunnel URL (experiment closed):** `https://payday-pentium-hearts-sam.trycloudflare.com` *(intentionally closed after documenting the experiment)*

---

## 1. Project Overview & Objectives

I built this project to combine the technical requirements of the **L10 Full Stack** assignment with a clean, minimalist personal portfolio that I can confidently share on LinkedIn.

My main goals were to:

- Build a fast, accessible, responsive static frontend (`frontend/`) hosted on **Cloudflare Pages**.
- Deploy a real serverless backend endpoint (`worker/`) on **Cloudflare Workers** that returns live, non-cached JSON with proper CORS headers.
- Connect the frontend to the deployed Worker through a **Connect to the cloud** button that displays the real server JSON, HTTP status, measured response time, and honest loading/error states without ever simulating a cloud response.
- Run a controlled **Cloudflare Quick Tunnel** experiment exposing a separate local Python HTTP server (`local-demo/`) to the public internet, then verify that access stops as soon as the tunnel is closed.

### Note on the Separate Python MCP Server (`server.py`)

This repository also contains an earlier standalone Python project, [`server.py`](server.py) — a local **Model Context Protocol (MCP)** tool server running over Streamable HTTP at `127.0.0.1:8000/mcp` with two read-only tools (`identify()` and `get_reading_list()`). It is showcased as a case study in my portfolio, **not** used as the backend for the live website. The website's live cloud backend is the separate JavaScript **Cloudflare Worker** located in [`worker/index.js`](worker/index.js).

---

## 2. Technologies Used

| Layer | Technologies |
| --- | --- |
| **Frontend** | HTML5, CSS3, Vanilla JavaScript, Google Fonts (`Plus Jakarta Sans`, `Inter`, `JetBrains Mono`) |
| **Frontend Hosting** | Cloudflare Pages (`mona-portfolio`) |
| **Cloud Backend API** | Cloudflare Workers (`mona-l10-api`), REST (`GET` / `OPTIONS`), JSON, CORS |
| **Deployment CLI** | Wrangler (`4.177.0`) |
| **Local Tunnel Experiment** | Python 3 (`http.server`), `cloudflared` (Cloudflare Quick Tunnel) |
| **Separate Case Study (`server.py`)** | Python, Model Context Protocol (`mcp`), Streamable HTTP |

---

## 3. Full Stack Architecture

```mermaid
flowchart LR
    subgraph Client["Visitor Browser"]
        UI["Static Portfolio UI\n(HTML · CSS · JS)"]
    end

    subgraph CF["Cloudflare Global Edge (Production)"]
        Pages["Cloudflare Pages\nmona-portfolio-8jn.pages.dev"]
        Worker["Cloudflare Worker API\nmona-l10-api.monaazab577.workers.dev"]
    end

    subgraph LocalExp["Local Tunnel Experiment (Closed After Testing)"]
        PyHTTP["Python http.server\n127.0.0.1:8080 (local-demo/)"]
        Tunnel["cloudflared Quick Tunnel\npayday-pentium-hearts-sam.trycloudflare.com"]
    end

    Pages -- "Serves static assets" --> UI
    UI -- "HTTP GET (Accept: application/json)" --> Worker
    Worker -- "HTTP 200 JSON + CORS + no-store" --> UI

    PyHTTP <-- "Local loopback proxy" --> Tunnel
```

> **Separation of concerns:** [`server.py`](server.py) is an independent local MCP server (`127.0.0.1:8000/mcp`) kept in the repository for the MCP case study; it is not connected to the public Cloudflare Pages site or the Cloudflare Worker.

---

## 4. Core Concepts: Frontend, Backend, API, JSON, and CORS

- **Frontend:** Everything that runs inside the visitor's browser — the HTML structure, CSS styling, and JavaScript logic in `frontend/`. It displays my portfolio and sends network requests when a visitor clicks **Connect to the cloud**.
- **Backend:** Code that runs outside the browser on a server or edge runtime. Here, the backend is a serverless **Cloudflare Worker** (`worker/index.js`) that listens for incoming HTTP requests and generates fresh responses on demand.
- **API (Application Programming Interface):** The contract between the frontend and backend. In this project, the API accepts `GET` and `OPTIONS` HTTP requests at `https://mona-l10-api.monaazab577.workers.dev` and returns `405 Method Not Allowed` for unsupported methods.
- **JSON (JavaScript Object Notation):** A lightweight, structured text format for exchanging data. My Worker returns JSON containing status, owner metadata, a message, server identifier, and a dynamic UTC timestamp.
- **CORS (Cross-Origin Resource Sharing):** A browser security mechanism that blocks JavaScript on one domain (`mona-portfolio-8jn.pages.dev`) from reading responses from another domain (`mona-l10-api.monaazab577.workers.dev`) unless the backend explicitly permits it. My Worker sets `Access-Control-Allow-Origin: *` and handles `OPTIONS` preflight requests so the browser can safely read the live JSON response.

---

## 5. Cloudflare Pages Deployment (Frontend)

The static frontend inside `frontend/` (`index.html`, `styles.css`, `app.js`) requires no build step and was deployed directly to production on the free Cloudflare Pages tier using Wrangler:

```powershell
npx.cmd wrangler pages project create mona-portfolio --production-branch=main --force
npx.cmd wrangler pages deploy frontend --project-name mona-portfolio --branch main
```

- **Production URL:** [https://mona-portfolio-8jn.pages.dev](https://mona-portfolio-8jn.pages.dev)
- **Verification:** `GET /`, `GET /styles.css`, and `GET /app.js` all returned `HTTP 200`, serving the approved cream and sage minimalist design and the live Worker configuration.

---

## 6. Cloudflare Worker Deployment (Backend API)

The Worker source lives in [`worker/index.js`](worker/index.js) and is configured by [`worker/wrangler.jsonc`](worker/wrangler.jsonc) (`name: "mona-l10-api"`, `workers_dev: true`). It was deployed on the free `workers.dev` tier using:

```powershell
npx.cmd wrangler deploy --config worker/wrangler.jsonc
```

- **Production Worker URL:** [https://mona-l10-api.monaazab577.workers.dev](https://mona-l10-api.monaazab577.workers.dev)
- **Supported Methods:** `GET` (returns `200 OK` JSON), `OPTIONS` (returns `204 No Content` CORS preflight), and `405` JSON for other HTTP methods.
- **Caching Disabled:** Responses include `Cache-Control: no-store, no-cache, must-revalidate, max-age=0`, `Pragma: no-cache`, and `Expires: 0` so every request generates a fresh UTC `timestamp`.

---

## 7. Real API Integration & Verified Test Results

In [`frontend/app.js`](frontend/app.js), `PORTFOLIO_CONFIG.workerApiUrl` is configured with the deployed Worker endpoint. Clicking **Connect to the cloud** sends a real `fetch()` `GET` request, measures elapsed time via `performance.now()`, and renders the real response with loading, success, error, timeout, and non-JSON safeguards. The frontend never simulates a successful cloud connection.

### Verified Live Checks

- **`OPTIONS` Preflight (with `Origin: https://mona-portfolio-8jn.pages.dev`):**
  - Status: `HTTP 204`
  - `Access-Control-Allow-Origin: *`
  - `Access-Control-Allow-Methods: GET, OPTIONS`
  - `Cache-Control: no-store, no-cache, must-revalidate, max-age=0`
- **`GET` Request to `https://mona-l10-api.monaazab577.workers.dev`:**
  - Status: `HTTP 200 OK` (`Content-Type: application/json; charset=utf-8`)
  - Consecutive requests confirmed a dynamically updating UTC `timestamp`.
  - Actual JSON response captured during verification:

```json
{
  "status": "success",
  "name": "Mona",
  "field": "Technology Management",
  "message": "Hello from the cloud!",
  "server": "Cloudflare Worker",
  "timestamp": "2026-12-26T19:43:53.179Z"
}
```

- **End-to-End Frontend Check:** Running the live `app.js` served from `https://mona-portfolio-8jn.pages.dev` and triggering **Connect to the cloud** returned `Status: Connected`, `HTTP 200 OK`, measured latency `236 ms`, and rendered the live Worker JSON.

---

## 8. Local Python Server & Cloudflare Tunnel Experiment

To understand the difference between permanent cloud hosting and temporarily exposing a local machine, I created a separate standalone page at [`local-demo/index.html`](local-demo/index.html) matching the cream and sage design.

1. **Started an isolated local server** bound only to loopback and serving only `local-demo/`:
   ```powershell
   python -m http.server 8080 --bind 127.0.0.1 --directory local-demo
   ```
2. **Opened a temporary Cloudflare Quick Tunnel:**
   ```powershell
   cloudflared tunnel --url http://localhost:8080
   ```
   Cloudflare assigned the temporary public URL `https://payday-pentium-hearts-sam.trycloudflare.com`.
3. **Verified live access and isolation:**
   - `GET https://payday-pentium-hearts-sam.trycloudflare.com` returned `HTTP 200` with the local page content.
   - `GET https://payday-pentium-hearts-sam.trycloudflare.com/server.py` returned `HTTP 404`, confirming files outside `local-demo/` were never exposed.
4. **Closed only the tunnel process** while keeping the local Python server running on port `8080`:
   - `http://localhost:8080` continued returning `HTTP 200`.
   - `https://payday-pentium-hearts-sam.trycloudflare.com` immediately returned `HTTP 530` (Cloudflare **Error 1033 — Cloudflare Tunnel error**).

### Why the Temporary Public URL Stops Working When the Tunnel Closes

Unlike Cloudflare Pages — where files are uploaded and stored on Cloudflare's edge network — a **Cloudflare Quick Tunnel** does not copy or host any files in the cloud. Instead, `cloudflared` opens an outbound encrypted connection from my computer to Cloudflare's edge and forwards incoming web requests live to `http://localhost:8080`. The moment `cloudflared` stops, Cloudflare no longer has an active tunnel connection to reach my local server, so any request to that temporary `trycloudflare.com` address fails immediately with `Error 1033` (`HTTP 530`), even if my local Python server is still running on my own computer.

---

## 9. Assignment Screenshots

### 01 — Portfolio Website on Mobile (`01-mobile.jpeg`)
![Mona portfolio opened on a mobile phone](screenshots/01-mobile.jpeg)

### 02 — Live Worker JSON Response (`02-json.png`)
![Live JSON response from the deployed Cloudflare Worker](screenshots/02-json.png)

### 03 — Successful API Connection from Website (`03-button.png`)
![Successful Connect to the cloud live JSON response inside the website](screenshots/03-button.png)

### 04 — Local Page Accessible Through Cloudflare Tunnel (`04-tunnel-open.png`)
![Local demo page served through Cloudflare Quick Tunnel](screenshots/04-tunnel-open.png)

### 05 — Public Tunnel Unavailable After Closure (`05-tunnel-closed.png`)
![Cloudflare Error 1033 after closing the Quick Tunnel](screenshots/05-tunnel-closed.png)

---

## 10. Challenges Encountered & How They Were Addressed

- **Design restraint:** Earlier visual iterations felt too busy and overdesigned for a real portfolio. I stripped away decorative complexity and settled on a calm cream-and-sage minimalist layout where typography, whitespace, and real functionality carry the experience.
- **Wrangler Pages CLI delegation:** In Wrangler `4.177.0`, `wrangler pages project create` initially attempted to delegate toward Cloudflare Workers Assets and failed without a Worker entrypoint. Passing `--force` once created the classic Cloudflare Pages project (`mona-portfolio`), after which standard `wrangler pages deploy` worked directly.
- **Honest API states & caching:** To make sure every click of **Connect to the cloud** proves a real round-trip to the server, I added explicit `no-store` cache headers on the Worker, structured CORS handling for `GET` and `OPTIONS`, request timeouts, and abort-safe reset logic in `frontend/app.js`.
- **Protecting local files during the Tunnel experiment:** Rather than serving the entire project root on port `8080`, I isolated the local Python server to `--directory local-demo` and `--bind 127.0.0.1`, then verified `/server.py` returned `HTTP 404` over the public tunnel.

---

## 11. Personal Learning Outcomes & Reflections

Working through this assignment from a **Technology Management** perspective made cloud architecture much more concrete than reading diagrams alone. Seeing the exact lifecycle — static files deployed to Cloudflare Pages, cross-origin `fetch()` requests hitting a Cloudflare Worker, CORS headers governing browser trust, and a local process briefly exposed through a Quick Tunnel — gave me a much clearer mental model of how modern web products actually operate.

I also learned that **simplicity is an active design decision**. Removing unnecessary visual effects and writing honest, grounded copy made the portfolio stronger both as a technical demonstration and as something I can comfortably share beyond the classroom.

---

## 12. AI-Assisted Development Disclosure

I built this project using an AI-assisted workflow (**Vibe Coding**) with **Antigravity** and **ChatGPT** for design iteration, frontend/Worker implementation, debugging Wrangler deployment steps, and structuring documentation. All product direction, content corrections, design approvals, and live verification steps were guided and reviewed by me.

---

## 13. Running the Project Locally

### Run the Portfolio Frontend Locally
```powershell
python -m http.server 8001 --bind 127.0.0.1 --directory frontend
```
Then open `http://localhost:8001` in your browser. By default, **Connect to the cloud** calls the live deployed Worker URL configured in `frontend/app.js`.

### Run the Local Tunnel Experiment Locally
```powershell
python -m http.server 8080 --bind 127.0.0.1 --directory local-demo
cloudflared tunnel --url http://localhost:8080
```
Press `Ctrl + C` in the tunnel terminal to close the public URL immediately.

### Redeploy the Cloudflare Worker or Pages (Requires Authenticated Wrangler)
```powershell
npx.cmd wrangler deploy --config worker/wrangler.jsonc
npx.cmd wrangler pages deploy frontend --project-name mona-portfolio --branch main
```

### Run the Separate Python MCP Server (`server.py`)
```powershell
python server.py
```
Starts the local MCP server at `http://127.0.0.1:8000/mcp` (independent of the Cloudflare portfolio).

---

## 14. Project Directory Structure

```text
L10/
├── frontend/
│   ├── index.html             # Approved minimalist English portfolio markup
│   ├── styles.css             # Cream, sage, olive, emerald & beige visual system
│   └── app.js                 # Project gallery data, live Worker API client & footer links
├── worker/
│   ├── index.js               # Cloudflare Worker API (GET/OPTIONS, CORS, no-cache JSON)
│   └── wrangler.jsonc         # Wrangler configuration for mona-l10-api
├── local-demo/
│   └── index.html             # Isolated local page used for the Cloudflare Quick Tunnel demo
├── screenshots/
│   ├── 01-mobile.jpeg         # Live Pages site opened on mobile
│   ├── 02-json.png            # Live JSON response from Cloudflare Worker
│   ├── 03-button.png          # Successful API connection from the website
│   ├── 04-tunnel-open.png     # Local demo page served via Quick Tunnel
│   └── 05-tunnel-closed.png   # Cloudflare Error 1033 after closing the tunnel
├── server.py                  # Standalone local Python MCP server (separate case study)
├── package.json               # Wrangler devDependency
├── package-lock.json          # Lockfile
├── .gitignore                 # Excludes node_modules, .wrangler, secrets, caches & binaries
└── README.md                  # Full project documentation
```
