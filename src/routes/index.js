const express = require("express");

const env = require("../config/env");
const healthRouter = require("./health");
const packageJson = require("../../package.json");

const router = express.Router();

const navItems = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/product", label: "Product" },
  { href: "/information", label: "Information" },
  { href: "/contact", label: "Contact" }
];

function renderLayout({ title, eyebrow, headline, lead, primaryAction, secondaryAction, cards = [], sections = [], activePath = "/" }) {
  const navMarkup = navItems
    .map(
      (item) => `<a class="nav-link${item.href === activePath ? " nav-link-active" : ""}" href="${item.href}">${item.label}</a>`
    )
    .join("");

  const cardsMarkup = cards
    .map(
      (card) => `<article class="card">
        <div class="label">${card.label}</div>
        <div class="value">${card.value}</div>
      </article>`
    )
    .join("");

  const sectionsMarkup = sections
    .map(
      (section) => `<section class="section">
        <h2>${section.title}</h2>
        <p class="section-copy">${section.copy}</p>
        <div class="${section.className}">
          ${section.items.join("")}
        </div>
      </section>`
    )
    .join("");

  const primaryActionMarkup = primaryAction
    ? `<a class="button button-primary" href="${primaryAction.href}">${primaryAction.label}</a>`
    : "";
  const secondaryActionMarkup = secondaryAction
    ? `<a class="button button-secondary" href="${secondaryAction.href}">${secondaryAction.label}</a>`
    : "";

  return `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${title}</title>
    <style>
      :root {
        color-scheme: light;
        --bg: #f2efe8;
        --panel: rgba(255, 252, 247, 0.92);
        --panel-strong: #fffdfa;
        --text: #1f2937;
        --muted: #5f6b7a;
        --line: rgba(104, 86, 57, 0.16);
        --accent: #b45309;
        --accent-strong: #92400e;
        --accent-soft: rgba(245, 158, 11, 0.14);
        --accent-cool: #0f766e;
        --shadow: 0 24px 70px rgba(44, 33, 15, 0.12);
      }

      * {
        box-sizing: border-box;
      }

      body {
        margin: 0;
        font-family: "Trebuchet MS", "Segoe UI", sans-serif;
        color: var(--text);
        background:
          radial-gradient(circle at top left, rgba(180, 83, 9, 0.18), transparent 34%),
          radial-gradient(circle at top right, rgba(15, 118, 110, 0.14), transparent 28%),
          linear-gradient(180deg, #fcfaf5 0%, var(--bg) 100%);
        min-height: 100vh;
      }

      .page {
        width: min(1120px, calc(100% - 32px));
        margin: 0 auto;
        padding: 32px 0 56px;
      }

      .nav-shell,
      .hero,
      .section {
        background:
          linear-gradient(135deg, rgba(180, 83, 9, 0.08), rgba(15, 118, 110, 0.06)),
          var(--panel);
        border: 1px solid var(--line);
        box-shadow: var(--shadow);
      }

      .nav-shell {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 16px;
        flex-wrap: wrap;
        padding: 18px 24px;
        border-radius: 24px;
      }

      .brand {
        display: inline-flex;
        align-items: center;
        gap: 12px;
        color: inherit;
        text-decoration: none;
        font-size: 14px;
        font-weight: 700;
      }

      .brand-mark {
        width: 14px;
        height: 14px;
        border-radius: 4px;
        background: linear-gradient(135deg, var(--accent), var(--accent-cool));
        box-shadow: 14px 0 0 rgba(180, 83, 9, 0.18), 28px 0 0 rgba(15, 118, 110, 0.18);
        margin-right: 30px;
      }

      .nav-links {
        display: flex;
        align-items: center;
        gap: 10px;
        flex-wrap: wrap;
      }

      .nav-link {
        padding: 10px 16px;
        border-radius: 999px;
        text-decoration: none;
        color: var(--text);
        font-weight: 700;
        border: 1px solid transparent;
        transition: transform 0.15s ease, border-color 0.15s ease, background 0.15s ease;
      }

      .nav-link:hover,
      .nav-link-active {
        transform: translateY(-1px);
        border-color: rgba(180, 83, 9, 0.25);
        background: rgba(255, 255, 255, 0.82);
      }

      .hero {
        position: relative;
        overflow: hidden;
        border-radius: 28px;
        padding: 36px;
        margin-top: 20px;
      }

      .hero::after {
        content: "";
        position: absolute;
        inset: auto -40px -70px auto;
        width: 240px;
        height: 240px;
        border-radius: 50%;
        background: radial-gradient(circle, rgba(180, 83, 9, 0.22), transparent 68%);
      }

      .topline {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 18px;
        flex-wrap: wrap;
      }

      .badge {
        display: inline-flex;
        align-items: center;
        gap: 10px;
        padding: 8px 14px;
        border-radius: 999px;
        background: var(--accent-soft);
        color: var(--accent);
        font-weight: 700;
        letter-spacing: 0.04em;
        text-transform: uppercase;
        font-size: 12px;
      }

      .status-chip {
        display: inline-flex;
        align-items: center;
        gap: 10px;
        padding: 8px 14px;
        border-radius: 999px;
        background: rgba(255, 255, 255, 0.7);
        border: 1px solid var(--line);
        font-size: 13px;
        font-weight: 700;
      }

      .dot {
        width: 10px;
        height: 10px;
        border-radius: 50%;
        background: #10b981;
        box-shadow: 0 0 0 6px rgba(16, 185, 129, 0.14);
      }

      h1 {
        margin: 18px 0 10px;
        max-width: 760px;
        font-size: clamp(34px, 6vw, 62px);
        line-height: 1.05;
      }

      .lead {
        margin: 0;
        max-width: 760px;
        color: var(--muted);
        font-size: 18px;
        line-height: 1.6;
      }

      .hero-actions {
        display: flex;
        gap: 12px;
        flex-wrap: wrap;
        margin-top: 22px;
      }

      .button {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        min-height: 46px;
        padding: 0 18px;
        border-radius: 999px;
        text-decoration: none;
        font-weight: 700;
        transition: transform 0.15s ease, box-shadow 0.15s ease;
      }

      .button:hover {
        transform: translateY(-1px);
      }

      .button-primary {
        color: #fffaf3;
        background: linear-gradient(135deg, var(--accent-strong), var(--accent));
        box-shadow: 0 14px 24px rgba(180, 83, 9, 0.22);
      }

      .button-secondary {
        color: var(--text);
        background: rgba(255, 255, 255, 0.82);
        border: 1px solid var(--line);
      }

      .grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
        gap: 18px;
        margin-top: 28px;
      }

      .card {
        background: var(--panel-strong);
        border: 1px solid var(--line);
        border-radius: 18px;
        padding: 20px;
      }

      .label {
        color: var(--muted);
        font-size: 12px;
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 0.08em;
      }

      .value {
        margin-top: 10px;
        font-size: 22px;
        font-weight: 700;
        word-break: break-word;
      }

      .layout {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 22px;
        margin-top: 26px;
      }

      .section {
        border-radius: 24px;
        padding: 28px 32px;
      }

      .section h2 {
        margin: 0 0 16px;
        font-size: 22px;
      }

      .section-copy {
        margin: -4px 0 18px;
        color: var(--muted);
        line-height: 1.6;
      }

      .endpoint-list,
      .stack-grid,
      .step-list,
      .command-list,
      .detail-list {
        display: grid;
        gap: 12px;
      }

      .endpoint,
      .stack-item,
      .step-item,
      .command-item,
      .detail-item {
        padding: 14px 16px;
        border-radius: 16px;
        border: 1px solid var(--line);
        background: var(--panel-strong);
      }

      .endpoint {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 16px;
        text-decoration: none;
        color: inherit;
      }

      .endpoint:hover {
        border-color: rgba(180, 83, 9, 0.3);
        transform: translateY(-1px);
      }

      .method {
        min-width: 52px;
        color: var(--accent-strong);
        font-weight: 700;
      }

      code {
        padding: 2px 8px;
        border-radius: 999px;
        background: rgba(15, 118, 110, 0.1);
        color: #115e59;
        font-size: 14px;
      }

      .stack-item strong,
      .command-item strong,
      .detail-item strong {
        display: block;
        margin-bottom: 6px;
      }

      .step-number {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 28px;
        height: 28px;
        margin-right: 10px;
        border-radius: 50%;
        background: rgba(180, 83, 9, 0.12);
        color: var(--accent-strong);
        font-size: 13px;
        font-weight: 800;
      }

      .command-line {
        display: block;
        margin-top: 8px;
        padding: 10px 12px;
        border-radius: 14px;
        background: #221b14;
        color: #f8e7c5;
        font-family: Consolas, "Courier New", monospace;
        font-size: 13px;
        overflow-x: auto;
      }

      .mini {
        color: var(--muted);
        font-size: 14px;
        line-height: 1.6;
      }

      @media (max-width: 900px) {
        .layout {
          grid-template-columns: 1fr;
        }
      }

      @media (max-width: 640px) {
        .page {
          padding-top: 20px;
        }

        .nav-shell,
        .hero,
        .section {
          padding: 20px;
          border-radius: 18px;
        }

        .endpoint {
          align-items: flex-start;
          flex-direction: column;
        }
      }
    </style>
  </head>
  <body>
    <main class="page">
      <nav class="nav-shell">
        <a class="brand" href="/">
          <span class="brand-mark"></span>
          ${env.appName}
        </a>
        <div class="nav-links">${navMarkup}</div>
      </nav>

      <section class="hero">
        <div class="topline">
          <div class="badge">${eyebrow}</div>
          <div class="status-chip"><span class="dot"></span> Live on port ${env.port}</div>
        </div>
        <h1>${headline}</h1>
        <p class="lead">${lead}</p>
        <div class="hero-actions">
          ${primaryActionMarkup}
          ${secondaryActionMarkup}
        </div>
        ${cardsMarkup ? `<div class="grid">${cardsMarkup}</div>` : ""}
      </section>

      ${sectionsMarkup ? `<section class="layout">${sectionsMarkup}</section>` : ""}
    </main>
  </body>
</html>`;
}

