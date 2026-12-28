import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import express, { type Express, type Request, type Response, type NextFunction } from 'express';
import { verifyPlatformUserToken, type PlatformAuthRequest } from './aoAuthService.ts';

export const PRIME_ANNUAL_PRICE_INR = 49;
export const PRIME_DISPLAY_PRICE_INR = 299;
export const MAX_PRIME_RENEWAL_YEARS = 10;

export type PaymentOrderPurpose = 'prime_subscription' | 'prime_renewal' | 'ao_mart_order';
export type PaymentOrderStatus = 'created' | 'paid' | 'failed';
export type PayuMode = 'test' | 'live';

export interface StoredPayuOrder {
  txnid: string;
  receipt: string;
  purpose: PaymentOrderPurpose;
  amountPaise: number;
  amountINR: number;
  amountFormatted: string; // Fixed 2 decimal string e.g. "49.00"
  currency: 'INR';
  productinfo: string;
  status: PaymentOrderStatus;
  profileId?: string;
  ownerUserId?: string;
  durationYears?: number;
  couponCode?: string;
  discountINR?: number;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  udf1: string;
  udf2: string;
  udf3: string;
  udf4: string;
  udf5: string;
  paymentId?: string; // PayU mihpayid
  bankRefNum?: string;
  paymentMode?: string;
  paidAt?: string;
  failureReason?: string;
  createdAt: string;
  updatedAt: string;
}

interface PayuOrderStore {
  orders: Record<string, StoredPayuOrder>;
}

const DATA_DIR = path.resolve(process.cwd(), '.ao-runtime-data');
const STORE_PATH = path.join(DATA_DIR, 'payu-orders-store.json');

const PAYU_TEST_CHECKOUT_URL = 'https://test.payu.in/_payment';
const PAYU_LIVE_CHECKOUT_URL = 'https://secure.payu.in/_payment';

function ensureStoreLoaded(): PayuOrderStore {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (fs.existsSync(STORE_PATH)) {
      const raw = fs.readFileSync(STORE_PATH, 'utf8');
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object' && parsed.orders && typeof parsed.orders === 'object') {
        return parsed as PayuOrderStore;
      }
    }
  } catch (err) {
    console.error('Failed to read PayUMoney order store:', err);
  }
  return { orders: {} };
}

function saveStore(store: PayuOrderStore): void {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    const tmpPath = `${STORE_PATH}.tmp`;
    fs.writeFileSync(tmpPath, JSON.stringify(store, null, 2), 'utf8');
    fs.renameSync(tmpPath, STORE_PATH);
  } catch (err) {
    console.error('Failed to persist PayUMoney order store:', err);
  }
}

function getPayuCredentials(): {
  merchantKey: string;
  merchantSalt: string;
  mode: PayuMode;
  checkoutUrl: string;
  configured: boolean;
} {
  const merchantKey = (process.env.PAYU_MERCHANT_KEY || '').trim();
  const merchantSalt = (process.env.PAYU_MERCHANT_SALT || '').trim();
  const rawMode = (process.env.PAYU_MODE || 'test').trim().toLowerCase();
  const mode: PayuMode = rawMode === 'live' || rawMode === 'production' ? 'live' : 'test';
  const checkoutUrl = mode === 'live' ? PAYU_LIVE_CHECKOUT_URL : PAYU_TEST_CHECKOUT_URL;
  const configured = Boolean(merchantKey && merchantSalt);
  return { merchantKey, merchantSalt, mode, checkoutUrl, configured };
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

/**
 * Strips pipe characters and control characters so PayU hash fields cannot be injected.
 */
function sanitizePayuField(value: unknown, maxLen = 100): string {
  if (typeof value !== 'string') return '';
  return value
    .replace(/[\r\n\t|<>]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLen);
}

function sanitizePhone(value: unknown): string {
  if (typeof value !== 'string') return '9999999999';
  const digits = value.replace(/\D/g, '');
  if (digits.length >= 10) {
    return digits.slice(-10);
  }
  return '9999999999';
}

function sanitizeEmail(value: unknown): string {
  const cleaned = sanitizePayuField(value, 120);
  if (cleaned && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleaned)) {
    return cleaned;
  }
  return 'member@artistocean.com';
}

