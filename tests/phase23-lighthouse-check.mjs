import { spawn, spawnSync } from "node:child_process";
import { mkdir, readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

const workspaceRoot = fileURLToPath(new URL("../", import.meta.url));
const appOrigin = "http://127.0.0.1:3024";
const reportDir = path.join(workspaceRoot, ".next", "phase23-lighthouse");
const routes = ["/", "/services", "/work", "/feedback"];

function startProcess(command, args) {
  return spawn(command, args, {
    cwd: workspaceRoot,
    stdio: "ignore",
    windowsHide: true
  });
}

function killTree(childProcess) {
  if (!childProcess || childProcess.exitCode !== null) {
    return;
  }

  if (process.platform === "win32") {
    spawnSync("taskkill", ["/PID", String(childProcess.pid), "/T", "/F"], {
      stdio: "ignore"
    });
    return;
  }

  childProcess.kill("SIGTERM");
}

async function waitForHttp(url, attempts = 80) {
  for (let attempt = 0; attempt < attempts; attempt += 1) {
    try {
      const response = await fetch(url);
      if (response.ok) {
        return response;
      }
    } catch {
      // The local production server may still be starting.
    }

    await new Promise((resolve) => setTimeout(resolve, 500));
  }

  throw new Error(`Timed out waiting for ${url}`);
}

function routeReportName(route) {
  return route === "/" ? "home" : route.replace(/^\//, "").replaceAll("/", "-");
}

function runLighthouse(route) {
  const reportPath = path.join(reportDir, `${routeReportName(route)}.json`);
  const result = spawnSync(
    "cmd.exe",
    [
      "/c",
      "npx.cmd",
      "-y",
      "lighthouse@latest",
      `${appOrigin}${route}`,
      "--only-categories=performance,accessibility,best-practices,seo",
      "--chrome-flags=--headless=new --no-sandbox",
      "--output=json",
      `--output-path=${reportPath}`,
      "--quiet"
    ],
    {
      cwd: workspaceRoot,
      encoding: "utf8",
      stdio: "pipe",
      windowsHide: true
    }
  );

  if (result.status !== 0) {
    throw new Error(
      `Lighthouse failed for ${route}\n${result.error?.message ?? ""}\n${result.stdout ?? ""}\n${result.stderr ?? ""}`
    );
  }

  return reportPath;
}

function assert(condition, message) {
  if (!condition) {
    throw new Error(message);
  }
}

let productionServer = null;

try {
  await mkdir(reportDir, { recursive: true });
  productionServer = startProcess("cmd.exe", [
    "/c",
    "npx.cmd",
    "pnpm@11.13.1",
    "start",
    "--hostname",
    "127.0.0.1",
    "--port",
    "3024"
  ]);
  await waitForHttp(`${appOrigin}/`);

  const summaries = [];
  for (const route of routes) {
    const reportPath = runLighthouse(route);
    const report = JSON.parse(await readFile(reportPath, "utf8"));
    const categories = report.categories;
    const summary = {
      accessibility: Math.round(categories.accessibility.score * 100),
      bestPractices: Math.round(categories["best-practices"].score * 100),
      performance: Math.round(categories.performance.score * 100),
      route,
      seo: Math.round(categories.seo.score * 100)
    };

    summaries.push(summary);
  }

  const assertions = {
    accessibilityTarget: summaries.every((summary) => summary.accessibility >= 90),
    bestPracticesTarget: summaries.every((summary) => summary.bestPractices >= 90),
    performanceTarget: summaries.every((summary) => summary.performance >= 90),
    seoTarget: summaries.every((summary) => summary.seo >= 95)
  };

  console.log(JSON.stringify({ assertions, summaries }, null, 2));

  for (const [name, passed] of Object.entries(assertions)) {
    assert(passed, `Phase 23 Lighthouse check failed: ${name}`);
  }
} finally {
  killTree(productionServer);
}
