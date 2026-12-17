import 'dotenv/config';

import prisma from '../config/prisma.js';
import { bulkIndex, loadForIndex } from '../services/search.service.js';
import { configureIndex } from '../config/meilisearch.js';

async function main() {
  console.log('Configuring Meilisearch index...');
  await configureIndex();

  console.log('Fetching resources from database...');
  const resources = await loadForIndex({ isPublished: true });

  console.log(`Indexing ${resources.length} resources...`);
  await bulkIndex(resources);

  console.log('Sync completed!');
  await prisma.$disconnect();
}

main().catch((err) => {
  console.error('Error during sync:', err);
  process.exit(1);
});