router.get("/", (req, res) => {
  const startedAt = new Date(Date.now() - process.uptime() * 1000).toISOString();
  const uptimeSeconds = Math.floor(process.uptime());
  const deploySteps = [
    "Build the container image with Docker",
    "Run smoke checks against /health",
    "Promote the image to your target environment",
    "Watch logs and readiness after rollout"
  ];
  const quickLinks = [
    { href: "/health", meta: "Readiness, uptime, service status" },
    { href: "/api/v1", meta: "Version and endpoint discovery" },
    { href: "/api/v1/info", meta: "Environment and host metadata" }
  ];
  const stackItems = ["Node.js 22", "Express 4", "Docker", "Helmet", "Compression", "Morgan"];

  res.status(200).type("html").send(
    renderLayout({
      title: env.appName,
      eyebrow: "Service Healthy",
      headline: `${env.appName} deployment hub for local checks, container runs, and rollout visibility.`,
      lead:
        "A browser-friendly landing page for your Express service. Use it as a quick operational snapshot while developing locally, validating Docker builds, or preparing a Kubernetes deployment path.",
      primaryAction: { href: "/health", label: "Open Health Check" },
      secondaryAction: { href: "/about", label: "Visit About Page" },
      activePath: "/",
      cards: [
        { label: "Environment", value: env.nodeEnv },
        { label: "Port", value: env.port },
        { label: "Uptime", value: `${uptimeSeconds}s` },
        { label: "Release", value: `v${packageJson.version}` }
      ],
      sections: [
        {
          title: "Operational Endpoints",
          copy:
            "Direct links for status checks and runtime inspection. These are the fastest endpoints to use in smoke tests, reverse proxy validation, and deployment health probes.",
          className: "endpoint-list",
          items: quickLinks.map(
            (link) => `<a class="endpoint" href="${link.href}">
              <div><span class="method">GET</span> <code>${link.href}</code></div>
              <span>${link.meta}</span>
            </a>`
          )
        },
        {
          title: "Deployment Flow",
          copy: `Current package version v${packageJson.version}. Started at ${startedAt}.`,
          className: "step-list",
          items: deploySteps.map(
            (step, index) => `<article class="step-item"><span class="step-number">${index + 1}</span>${step}</article>`
          )
        },
        {
          title: "Service Stack",
          copy: "Core runtime and middleware in this starter, chosen to keep the API small, secure, and deployment-ready.",
          className: "stack-grid",
          items: stackItems.map(
            (item) => `<article class="stack-item"><strong>${item}</strong><span class="mini">Enabled for modern API delivery and predictable production behavior.</span></article>`
          )
        },
        {
          title: "Runbook Commands",
          copy: "Handy commands to keep nearby while testing locally or validating a fresh deployment.",
          className: "command-list",
          items: [
            `<article class="command-item"><strong>Local development</strong><span class="mini">Start the Express server with automatic reloads.</span><span class="command-line">npm run dev</span></article>`,
            `<article class="command-item"><strong>Health verification</strong><span class="mini">Confirm the service answers readiness checks.</span><span class="command-line">curl http://localhost:${env.port}/health</span></article>`,
            `<article class="command-item"><strong>Container startup</strong><span class="mini">Build and launch the service through Docker Compose.</span><span class="command-line">docker compose up --build</span></article>`
          ]
        }
      ]
    })
  );
});

