import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import os from 'node:os';

const TARGET_HOST = process.env.LOAD_HOST || '127.0.0.1';
const TARGET_PORT = Number(process.env.LOAD_PORT || 5000);
const __dirname = path.dirname(fileURLToPath(import.meta.url));

const STAGES = [
  { name: 'Warmup (500 VUs)', vus: 500, durationMs: 8000 },
  { name: 'Ramp-Up (2,000 VUs)', vus: 2000, durationMs: 10000 },
  { name: 'Peak Load (5,000 VUs)', vus: 5000, durationMs: 12000 },
];

function pickEndpoint() {
  const r = Math.random();
  if (r < 0.45) return { method: 'GET', path: '/api/products' };
  if (r < 0.60) return { method: 'GET', path: '/api/cms' };
  if (r < 0.70) return { method: 'GET', path: '/api/health' };
  if (r < 0.90) return { method: 'GET', path: '/api/orders/track/BC-000000' };
  return {
    method: 'POST',
    path: '/api/auth/login',
    body: JSON.stringify({
      email: 'loadtest@example.com',
      password: 'Password123!',
    }),
  };
}

if (!isMainThread) {
  const { vus, durationMs, host, port } = workerData;
  const agent = new http.Agent({
    keepAlive: true,
    maxSockets: Math.min(vus, 128),
  });
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  const latencies = [];
  const statusCounts = {};
  let errors = 0;
  let total = 0;
  const deadline = Date.now() + durationMs;

  const fireOne = () =>
    new Promise((resolve) => {
      if (Date.now() >= deadline) return resolve();
      const ep = pickEndpoint();
      const start = process.hrtime.bigint();
      const headers = ep.body
        ? {
            'Content-Type': 'application/json',
            'Content-Length': Buffer.byteLength(ep.body),
          }
        : undefined;

      const req = http.request(
        {
          host,
          port,
          path: ep.path,
          method: ep.method,
          agent,
          headers,
          timeout: 8000,
        },
        (res) => {
          res.resume();
          res.on('end', () => {
            const ms = Number(process.hrtime.bigint() - start) / 1e6;
            latencies.push(ms);
            total++;
            const code = String(res.statusCode);
            statusCounts[code] = (statusCounts[code] || 0) + 1;
            if (res.statusCode >= 500) errors++;
            resolve();
          });
        },
      );

      req.on('timeout', () => {
        req.destroy();
      });

      req.on('error', (err) => {
        const ms = Number(process.hrtime.bigint() - start) / 1e6;
        latencies.push(ms);
        total++;
        errors++;
        const code = err?.code || 'ERR';
        statusCounts[code] = (statusCounts[code] || 0) + 1;
        resolve();
      });

      if (ep.body) req.write(ep.body);
      req.end();
    });

  const runWorker = async () => {
    const runners = Array.from({ length: vus }, async (_, idx) => {
      await sleep((idx * 3) % 100);
      while (Date.now() < deadline) {
        await fireOne();
        await sleep(100);
      }
    });
    await Promise.all(runners);
    agent.destroy();
    parentPort.postMessage({ latencies, statusCounts, errors, total });
  };

  runWorker();
} else {
  const workerCount = Math.min(Math.max(os.cpus().length, 4), 8);

  const percentile = (sorted, p) => {
    if (sorted.length === 0) return 0;
    const idx = Math.min(
      sorted.length - 1,
      Math.max(0, Math.ceil((p / 100) * sorted.length) - 1),
    );
    return sorted[idx];
  };

  const runStage = (stage) =>
    new Promise((resolve, reject) => {
      const perWorker = Math.floor(stage.vus / workerCount);
      const remainder = stage.vus % workerCount;
      const results = [];
      let finished = 0;

      for (let i = 0; i < workerCount; i++) {
        const vus = perWorker + (i < remainder ? 1 : 0);
        const w = new Worker(new URL(import.meta.url), {
          workerData: {
            vus,
            durationMs: stage.durationMs,
            host: TARGET_HOST,
            port: TARGET_PORT,
          },
        });
        w.on('message', (msg) => {
          results.push(msg);
        });
        w.on('error', reject);
        w.on('exit', (code) => {
          if (code !== 0) {
            return reject(new Error(`Worker exited with code ${code}`));
          }
          finished++;
          if (finished === workerCount) {
            const allLatencies = [];
            const statusCounts = {};
            let errors = 0;
            let total = 0;
            for (const r of results) {
              for (const l of r.latencies) allLatencies.push(l);
              for (const [k, v] of Object.entries(r.statusCounts)) {
                statusCounts[k] = (statusCounts[k] || 0) + v;
              }
              errors += r.errors;
              total += r.total;
            }
            allLatencies.sort((a, b) => a - b);
            const rps = total / (stage.durationMs / 1000);
            const errorRate = total > 0 ? (errors / total) * 100 : 0;
            resolve({
              name: stage.name,
              vus: stage.vus,
              durationSec: stage.durationMs / 1000,
              total,
              rps,
              errors,
              errorRate,
              statusCounts,
              min: allLatencies[0] || 0,
              p50: percentile(allLatencies, 50),
              p95: percentile(allLatencies, 95),
              p99: percentile(allLatencies, 99),
              max: allLatencies[allLatencies.length - 1] || 0,
            });
          }
        });
      }
    });

  const main = async () => {
    console.log(
      `Starting Load Test against http://${TARGET_HOST}:${TARGET_PORT} using ${workerCount} worker threads...\n`,
    );
    const stageReports = [];
    for (const stage of STAGES) {
      console.log(`Running ${stage.name}...`);
      const rep = await runStage(stage);
      stageReports.push(rep);
      console.log(
        `  Requests: ${rep.total} | RPS: ${rep.rps.toFixed(1)} | p50: ${rep.p50.toFixed(1)}ms | p95: ${rep.p95.toFixed(1)}ms | p99: ${rep.p99.toFixed(1)}ms | Errors: ${rep.errorRate.toFixed(2)}% | Statuses: ${JSON.stringify(rep.statusCounts)}`,
      );
    }

    const outPath = path.resolve(__dirname, '../../../LOAD_TEST_5000_RESULT.md');
    const lines = [
      '# លទ្ធផលតេស្តសមត្ថភាពផ្ទុក 5,000 Virtual Users (Load Test Report)',
      '',
      `- Target: \`http://${TARGET_HOST}:${TARGET_PORT}\``,
      `- Worker threads: \`${workerCount}\``,
      `- Timestamp: \`${new Date().toISOString()}\``,
      '',
      '| Stage | VUs | Total Req | RPS | p50 (ms) | p95 (ms) | p99 (ms) | Max (ms) | Error % | Status Codes |',
      '|---|---:|---:|---:|---:|---:|---:|---:|---:|---|',
      ...stageReports.map(
        (r) =>
          `| ${r.name} | ${r.vus} | ${r.total} | ${r.rps.toFixed(1)} | ${r.p50.toFixed(1)} | ${r.p95.toFixed(1)} | ${r.p99.toFixed(1)} | ${r.max.toFixed(1)} | ${r.errorRate.toFixed(2)}% | \`${JSON.stringify(r.statusCounts)}\` |`,
      ),
      '',
    ];
    fs.writeFileSync(outPath, lines.join('\n'), 'utf8');
    console.log(`\nReport written to ${outPath}`);
  };

  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
