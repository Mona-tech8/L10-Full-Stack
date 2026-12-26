/**
 * Mona — Minimalist Personal Portfolio
 * Configuration-first vanilla JavaScript for:
 * - Easy project gallery extension (PORTFOLIO_PROJECTS)
 * - Real Cloudflare Worker API integration (never simulated)
 * - Configurable LinkedIn and GitHub footer links
 * - Accessible mobile navigation
 */

const PORTFOLIO_CONFIG = {
  // Deployed Cloudflare Worker endpoint
  workerApiUrl: "https://mona-l10-api.monaazab577.workers.dev",
  requestTimeoutMs: 12000,

  // Leave empty ("") until real URLs are ready; unavailable links remain hidden.
  socialLinks: {
    linkedin: "",
    github: "",
  },
};

/**
 * Add future projects to this array.
 * Empty screenshotUrl / liveUrl / repoUrl values are handled safely without fake links.
 */
const PORTFOLIO_PROJECTS = [
  {
    id: "mcp-tool-server",
    title: "MCP Tool Server",
    description:
      "A Python server exploring how AI systems access structured information through the Model Context Protocol. It runs over Streamable HTTP at /mcp with DNS rebinding protection, optional tunnel host allowlisting and two read-only tools — identify() and get_reading_list(). Building it helped me learn how AI tool interfaces enforce predictable schemas and transport security.",
    tags: ["Python", "MCP", "AI Integration"],
    tone: "beige",
    previewKind: "mcp",
    screenshotUrl: "",
    screenshotAlt: "Preview of MCP Tool Server project",
    liveUrl: "",
    repoUrl: "",
    internalHref: "",
    internalLabel: "",
    statusText: "Local Python server (127.0.0.1:8000/mcp) · External link not configured",
  },
  {
    id: "cloud-web-app",
    title: "Cloud-Connected Web Application",
    description:
      "A full-stack web project exploring real-time communication between a browser interface and a cloud-based API. Built for static hosting on Cloudflare Pages, it sends live HTTP GET requests to a configurable Cloudflare Worker, displays real server JSON, tracks response time and handles loading, timeout and error states. Through it I learned how frontend apps and edge APIs work together cleanly.",
    tags: ["HTML", "CSS", "JavaScript", "Cloudflare", "REST API", "JSON"],
    tone: "sage",
    previewKind: "api",
    screenshotUrl: "",
    screenshotAlt: "Preview of Cloud-Connected Web Application project",
    liveUrl: "",
    repoUrl: "",
    internalHref: "#live-api",
    internalLabel: "Try the Live API",
    statusText: "Live on Cloudflare Pages & Cloudflare Workers",
  },
];

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function parseSafeHttpUrl(raw) {
  const trimmed = String(raw || "").trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
      return null;
    }
    if (parsed.username || parsed.password) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

function highlightJson(jsonText) {
  const escaped = escapeHtml(jsonText);
  return escaped.replace(
    /(&quot;(\\u[a-zA-Z0-9]{4}|\\[^u]|[^\\&]|&(?!quot;))*&quot;(\s*:)?|\b(true|false|null)\b|-?\d+(?:\.\d*)?(?:[eE][+-]?\d+)?)/g,
    (match) => {
      let cls = "json-number";
      if (/^&quot;/.test(match)) {
        cls = /:$/.test(match) ? "json-key" : "json-string";
      } else if (/^(true|false)$/.test(match)) {
        cls = "json-boolean";
      } else if (match === "null") {
        cls = "json-null";
      }
      return `<span class="${cls}">${match}</span>`;
    }
  );
}

function getInitialWorkerUrl() {
  try {
    const params = new URLSearchParams(window.location.search);
    const fromQuery = (params.get("worker") || "").trim();
    if (fromQuery) return fromQuery;
  } catch {
    // Ignore malformed query strings
  }
  return PORTFOLIO_CONFIG.workerApiUrl.trim();
}

document.addEventListener("DOMContentLoaded", () => {
  initMobileNav();
  renderProjects();
  initLiveApi();
  initFooterLinks();
});

/* ==========================================================================
   1. Accessible Mobile Navigation
   ========================================================================== */