router.get("/about", (req, res) => {
  res.status(200).type("html").send(
    renderLayout({
      title: `About | ${env.appName}`,
      eyebrow: "About Page",
      headline: "A compact DevOps-focused Node.js service built for dependable local and container workflows.",
      lead:
        "This app gives you a clean Express starter with monitoring-friendly endpoints, secure defaults, and a homepage that is easier to demo during development or deployment reviews.",
      primaryAction: { href: "/", label: "Back to Home" },
      secondaryAction: { href: "/product", label: "See Product Page" },
      activePath: "/about",
      cards: [
        { label: "Framework", value: "Express" },
        { label: "Focus", value: "DevOps Ready" },
        { label: "Version", value: `v${packageJson.version}` }
      ],
      sections: [
        {
          title: "What This Project Solves",
          copy: "The starter is designed to reduce setup time and make service behavior visible from the first run.",
          className: "detail-list",
          items: [
            `<article class="detail-item"><strong>Fast onboarding</strong><span class="mini">Run locally with minimal setup and start validating routes immediately.</span></article>`,
            `<article class="detail-item"><strong>Operational clarity</strong><span class="mini">Health and info endpoints help with smoke tests, readiness probes, and quick diagnostics.</span></article>`,
            `<article class="detail-item"><strong>Container path</strong><span class="mini">Docker support keeps local development and deployment packaging aligned.</span></article>`
          ]
        },
        {
          title: "Built For",
          copy: "This project fits learners, demo environments, and early production scaffolds.",
          className: "detail-list",
          items: [
            `<article class="detail-item"><strong>Students</strong><span class="mini">Practice routing, middleware, and deployment basics in one place.</span></article>`,
            `<article class="detail-item"><strong>Teams</strong><span class="mini">Use it as a base service for internal tooling and operational experiments.</span></article>`,
            `<article class="detail-item"><strong>Showcases</strong><span class="mini">Present a cleaner UI than raw JSON when demonstrating your service.</span></article>`
          ]
        }
      ]
    })
  );
});

