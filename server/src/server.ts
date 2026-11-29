import cluster from 'node:cluster';
import { createServer } from 'node:http';
import os from 'node:os';
import { parseArgs } from 'node:util';
import { Server as SocketServer } from 'socket.io';
import createApp from './app.js';
import { assertRequiredEnv, env } from './config/env.js';
import logger from './logger/logger.js';
import MessageModel from './models/message.model.js';

interface IncomingSocketMessage {
  from?: string;
  body?: string;
}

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

  const io = new SocketServer(httpServer, {
    cors: {
      origin: env.webOrigin,
      credentials: true,
    },
  });

  io.on('connection', (socket) => {
    logger.info(`Socket connected: ${socket.id}`);

    socket.on('message', async (payload: IncomingSocketMessage) => {
      if (!payload?.from || !payload?.body) return;
      try {
        await MessageModel.create(payload.from, payload.body);
        socket.broadcast.emit('message', {
          from: payload.from,
          body: payload.body,
        });
      } catch (err) {
        logger.error(`Failed to persist socket message: ${String(err)}`);
      }
    });
  });

  httpServer.listen(port, () => {
    logger.info(
      `Server listening on port ${port} (mode: ${mode}, pid: ${process.pid})`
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