function initMobileNav() {
  const toggleBtn = document.getElementById("nav-toggle");
  const nav = document.getElementById("primary-nav");
  if (!toggleBtn || !nav) return;

  const closeNav = () => {
    nav.classList.remove("is-open");
    toggleBtn.setAttribute("aria-expanded", "false");
    toggleBtn.setAttribute("aria-label", "Open navigation menu");
  };

  toggleBtn.addEventListener("click", () => {
    const isOpen = nav.classList.toggle("is-open");
    toggleBtn.setAttribute("aria-expanded", String(isOpen));
    toggleBtn.setAttribute(
      "aria-label",
      isOpen ? "Close navigation menu" : "Open navigation menu"
    );
  });

  nav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", closeNav);
  });

  document.addEventListener("click", (event) => {
    if (
      nav.classList.contains("is-open") &&
      !nav.contains(event.target) &&
      !toggleBtn.contains(event.target)
    ) {
      closeNav();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && nav.classList.contains("is-open")) {
      closeNav();
      toggleBtn.focus();
    }
  });
}

/* ==========================================================================
   2. Projects Gallery
   ========================================================================== */

function buildPreviewHtml(project) {
  const screenshot = (project.screenshotUrl || "").trim();
  if (screenshot) {
    return `<img class="project-screenshot" src="${escapeHtml(screenshot)}" alt="${escapeHtml(project.screenshotAlt || project.title)}" loading="lazy" />`;
  }

  if (project.previewKind === "api") {
    return `
      <div class="preview-frame" aria-hidden="true">
        <span class="preview-eyebrow">GET /api</span>
        <pre class="preview-code">{
  "status": "ok",
  "source": "cloudflare-worker"
}</pre>
      </div>
    `;
  }

  if (project.previewKind === "mcp") {
    return `
      <div class="preview-frame" aria-hidden="true">
        <span class="preview-eyebrow">MCP · /mcp (Streamable HTTP)</span>
        <pre class="preview-code">@mcp.tool(readOnly=True)
identify()
get_reading_list()</pre>
      </div>
    `;
  }

  return `
    <div class="preview-frame" aria-hidden="true">
      <span class="preview-eyebrow">Project Preview</span>
      <span class="preview-heading">${escapeHtml(project.title)}</span>
      <div class="preview-lines">
        <span></span>
        <span></span>
        <span></span>
      </div>
    </div>
  `;
}

function renderProjects() {
  const grid = document.getElementById("projects-grid");
  if (!grid) return;

  grid.innerHTML = PORTFOLIO_PROJECTS.map((project) => {
    const liveUrl = parseSafeHttpUrl(project.liveUrl);
    const repoUrl = parseSafeHttpUrl(project.repoUrl);
    const links = [];

    if (liveUrl) {
      links.push(
        `<a class="project-link" href="${escapeHtml(liveUrl.href)}" target="_blank" rel="noopener noreferrer">View project</a>`
      );
    }
    if (repoUrl) {
      links.push(
        `<a class="project-link" href="${escapeHtml(repoUrl.href)}" target="_blank" rel="noopener noreferrer">Source code</a>`
      );
    }
    if (project.internalHref && project.internalLabel) {
      links.push(
        `<a class="project-link" href="${escapeHtml(project.internalHref)}">${escapeHtml(project.internalLabel)}</a>`
      );
    }
    if (!liveUrl && !repoUrl) {
      const statusLabel = project.statusText || "External link available after deployment";
      links.push(`<span class="project-status">${escapeHtml(statusLabel)}</span>`);
    }

    const tags = (project.tags || [])
      .map((tag) => `<li>${escapeHtml(tag)}</li>`)
      .join("");

    const toneClass = project.tone === "sage" ? "tone-sage" : "tone-beige";

    return `
      <article class="project-card">
        <div class="project-preview ${toneClass}">
          ${buildPreviewHtml(project)}
        </div>
        <div class="project-body">
          <h3 class="project-title">${escapeHtml(project.title)}</h3>
          <p class="project-desc">${escapeHtml(project.description)}</p>
          <ul class="project-tags" aria-label="Technologies">
            ${tags}
          </ul>
          <div class="project-footer">
            ${links.join("")}
          </div>
        </div>
      </article>
    `;
  }).join("");
}

/* ==========================================================================
   3. Live Cloudflare Worker API Integration (Real JSON Only)
   ========================================================================== */

