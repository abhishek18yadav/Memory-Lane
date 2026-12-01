import { env } from './config/env.js';
import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import { connectDB } from './config/db.js';
import { isRazorpayConfigured } from './config/razorpay.js';
import authRoutes from './routes/authRoutes.js';
import paymentRoutes from './routes/paymentRoutes.js';
import diaryRoutes from './routes/diaryRoutes.js';

const app = express();

app.disable('x-powered-by');
app.use(
  cors({
    origin: env.clientUrl.split(',').map((o) => o.trim()),
    credentials: true,
  })
);
app.use(express.json({ limit: '1mb' }));
app.use(cookieParser());

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, payments: isRazorpayConfigured() });
});

app.use('/api/auth', authRoutes);
app.use('/api/payment', paymentRoutes);
app.use('/api/diary', diaryRoutes);

app.use('/api', (_req, res) => res.status(404).json({ message: 'Route not found.' }));

// Central error handler
// eslint-disable-next-line no-unused-vars
app.use((err, _req, res, _next) => {
  console.error('[error]', err);
  if (err?.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'Invalid JSON body.' });
  }
  res.status(500).json({ message: 'Something went wrong. Please try again.' });
});

connectDB()
  .then(() => {
    app.listen(env.port, () => {
      console.log(`[server] MemoryLane API running on http://localhost:${env.port}`);
      if (!isRazorpayConfigured()) {
        console.warn('[server] Razorpay keys missing - /api/payment/create-order will return 503.');
      }
    });
  })
  .catch((err) => {
    console.error('[server] Failed to start:', err);
    process.exit(1);
  });
