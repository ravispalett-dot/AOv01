import { getActivePlatformBearerToken } from './aoAuthApi';

export type RazorpayOrderPurpose = 'prime_subscription' | 'prime_renewal' | 'ao_mart_order';

export interface RazorpayConfig {
  provider: 'razorpay';
  configured: boolean;
  mode: 'test' | 'live' | null;
  keyId: string | null;
  webhookConfigured: boolean;
  currency: 'INR';
  primeAnnualPriceINR: number;
  primeDisplayPriceINR: number;
}

export interface RazorpayCheckoutRequest {
  purpose: RazorpayOrderPurpose;
  profileId?: string;
  durationYears?: number;
  couponCode?: string;
  amountINR?: number; // Used only for ao_mart_order
  title: string;
  description: string;
  customerName?: string;
  customerEmail?: string;
  customerPhone?: string;
}

export interface RazorpayCheckoutResult {
  ok: boolean;
  cancelled?: boolean;
  notConfigured?: boolean;
  error?: string;
  orderId?: string;
  paymentId?: string;
  amountINR?: number;
  verified?: boolean;
}

interface RazorpayHandlerResponse {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

interface RazorpayInstance {
  open: () => void;
  on: (event: string, handler: (response: { error?: { description?: string } }) => void) => void;
}

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => RazorpayInstance;
  }
}

const RAZORPAY_SDK_URL = 'https://checkout.razorpay.com/v1/checkout.js';
let sdkLoadPromise: Promise<boolean> | null = null;

function loadRazorpaySdk(): Promise<boolean> {
  if (typeof window === 'undefined') return Promise.resolve(false);
  if (window.Razorpay) return Promise.resolve(true);
  if (sdkLoadPromise) return sdkLoadPromise;

  sdkLoadPromise = new Promise((resolve) => {
    const existing = document.querySelector<HTMLScriptElement>(
      `script[src="${RAZORPAY_SDK_URL}"]`
    );
    if (existing) {
      existing.addEventListener('load', () => resolve(Boolean(window.Razorpay)));
      existing.addEventListener('error', () => {
        sdkLoadPromise = null;
        resolve(false);
      });
      return;
    }

    const script = document.createElement('script');
    script.src = RAZORPAY_SDK_URL;
    script.async = true;
    script.onload = () => resolve(Boolean(window.Razorpay));
    script.onerror = () => {
      sdkLoadPromise = null;
      resolve(false);
    };
    document.body.appendChild(script);
  });

  return sdkLoadPromise;
}

function buildHeaders(): Record<string, string> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  const token = getActivePlatformBearerToken();
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  return headers;
}

export async function fetchRazorpayConfig(): Promise<RazorpayConfig | null> {
  try {
    const res = await fetch('/api/payments/config', { method: 'GET' });
    if (!res.ok) return null;
    return (await res.json()) as RazorpayConfig;
  } catch {
    return null;
  }
}

export async function launchRazorpayCheckout(
  req: RazorpayCheckoutRequest
): Promise<RazorpayCheckoutResult> {
  try {
    // 1. Create server-authoritative Razorpay order
    const createRes = await fetch('/api/payments/razorpay/create-order', {
      method: 'POST',
      headers: buildHeaders(),
      body: JSON.stringify({
        purpose: req.purpose,
        profileId: req.profileId,
        durationYears: req.durationYears,
        couponCode: req.couponCode,
        amountINR: req.amountINR,
        customerName: req.customerName,
        customerEmail: req.customerEmail,
        customerPhone: req.customerPhone,
      }),
    });

    const createData = (await createRes.json().catch(() => ({}))) as {
      orderId?: string;
      amount?: number;
      amountINR?: number;
      currency?: string;
      keyId?: string;
      code?: string;
      error?: string;
    };

    if (!createRes.ok) {
      return {
        ok: false,
        notConfigured: createData.code === 'RAZORPAY_NOT_CONFIGURED',
        error:
          createData.error ||
          'Unable to start Razorpay checkout. Please try again in a moment.',
      };
    }

    if (!createData.orderId || !createData.keyId || !createData.amount) {
      return {
        ok: false,
        error: 'Incomplete payment order returned by server.',
      };
    }

    // 2. Dynamically load Razorpay Checkout JS SDK
    const loaded = await loadRazorpaySdk();
    if (!loaded || !window.Razorpay) {
      return {
        ok: false,
        error:
          'Unable to load the Razorpay Checkout window. Please check your internet connection or allow checkout.razorpay.com.',
      };
    }

    // 3. Open Razorpay modal and verify signature on server after completion
    return await new Promise<RazorpayCheckoutResult>((resolve) => {
      let settled = false;
      const done = (result: RazorpayCheckoutResult) => {
        if (settled) return;
        settled = true;
        resolve(result);
      };

      const razorpay = new window.Razorpay!({
        key: createData.keyId,
        amount: createData.amount,
        currency: createData.currency || 'INR',
        name: 'Artistocean',
        description: req.description,
        order_id: createData.orderId,
        prefill: {
          ...(req.customerName ? { name: req.customerName } : {}),
          ...(req.customerEmail ? { email: req.customerEmail } : {}),
          ...(req.customerPhone ? { contact: req.customerPhone } : {}),
        },
        notes: {
          purpose: req.purpose,
          ...(req.profileId ? { profileId: req.profileId } : {}),
        },
        theme: {
          color: '#0B556A',
        },
        modal: {
          ondismiss: () => {
            done({
              ok: false,
              cancelled: true,
              error: 'Payment was cancelled before completion.',
            });
          },
        },
        handler: async (response: RazorpayHandlerResponse) => {
          try {
            const verifyRes = await fetch('/api/payments/razorpay/verify', {
              method: 'POST',
              headers: buildHeaders(),
              body: JSON.stringify({
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
              }),
            });
            const verifyData = (await verifyRes.json().catch(() => ({}))) as {
              verified?: boolean;
              error?: string;
            };
            if (!verifyRes.ok || !verifyData.verified) {
              done({
                ok: false,
                error:
                  verifyData.error ||
                  'Payment could not be verified. If money was debited, contact support with your payment ID.',
              });
              return;
            }
            done({
              ok: true,
              verified: true,
              orderId: response.razorpay_order_id,
              paymentId: response.razorpay_payment_id,
              amountINR: createData.amountINR,
            });
          } catch {
            done({
              ok: false,
              error: 'Network error while verifying your payment. Please contact support if charged.',
            });
          }
        },
      });

      razorpay.on('payment.failed', (failure) => {
        done({
          ok: false,
          error:
            failure?.error?.description ||
            'Payment failed in Razorpay. Please try another method.',
        });
      });

      razorpay.open();
    });
  } catch {
    return {
      ok: false,
      error: 'Unable to reach the payment server. Please try again.',
    };
  }
}