router.get("/product", (req, res) => {
  res.status(200).type("html").send(
    renderLayout({
      title: `Product | ${env.appName}`,
      eyebrow: "Product Page",
      headline: "Everything in this service is tuned for a small, practical deployment-ready API experience.",
      lead:
        "The product surface is intentionally focused: a landing page for humans, JSON endpoints for systems, and a setup that stays easy to run in Docker and local environments.",
      primaryAction: { href: "/api/v1", label: "Open API Catalog" },
      secondaryAction: { href: "/information", label: "Read Information" },
      activePath: "/product",
      cards: [
        { label: "Primary Output", value: "HTML + JSON" },
        { label: "Deployment", value: "Docker" },
        { label: "Security", value: "Helmet Enabled" }
      ],
      sections: [
        {
          title: "Product Highlights",
          copy: "These are the core building blocks already included in the app.",
          className: "detail-list",
          items: [
            `<article class="detail-item"><strong>Landing experience</strong><span class="mini">A modern homepage makes the service feel complete the moment it starts.</span></article>`,
            `<article class="detail-item"><strong>Health endpoint</strong><span class="mini">Simple monitoring support for load balancers, uptime checks, and orchestration tools.</span></article>`,
            `<article class="detail-item"><strong>Runtime info</strong><span class="mini">A quick endpoint for hostname, environment, and service metadata.</span></article>`
          ]
        },
        {
          title: "Why It Helps",
          copy: "The product is small on purpose, so changes stay understandable and deployment remains straightforward.",
          className: "detail-list",
          items: [
            `<article class="detail-item"><strong>Less boilerplate</strong><span class="mini">You can spend more time building features and less time wiring basic infrastructure.</span></article>`,
            `<article class="detail-item"><strong>Better demos</strong><span class="mini">Useful when you want both browser-friendly navigation and API endpoints in one service.</span></article>`,
            `<article class="detail-item"><strong>Easier extension</strong><span class="mini">New routes and pages can be added without changing the app structure much.</span></article>`
          ]
        }
      ]
    })
  );
});

