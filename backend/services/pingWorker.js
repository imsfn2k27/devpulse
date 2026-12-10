import cron from 'node-cron';
import axios from 'axios';
import Monitor from '../models/Monitor.js';

export const pingSingleMonitor = async (monitor) => {
  const start = performance.now();
  let status = 'DOWN';
  let statusCode = 0;

  try {
    const response = await axios.get(monitor.url, {
      timeout: 8000, // 8-second timeout
      validateStatus: () => true, // Resolve all HTTP status codes without throwing
    });
    statusCode = response.status;
    status = statusCode >= 200 && statusCode < 400 ? 'UP' : 'DOWN';
  } catch (error) {
    status = 'DOWN';
    statusCode = error.response?.status || 0;
  }

  const responseTime = Math.round(performance.now() - start);
  const now = new Date();

  monitor.currentStatus = status;
  monitor.lastChecked = now;
  monitor.history.push({ status, statusCode, responseTime, checkedAt: now });

  // Keep only the latest 20 checks to prevent document bloat
  if (monitor.history.length > 20) {
    monitor.history = monitor.history.slice(-20);
  }

  await monitor.save();
  return monitor;
};

export const startCronWorker = () => {
  // Runs every 5 minutes
  cron.schedule('*/5 * * * *', async () => {
    console.log(`[Cron] Running scheduled health checks at ${new Date().toISOString()}`);
    try {
      const monitors = await Monitor.find({});
      await Promise.allSettled(monitors.map((m) => pingSingleMonitor(m)));
    } catch (error) {
      console.error('[Cron] Error running checks:', error.message);
    }
  });
  console.log('Cron Worker initialized: Pinging endpoints every 5 minutes.');
};