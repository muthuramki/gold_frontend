const CHECKOUT_SRC = "https://checkout.razorpay.com/v1/checkout.js";
let loading = null;

/** Load Razorpay Checkout once; resolves to window.Razorpay. */
export function loadRazorpay() {
  if (window.Razorpay) return Promise.resolve(window.Razorpay);
  if (!loading) {
    loading = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = CHECKOUT_SRC;
      script.async = true;
      script.onload = () => (window.Razorpay ? resolve(window.Razorpay) : reject(new Error("Razorpay failed to load")));
      script.onerror = () => {
        loading = null;
        reject(new Error("Could not load Razorpay. Check your internet connection."));
      };
      document.body.appendChild(script);
    });
  }
  return loading;
}
