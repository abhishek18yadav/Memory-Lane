import { useId, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { CheckCircle2, CreditCard, Lock, XCircle } from 'lucide-react';
import PrimaryButton from '../components/PrimaryButton.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import api, { getErrorMessage } from '../services/api.js';
import { loadRazorpay } from '../utils/loadRazorpay.js';

const PRESETS = [99, 199, 499];

function validateAmount(raw) {
  if (raw === '' || raw === null) return 'Please enter an amount.';
  const value = Number(raw);
  if (!Number.isFinite(value)) return 'Enter a valid number.';
  if (value <= 0) return 'Amount must be greater than 0.';
  if (value < 1) return 'Minimum amount is ₹1.';
  if (value > 500000) return 'Amount cannot exceed ₹5,00,000.';
  if (!/^\d+(\.\d{1,2})?$/.test(String(raw))) return 'Use at most 2 decimal places.';
  return '';
}

export default function Payment() {
  const { user, setUser } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const inputId = useId();

  const [amount, setAmount] = useState('199');
  const [error, setError] = useState('');
  const [processing, setProcessing] = useState(false);
  const [result, setResult] = useState(null); // { type: 'success' | 'error', message }

  const cameFromDiary = location.state?.reason === 'subscribe-required';

  async function handlePay(e) {
    e.preventDefault();
    setResult(null);
    const validationError = validateAmount(amount);
    setError(validationError);
    if (validationError) return;

    setProcessing(true);
    try {
      const loaded = await loadRazorpay();
      if (!loaded) throw new Error('Could not load Razorpay. Check your internet connection.');

      const { data: order } = await api.post('/payment/create-order', { amount: Number(amount) });

      const checkout = new window.Razorpay({
        key: order.keyId || import.meta.env.VITE_RAZORPAY_KEY_ID,
        amount: order.amount,
        currency: order.currency,
        order_id: order.orderId,
        name: 'MemoryLane',
        description: 'Diary subscription',
        prefill: { name: user?.name, email: user?.email },
        theme: { color: '#9c4a2c' },
        // Show the card option first
        config: {
          display: {
            blocks: {
              card: { name: 'Pay with Card', instruments: [{ method: 'card' }] },
            },
            sequence: ['block.card'],
            preferences: { show_default_blocks: true },
          },
        },
        handler: async (response) => {
          try {
            const { data } = await api.post('/payment/verify', response);
            await setUser(data.user);
            setResult({ type: 'success', message: data.message });
            toast.success('Payment successful! Opening your diary...');
            setTimeout(() => navigate('/diary', { replace: true }), 1400);
          } catch (err) {
            const message = getErrorMessage(err, 'Payment verification failed.');
            setResult({ type: 'error', message });
            toast.error(message);
          } finally {
            setProcessing(false);
          }
        },
        modal: {
          ondismiss: () => {
            setProcessing(false);
            setResult({ type: 'error', message: 'Payment was cancelled. You have not been charged.' });
            toast('Payment cancelled', { icon: '↩️' });
            api.post('/payment/failed', { orderId: order.orderId }).catch(() => {});
          },
        },
      });

      checkout.on('payment.failed', (response) => {
        const message = response?.error?.description || 'Payment failed. Please try again.';
        setResult({ type: 'error', message });
        toast.error(message);
        api
          .post('/payment/failed', {
            orderId: order.orderId,
            paymentId: response?.error?.metadata?.payment_id,
          })
          .catch(() => {});
      });

      checkout.open();
    } catch (err) {
      const message = err.response ? getErrorMessage(err) : err.message || getErrorMessage(err);
      setResult({ type: 'error', message });
      toast.error(message);
      setProcessing(false);
    }
  }

  return (
    <section className="mx-auto w-full max-w-lg flex-1 px-5 py-12 sm:py-16">
      <div className="animate-rise rounded-3xl border border-line bg-paper/95 p-7 shadow-[0_30px_60px_-35px_rgba(58,46,40,.5)] sm:p-9">
        <span className="grid size-12 place-items-center rounded-2xl bg-sienna/10 text-sienna">
          <CreditCard className="size-6" aria-hidden="true" />
        </span>
        <h1 className="mt-5 text-3xl font-semibold text-ink">Unlock your diary</h1>
        <p className="mt-2 text-ink-soft">
          Choose any amount you like - this is a test payment, no real money is charged.
        </p>

        {cameFromDiary && !user?.isSubscribed && (
          <p className="mt-5 rounded-xl bg-parchment px-4 py-3 text-sm text-ink">
            Subscribe first to start writing in your diary.
          </p>
        )}

        {user?.isSubscribed ? (
          <div className="mt-6 flex flex-col gap-4 rounded-2xl border border-sage/40 bg-sage/10 p-5">
            <p className="flex items-center gap-2 font-medium text-ink">
              <CheckCircle2 className="size-5 text-sage" aria-hidden="true" />
              {"You're already subscribed."}
            </p>
            <Link
              to="/diary"
              className="inline-flex h-11 items-center justify-center rounded-full bg-sienna px-6 font-medium text-ivory hover:bg-sienna-dark"
            >
              Open My Diary
            </Link>
          </div>
        ) : (
          <form onSubmit={handlePay} noValidate className="mt-7 flex flex-col gap-5">
            <div className="flex flex-col gap-2">
              <label htmlFor={inputId} className="text-sm font-medium text-ink">
                Amount (INR)
              </label>
              <div
                className={`flex h-14 items-center rounded-2xl border bg-ivory px-4 focus-within:border-sienna focus-within:ring-2 focus-within:ring-sienna/20 ${
                  error ? 'border-sienna' : 'border-line'
                }`}
              >
                <span className="text-2xl text-ink-soft" aria-hidden="true">
                  ₹
                </span>
                <input
                  id={inputId}
                  type="number"
                  inputMode="decimal"
                  min="1"
                  step="0.01"
                  value={amount}
                  onChange={(e) => {
                    setAmount(e.target.value);
                    setError('');
                  }}
                  aria-invalid={Boolean(error)}
                  aria-describedby={error ? `${inputId}-error` : undefined}
                  className="h-full w-full bg-transparent px-2 text-2xl font-semibold text-ink outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none"
                  placeholder="0"
                />
              </div>
              {error && (
                <p id={`${inputId}-error`} className="text-sm text-sienna">
                  {error}
                </p>
              )}
              <div className="flex gap-2" role="group" aria-label="Quick amounts">
                {PRESETS.map((value) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => {
                      setAmount(String(value));
                      setError('');
                    }}
                    aria-pressed={amount === String(value)}
                    className={`rounded-full border px-4 py-1.5 text-sm transition-colors ${
                      amount === String(value)
                        ? 'border-sienna bg-sienna text-ivory'
                        : 'border-line text-ink-soft hover:border-sienna hover:text-sienna'
                    }`}
                  >
                    ₹{value}
                  </button>
                ))}
              </div>
            </div>

            <PrimaryButton type="submit" loading={processing} className="w-full">
              {processing ? 'Processing...' : 'Pay Now'}
            </PrimaryButton>

            <p className="flex items-center justify-center gap-1.5 text-xs text-ink-soft">
              <Lock className="size-3.5" aria-hidden="true" />
              Secured by Razorpay (test mode)
            </p>
          </form>
        )}

        {result && (
          <div
            role={result.type === 'error' ? 'alert' : 'status'}
            className={`mt-6 flex items-start gap-2 rounded-xl px-4 py-3 text-sm ${
              result.type === 'success' ? 'bg-sage/15 text-ink' : 'bg-sienna/10 text-sienna-dark'
            }`}
          >
            {result.type === 'success' ? (
              <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-sage" aria-hidden="true" />
            ) : (
              <XCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            )}
            {result.message}
          </div>
        )}
      </div>

      {!user?.isSubscribed && (
        <details className="mt-6 rounded-2xl border border-line/80 bg-paper/60 p-5 text-sm text-ink-soft">
          <summary className="cursor-pointer font-medium text-ink">Test card details</summary>
          <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5">
            <dt>Card number</dt>
            <dd className="font-mono text-ink">4111 1111 1111 1111</dd>
            <dt>Expiry</dt>
            <dd className="text-ink">Any future date (e.g. 12/30)</dd>
            <dt>CVV</dt>
            <dd className="text-ink">Any 3 digits (e.g. 123)</dd>
            <dt>OTP</dt>
            <dd className="text-ink">Any value / click Success on the test page</dd>
          </dl>
        </details>
      )}
    </section>
  );
}
