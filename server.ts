import http from 'http';
import fs from 'fs';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { attachDirectChatServer } from './server/directChatService.ts';
import {
  applyArtopediaHtmlSeoForRequest,
  attachArtopediaCmsServer,
} from './server/artopediaCmsService.ts';
import { attachAoAnalyticsServer } from './server/aoAnalyticsService.ts';
import { attachAoQaServer } from './server/aoQaService.ts';
import { attachMediaPreviewServer } from './server/mediaPreviewService.ts';
import { attachAoAuthServer, requirePlatformAdmin } from './server/aoAuthService.ts';
import { attachPayuPaymentServer } from './server/payuPaymentService.ts';
import { attachAoSocialStoreServer } from './server/aoSocialStoreService.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const server = http.createServer(app);

  const args = process.argv.slice(2);
  let portArg = 3000;
  let hostArg = '0.0.0.0';
  let hasPortArg = false;
  let hasHostArg = false;
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--port' && args[i + 1]) {
      const parsed = parseInt(args[i + 1], 10);
      if (Number.isFinite(parsed) && parsed > 0) {
        portArg = parsed;
        hasPortArg = true;
      }
      i++;
    } else if (args[i].startsWith('--port=')) {
      const parsed = parseInt(args[i].split('=')[1], 10);
      if (Number.isFinite(parsed) && parsed > 0) {
        portArg = parsed;
        hasPortArg = true;
      }
    } else if (args[i] === '--host' && args[i + 1]) {
      hostArg = args[i + 1];
      hasHostArg = true;
      i++;
    } else if (args[i].startsWith('--host=')) {
      hostArg = args[i].split('=')[1];
      hasHostArg = true;
    }
  }

  const envPort = Number(process.env.PORT);
  const nginxPort = Number(process.env.NGINX_PORT);
  const safeEnvPort =
    Number.isFinite(envPort) && envPort > 0 && envPort !== nginxPort ? envPort : 0;
  const PORT = hasPortArg
    ? portArg
    : safeEnvPort || Number(process.env.DEFAULT_APP_PORT) || 3000;
  const HOST = hasHostArg ? hostArg : process.env.HOST || '0.0.0.0';

  app.use(express.json({ limit: '4mb' }));

  // Baseline security & cache-control headers (no-store on APIs & dynamic HTML; cache static media/fonts/hashed assets in production)
  const isProd = process.env.NODE_ENV === 'production' || process.env.npm_lifecycle_event === 'start';
  app.use((req, res, next) => {
    const p = req.path || '/';
    if (isProd && p.startsWith('/assets/')) {
      res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    } else if (isProd && (p.startsWith('/fonts/') || p.startsWith('/seals/'))) {
      res.setHeader('Cache-Control', 'public, max-age=86400');
    } else {
      res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate, max-age=0');
      res.setHeader('Pragma', 'no-cache');
      res.setHeader('Expires', '0');
      res.setHeader('Surrogate-Control', 'no-store');
    }
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    next();
  });

  // In-memory sliding-window rate limiter for AI proxy & admin auth endpoints
  const rateLimitBuckets = new Map<string, number[]>();
  const createRateLimiter =
    (bucketPrefix: string, maxRequests: number, windowMs: number) =>
    (req: express.Request, res: express.Response, next: express.NextFunction) => {
      const forwarded = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim();
      const clientKey = `${bucketPrefix}:${forwarded || req.ip || 'unknown'}`;
      const now = Date.now();
      const recent = (rateLimitBuckets.get(clientKey) || []).filter((ts) => now - ts < windowMs);
      if (recent.length >= maxRequests) {
        res.setHeader('Retry-After', String(Math.ceil(windowMs / 1000)));
        return res.status(429).json({
          error: 'Too many requests. Please wait a moment before trying again.',
        });
      }
      recent.push(now);
      rateLimitBuckets.set(clientKey, recent);
      if (rateLimitBuckets.size > 2000) {
        for (const [k, list] of rateLimitBuckets.entries()) {
          if (list.every((ts) => now - ts >= windowMs)) {
            rateLimitBuckets.delete(k);
          }
        }
      }
      next();
    };

  const aiRateLimiter = createRateLimiter('ai', 20, 60_000);
  const authRateLimiter = createRateLimiter('auth', 25, 60_000);
  app.use('/api/admin/artopedia/auth/login', authRateLimiter);
  app.use('/api/admin/artopedia/auth/bootstrap', authRateLimiter);
  app.use('/api/admin/analytics/auth/login', authRateLimiter);
  app.use('/api/admin/analytics/auth/bootstrap', authRateLimiter);
  app.use('/api/admin/auth/login', authRateLimiter);
  app.use('/api/admin/auth/bootstrap', authRateLimiter);
  app.use('/api/auth/login', authRateLimiter);
  app.use('/api/auth/register', authRateLimiter);
  app.use('/api/auth/password-reset/request', authRateLimiter);
  app.use('/api/auth/password-reset/confirm', authRateLimiter);

  // Authoritative Platform User & Administrator Authentication + RBAC
  attachAoAuthServer(app);

  // Authoritative User-to-User Direct Chat (REST + WebSockets + Prime Subscription Gate)
  attachDirectChatServer(app, server);

  // Authoritative Artopedia Encyclopedia CMS (REST + Backend RBAC + Editorial Workflow + Media)
  attachArtopediaCmsServer(app);

  // Authoritative AO Global Application Analytics & Business Intelligence System
  attachAoAnalyticsServer(app);

  const paymentRateLimiter = createRateLimiter('payments', 30, 60_000);

  // Persistent QA Audit & Issue Register (Strictly Admin-Authorized)
  attachAoQaServer(app, requirePlatformAdmin);

  // Authoritative PayUMoney Payment Gateway (Order creation, SHA-512 verification, Callback & Webhook)
  attachPayuPaymentServer(app, {
    requireAdminMiddleware: requirePlatformAdmin,
    rateLimiter: paymentRateLimiter,
  });

  // Centralized Social Directory & Community Store (cross-browser/cross-device sync + SSE)
  const socialWriteRateLimiter = createRateLimiter('social-write', 60, 60_000);
  attachAoSocialStoreServer(app, {
    requireAdminMiddleware: requirePlatformAdmin,
    rateLimiter: socialWriteRateLimiter,
  });

  const ALLOWED_GEMINI_MODELS = new Set(['gemini-3.8-flash', 'gemini-2.5-flash']);

  // Gemini Chat Proxy Endpoint
  app.post('/api/chat', aiRateLimiter, async (req, res) => {
    try {
      const { messages, systemInstruction, model = 'gemini-3.8-flash' } = req.body || {};

      if (!messages || !Array.isArray(messages) || messages.length === 0) {
        return res.status(400).json({ error: 'messages array is required' });
      }
      if (messages.length > 40) {
        return res.status(400).json({ error: 'messages array exceeds maximum length of 40.' });
      }

      const safeModel =
        typeof model === 'string' && ALLOWED_GEMINI_MODELS.has(model) ? model : 'gemini-3.8-flash';
      const safeSystemInstruction =
        typeof systemInstruction === 'string' ? systemInstruction.slice(0, 2000) : undefined;

      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        return res.json({
          reply:
            "Thank you for reaching out! I received your message on Artistocean. As soon as the platform's API key is connected, live AI-assisted conversation will stream directly.",
        });
      }

      const { GoogleGenAI } = await import('@google/genai');
      const ai = new GoogleGenAI({ apiKey });

      const contents = messages.map((m: { role?: string; text?: unknown }) => ({
        role: m?.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: typeof m?.text === 'string' ? m.text.slice(0, 4000) : '' }],
      }));

      const response = await ai.models.generateContent({
        model: safeModel,
        contents,
        config: {
          systemInstruction: safeSystemInstruction,
        },
      });

      const replyText = response.text || 'Message received.';
      return res.json({ reply: replyText });
    } catch (error: any) {
      console.error('Error generating chat response:', error);
      return res.status(500).json({
        error: 'Failed to generate chat response. Please try again later.',
      });
    }
  });

  // Gemini AI Band Description Generator Endpoint (gemini-3.8-flash)
  app.post('/api/generate-band-bio', aiRateLimiter, async (req, res) => {
    try {
      const {
        bandName,
        bandType,
        primaryGenre,
        subgenre,
        languagesPerformed,
        musicStyles,
        yearEstablished,
        city,
        state,
        currentIntro,
      } = req.body || {};

      const clip = (val: unknown, max = 140) =>
        typeof val === 'string' ? val.trim().slice(0, max) : '';
      const safeBandName = clip(bandName, 120);
      const safeBandType = clip(bandType, 60);
      const safePrimaryGenre = clip(primaryGenre, 80);
      const safeSubgenre = clip(subgenre, 80);
      const safeYear = clip(yearEstablished, 16);
      const safeCity = clip(city, 80);
      const safeState = clip(state, 80);
      const safeIntro = clip(currentIntro, 600);
      const safeLanguages = Array.isArray(languagesPerformed)
        ? languagesPerformed.slice(0, 12).map((x) => clip(x, 40)).filter(Boolean).join(', ')
        : clip(languagesPerformed, 200);
      const safeStyles = Array.isArray(musicStyles)
        ? musicStyles.slice(0, 15).map((x) => clip(x, 60)).filter(Boolean).join(', ')
        : clip(musicStyles, 240);

      const prompt = `Write an authentic, compelling, professional band press biography and creative story for the music group:
Band/Ensemble Name: ${safeBandName || 'The Deccan Resonance Collective'}
Band Type: ${safeBandType || 'Band'}
Primary Genre: ${safePrimaryGenre || 'Progressive Fusion'}
Subgenre: ${safeSubgenre || 'Carnatic Contemporary Rock'}
Languages: ${safeLanguages || 'Kannada, Hindi, English'}
Music Styles & Specialties: ${safeStyles || 'Acoustic instrumentation, progressive rhythm, vocal harmonies'}
Year Established: ${safeYear || '2021'}
Origin / Location: ${safeCity || 'Bengaluru'}, ${safeState || 'Karnataka'}, India
Current notes: ${safeIntro || 'Passionate collective pushing musical frontiers'}

Requirements:
- Target length: Minimum 300 to 450 words.
- Tone: Prestigious, vibrant, evocative, and professional (suitable for festival curators, concert programmers, and cultural patrons).
- Structure:
  1. Origin, artistic roots, and foundational sonic identity.
  2. Signature instrumentation, multilingual synergy, and collaborative ethos.
  3. Live stage impact, audience connection, and cultural mission across India and global music spaces.
- Plain text paragraphs separated by double newlines. Do NOT include markdown headers or bullet points.`;

      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        // Fallback rich crafted 300+ word biography if API key is not yet set
        const bioFallback = `${safeBandName || 'The Deccan Resonance Collective'} is a vanguard ${safeBandType || 'musical ensemble'} founded in ${safeYear || '2021'} in the cultural heartland of ${safeCity || 'Bengaluru'}, ${safeState || 'Karnataka'}. Bridging heritage traditions with contemporary exploratory soundscapes, the group has carved a distinctive identity rooted in ${safePrimaryGenre || 'Progressive Fusion'}${safeSubgenre ? ` and ${safeSubgenre}` : ''}. Their sonic architecture draws deeply upon rich rhythmic complexities, melodic ragas, and dynamic acoustic arrangements that resonate across diverse audiences and generational sensibilities.\n\nPerforming across ${safeLanguages || 'multiple languages including Kannada, Hindi, and English'}, the ensemble treats multilingual expression as a bridge of unity. Their musicality interweaves traditional acoustic timbres with electrifying modern arrangements, crafting an immersive sonic journey where classical discipline meets unrestrained improvisational vigor. Each performance reflects a meticulous dedication to nuance—from intimate unplugged acoustic moments to thunderous, full-spectrum climaxes that electrify live festival grounds and historic amphitheaters alike.\n\nBeyond technical virtuosity, ${safeBandName || 'the collective'} is driven by a profound cultural purpose: to create enduring musical art that honors its regional roots while engaging in fearless dialogue with contemporary global music. Through their platform on Artistocean, the band collaborates closely with classical soloists, percussion virtuosos, and contemporary instrumentalists, forging a dynamic community of Art Explorers and patrons. Whether headlining packed auditorium concerts or holding intimate acoustic courtyard sessions, ${safeBandName || 'they'} continue to push the horizon of live performance and recorded sound.`;
        return res.json({ bio: bioFallback });
      }

      const { GoogleGenAI } = await import('@google/genai');
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });

      const response = await ai.models.generateContent({
        model: 'gemini-3.8-flash',
        contents: prompt,
        config: {
          systemInstruction:
            'You are an acclaimed music journalist, artistic director, and band biographer. Write comprehensive, vivid prose exceeding 300 words without markdown headers or bullets.',
        },
      });

      const generatedBio = response.text?.trim() || '';
      return res.json({ bio: generatedBio });
    } catch (error: any) {
      console.error('Error generating band bio:', error);
      return res.status(500).json({
        error: 'Failed to generate band biography. Please try again later.',
      });
    }
  });

  // Gemini AI Professional Autobiography Generator Endpoint (Full & Single-Chapter Regeneration)
  app.post('/api/generate-autobiography', aiRateLimiter, async (req, res) => {
    try {
      const {
        mode = 'full',
        writingStyle = 'Professional Biography',
        artistName = '',
        discipline = '',
        sections = {},
        chapterTarget = null,
      } = req.body || {};

      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        return res.json({ fallback: true, chapters: [] });
      }

      const sanitizedPayload = JSON.stringify(sections).slice(0, 14000);
      const { GoogleGenAI } = await import('@google/genai');
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });

      const systemInstruction = `You are a master editorial biographer for ArtistOcean, a prestigious cultural monograph platform.
STRICT FACTUAL RULES:
1. Preserve every name, date, place, institution, work title, and factual detail accurately from the user's submitted questionnaire.
2. NEVER invent achievements, degrees, qualifications, relationships, dates, awards, or historical events not provided by the user.
3. NEVER assume missing details. If a life stage has little or no submitted information, explicitly mention in "insufficientInfoNote" what the user can add, and keep prose grounded strictly in provided facts.
4. Write in polished, dignified, publication-grade editorial prose matching the requested writing style (${String(writingStyle).slice(0, 60)}).
5. Avoid repetitive sentence structures, cliches, and markdown headings inside paragraph text.
6. Return ONLY valid JSON with no markdown code fences.`;

      const prompt =
        mode === 'chapter' && chapterTarget
          ? `Regenerate ONE biography chapter in the writing style "${String(writingStyle).slice(0, 60)}" for ${String(artistName).slice(0, 120)} (${String(discipline).slice(0, 80)}).
Target chapter metadata: ${JSON.stringify(chapterTarget).slice(0, 1500)}
User questionnaire facts (JSON):
${sanitizedPayload}

Return strictly valid JSON of the shape:
{"chapter": {"title": "string", "ageRange": "string", "content": "multi-paragraph narrative separated by double newlines", "quote": "optional short authentic pull-quote from user answers or empty string", "insufficientInfoNote": "optional brief note if source facts were sparse, else empty string"}}`
          : `Compose a chronological digital biography in the writing style "${String(writingStyle).slice(0, 60)}" for ${String(artistName).slice(0, 120)} (${String(discipline).slice(0, 80)}).
Create ${writingStyle === 'Short Public Biography' ? '2 to 3 concise' : '4 to 6 rich chronological'} chapters covering ONLY the life stages supported by the user's questionnaire answers below.

User questionnaire facts (JSON):
${sanitizedPayload}

Return strictly valid JSON of the shape:
{"headline": "refined 1-line editorial subtitle", "chapters": [{"title": "string", "ageRange": "string", "content": "multi-paragraph narrative separated by double newlines", "quote": "optional short pull-quote drawn from user words or empty string", "insufficientInfoNote": "optional brief note if facts were sparse, else empty string"}]}`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.8-flash',
        contents: prompt,
        config: {
          systemInstruction,
          responseMimeType: 'application/json',
        },
      });

      const rawText = (response.text || '').trim();
      const cleaned = rawText
        .replace(/^```json\s*/i, '')
        .replace(/^```\s*/i, '')
        .replace(/```$/i, '')
        .trim();
      const parsed = JSON.parse(cleaned);
      return res.json({ fallback: false, ...parsed });
    } catch (error: any) {
      console.error('Error generating autobiography:', error);
      return res.json({ fallback: true, chapters: [] });
    }
  });

  // Public Liveness Health Check (Zero internal filesystem/integration disclosure)
  app.get('/api/health', (_req, res) => {
    return res.status(200).json({
      status: 'ok',
      service: 'artistocean-web',
      timestamp: new Date().toISOString(),
    });
  });

  // Detailed Readiness & Store Diagnostics (Strictly Authorized Administrators Only)
  app.get('/api/admin/health', requirePlatformAdmin, (_req, res) => {
    const dataDir = path.resolve(process.cwd(), '.ao-runtime-data');
    return res.status(200).json({
      status: 'ok',
      service: 'artistocean-web',
      environment: process.env.NODE_ENV || 'development',
      uptimeSeconds: Math.round(process.uptime()),
      timestamp: new Date().toISOString(),
      stores: {
        dataDirExists: fs.existsSync(dataDir),
        authStorePresent: fs.existsSync(path.join(dataDir, 'ao-auth-store.json')),
        qaStorePresent: fs.existsSync(path.join(dataDir, 'ao-qa-store.json')),
        analyticsStorePresent: fs.existsSync(path.join(dataDir, 'ao-analytics-store.json')),
        artopediaCmsStorePresent: fs.existsSync(path.join(dataDir, 'artopedia-cms-store.json')),
        directChatStorePresent: fs.existsSync(path.join(dataDir, 'direct-chat-store.json')),
        payuOrdersStorePresent: fs.existsSync(path.join(dataDir, 'payu-orders-store.json')),
        socialStorePresent: fs.existsSync(path.join(dataDir, 'ao-social-store.json')),
      },
      integrations: {
        geminiApiConfigured: Boolean(process.env.GEMINI_API_KEY),
        externalDatabaseConfigured: Boolean(process.env.DATABASE_URL),
        paymentGatewayConfigured: Boolean(
          process.env.PAYU_MERCHANT_KEY && process.env.PAYU_MERCHANT_SALT
        ),
        paymentGatewayProvider: 'payumoney',
        payuMode:
          (process.env.PAYU_MODE || 'test').trim().toLowerCase() === 'live' ? 'live' : 'test',
        smsOtpProviderConfigured: true,
        smsOtpProvider: 'firebase-phone-auth',
      },
    });
  });

  attachMediaPreviewServer(app);

  // Ensure unmatched /api/* routes return JSON 404 rather than falling through to SPA index.html
  app.all('/api/*', (_req, res) => {
    return res.status(404).json({ error: 'API endpoint not found.' });
  });

  let viteInstance: { close: () => Promise<void> } | null = null;

  // Mount Vite middleware in development (serve built dist in production or npm start)
  if (process.env.NODE_ENV !== 'production' && process.env.npm_lifecycle_event !== 'start') {
    const isHmrDisabled = process.env.DISABLE_HMR === 'true';
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: isHmrDisabled ? false : { server },
        watch: isHmrDisabled ? null : {},
        allowedHosts: true,
      },
      appType: 'spa',
    });
    viteInstance = vite;

    app.use(async (req, res, next) => {
      try {
        const reqPath = req.path || '/';
        const isHtmlNav =
          req.method === 'GET' &&
          !reqPath.startsWith('/api/') &&
          !reqPath.startsWith('/@') &&
          !reqPath.startsWith('/src/') &&
          !reqPath.startsWith('/node_modules/') &&
          !reqPath.startsWith('/assets/') &&
          !path.extname(reqPath) &&
          (req.headers.accept?.includes('text/html') ||
            reqPath === '/art-encyclopedia' ||
            reqPath.startsWith('/art-encyclopedia/') ||
            reqPath === '/artopedia' ||
            reqPath.startsWith('/artopedia/') ||
            reqPath.startsWith('/admin'));

        if (isHtmlNav) {
          const indexPath = path.resolve(__dirname, 'index.html');
          const rawTemplate = fs.readFileSync(indexPath, 'utf8');
          const viteHtml = await vite.transformIndexHtml(req.originalUrl, rawTemplate);
          const seoHtml = applyArtopediaHtmlSeoForRequest(viteHtml, req, res);
          res.status(200).setHeader('Content-Type', 'text/html; charset=utf-8');
          return res.send(seoHtml);
        }

        return vite.middlewares(req, res, next);
      } catch (err) {
        next(err);
      }
    });
  } else {
    // Serve production static assets
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.get('*', (req, res) => {
      const distIndex = path.resolve(__dirname, 'dist', 'index.html');
      try {
        const rawHtml = fs.readFileSync(distIndex, 'utf8');
        const seoHtml = applyArtopediaHtmlSeoForRequest(rawHtml, req, res);
        return res.status(200).setHeader('Content-Type', 'text/html; charset=utf-8').send(seoHtml);
      } catch {
        return res.sendFile(distIndex);
      }
    });
  }

  server.on('error', (err: NodeJS.ErrnoException) => {
    console.error('Server listen error:', err);
    process.exit(1);
  });

  await new Promise<void>((resolve) => {
    server.listen(PORT, HOST, () => {
      console.log(`Artistocean server listening on http://${HOST}:${PORT}`);
      resolve();
    });
  });

  let shuttingDown = false;
  const shutdown = () => {
    if (shuttingDown) return;
    shuttingDown = true;
    const forceExit = setTimeout(() => process.exit(0), 1500);
    forceExit.unref();
    Promise.resolve(viteInstance?.close())
      .catch(() => {})
      .finally(() => {
        if (typeof (server as any).closeAllConnections === 'function') {
          (server as any).closeAllConnections();
        }
        server.close(() => {
          process.exit(0);
        });
      });
  };

  process.on('SIGTERM', shutdown);
  process.on('SIGINT', shutdown);
}

startServer().catch((err) => {
  console.error('Failed to start Artistocean server:', err);
  process.exit(1);
});
