import crypto from 'node:crypto';
import Payment from '../models/Payment.js';
import { env } from '../config/env.js';
import { getRazorpay } from '../config/razorpay.js';

const MAX_AMOUNT_INR = 500000; // Razorpay test-mode friendly upper bound

/** POST /api/payment/create-order  body: { amount } (INR) */
export async function createOrder(req, res, next) {
  try {
    const razorpay = getRazorpay();
    if (!razorpay) {
      return res.status(503).json({
        message: 'Payments are not configured. Add RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET.',
      });
    }

    const amount = Number(req.body.amount);
    if (!Number.isFinite(amount) || amount <= 0) {
      return res.status(400).json({ message: 'Enter an amount greater than 0.' });
    }
    if (amount > MAX_AMOUNT_INR) {
      return res.status(400).json({ message: `Amount cannot exceed ₹${MAX_AMOUNT_INR}.` });
    }

    const amountInPaise = Math.round(amount * 100);
    if (amountInPaise < 100) {
      return res.status(400).json({ message: 'Minimum amount is ₹1.' });
    }

    const order = await razorpay.orders.create({
      amount: amountInPaise,
      currency: 'INR',
      receipt: `ml_${req.user._id.toString().slice(-8)}_${Date.now()}`,
      notes: { userId: req.user._id.toString(), product: 'MemoryLane subscription' },
    });

    await Payment.create({
      userId: req.user._id,
      razorpayOrderId: order.id,
      amount: amountInPaise / 100,
      status: 'created',
    });

    res.status(201).json({
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      keyId: env.razorpayKeyId,
    });
  } catch (err) {
    // Razorpay SDK errors carry a statusCode + error.description
    if (err?.statusCode) {
      return res.status(502).json({
        message: err.error?.description || 'Could not create a payment order.',
      });
    }
    next(err);
  }
}

/** POST /api/payment/verify  body: { razorpay_order_id, razorpay_payment_id, razorpay_signature } */
export async function verifyPayment(req, res, next) {
  try {
    const { razorpay_order_id: orderId, razorpay_payment_id: paymentId, razorpay_signature: signature } =
      req.body;

    if (!orderId || !paymentId || !signature) {
      return res.status(400).json({ message: 'Missing payment details.' });
    }

    const payment = await Payment.findOne({ razorpayOrderId: orderId, userId: req.user._id });
    if (!payment) return res.status(404).json({ message: 'Order not found.' });

    // Razorpay signature = HMAC_SHA256(order_id + "|" + payment_id, key_secret)
    const expected = crypto
      .createHmac('sha256', env.razorpayKeySecret)
      .update(`${orderId}|${paymentId}`)
      .digest('hex');

    const valid =
      expected.length === String(signature).length &&
      crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(String(signature)));

    if (!valid) {
      payment.status = 'failed';
      payment.razorpayPaymentId = paymentId;
      await payment.save();
      return res.status(400).json({ message: 'Payment verification failed.' });
    }

    payment.status = 'paid';
    payment.razorpayPaymentId = paymentId;
    await payment.save();

    req.user.isSubscribed = true;
    await req.user.save();

    res.json({ message: 'Payment successful! Your diary is unlocked.', user: req.user.toPublic() });
  } catch (err) {
    next(err);
  }
}

/** POST /api/payment/failed  body: { orderId, paymentId? } - records a failed attempt */
export async function markFailed(req, res, next) {
  try {
    const { orderId, paymentId } = req.body;
    if (orderId) {
      await Payment.updateOne(
        { razorpayOrderId: orderId, userId: req.user._id, status: 'created' },
        { status: 'failed', razorpayPaymentId: paymentId || null }
      );
    }
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
}