router.get("/information", (req, res) => {
  res.status(200).type("html").send(
    renderLayout({
      title: `Information | ${env.appName}`,
      eyebrow: "Information Page",
      headline: "Important service details are collected here so the app is easy to understand at a glance.",
      lead:
        "This page summarizes runtime behavior, routing structure, and the kinds of checks you can run while developing or preparing a deployment.",
      primaryAction: { href: "/api/v1/info", label: "Open Runtime Info" },
      secondaryAction: { href: "/contact", label: "Open Contact Page" },
      activePath: "/information",
      cards: [
        { label: "Default Port", value: env.port },
        { label: "Environment", value: env.nodeEnv },
        { label: "Service", value: env.appName }
      ],
      sections: [
        {
          title: "Available Routes",
          copy: "These are the main human-facing and API-facing routes currently exposed by the service.",
          className: "detail-list",
          items: [
            `<article class="detail-item"><strong>/</strong><span class="mini">Main landing page with status and navigation.</span></article>`,
            `<article class="detail-item"><strong>/about, /product, /information, /contact</strong><span class="mini">Static pages added through the shared route renderer.</span></article>`,
            `<article class="detail-item"><strong>/health, /api/v1, /api/v1/info</strong><span class="mini">Machine-friendly endpoints for checks and metadata.</span></article>`
          ]
        },
        {
          title: "Operational Notes",
          copy: "A few quick reminders that help when you are using this app in a DevOps workflow.",
          className: "detail-list",
          items: [
            `<article class="detail-item"><strong>Health checks</strong><span class="mini">Use /health for smoke tests, readiness validation, or quick local confirmation.</span></article>`,
            `<article class="detail-item"><strong>Environment config</strong><span class="mini">Values like port and app name come from the environment configuration module.</span></article>`,
            `<article class="detail-item"><strong>404 handling</strong><span class="mini">Unknown routes still return structured JSON errors through the existing middleware.</span></article>`
          ]
        }
      ]
    })
  );
});

router.get("/contact", (req, res) => {
  res.status(200).type("html").send(
    renderLayout({
      title: `Contact | ${env.appName}`,
      eyebrow: "Contact Page",
      headline: "Use this page as a simple contact and support surface for your service demo or internal app.",
      lead:
        "Right now the contact details are informational, but this layout gives you a ready place to add a real form, support mailbox, or team directory later.",
      primaryAction: { href: "mailto:support@example.com", label: "Email Support" },
      secondaryAction: { href: "/", label: "Return Home" },
      activePath: "/contact",
      cards: [
        { label: "Support Email", value: "support@example.com" },
        { label: "Response Window", value: "24 Hours" },
        { label: "Channel", value: "Email / Internal Desk" }
      ],
      sections: [
        {
          title: "Contact Options",
          copy: "You can swap these placeholders with real business or team details whenever you are ready.",
          className: "detail-list",
          items: [
            `<article class="detail-item"><strong>Email</strong><span class="mini">support@example.com for technical issues, deployment questions, or feature requests.</span></article>`,
            `<article class="detail-item"><strong>Operations desk</strong><span class="mini">Use your internal incident process for urgent runtime or deployment problems.</span></article>`,
            `<article class="detail-item"><strong>Status sharing</strong><span class="mini">Pair this page with the health endpoint when someone needs a quick service check.</span></article>`
          ]
        },
        {
          title: "Suggested Next Upgrade",
          copy: "If you want this page to do more than display details, these are the cleanest next improvements.",
          className: "detail-list",
          items: [
            `<article class="detail-item"><strong>Add a contact form</strong><span class="mini">Collect name, email, and message fields with simple server-side validation.</span></article>`,
            `<article class="detail-item"><strong>Store submissions</strong><span class="mini">Connect a database or inbox integration to keep messages organized.</span></article>`,
            `<article class="detail-item"><strong>Protect the route</strong><span class="mini">If needed, restrict internal support views with authentication later.</span></article>`
          ]
        }
      ]
    })
  );
});

router.use("/health", healthRouter);

router.get("/api/v1", (req, res) => {
  res.status(200).json({
    name: env.appName,
    version: "1.0.0",
    endpoints: [
      "GET /",
      "GET /about",
      "GET /product",
      "GET /information",
      "GET /contact",
      "GET /health",
      "GET /api/v1",
      "GET /api/v1/info"
    ]
  });
});

router.get("/api/v1/info", (req, res) => {
  res.status(200).json({
    service: env.appName,
    environment: env.nodeEnv,
    hostname: req.hostname,
    timestamp: new Date().toISOString()
  });
});

module.exports = router;
