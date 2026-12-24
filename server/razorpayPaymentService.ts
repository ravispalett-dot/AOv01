import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import type { Express, Request, Response, NextFunction } from 'express';
import { verifyPlatformUserToken, type PlatformAuthRequest } from './aoAuthService.ts';

export const PRIME_ANNUAL_PRICE_INR = 49;
export const PRIME_DISPLAY_PRICE_INR = 299;
export const MAX_PRIME_RENEWAL_YEARS = 10;

export type PaymentOrderPurpose = 'prime_subscription' | 'prime_renewal' | 'ao_mart_order';
export type PaymentOrderStatus = 'created' | 'paid' | 'failed';

export interface StoredRazorpayOrder {
  id: string; // Razorpay order_id
  receipt: string;
  purpose: PaymentOrderPurpose;
  amountPaise: number;
  amountINR: number;
  currency: 'INR';
  status: PaymentOrderStatus;
  profileId?: string;
  ownerUserId?: string;
  durationYears?: number;
  couponCode?: string;
  discountINR?: number;
  customerName?: string;
  customerEmail?: string;
  customerPhone?: string;
  paymentId?: string;
  paidAt?: string;
  failureReason?: string;
  createdAt: string;
  updatedAt: string;
}

interface RazorpayOrderStore {
  orders: Record<string, StoredRazorpayOrder>;
}

const DATA_DIR = path.resolve(process.cwd(), '.ao-runtime-data');
const STORE_PATH = path.join(DATA_DIR, 'razorpay-orders-store.json');

function ensureStoreLoaded(): RazorpayOrderStore {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (fs.existsSync(STORE_PATH)) {
      const raw = fs.readFileSync(STORE_PATH, 'utf8');
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object' && parsed.orders && typeof parsed.orders === 'object') {
        return parsed as RazorpayOrderStore;
      }
    }
  } catch (err) {
    console.error('Failed to read Razorpay order store:', err);
  }
  return { orders: {} };
}

function saveStore(store: RazorpayOrderStore): void {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    const tmpPath = `${STORE_PATH}.tmp`;
    fs.writeFileSync(tmpPath, JSON.stringify(store, null, 2), 'utf8');
    fs.renameSync(tmpPath, STORE_PATH);
  } catch (err) {
    console.error('Failed to persist Razorpay order store:', err);
  }
}

function getRazorpayCredentials(): {
  keyId: string;
  keySecret: string;
  webhookSecret: string;
  configured: boolean;
  mode: 'test' | 'live' | null;
} {
  const keyId = (process.env.RAZORPAY_KEY_ID || '').trim();
  const keySecret = (process.env.RAZORPAY_KEY_SECRET || '').trim();
  const webhookSecret = (process.env.RAZORPAY_WEBHOOK_SECRET || '').trim();
  const configured = Boolean(keyId && keySecret);
  const mode = configured
    ? keyId.startsWith('rzp_live_')
      ? 'live'
      : 'test'
    : null;
  return { keyId, keySecret, webhookSecret, configured, mode };
}

function timingSafeHexEqual(expectedHex: string, providedHex: string): boolean {
  if (!expectedHex || !providedHex) return false;
  try {
    const a = Buffer.from(expectedHex.trim().toLowerCase(), 'utf8');
    const b = Buffer.from(providedHex.trim().toLowerCase(), 'utf8');
    if (a.length !== b.length) return false;
    return crypto.timingSafeEqual(a, b);
  } catch {
    return false;
  }
}

function sanitizeString(value: unknown, maxLen = 120): string | undefined {
  if (typeof value !== 'string') return undefined;
  const trimmed = value.trim().slice(0, maxLen);
  return trimmed || undefined;
}

function sanitizeReceipt(prefix: string): string {
  const nonce = crypto.randomBytes(4).toString('hex');
  return `${prefix}_${Date.now()}_${nonce}`.slice(0, 40);
}

function getOptionalBearerUserId(req: Request): string | undefined {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return undefined;
  const token = header.slice(7).trim();
  const verified = verifyPlatformUserToken(token);
  return verified?.userId;
}

