import 'dotenv/config';
import { connectDB, disconnectDB } from '../server/config/db.js';
import { seedDatabase } from '../server/data/seedCatalog.js';

async function seed() {
  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;

  if (!email || !password || password.length < 8) {
    throw new Error('Set ADMIN_EMAIL and ADMIN_PASSWORD (at least 8 characters) in your .env file before seeding.');
  }

  await connectDB();
  const result = await seedDatabase({ email, password });
  console.log(`Seed complete: ${result.synced} catalog items synced, ${result.totalProducts} total products in MongoDB.`);
  console.log(`Admin login: ${result.adminEmail}`);
}

seed()
  .catch((error) => {
    console.error('Seed failed:', error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await disconnectDB();
  });
