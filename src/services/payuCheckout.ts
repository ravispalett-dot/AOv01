import { getActivePlatformBearerToken } from './aoAuthApi';

export type PayuOrderPurpose = 'prime_subscription' | 'prime_renewal' | 'ao_mart_order';

export interface PayuConfig {
  provider: 'payumoney';
  configured: boolean;
  mode: 'test' | 'live' | null;
  merchantKey: string | null;
  checkoutUrl: string;
  currency: 'INR';
  primeAnnualPriceINR: number;
  primeDisplayPriceINR: number;
}

export interface PayuCheckoutRequest {
  purpose: PayuOrderPurpose;
  profileId?: string;
  durationYears?: number;
  couponCode?: string;
  amountINR?: number;
  title: string;
  description: string;
  customerName?: string;
  customerEmail?: string;
  customerPhone?: string;
}

export interface PayuCheckoutResult {
  ok: boolean;
  verified?: boolean;
  cancelled?: boolean;
  notConfigured?: boolean;
  txnid?: string;
  paymentId?: string;
  amountINR?: number;
  error?: string;
}

interface CreatePayuOrderResponse {
  provider?: 'payumoney';
  mode?: 'test' | 'live';
  actionUrl?: string;
  txnid?: string;
  amountINR?: number;
  params?: Record<string, string>;
  code?: string;
  error?: string;
}

interface PayuOrderStatusResponse {
  verified?: boolean;
  status?: 'created' | 'paid' | 'failed';
  paymentId?: string;
  amountINR?: number;
  failureReason?: string;
  error?: string;
}

const ALLOWED_PAYU_HOSTS = new Set(['test.payu.in', 'secure.payu.in']);
const POLL_INTERVAL_MS = 2500;
const CHECKOUT_TIMEOUT_MS = 10 * 60 * 1000; // 10 minutes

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

function isAllowedPayuActionUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    return parsed.protocol === 'https:' && ALLOWED_PAYU_HOSTS.has(parsed.hostname.toLowerCase());
  } catch {
    return false;
  }
}

export async function fetchPayuConfig(): Promise<PayuConfig | null> {
  try {
    const res = await fetch('/api/payments/config', { method: 'GET' });
    if (!res.ok) return null;
    return (await res.json()) as PayuConfig;
  } catch {
    return null;
  }
}

export async function fetchPayuOrderStatus(txnid: string): Promise<PayuOrderStatusResponse | null> {
  try {
    const res = await fetch(`/api/payments/payu/order/${encodeURIComponent(txnid)}`, {
      method: 'GET',
      headers: buildHeaders(),
    });
    if (!res.ok) return null;
    return (await res.json()) as PayuOrderStatusResponse;
  } catch {
    return null;
  }
}

function submitSignedPayuForm(
  actionUrl: string,
  params: Record<string, string>,
  targetName: string
): void {
  const form = document.createElement('form');
  form.method = 'POST';
  form.action = actionUrl;
  form.target = targetName;
  form.style.display = 'none';

  for (const [fieldName, fieldValue] of Object.entries(params)) {
    const input = document.createElement('input');
    input.type = 'hidden';
    input.name = fieldName;
    input.value = String(fieldValue ?? '');
    form.appendChild(input);
  }

  document.body.appendChild(form);
  form.submit();
  // Clean up ephemeral form element once submitted
  window.setTimeout(() => {
    form.remove();
  }, 1000);
}

/**
 * Creates a server-signed PayUMoney order, opens PayUMoney Hosted Checkout via
 * an auto-submitted POST form, and resolves only after cryptographic SHA-512
 * verification completes on the backend.
 */