function initLiveApi() {
  const cardEl = document.getElementById("api-card");
  const urlInput = document.getElementById("worker-url-input");
  const connectBtn = document.getElementById("connect-btn");
  const resetBtn = document.getElementById("reset-btn");
  const copyBtn = document.getElementById("copy-json-btn");

  const statusBar = document.getElementById("api-status-bar");
  const statusText = document.getElementById("api-status-text");
  const metricsEl = document.getElementById("api-metrics");
  const metricHttp = document.getElementById("metric-http");
  const metricTime = document.getElementById("metric-time");
  const noteEl = document.getElementById("api-note");

  const jsonPanel = document.getElementById("json-panel");
  const jsonLabel = document.getElementById("json-label");
  const jsonOutput = document.getElementById("json-output");

  if (!urlInput || !connectBtn || !statusBar || !jsonOutput) return;

  let activeController = null;
  let lastRawOutput = "";

  const initialUrl = getInitialWorkerUrl();
  if (initialUrl) {
    urlInput.value = initialUrl;
  }

  function setLoading(isLoading) {
    connectBtn.disabled = isLoading;
    connectBtn.classList.toggle("is-loading", isLoading);
    if (cardEl) {
      cardEl.setAttribute("aria-busy", String(isLoading));
    }
  }

  function renderState({
    mode,
    status,
    note,
    httpLabel = "",
    latencyLabel = "",
    jsonPayload = null,
    rawText = null,
    panelTitle = "Server JSON Response",
  }) {
    statusBar.className = `api-status-bar state-${mode}`;
    if (statusText) statusText.textContent = status;
    if (noteEl) noteEl.textContent = note;

    if (metricsEl && (httpLabel || latencyLabel)) {
      metricsEl.hidden = false;
      if (metricHttp) {
        metricHttp.textContent = httpLabel;
        metricHttp.hidden = !httpLabel;
      }
      if (metricTime) {
        metricTime.textContent = latencyLabel;
        metricTime.hidden = !latencyLabel;
      }
    } else if (metricsEl) {
      metricsEl.hidden = true;
    }

    if (jsonPayload !== null && jsonPanel) {
      const formatted = JSON.stringify(jsonPayload, null, 2);
      lastRawOutput = formatted;
      jsonOutput.innerHTML = `<code>${highlightJson(formatted)}</code>`;
      if (jsonLabel) jsonLabel.textContent = panelTitle;
      if (copyBtn) copyBtn.hidden = false;
      jsonPanel.hidden = false;
    } else if (rawText !== null && jsonPanel) {
      lastRawOutput = rawText;
      jsonOutput.innerHTML = `<code>${escapeHtml(rawText)}</code>`;
      if (jsonLabel) jsonLabel.textContent = panelTitle;
      if (copyBtn) copyBtn.hidden = !rawText;
      jsonPanel.hidden = false;
    } else if (jsonPanel) {
      lastRawOutput = "";
      jsonOutput.innerHTML = "<code></code>";
      jsonPanel.hidden = true;
    }
  }

  function showInitialState() {
    if (activeController) {
      activeController.abort();
      activeController = null;
    }
    setLoading(false);

    const hasUrl = Boolean(urlInput.value.trim() || PORTFOLIO_CONFIG.workerApiUrl.trim());
    renderState({
      mode: "idle",
      status: hasUrl ? "Ready to connect" : "Not connected — Worker URL not configured",
      note: hasUrl
        ? 'Click "Connect to the cloud" to send a real GET request and display the server JSON.'
        : 'Enter a deployed Cloudflare Worker URL above, then click "Connect to the cloud" to fetch a real server response.',
    });
  }

  async function handleConnect() {
    const rawEndpoint = urlInput.value.trim() || PORTFOLIO_CONFIG.workerApiUrl.trim();

    if (!rawEndpoint) {
      renderState({
        mode: "error",
        status: "Worker endpoint not configured",
        note: "Please enter a live Cloudflare Worker URL (or configure PORTFOLIO_CONFIG.workerApiUrl in app.js) to send a real request.",
      });
      urlInput.focus();
      return;
    }

    let parsedUrl;
    try {
      parsedUrl = new URL(rawEndpoint);
      if (parsedUrl.protocol !== "https:" && parsedUrl.protocol !== "http:") {
        throw new Error("Unsupported protocol");
      }
    } catch {
      renderState({
        mode: "error",
        status: "Invalid URL",
        note: "Please enter a valid http:// or https:// Cloudflare Worker URL.",
      });
      urlInput.focus();
      return;
    }

    if (parsedUrl.username || parsedUrl.password) {
      renderState({
        mode: "error",
        status: "Blocked for security",
        note: "Do not include usernames or passwords inside a browser request URL.",
      });
      return;
    }

    if (activeController) {
      activeController.abort();
    }
    const controller = new AbortController();
    activeController = controller;
    let timedOut = false;

    const timeoutId = window.setTimeout(() => {
      timedOut = true;
      controller.abort();
    }, PORTFOLIO_CONFIG.requestTimeoutMs);

    setLoading(true);
    renderState({
      mode: "loading",
      status: "Connecting to the cloud...",
      note: `Sending GET request to ${parsedUrl.host}...`,
    });

    const startTime = performance.now();

    try {
      const response = await fetch(parsedUrl.href, {
        method: "GET",
        headers: {
          Accept: "application/json",
        },
        signal: controller.signal,
      });

      if (activeController !== controller) return;

      const durationMs = Math.max(1, Math.round(performance.now() - startTime));
      const rawText = await response.text();
      if (activeController !== controller) return;

      const httpLabel = `HTTP ${response.status}${response.statusText ? ` ${response.statusText}` : ""}`;
      const latencyLabel = `${durationMs} ms`;

      let parsedJson = null;
      let isValidJson = false;

      if (rawText.trim()) {
        try {
          parsedJson = JSON.parse(rawText);
          isValidJson = true;
        } catch {
          isValidJson = false;
        }
      }

      if (response.ok && isValidJson) {
        renderState({
          mode: "success",
          status: "Connected",
          note: `Received a live JSON response from ${parsedUrl.host}.`,
          httpLabel,
          latencyLabel,
          jsonPayload: parsedJson,
          panelTitle: "Live JSON Response",
        });
      } else if (response.ok && !isValidJson) {
        renderState({
          mode: "error",
          status: "Invalid JSON response",
          note: `The server responded with ${httpLabel}, but the response body was not valid JSON.`,
          httpLabel,
          latencyLabel,
          rawText: rawText ? rawText.slice(0, 800) : "(Empty response body)",
          panelTitle: "Raw Server Response (Not JSON)",
        });
      } else {
        renderState({
          mode: "error",
          status: `Server error (${httpLabel})`,
          note: `The Worker at ${parsedUrl.host} returned an error status.`,
          httpLabel,
          latencyLabel,
          jsonPayload: isValidJson ? parsedJson : null,
          rawText: !isValidJson && rawText.trim() ? rawText.slice(0, 800) : null,
          panelTitle: isValidJson ? "Error JSON Response" : "Raw Error Response",
        });
      }
    } catch (error) {
      if (activeController !== controller) return;

      const durationMs = Math.max(1, Math.round(performance.now() - startTime));
      const isTimeout = timedOut && error instanceof Error && error.name === "AbortError";

      renderState({
        mode: "error",
        status: isTimeout ? "Request timed out" : "Connection failed",
        note: isTimeout
          ? `No response received within ${PORTFOLIO_CONFIG.requestTimeoutMs / 1000} seconds.`
          : "Could not reach the Worker. Check that the URL is live and returns Access-Control-Allow-Origin headers.",
        httpLabel: isTimeout ? "TIMEOUT" : "NETWORK / CORS",
        latencyLabel: `${durationMs} ms`,
      });
    } finally {
      window.clearTimeout(timeoutId);
      if (activeController === controller) {
        activeController = null;
        setLoading(false);
      }
    }
  }

  connectBtn.addEventListener("click", handleConnect);

  urlInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      event.preventDefault();
      handleConnect();
    }
  });

  if (resetBtn) {
    resetBtn.addEventListener("click", () => {
      urlInput.value = getInitialWorkerUrl();
      showInitialState();
    });
  }

  if (copyBtn) {
    copyBtn.addEventListener("click", async () => {
      if (!lastRawOutput) return;
      try {
        await navigator.clipboard.writeText(lastRawOutput);
        copyBtn.textContent = "Copied";
        window.setTimeout(() => {
          copyBtn.textContent = "Copy JSON";
        }, 1500);
      } catch {
        copyBtn.textContent = "Copy failed";
        window.setTimeout(() => {
          copyBtn.textContent = "Copy JSON";
        }, 1500);
      }
    });
  }

  showInitialState();
}

/* ==========================================================================
   4. Minimal Footer Links (Hidden Until Real URLs Are Configured)
   ========================================================================== */

function initFooterLinks() {
  const wrapper = document.getElementById("footer-links");
  const linkedinEl = document.getElementById("linkedin-link");
  const githubEl = document.getElementById("github-link");
  if (!wrapper || !linkedinEl || !githubEl) return;

  const linkedinUrl = parseSafeHttpUrl(PORTFOLIO_CONFIG.socialLinks.linkedin);
  const githubUrl = parseSafeHttpUrl(PORTFOLIO_CONFIG.socialLinks.github);

  if (linkedinUrl) {
    linkedinEl.href = linkedinUrl.href;
    linkedinEl.hidden = false;
  } else {
    linkedinEl.removeAttribute("href");
    linkedinEl.hidden = true;
  }

  if (githubUrl) {
    githubEl.href = githubUrl.href;
    githubEl.hidden = false;
  } else {
    githubEl.removeAttribute("href");
    githubEl.hidden = true;
  }

  wrapper.hidden = !(linkedinUrl || githubUrl);
}