function formatPayuAmount(amountINR: number): string {
  return (Math.round(amountINR * 100) / 100).toFixed(2);
}

/**
 * PayU requires txnid <= 25 alphanumeric characters.
 */
function generatePayuTxnId(purpose: PaymentOrderPurpose): string {
  const prefix = purpose === 'ao_mart_order' ? 'AOM' : 'AOP';
  const ts = Date.now().toString(36).toUpperCase();
  const rand = crypto.randomBytes(4).toString('hex').toUpperCase();
  return `${prefix}${ts}${rand}`.slice(0, 24);
}

function generateReceipt(prefix: string): string {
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

/**
 * Resolves a validated http(s) origin for PayU surl/furl callbacks.
 */
function resolveSafeBaseUrl(req: Request): string {
  const envUrl = (process.env.APP_URL || '').trim();
  if (envUrl) {
    try {
      const parsed = new URL(envUrl);
      if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
        return parsed.origin;
      }
    } catch {
      // Fall back to request host if APP_URL is malformed
    }
  }

  const forwardedProto = String(req.headers['x-forwarded-proto'] || '')
    .split(',')[0]
    .trim()
    .toLowerCase();
  const proto = forwardedProto === 'https' || forwardedProto === 'http'
    ? forwardedProto
    : req.protocol === 'https'
      ? 'https'
      : 'http';

  const rawHost = String(req.headers['x-forwarded-host'] || req.headers.host || '')
    .split(',')[0]
    .trim();
  const safeHost = /^[a-zA-Z0-9.-]+(?::\d{1,5})?$/.test(rawHost) ? rawHost : 'localhost:3000';
  return `${proto}://${safeHost}`;
}

/**
 * Official PayU / PayUMoney SHA-512 request hash:
 * sha512(key|txnid|amount|productinfo|firstname|email|udf1|udf2|udf3|udf4|udf5||||||SALT)
 */
function computePayuRequestHash(params: {
  key: string;
  txnid: string;
  amount: string;
  productinfo: string;
  firstname: string;
  email: string;
  udf1: string;
  udf2: string;
  udf3: string;
  udf4: string;
  udf5: string;
  salt: string;
}): string {
  const hashSequence = [
    params.key,
    params.txnid,
    params.amount,
    params.productinfo,
    params.firstname,
    params.email,
    params.udf1,
    params.udf2,
    params.udf3,
    params.udf4,
    params.udf5,
    '',
    '',
    '',
    '',
    '',
    params.salt,
  ].join('|');

  return crypto.createHash('sha512').update(hashSequence, 'utf8').digest('hex').toLowerCase();
}

/**
 * Official PayU / PayUMoney SHA-512 reverse hash for callback & S2S webhook verification:
 * Without additionalCharges:
 *   sha512(SALT|status||||||udf5|udf4|udf3|udf2|udf1|email|firstname|productinfo|amount|txnid|key)
 * With additionalCharges:
 *   sha512(additionalCharges|SALT|status||||||udf5|udf4|udf3|udf2|udf1|email|firstname|productinfo|amount|txnid|key)
 */
function computePayuReverseHash(params: {
  salt: string;
  status: string;
  additionalCharges?: string;
  udf5: string;
  udf4: string;
  udf3: string;
  udf2: string;
  udf1: string;
  email: string;
  firstname: string;
  productinfo: string;
  amount: string;
  txnid: string;
  key: string;
}): string {
  const baseFields = [
    params.salt,
    params.status,
    '',
    '',
    '',
    '',
    '',
    params.udf5,
    params.udf4,
    params.udf3,
    params.udf2,
    params.udf1,
    params.email,
    params.firstname,
    params.productinfo,
    params.amount,
    params.txnid,
    params.key,
  ];

  const sequence = params.additionalCharges
    ? [params.additionalCharges, ...baseFields].join('|')
    : baseFields.join('|');

  return crypto.createHash('sha512').update(sequence, 'utf8').digest('hex').toLowerCase();
}

