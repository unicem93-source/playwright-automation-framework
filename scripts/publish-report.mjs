/**
 * Adds one test run to the public "Test run history" site (the gh-pages branch).
 *
 *   node scripts/publish-report.mjs --site <gh-pages folder> --report <playwright-report folder>
 *        --results <results.json> --run-id <GitHub run id> [--trigger push|nightly|"PR #10"|manual]
 *        [--branch main] [--commit <sha>] [--run-url <link to the CI run>] [--pin --note "why it matters"]
 *
 * What it does:
 *   1. copies the HTML report to <site>/runs/<run-id>/
 *   2. reads the totals from results.json (Playwright JSON reporter) and adds a row to <site>/history.json
 *   3. deletes the oldest runs, keeping the newest KEEP_RUNS plus every pinned (showcase) run
 *   4. rebuilds <site>/index.html, the page a visitor sees
 *
 * No npm packages: only Node built-ins, so CI needs no extra install.
 */
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { parseArgs } from 'node:util';

const KEEP_RUNS = 20;
const REPO = process.env.GITHUB_REPOSITORY || 'unicem93-source/playwright-automation-framework';
const REPO_URL = `https://github.com/${REPO}`;

const { values: arg } = parseArgs({
  options: {
    site: { type: 'string' },
    report: { type: 'string' },
    results: { type: 'string' },
    'run-id': { type: 'string' },
    trigger: { type: 'string', default: 'manual' },
    branch: { type: 'string', default: '' },
    commit: { type: 'string', default: '' },
    'run-url': { type: 'string', default: '' },
    pin: { type: 'boolean', default: false },
    note: { type: 'string', default: '' },
  },
});
for (const required of ['site', 'report', 'results', 'run-id']) {
  if (!arg[required]) {
    console.error(`Missing --${required}`);
    process.exit(1);
  }
}

// ---------- 1. Totals from the Playwright JSON report ----------

/** Which test target a Playwright project belongs to. */
function targetOf(project) {
  if (project === 'api') return 'Restful Booker API';
  if (project.startsWith('kstreet-')) return 'K Street shop';
  return 'SauceDemo UI';
}

const emptyCounts = () => ({ total: 0, passed: 0, failed: 0, flaky: 0, skipped: 0 });
// Playwright's test outcome -> the word shown on the page
const STATUS = { expected: 'passed', unexpected: 'failed', flaky: 'flaky', skipped: 'skipped' };

const results = JSON.parse(readFileSync(arg.results, 'utf8'));
const totals = emptyCounts();
const targets = {};
const projects = new Set();

(function walk(suites) {
  for (const suite of suites ?? []) {
    for (const spec of suite.specs ?? []) {
      for (const t of spec.tests) {
        const status = STATUS[t.status] ?? 'failed';
        const target = (targets[targetOf(t.projectName)] ??= emptyCounts());
        for (const counts of [totals, target]) {
          counts.total++;
          counts[status]++;
        }
        projects.add(t.projectName);
      }
    }
    walk(suite.suites);
  }
})(results.suites);

const runId = arg['run-id'];
const entry = {
  runId,
  date: results.stats?.startTime ?? new Date().toISOString(),
  durationMin: Math.round((results.stats?.duration ?? 0) / 60000),
  trigger: arg.trigger,
  branch: arg.branch,
  commit: arg.commit.slice(0, 7),
  runUrl: arg['run-url'] || `${REPO_URL}/actions/runs/${runId}`,
  pinned: arg.pin,
  note: arg.note,
  totals,
  targets,
  projects: [...projects].sort(),
};

// ---------- 2. Copy the report and update history.json ----------

const site = arg.site;
mkdirSync(join(site, 'runs'), { recursive: true });
const runDir = join(site, 'runs', runId);
rmSync(runDir, { recursive: true, force: true });
cpSync(arg.report, runDir, { recursive: true });

const historyFile = join(site, 'history.json');
const history = existsSync(historyFile) ? JSON.parse(readFileSync(historyFile, 'utf8')) : [];
const old = history.find((run) => run.runId === runId);
if (old?.pinned && !entry.pinned) {
  // A re-run of a showcase run keeps its pin and note.
  entry.pinned = true;
  entry.note = old.note;
}
const runs = [...history.filter((run) => run.runId !== runId), entry].sort((a, b) => b.date.localeCompare(a.date));

// ---------- 3. Keep the newest KEEP_RUNS runs plus all pinned ones ----------

const unpinned = runs.filter((run) => !run.pinned);
const removed = new Set(unpinned.slice(KEEP_RUNS).map((run) => run.runId));
for (const id of removed) rmSync(join(site, 'runs', id), { recursive: true, force: true });
const kept = runs.filter((run) => !removed.has(run.runId));

