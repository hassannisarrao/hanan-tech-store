import app from '../server/index.js';
import { connectDB } from '../server/config/db.js';

export default async function handler(req, res) {
  try {
    await connectDB();
  } catch (err) {
    console.error('Vercel DB Connection Error:', err);
    if (!req.url?.startsWith('/api/health')) {
      return res.status(503).json({
        message: 'Database connection unavailable. Please check MONGO_URI and Atlas network access.'
      });
    }
  }
  return app(req, res);
}