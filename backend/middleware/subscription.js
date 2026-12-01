/** Must run after requireAuth. Blocks users without an active subscription. */
export function requireSubscription(req, res, next) {
  if (!req.user?.isSubscribed) {
    return res.status(403).json({
      message: 'Subscribe to unlock your diary.',
      code: 'SUBSCRIPTION_REQUIRED',
    });
  }
  next();
}