function toSafeOrderSummary(order: StoredPayuOrder) {
  return {
    id: order.txnid,
    txnid: order.txnid,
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
    bankRefNum: order.bankRefNum,
    paymentMode: order.paymentMode,
    paidAt: order.paidAt,
    failureReason: order.failureReason,
    createdAt: order.createdAt,
  };
}

function verifyAndSettlePayuPayload(
  payload: Record<string, unknown>,
  creds: ReturnType<typeof getPayuCredentials>
): {
  ok: boolean;
  verified: boolean;
  status: 'paid' | 'failed' | 'invalid';
  txnid: string;
  paymentId?: string;
  amountINR?: number;
  error?: string;
  order?: ReturnType<typeof toSafeOrderSummary>;
} {
  const txnid = sanitizePayuField(payload.txnid, 40);
  const key = sanitizePayuField(payload.key, 80);
  const statusRaw = sanitizePayuField(payload.status, 40);
  const statusLower = statusRaw.toLowerCase();
  const amountRaw = sanitizePayuField(payload.amount, 30);
  const productinfo = sanitizePayuField(payload.productinfo, 120);
  const firstname = sanitizePayuField(payload.firstname, 100);
  const email = sanitizePayuField(payload.email, 140);
  const udf1 = sanitizePayuField(payload.udf1, 100);
  const udf2 = sanitizePayuField(payload.udf2, 100);
  const udf3 = sanitizePayuField(payload.udf3, 100);
  const udf4 = sanitizePayuField(payload.udf4, 100);
  const udf5 = sanitizePayuField(payload.udf5, 100);
  const receivedHash = sanitizePayuField(payload.hash, 256).toLowerCase();
  const additionalCharges = sanitizePayuField(payload.additionalCharges, 40);
  const mihpayid = sanitizePayuField(payload.mihpayid, 80);
  const bankRefNum = sanitizePayuField(payload.bank_ref_num, 80);
  const paymentMode = sanitizePayuField(payload.mode, 40);
  const errorMessage = sanitizePayuField(payload.error_Message || payload.field9 || payload.error, 200);

  if (!txnid || !receivedHash || !statusRaw) {
    return {
      ok: false,
      verified: false,
      status: 'invalid',
      txnid,
      error: 'Missing PayUMoney callback verification parameters.',
    };
  }

  const store = ensureStoreLoaded();
  const order = store.orders[txnid];
  if (!order) {
    return {
      ok: false,
      verified: false,
      status: 'invalid',
      txnid,
      error: 'Payment transaction was not found on the server.',
    };
  }

  if (key && key !== creds.merchantKey) {
    return {
      ok: false,
      verified: false,
      status: 'invalid',
      txnid,
      error: 'Merchant key mismatch on PayUMoney response.',
    };
  }

  const expectedHash = computePayuReverseHash({
    salt: creds.merchantSalt,
    status: statusRaw,
    additionalCharges: additionalCharges || undefined,
    udf5,
    udf4,
    udf3,
    udf2,
    udf1,
    email,
    firstname,
    productinfo,
    amount: amountRaw,
    txnid,
    key: key || creds.merchantKey,
  });

  if (!timingSafeHexEqual(expectedHash, receivedHash)) {
    return {
      ok: false,
      verified: false,
      status: 'invalid',
      txnid,
      error: 'PayUMoney SHA-512 hash verification failed.',
    };
  }

  // Confirm authoritative order amount matches PayU settled amount
  const parsedAmount = Number(amountRaw);
  if (!Number.isFinite(parsedAmount) || Math.abs(parsedAmount - order.amountINR) > 0.01) {
    return {
      ok: false,
      verified: false,
      status: 'invalid',
      txnid,
      error: 'Settled payment amount does not match the server order total.',
    };
  }

  const now = new Date().toISOString();

  if (statusLower === 'success') {
    if (order.status !== 'paid') {
      order.status = 'paid';
      order.paymentId = mihpayid || order.paymentId || `PAYU_${txnid}`;
      order.bankRefNum = bankRefNum || order.bankRefNum;
      order.paymentMode = paymentMode || order.paymentMode;
      order.paidAt = now;
      order.failureReason = undefined;
      order.updatedAt = now;
      store.orders[txnid] = order;
      saveStore(store);
    }
    return {
      ok: true,
      verified: true,
      status: 'paid',
      txnid,
      paymentId: order.paymentId,
      amountINR: order.amountINR,
      order: toSafeOrderSummary(order),
    };
  }

  // Non-success verified PayU callback (failure / cancelled / dropped)
  if (order.status !== 'paid') {
    order.status = 'failed';
    order.failureReason =
      errorMessage || `Payment ${statusLower || 'failed'} on PayUMoney.`;
    order.paymentId = mihpayid || order.paymentId;
    order.updatedAt = now;
    store.orders[txnid] = order;
    saveStore(store);
  }

  return {
    ok: false,
    verified: true,
    status: order.status === 'paid' ? 'paid' : 'failed',
    txnid,
    paymentId: order.paymentId,
    amountINR: order.amountINR,
    error: order.failureReason || 'Payment was not completed on PayUMoney.',
    order: toSafeOrderSummary(order),
  };
}

