const CHECKOUT_SRC = 'https://checkout.razorpay.com/v1/checkout.js';
let loadingPromise = null;

/** Loads Razorpay Checkout once. Resolves true when window.Razorpay is available. */
export function loadRazorpay() {
  if (window.Razorpay) return Promise.resolve(true);
  if (!loadingPromise) {
    loadingPromise = new Promise((resolve) => {
      const script = document.createElement('script');
      script.src = CHECKOUT_SRC;
      script.async = true;
      script.onload = () => resolve(true);
      script.onerror = () => {
        loadingPromise = null;
        resolve(false);
      };
      document.body.appendChild(script);
    });
  }
  return loadingPromise;
}
