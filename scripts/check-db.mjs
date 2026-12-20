import 'dotenv/config';
import mongoose from 'mongoose';

const uri = process.env.MONGO_URI;

if (!uri) {
  console.error('MONGO_URI missing in .env');
  process.exit(1);
}

if (!/^mongodb(\+srv)?:\/\//.test(uri)) {
  console.error('MONGO_URI must start with mongodb:// or mongodb+srv://');
  process.exit(1);
}

if (uri.includes('127.0.0.1') || uri.includes('localhost')) {
  console.warn('Warning: MONGO_URI still points to local MongoDB. Use your Atlas mongodb+srv:// string.');
}

try {
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 });
  const database = mongoose.connection.db;
  const collections = await database.listCollections().toArray();
  const productCount = await database.collection('products').countDocuments();
  const adminCount = await database.collection('admins').countDocuments();

  console.log('MongoDB connected');
  console.log('Host:', mongoose.connection.host);
  console.log('Database:', database.databaseName);
  console.log('Collections:', collections.map((item) => item.name).join(', ') || '(none yet)');
  console.log('Products:', productCount);
  console.log('Admin users:', adminCount);
  if (productCount === 0) console.log('Run: npm run seed');
} catch (error) {
  console.error('MongoDB connection failed:', error.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
