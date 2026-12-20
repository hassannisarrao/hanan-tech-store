import mongoose from 'mongoose';

const DEFAULT_URI = 'mongodb://127.0.0.1:27017/hanan-store';

export async function connectDB() {
  mongoose.set('strictQuery', true);
  const uri = process.env.MONGO_URI || DEFAULT_URI;
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 });
  console.log(`MongoDB connected: ${mongoose.connection.host}`);
}

export async function disconnectDB() {
  await mongoose.disconnect();
}