export async function launchPayuCheckout(
  req: PayuCheckoutRequest
): Promise<PayuCheckoutResult> {
  try {
    // 1. Create server-authoritative PayUMoney order & SHA-512 request hash
    const createRes = await fetch('/api/payments/payu/create-order', {
      method: 'POST',
      headers: buildHeaders(),
      body: JSON.stringify({
        purpose: req.purpose,
        profileId: req.profileId,
        durationYears: req.durationYears,
        couponCode: req.couponCode,
        amountINR: req.amountINR,
        description: req.description,
        customerName: req.customerName,
        customerEmail: req.customerEmail,
        customerPhone: req.customerPhone,
      }),
    });

    const createData = (await createRes.json().catch(() => ({}))) as CreatePayuOrderResponse;

    if (!createRes.ok) {
      return {
        ok: false,
        notConfigured: createData.code === 'PAYU_NOT_CONFIGURED',
        error:
          createData.error ||
          'Unable to start PayUMoney checkout. Please try again in a moment.',
      };
    }

    const { actionUrl, txnid, params, amountINR } = createData;
    if (!actionUrl || !txnid || !params || !isAllowedPayuActionUrl(actionUrl)) {
      return {
        ok: false,
        error: 'Incomplete or untrusted PayUMoney checkout payload returned by server.',
      };
    }

    // 2. Submit signed PayUMoney form to a dedicated PayU tab via target form POST
    const targetName = `ao_payu_${txnid}`;
    submitSignedPayuForm(actionUrl, params, targetName);

    // 3. Await verified callback signal from /api/payments/payu/callback AND poll server status
    return await new Promise<PayuCheckoutResult>((resolve) => {
      let settled = false;
      let pollTimer: number | null = null;
      let timeoutTimer: number | null = null;

      const cleanup = () => {
        window.removeEventListener('message', handleCallbackMessage);
        if (pollTimer !== null) window.clearInterval(pollTimer);
        if (timeoutTimer !== null) window.clearTimeout(timeoutTimer);
      };

      const finish = (result: PayuCheckoutResult) => {
        if (settled) return;
        settled = true;
        cleanup();
        resolve(result);
      };

      const reconcileWithServer = async () => {
        const statusData = await fetchPayuOrderStatus(txnid);
        if (!statusData) return;
        if (statusData.verified && statusData.status === 'paid') {
          finish({
            ok: true,
            verified: true,
            txnid,
            paymentId: statusData.paymentId,
            amountINR: statusData.amountINR ?? amountINR,
          });
        } else if (statusData.status === 'failed') {
          finish({
            ok: false,
            verified: false,
            txnid,
            paymentId: statusData.paymentId,
            error:
              statusData.failureReason ||
              'Payment was not completed on PayUMoney. Please try again.',
          });
        }
      };

      const handleCallbackMessage = (event: MessageEvent) => {
        if (event.origin !== window.location.origin) return;
        const data = event.data as {
          type?: string;
          txnid?: string;
          ok?: boolean;
          verified?: boolean;
          status?: string;
          paymentId?: string;
          amountINR?: number;
          error?: string;
        } | null;

        if (!data || data.type !== 'artistocean:payu-result' || data.txnid !== txnid) {
          return;
        }

        // Always confirm final settlement state directly with server endpoint
        void reconcileWithServer().then(() => {
          if (!settled) {
            if (data.ok && data.verified && data.status === 'paid') {
              finish({
                ok: true,
                verified: true,
                txnid,
                paymentId: data.paymentId,
                amountINR: data.amountINR ?? amountINR,
              });
            } else {
              finish({
                ok: false,
                verified: false,
                txnid,
                error: data.error || 'Payment was cancelled or failed on PayUMoney.',
              });
            }
          }
        });
      };

      window.addEventListener('message', handleCallbackMessage);

      pollTimer = window.setInterval(() => {
        void reconcileWithServer();
      }, POLL_INTERVAL_MS);

      timeoutTimer = window.setTimeout(() => {
        finish({
          ok: false,
          cancelled: true,
          txnid,
          error:
            'PayUMoney checkout timed out waiting for confirmation. If your payment succeeded, please refresh to confirm.',
        });
      }, CHECKOUT_TIMEOUT_MS);
    });
  } catch (err) {
    console.error('PayUMoney checkout error:', err);
    return {
      ok: false,
      error: 'Unable to connect to the PayUMoney payment server. Please check your connection and retry.',
    };
  }
}
