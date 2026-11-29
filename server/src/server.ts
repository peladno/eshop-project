import cluster from 'node:cluster';
import { createServer } from 'node:http';
import os from 'node:os';
import { parseArgs } from 'node:util';
import createApp from './app.js';
import { assertRequiredEnv, env } from './config/env.js';
import logger from './logger/logger.js';

assertRequiredEnv();

const { values } = parseArgs({
  options: {
    port: { type: 'string', short: 'p' },
    mode: { type: 'string', short: 'm' },
  },
  strict: false,
});

const port = values.port ? Number(values.port) : env.port;
const mode = String(values.mode ?? 'FORK').toUpperCase();

function startWorker(): void {
  const app = createApp();
  const httpServer = createServer(app);

  httpServer.listen(port, env.host, () => {
    const publicAddress =
      env.serverPublicUrl || `http://${env.host}:${port}`;
    logger.info(
      `Server [${env.nodeEnv}] listening on ${env.host}:${port} (${publicAddress}, mode: ${mode}, pid: ${process.pid})`
    );
  });

  httpServer.on('error', (error) => {
    logger.error(`HTTP server error: ${String(error)}`);
  });
}

if (mode === 'CLUSTER' && cluster.isPrimary) {
  const cpuCount = os.cpus().length;
  logger.info(`Primary ${process.pid} starting ${cpuCount} workers`);

  for (let i = 0; i < cpuCount; i += 1) {
    cluster.fork();
  }

  cluster.on('exit', (worker) => {
    logger.warn(`Worker ${worker.process.pid} exited — spawning replacement`);
    cluster.fork();
  });
} else {
  startWorker();
}
