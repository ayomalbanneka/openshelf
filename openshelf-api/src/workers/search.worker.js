import { Worker } from 'bullmq';
import redis from '../config/redis.js';
import * as searchService from '../services/search.service.js';

const worker = new Worker(
  'search',
  async (job) => {
    const { type, resourceId } = job.data;

    switch (type) {
      case 'UPSERT': {
        const [resource] = await searchService.loadForIndex({ id: resourceId });
        if (resource) await searchService.updateResourceIndex(resource);
        break;
      }
      case 'DELETE':
        await searchService.deleteResourceFromIndex(resourceId);
        break;
      default:
        console.warn(`[search.worker] Unknown job type: ${type}`);
    }
  },
  {
    connection: redis,
    concurrency: 3,
  }
);

worker.on('failed', (job, err) => {
  console.error(`[search.worker] Job ${job?.id} failed:`, err.message);
});

export default worker;