function toSafeOrderSummary(order: StoredRazorpayOrder) {
  return {
    id: order.id,
    receipt: order.receipt,
    purpose: order.purpose,
    amountPaise: order.amountPaise,
    amountINR: order.amountINR,
    currency: order.currency,
    status: order.status,
    profileId: order.profileId,
    durationYears: order.durationYears,
    couponCode: order.couponCode,
    discountINR: order.discountINR,
    paymentId: order.paymentId,
    paidAt: order.paidAt,
    createdAt: order.createdAt,
  };
}

export function attachRazorpayPaymentServer(
  app: Express,
  options: {
    requireAdminMiddleware: (req: PlatformAuthRequest, res: Response, next: NextFunction) => void;
    rateLimiter: (req: Request, res: Response, next: NextFunction) => void;
  }
): void {
  const { requireAdminMiddleware, rateLimiter } = options;

  // 1. Public Payment Configuration (exposes ONLY public keyId & plan prices — never secrets)
  app.get('/api/payments/config', (_req, res) => {
    const creds = getRazorpayCredentials();
    return res.status(200).json({
      provider: 'razorpay',
      configured: creds.configured,
      mode: creds.mode,
      keyId: creds.configured ? creds.keyId : null,
      webhookConfigured: Boolean(creds.webhookSecret),
      currency: 'INR',
      primeAnnualPriceINR: PRIME_ANNUAL_PRICE_INR,
      primeDisplayPriceINR: PRIME_DISPLAY_PRICE_INR,
    });
  });

  // 2. Create Authoritative Razorpay Order
  app.post('/api/payments/razorpay/create-order', rateLimiter, async (req, res) => {
    const creds = getRazorpayCredentials();
    if (!creds.configured) {
      return res.status(503).json({
        error:
          'Razorpay payment gateway is not configured yet. Please add RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in your server environment settings.',
        code: 'RAZORPAY_NOT_CONFIGURED',
      });
    }

    try {
      const body = req.body || {};
      const purpose = body.purpose as PaymentOrderPurpose;
      if (
        purpose !== 'prime_subscription' &&
        purpose !== 'prime_renewal' &&
        purpose !== 'ao_mart_order'
      ) {
        return res.status(400).json({ error: 'Invalid payment order purpose.' });
      }

      const ownerUserId = getOptionalBearerUserId(req);
      const profileId = sanitizeString(body.profileId, 100);
      const customerName = sanitizeString(body.customerName, 120);
      const customerEmail = sanitizeString(body.customerEmail, 160);
      const customerPhone = sanitizeString(body.customerPhone, 30);

      let amountINR = 0;
      let durationYears: number | undefined;
      let couponCode: string | undefined;
      let discountINR: number | undefined;

      if (purpose === 'prime_subscription' || purpose === 'prime_renewal') {
        const rawYears = Number(body.durationYears);
        durationYears = Number.isFinite(rawYears)
          ? Math.max(1, Math.min(MAX_PRIME_RENEWAL_YEARS, Math.round(rawYears)))
          : 1;
        const grossINR = PRIME_ANNUAL_PRICE_INR * durationYears;

        // Note: Coupons apply strictly to the 1-year plan. Known server-trusted promo codes
        // are validated server-side; client-supplied final amounts are never trusted.
        const rawCoupon = sanitizeString(body.couponCode, 40)?.toUpperCase().replace(/\s+/g, '');
        let computedDiscount = 0;
        if (durationYears === 1 && rawCoupon) {
          if (rawCoupon === 'AOFEST50') {
            computedDiscount = Math.round(PRIME_ANNUAL_PRICE_INR * 0.5);
            couponCode = rawCoupon;
          } else if (rawCoupon === 'AOWELCOME20') {
            computedDiscount = Math.min(PRIME_ANNUAL_PRICE_INR, 20);
            couponCode = rawCoupon;
          } else {
            // Unrecognized custom client-local coupon cannot reduce the Razorpay order below authoritative price
            couponCode = undefined;
          }
        }
        discountINR = computedDiscount > 0 ? computedDiscount : undefined;
        amountINR = Math.max(0, grossINR - computedDiscount);
        if (amountINR <= 0) {
          return res.status(400).json({
            error: 'Zero-amount coupon orders do not require Razorpay checkout.',
            code: 'ZERO_AMOUNT_ORDER',
          });
        }
      } else {
        // AO Mart order amount (must be positive finite INR within safe bounds)
        const parsedAmount = Number(body.amountINR);
        if (!Number.isFinite(parsedAmount) || parsedAmount < 1 || parsedAmount > 50_00_000) {
          return res.status(400).json({
            error: 'Order amount must be a valid number between ₹1 and ₹50,00,000.',
          });
        }
        amountINR = Math.round(parsedAmount * 100) / 100;
      }

      const amountPaise = Math.round(amountINR * 100);
      const receipt = sanitizeReceipt(purpose === 'ao_mart_order' ? 'aomart' : 'prime');
      const authHeader = `Basic ${Buffer.from(`${creds.keyId}:${creds.keySecret}`).toString('base64')}`;

      const notes: Record<string, string> = {
        purpose,
        ...(profileId ? { profileId } : {}),
        ...(durationYears ? { durationYears: String(durationYears) } : {}),
        ...(couponCode ? { couponCode } : {}),
      };

      const razorpayResponse = await fetch('https://api.razorpay.com/v1/orders', {
        method: 'POST',
        headers: {
          Authorization: authHeader,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          amount: amountPaise,
          currency: 'INR',
          receipt,
          notes,
        }),
      });

      const razorpayData = (await razorpayResponse.json().catch(() => ({}))) as {
        id?: string;
        amount?: number;
        currency?: string;
        error?: { description?: string };
      };

      if (!razorpayResponse.ok || !razorpayData.id) {
        console.error('Razorpay order creation failed:', razorpayResponse.status, razorpayData?.error?.description);
        return res.status(502).json({
          error:
            razorpayData?.error?.description ||
            'Unable to create Razorpay payment order. Please check your Razorpay API keys.',
          code: 'RAZORPAY_ORDER_FAILED',
        });
      }

      const now = new Date().toISOString();
      const storedOrder: StoredRazorpayOrder = {
        id: razorpayData.id,
        receipt,
        purpose,
        amountPaise,
        amountINR,
        currency: 'INR',
        status: 'created',
        profileId,
        ownerUserId,
        durationYears,
        couponCode,
        discountINR,
        customerName,
        customerEmail,
        customerPhone,
        createdAt: now,
        updatedAt: now,
      };

      const store = ensureStoreLoaded();
      store.orders[storedOrder.id] = storedOrder;
      saveStore(store);

      return res.status(200).json({
        orderId: storedOrder.id,
        amount: amountPaise,
        amountINR,
        currency: 'INR',
        keyId: creds.keyId,
        mode: creds.mode,
        receipt,
        purpose,
        durationYears,
        couponCode,
        discountINR,
      });
    } catch (err) {
      console.error('Error creating Razorpay order:', err);
      return res.status(500).json({
        error: 'Failed to initialize payment order. Please try again.',
      });
    }
  });

  // 3. Verify Razorpay Checkout Signature (HMAC-SHA256 with timing-safe comparison)
  app.post('/api/payments/razorpay/verify', rateLimiter, (req, res) => {
    const creds = getRazorpayCredentials();
    if (!creds.configured) {
      return res.status(503).json({
        error: 'Razorpay payment gateway is not configured on the server.',
        code: 'RAZORPAY_NOT_CONFIGURED',
      });
    }

    const orderId = sanitizeString(req.body?.razorpay_order_id, 80);
    const paymentId = sanitizeString(req.body?.razorpay_payment_id, 80);
    const signature = sanitizeString(req.body?.razorpay_signature, 200);

    if (!orderId || !paymentId || !signature) {
      return res.status(400).json({
        error: 'Missing Razorpay payment verification parameters.',
      });
    }

    const store = ensureStoreLoaded();
    const order = store.orders[orderId];
    if (!order) {
      return res.status(404).json({
        error: 'Payment order was not found on the server.',
      });
    }

    // Bind verification to the creating authenticated user when present
    if (order.ownerUserId) {
      const callerUserId = getOptionalBearerUserId(req);
      if (callerUserId !== order.ownerUserId) {
        return res.status(403).json({
          error: 'You are not authorized to verify this payment order.',
        });
      }
    }

    const expectedSignature = crypto
      .createHmac('sha256', creds.keySecret)
      .update(`${orderId}|${paymentId}`)
      .digest('hex');

    if (!timingSafeHexEqual(expectedSignature, signature)) {
      return res.status(400).json({
        error: 'Payment signature verification failed.',
        code: 'INVALID_SIGNATURE',
      });
    }

    if (order.status === 'paid') {
      return res.status(200).json({
        verified: true,
        alreadySettled: true,
        order: toSafeOrderSummary(order),
      });
    }

    const now = new Date().toISOString();
    order.status = 'paid';
    order.paymentId = paymentId;
    order.paidAt = now;
    order.updatedAt = now;
    store.orders[orderId] = order;
    saveStore(store);

    return res.status(200).json({
      verified: true,
      alreadySettled: false,
      order: toSafeOrderSummary(order),
    });
  });

  // 4. Razorpay Webhook Endpoint (requires raw request body captured before express.json())
  app.post('/api/payments/razorpay/webhook', (req, res) => {
    const creds = getRazorpayCredentials();
    if (!creds.webhookSecret) {
      return res.status(503).json({
        error: 'Razorpay webhook secret is not configured.',
      });
    }

    const signatureHeader = String(req.headers['x-razorpay-signature'] || '');
    const rawBody = (req as Request & { rawBody?: Buffer }).rawBody;
    if (!signatureHeader || !rawBody || !Buffer.isBuffer(rawBody)) {
      return res.status(400).json({ error: 'Missing webhook signature or raw payload.' });
    }

    const expectedWebhookSig = crypto
      .createHmac('sha256', creds.webhookSecret)
      .update(rawBody)
      .digest('hex');

    if (!timingSafeHexEqual(expectedWebhookSig, signatureHeader)) {
      return res.status(401).json({ error: 'Invalid webhook signature.' });
    }

    try {
      const event = JSON.parse(rawBody.toString('utf8')) as {
        event?: string;
        payload?: {
          payment?: {
            entity?: {
              id?: string;
              order_id?: string;
              error_description?: string;
            };
          };
          order?: {
            entity?: {
              id?: string;
            };
          };
        };
      };

      const eventName = event?.event || '';
      const paymentEntity = event?.payload?.payment?.entity;
      const orderEntity = event?.payload?.order?.entity;
      const targetOrderId = paymentEntity?.order_id || orderEntity?.id;

      if (targetOrderId) {
        const store = ensureStoreLoaded();
        const stored = store.orders[targetOrderId];
        if (stored) {
          const now = new Date().toISOString();
          if (eventName === 'payment.captured' || eventName === 'order.paid') {
            if (stored.status !== 'paid') {
              stored.status = 'paid';
              stored.paymentId = paymentEntity?.id || stored.paymentId;
              stored.paidAt = now;
              stored.updatedAt = now;
              store.orders[targetOrderId] = stored;
              saveStore(store);
            }
          } else if (eventName === 'payment.failed' && stored.status !== 'paid') {
            stored.status = 'failed';
            stored.failureReason = sanitizeString(paymentEntity?.error_description, 240);
            stored.updatedAt = now;
            store.orders[targetOrderId] = stored;
            saveStore(store);
          }
        }
      }

      return res.status(200).json({ received: true });
    } catch (err) {
      console.error('Error processing Razorpay webhook:', err);
      return res.status(400).json({ error: 'Malformed webhook payload.' });
    }
  });

  // 5. Admin-Only Order Ledger Inspection
  app.get('/api/payments/orders', requireAdminMiddleware, (_req, res) => {
    const store = ensureStoreLoaded();
    const list = Object.values(store.orders)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 200)
      .map(toSafeOrderSummary);
    return res.status(200).json({ orders: list });
  });
}
