import 'dotenv/config';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import compression from 'compression';
import { connectDB, disconnectDB } from './config/db.js';
import { apiLimiter } from './middleware/limiters.js';
import { errorHandler, notFound } from './middleware/error.js';
import authRoutes from './routes/auth.js';
import productRoutes from './routes/products.js';
import orderRoutes from './routes/orders.js';
import inquiryRoutes from './routes/inquiries.js';
import adminRoutes from './routes/admin.js';
import paymentRoutes from './routes/payments.js';

const app = express();
const PORT = Number(process.env.PORT) || 5000;
const isProduction = process.env.NODE_ENV === 'production';
const currentDirectory = path.dirname(fileURLToPath(import.meta.url));
const distPath = path.resolve(currentDirectory, '../dist');

app.disable('x-powered-by');
app.set('trust proxy', 1);
app.use(helmet({
  contentSecurityPolicy: false,
  crossOriginEmbedderPolicy: false,
  crossOriginResourcePolicy: { policy: 'cross-origin' }
}));
app.use(cors({ origin: true, credentials: true }));
app.use(compression());
app.use(express.json({ limit: '4mb' }));
if (!isProduction) app.use(morgan('dev'));
app.use('/api', apiLimiter);

app.get('/api/health', (request, response) => {
  response.json({
    ok: true,
    service: 'Hanan API',
    database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
    time: new Date().toISOString()
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/inquiries', inquiryRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api', notFound);

if (isProduction && !process.env.VERCEL) {
  app.use(express.static(distPath, { maxAge: '1d', index: false }));
  app.get('*', (request, response) => {
    response.sendFile(path.join(distPath, 'index.html'));
  });
}

app.use(errorHandler);

let httpServer = null;

async function start() {
  try {
    await connectDB();
    httpServer = app.listen(PORT, () => {
      console.log(`Hanan API running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('Could not start Hanan API:', error.message);
    process.exit(1);
  }
}

async function shutdown() {
  if (httpServer) {
    await new Promise((resolve) => httpServer.close(resolve));
  }
  await disconnectDB();
  process.exit(0);
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

const isMainModule =
  Boolean(process.argv[1]) &&
  path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isMainModule) {
  start();
}

export default app;