writeFileSync(historyFile, JSON.stringify(kept, null, 2) + '\n');
// GitHub Pages would otherwise run Jekyll, which hides some report files.
writeFileSync(join(site, '.nojekyll'), '');

// ---------- 4. Build the page ----------

writeFileSync(join(site, 'index.html'), renderPage(kept));
console.log(`Published run ${runId}: ${totals.total} tests, ${totals.passed} passed, ${totals.failed} failed, ` +
  `${totals.flaky} flaky, ${totals.skipped} skipped. History: ${kept.length} runs` +
  (removed.size ? `, removed ${removed.size} old run(s).` : '.'));

function esc(text) {
  return String(text ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
}

function formatDate(iso) {
  return `${iso.slice(0, 10)} ${iso.slice(11, 16)} UTC`;
}

function result(run) {
  const { failed, flaky } = run.totals;
  if (failed > 0) return '<span class="badge fail">Failed</span>';
  if (flaky > 0) return '<span class="badge flaky">Passed, flaky</span>';
  return '<span class="badge pass">Passed</span>';
}

function passRate({ total, passed, skipped }) {
  const ran = total - skipped;
  return ran ? `${((passed / ran) * 100).toFixed(1)}%` : '–';
}

function counts(c) {
  return `<td class="num">${c.total}</td><td class="num pass-t">${c.passed}</td>` +
    `<td class="num ${c.failed ? 'fail-t' : ''}">${c.failed}</td><td class="num ${c.flaky ? 'flaky-t' : ''}">${c.flaky}</td>` +
    `<td class="num muted">${c.skipped}</td>`;
}

function runRow(run) {
  const commit = run.commit
    ? ` · <a href="${REPO_URL}/commit/${esc(run.commit)}"><code>${esc(run.commit)}</code></a>`
    : '';
  return `<tr>
      <td>${formatDate(run.date)}</td>
      <td><a href="${esc(run.runUrl)}">${esc(run.trigger)}</a><div class="sub">${esc(run.branch)}${commit}</div></td>
      <td>${result(run)}</td>
      ${counts(run.totals)}
      <td class="num">${passRate(run.totals)}</td>
      <td><a class="report" href="runs/${esc(run.runId)}/index.html">Open report</a></td>
    </tr>`;
}

function renderPage(allRuns) {
  const latest = allRuns.find((run) => run.branch === 'main') ?? allRuns[0];
  const pinned = allRuns.filter((run) => run.pinned);
  const head = `<tr><th>Date</th><th>Trigger</th><th>Result</th><th class="num">Tests</th><th class="num">Passed</th>
      <th class="num">Failed</th><th class="num">Flaky</th><th class="num">Skipped</th><th class="num">Pass rate</th><th></th></tr>`;

  const latestBlock = latest ? `
  <section>
    <h2>Latest run on ${esc(latest.branch || 'main')}</h2>
    <p class="meta">${formatDate(latest.date)} · ${esc(latest.trigger)} · ${latest.durationMin} min ·
      ${latest.projects.length} Playwright projects · <a href="runs/${esc(latest.runId)}/index.html">Open full report</a></p>
    <div class="cards">
      <div class="card"><div class="value">${latest.totals.total}</div><div class="label">Tests</div></div>
      <div class="card"><div class="value pass-t">${latest.totals.passed}</div><div class="label">Passed</div></div>
      <div class="card"><div class="value ${latest.totals.failed ? 'fail-t' : ''}">${latest.totals.failed}</div><div class="label">Failed</div></div>
      <div class="card"><div class="value ${latest.totals.flaky ? 'flaky-t' : ''}">${latest.totals.flaky}</div><div class="label">Flaky</div></div>
      <div class="card"><div class="value muted">${latest.totals.skipped}</div><div class="label">Skipped</div></div>
    </div>
    <div class="table-wrap"><table>
      <thead><tr><th>Target</th><th class="num">Tests</th><th class="num">Passed</th><th class="num">Failed</th>
        <th class="num">Flaky</th><th class="num">Skipped</th></tr></thead>
      <tbody>${Object.entries(latest.targets)
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([name, c]) => `<tr><td>${esc(name)}</td>${counts(c)}</tr>`)
        .join('')}</tbody>
    </table></div>
  </section>` : '';

  const pinnedBlock = pinned.length ? `
  <section>
    <h2>Highlights</h2>
    <p class="meta">Runs worth a closer look, each with its full report.</p>
    <div class="table-wrap"><table>
      <thead>${head}</thead>
      <tbody>${pinned.map((run) => `${runRow(run)}
      <tr class="note"><td colspan="10">${esc(run.note)}</td></tr>`).join('')}</tbody>
    </table></div>
  </section>` : '';

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Test run history · Playwright + TypeScript framework</title>
<style>
  :root { --text: #1f2328; --muted: #656d76; --line: #d0d7de; --bg: #f6f8fa;
          --pass: #1a7f37; --fail: #cf222e; --flaky: #9a6700; --link: #0969da; }
  * { box-sizing: border-box; }
  body { margin: 0; font: 15px/1.5 -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; color: var(--text); }
  header { background: #24292f; color: #fff; padding: 28px 20px; }
  header .inner { max-width: 1060px; margin: 0 auto; }
  header h1 { margin: 0 0 6px; font-size: 26px; }
  header p { margin: 0; color: #d0d7de; max-width: 820px; }
  header a { color: #fff; }
  main { max-width: 1100px; margin: 0 auto; padding: 8px 20px 40px; }
  h2 { font-size: 20px; margin: 32px 0 4px; }
  .meta { color: var(--muted); margin: 0 0 14px; }
  a { color: var(--link); }
  .cards { display: grid; grid-template-columns: repeat(auto-fit, minmax(120px, 1fr)); gap: 12px; margin-bottom: 16px; }
  .card { border: 1px solid var(--line); border-radius: 8px; padding: 14px; background: var(--bg); }
  .card .value { font-size: 28px; font-weight: 600; }
  .card .label { color: var(--muted); font-size: 13px; }
  .table-wrap { overflow-x: auto; border: 1px solid var(--line); border-radius: 8px; }
  table { width: 100%; border-collapse: collapse; }
  th, td { padding: 9px 12px; text-align: left; border-bottom: 1px solid var(--line); white-space: nowrap; vertical-align: top; }
  th { background: var(--bg); font-size: 13px; color: var(--muted); font-weight: 600; }
  tbody tr:last-child td { border-bottom: 0; }
  .num { text-align: right; font-variant-numeric: tabular-nums; }
  .sub { color: var(--muted); font-size: 13px; }
  .muted { color: var(--muted); }
  .pass-t { color: var(--pass); } .fail-t { color: var(--fail); font-weight: 600; } .flaky-t { color: var(--flaky); font-weight: 600; }
  .badge { display: inline-block; padding: 1px 8px; border-radius: 999px; font-size: 13px; font-weight: 600; color: #fff; }
  .badge.pass { background: var(--pass); } .badge.fail { background: var(--fail); } .badge.flaky { background: var(--flaky); }
  tr.note td { white-space: normal; color: var(--muted); font-size: 14px; padding-top: 0; }
  tr:has(+ tr.note) td { border-bottom: 0; }
  .report { font-weight: 600; }
  footer { color: var(--muted); font-size: 13px; margin-top: 28px; max-width: 820px; }
</style>
</head>
<body>
<header><div class="inner">
  <h1>Test run history</h1>
  <p>Every CI run of my <a href="${REPO_URL}">Playwright + TypeScript test automation framework</a>, with the full
    Playwright report for each run. Three targets: SauceDemo (UI, 4 browsers), Restful Booker (REST API) and
    K Street shop (UI and quality checks, 5 desktop and mobile browsers).</p>
</div></header>
<main>
  ${latestBlock}
  ${pinnedBlock}
  <section>
    <h2>All recent runs</h2>
    <p class="meta">Pushes to main, nightly runs, pull requests and manual runs. The newest ${KEEP_RUNS} are kept.</p>
    <div class="table-wrap"><table>
      <thead>${head}</thead>
      <tbody>${allRuns.filter((run) => !run.pinned).map(runRow).join('') ||
        '<tr><td colspan="10" class="muted">No other runs yet: the next CI run appears here.</td></tr>'}</tbody>
    </table></div>
  </section>
  <footer>
    <p><b>Passed</b> includes tests marked with <code>test.fail()</code> for known, confirmed app bugs: they are
      expected to fail until the bug is fixed (<a href="${REPO_URL}/blob/main/docs/kstreet-bugs.md">bug report</a>).
      <b>Flaky</b> means a test failed first and passed on retry. <b>Skipped</b> tests only run where they make sense
      (for example phone-only tests). Pass rate = passed / (tests − skipped).</p>
    <p>Generated by <a href="${REPO_URL}/blob/main/scripts/publish-report.mjs">scripts/publish-report.mjs</a> in GitHub Actions.</p>
  </footer>
</main>
</body>
</html>
`;
}