function escapeHtmlText(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function buildSafeCallbackHtml(result: {
  ok: boolean;
  verified: boolean;
  status: 'paid' | 'failed' | 'invalid';
  txnid: string;
  paymentId?: string;
  amountINR?: number;
  error?: string;
}): string {
  const isSuccess = result.ok && result.verified && result.status === 'paid';
  const safePayloadJson = JSON.stringify({
    type: 'artistocean:payu-result',
    ok: isSuccess,
    verified: result.verified,
    status: result.status,
    txnid: result.txnid,
    paymentId: result.paymentId || null,
    amountINR: result.amountINR ?? null,
    error: isSuccess ? null : result.error || 'Payment could not be completed.',
  })
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026');

  const heading = isSuccess
    ? 'Payment Verified'
    : result.status === 'failed'
      ? 'Payment Not Completed'
      : 'Payment Verification Issue';
  const accentBg = isSuccess ? '#ECFDF5' : '#FFF1F2';
  const accentBorder = isSuccess ? '#A7F3D0' : '#FECDD3';
  const accentText = isSuccess ? '#065F46' : '#9F1239';
  const safeTxn = escapeHtmlText(result.txnid || 'N/A');
  const safePaymentId = result.paymentId ? escapeHtmlText(result.paymentId) : '';
  const safeMessage = isSuccess
    ? 'Your PayUMoney payment has been cryptographically verified. Returning you to Artistocean...'
    : escapeHtmlText(result.error || 'Your payment was cancelled or failed. You may close this tab and try again.');

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Artistocean · PayUMoney ${escapeHtmlText(heading)}</title>
  <style>
    body { margin: 0; font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; background: #FAF8F4; color: #0B1E38; display: flex; align-items: center; justify-content: center; min-height: 100vh; padding: 20px; box-sizing: border-box; }
    .card { width: 100%; max-width: 440px; background: #FFFFFF; border: 1px solid #E7E5E4; border-radius: 18px; padding: 28px; box-shadow: 0 18px 42px rgba(11, 30, 56, 0.08); text-align: center; }
    .badge { display: inline-block; padding: 6px 14px; border-radius: 999px; font-size: 12px; font-weight: 700; background: ${accentBg}; border: 1px solid ${accentBorder}; color: ${accentText}; margin-bottom: 14px; }
    h1 { margin: 0 0 10px; font-size: 22px; color: #0B1E38; }
    p { margin: 0 0 16px; font-size: 14px; line-height: 1.5; color: #475569; }
    .meta { background: #F8FAFC; border: 1px solid #E2E8F0; border-radius: 12px; padding: 12px 14px; font-size: 12px; color: #334155; text-align: left; margin-bottom: 18px; }
    .meta div { display: flex; justify-content: space-between; gap: 10px; margin: 4px 0; }
    .mono { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-weight: 600; color: #0B1E38; }
    button { background: #0B1E38; color: #FFFFFF; border: none; border-radius: 10px; padding: 11px 18px; font-size: 13px; font-weight: 700; cursor: pointer; width: 100%; }
  </style>
</head>
<body>
  <div class="card">
    <div class="badge">PayUMoney Gateway</div>
    <h1>${escapeHtmlText(heading)}</h1>
    <p>${safeMessage}</p>
    <div class="meta">
      <div><span>Transaction ID</span><span class="mono">${safeTxn}</span></div>
      ${safePaymentId ? `<div><span>PayU Reference</span><span class="mono">${safePaymentId}</span></div>` : ''}
    </div>
    <button type="button" id="ao-return-btn">Return to Artistocean</button>
  </div>
  <script>
    (function () {
      var payload = ${safePayloadJson};
      try {
        if (window.opener && !window.opener.closed) {
          window.opener.postMessage(payload, window.location.origin);
        }
      } catch (e) {}
      try {
        if (window.parent && window.parent !== window) {
          window.parent.postMessage(payload, window.location.origin);
        }
      } catch (e) {}
      var btn = document.getElementById('ao-return-btn');
      if (btn) {
        btn.addEventListener('click', function () {
          window.close();
          setTimeout(function () { window.location.href = '/'; }, 150);
        });
      }
      if (window.opener && !window.opener.closed) {
        setTimeout(function () { window.close(); }, 1600);
      }
    })();
  </script>
</body>
</html>`;
}

export function attachPayuPaymentServer(
  app: Express,
  options: {
    requireAdminMiddleware: (req: PlatformAuthRequest, res: Response, next: NextFunction) => void;
    rateLimiter: (req: Request, res: Response, next: NextFunction) => void;
  }
): void {
  const { requireAdminMiddleware, rateLimiter } = options;
  const formBodyParser = express.urlencoded({ extended: false, limit: '256kb' });

  // 1. Public Payment Configuration (exposes ONLY public merchantKey, mode, checkoutUrl & plan prices — never salt)
  app.get('/api/payments/config', (_req, res) => {
    const creds = getPayuCredentials();
    return res.status(200).json({
      provider: 'payumoney',
      configured: creds.configured,
      mode: creds.configured ? creds.mode : null,
      merchantKey: creds.configured ? creds.merchantKey : null,
      checkoutUrl: creds.checkoutUrl,
      currency: 'INR',
      primeAnnualPriceINR: PRIME_ANNUAL_PRICE_INR,
      primeDisplayPriceINR: PRIME_DISPLAY_PRICE_INR,
    });
  });

  // 2. Create Authoritative PayUMoney Order & Signed SHA-512 Request Parameters
  app.post('/api/payments/payu/create-order', rateLimiter, (req, res) => {
    const creds = getPayuCredentials();
    if (!creds.configured) {
      return res.status(503).json({
        error:
          'PayUMoney payment gateway is not configured yet. Please add PAYU_MERCHANT_KEY and PAYU_MERCHANT_SALT in your server environment settings.',
        code: 'PAYU_NOT_CONFIGURED',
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
      const profileId = sanitizePayuField(body.profileId, 80) || undefined;
      const customerName = sanitizePayuField(body.customerName, 80) || 'Artistocean Member';
      const customerEmail = sanitizeEmail(body.customerEmail);
      const customerPhone = sanitizePhone(body.customerPhone);

      let amountINR = 0;
      let durationYears: number | undefined;
      let couponCode: string | undefined;
      let discountINR: number | undefined;
      let productinfo = 'Artistocean Order';

      if (purpose === 'prime_subscription' || purpose === 'prime_renewal') {
        const rawYears = Number(body.durationYears);
        durationYears = Number.isFinite(rawYears)
          ? Math.max(1, Math.min(MAX_PRIME_RENEWAL_YEARS, Math.round(rawYears)))
          : 1;
        const grossINR = PRIME_ANNUAL_PRICE_INR * durationYears;

        // Coupons apply strictly to the 1-year plan; server computes authoritative amount.
        const rawCoupon = sanitizePayuField(body.couponCode, 40).toUpperCase().replace(/\s+/g, '');
        let computedDiscount = 0;
        if (durationYears === 1 && rawCoupon) {
          if (rawCoupon === 'AOFEST50') {
            computedDiscount = Math.round(PRIME_ANNUAL_PRICE_INR * 0.5);
            couponCode = rawCoupon;
          } else if (rawCoupon === 'AOWELCOME20') {
            computedDiscount = Math.min(PRIME_ANNUAL_PRICE_INR, 20);
            couponCode = rawCoupon;
          }
        }
        discountINR = computedDiscount > 0 ? computedDiscount : undefined;
        amountINR = Math.max(0, grossINR - computedDiscount);
        if (amountINR <= 0) {
          return res.status(400).json({
            error: 'Zero-amount coupon orders do not require PayUMoney checkout.',
            code: 'ZERO_AMOUNT_ORDER',
          });
        }
        productinfo = sanitizePayuField(
          body.description || `Artistocean Prime ${durationYears} Year`,
          100
        ) || 'Artistocean Prime Membership';
      } else {
        const parsedAmount = Number(body.amountINR);
        if (!Number.isFinite(parsedAmount) || parsedAmount < 1 || parsedAmount > 50_00_000) {
          return res.status(400).json({
            error: 'Order amount must be a valid number between ₹1 and ₹50,00,000.',
          });
        }
        amountINR = Math.round(parsedAmount * 100) / 100;
        productinfo = sanitizePayuField(body.description || 'AO Mart Artwork Order', 100) || 'AO Mart Order';
      }

      const amountPaise = Math.round(amountINR * 100);
      const amountFormatted = formatPayuAmount(amountINR);
      const txnid = generatePayuTxnId(purpose);
      const receipt = generateReceipt(purpose === 'ao_mart_order' ? 'aomart' : 'prime');

      const udf1 = purpose;
      const udf2 = profileId || '';
      const udf3 = durationYears ? String(durationYears) : '';
      const udf4 = couponCode || '';
      const udf5 = '';

      const baseUrl = resolveSafeBaseUrl(req);
      const callbackUrl = `${baseUrl}/api/payments/payu/callback`;

      const hash = computePayuRequestHash({
        key: creds.merchantKey,
        txnid,
        amount: amountFormatted,
        productinfo,
        firstname: customerName,
        email: customerEmail,
        udf1,
        udf2,
        udf3,
        udf4,
        udf5,
        salt: creds.merchantSalt,
      });

      const now = new Date().toISOString();
      const storedOrder: StoredPayuOrder = {
        txnid,
        receipt,
        purpose,
        amountPaise,
        amountINR,
        amountFormatted,
        currency: 'INR',
        productinfo,
        status: 'created',
        profileId,
        ownerUserId,
        durationYears,
        couponCode,
        discountINR,
        customerName,
        customerEmail,
        customerPhone,
        udf1,
        udf2,
        udf3,
        udf4,
        udf5,
        createdAt: now,
        updatedAt: now,
      };

      const store = ensureStoreLoaded();
      store.orders[txnid] = storedOrder;
      saveStore(store);

      return res.status(200).json({
        provider: 'payumoney',
        mode: creds.mode,
        actionUrl: creds.checkoutUrl,
        txnid,
        receipt,
        amountINR,
        amountPaise,
        currency: 'INR',
        purpose,
        durationYears,
        couponCode,
        discountINR,
        params: {
          key: creds.merchantKey,
          txnid,
          amount: amountFormatted,
          productinfo,
          firstname: customerName,
          email: customerEmail,
          phone: customerPhone,
          surl: callbackUrl,
          furl: callbackUrl,
          udf1,
          udf2,
          udf3,
          udf4,
          udf5,
          hash,
          service_provider: 'payu_paisa',
        },
      });
    } catch (err) {
      console.error('Error creating PayUMoney order:', err);
      return res.status(500).json({
        error: 'Failed to initialize PayUMoney payment order. Please try again.',
      });
    }
  });

  // 3. PayUMoney Hosted Checkout Callback (handles both surl and furl POST form redirects)
  app.post('/api/payments/payu/callback', formBodyParser, (req, res) => {
    const creds = getPayuCredentials();
    if (!creds.configured) {
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      return res.status(503).send(
        buildSafeCallbackHtml({
          ok: false,
          verified: false,
          status: 'invalid',
          txnid: '',
          error: 'PayUMoney gateway is not configured on the server.',
        })
      );
    }

    const payload = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<string, unknown>;
    const outcome = verifyAndSettlePayuPayload(payload, creds);

    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    return res.status(200).send(buildSafeCallbackHtml(outcome));
  });

  // 4. PayUMoney Server-to-Server (S2S) Webhook Verification
  app.post('/api/payments/payu/webhook', formBodyParser, (req, res) => {
    const creds = getPayuCredentials();
    if (!creds.configured) {
      return res.status(503).json({
        error: 'PayUMoney merchant credentials are not configured on the server.',
      });
    }

    const payload = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<string, unknown>;
    const outcome = verifyAndSettlePayuPayload(payload, creds);
    if (!outcome.verified) {
      return res.status(401).json({
        received: false,
        verified: false,
        error: outcome.error || 'Invalid PayUMoney webhook hash.',
      });
    }

    return res.status(200).json({
      received: true,
      verified: true,
      status: outcome.status,
      txnid: outcome.txnid,
    });
  });

  // 5. Authoritative Order Status Check (for client checkout polling & reconciliation)
  app.get('/api/payments/payu/order/:txnid', rateLimiter, (req, res) => {
    const txnid = sanitizePayuField(req.params.txnid, 40);
    if (!txnid) {
      return res.status(400).json({ error: 'Invalid transaction ID.' });
    }

    const store = ensureStoreLoaded();
    const order = store.orders[txnid];
    if (!order) {
      return res.status(404).json({ error: 'Payment transaction was not found.' });
    }

    // Enforce creator ownership binding when the order was created by an authenticated user
    if (order.ownerUserId) {
      const callerUserId = getOptionalBearerUserId(req);
      if (callerUserId !== order.ownerUserId) {
        return res.status(403).json({
          error: 'You are not authorized to inspect this payment transaction.',
        });
      }
    }

    return res.status(200).json({
      verified: order.status === 'paid',
      status: order.status,
      paymentId: order.paymentId,
      amountINR: order.amountINR,
      failureReason: order.failureReason,
      order: toSafeOrderSummary(order),
    });
  });

  // 6. Admin-Only Order Ledger Inspection
  app.get('/api/payments/orders', requireAdminMiddleware, (_req, res) => {
    const store = ensureStoreLoaded();
    const list = Object.values(store.orders)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 200)
      .map(toSafeOrderSummary);
    return res.status(200).json({ provider: 'payumoney', orders: list });
  });
}
