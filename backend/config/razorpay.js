/**
 * Razorpay client (official "razorpay" npm package).
 * Created lazily so the server still boots when keys are not configured yet.
 */
import Razorpay from 'razorpay';
import { env } from './env.js';

let instance = null;

export function isRazorpayConfigured() {
  return Boolean(env.razorpayKeyId && env.razorpayKeySecret);
}

export function getRazorpay() {
  if (!isRazorpayConfigured()) return null;
  if (!instance) {
    instance = new Razorpay({
      key_id: env.razorpayKeyId,
      key_secret: env.razorpayKeySecret,
    });
  }
  return instance;
}
