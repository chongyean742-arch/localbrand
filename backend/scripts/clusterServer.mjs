import cluster from 'node:cluster';
import os from 'node:os';

if (cluster.isPrimary) {
  const numWorkers = Math.min(Math.max(os.cpus().length, 2), 8);
  console.log(`Primary ${process.pid} starting ${numWorkers} backend workers...`);
  for (let i = 0; i < numWorkers; i++) {
    cluster.fork();
  }
  cluster.on('exit', (worker) => {
    console.warn(`Worker ${worker.process.pid} exited; restarting...`);
    cluster.fork();
  });
} else {
  await import('../server.js');
}
