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

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const server = http.createServer(app);

  const args = process.argv.slice(2);
  let portArg = 3000;
  let hostArg = '0.0.0.0';
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--port' && args[i + 1]) {
      portArg = parseInt(args[i + 1], 10);
      i++;
    } else if (args[i].startsWith('--port=')) {
      portArg = parseInt(args[i].split('=')[1], 10);
    } else if (args[i] === '--host' && args[i + 1]) {
      hostArg = args[i + 1];
      i++;
    } else if (args[i].startsWith('--host=')) {
      hostArg = args[i].split('=')[1];
    }
  }

  const PORT = Number(process.env.PORT) || portArg || 3000;
  const HOST = process.env.HOST || hostArg || '0.0.0.0';

  // Bind port immediately so reverse proxy & control plane never hit ECONNREFUSED
  server.listen(PORT, HOST, () => {
    console.log(`Artistocean server listening on http://${HOST}:${PORT}`);
  });

  app.use(express.json({ limit: '4mb' }));

  // Anti-cache headers to ensure browsers and reverse proxies always fetch fresh updates
  app.use((req, res, next) => {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate, max-age=0');
    res.setHeader('Pragma', 'no-cache');
    res.setHeader('Expires', '0');
    res.setHeader('Surrogate-Control', 'no-store');
    next();
  });

  // Authoritative User-to-User Direct Chat (REST + WebSockets + Prime Subscription Gate)
  attachDirectChatServer(app, server);

  // Authoritative Artopedia Encyclopedia CMS (REST + Backend RBAC + Editorial Workflow + Media)
  attachArtopediaCmsServer(app);

  // Authoritative AO Global Application Analytics & Business Intelligence System
  attachAoAnalyticsServer(app);

  // Gemini Chat Proxy Endpoint
  app.post('/api/chat', async (req, res) => {
    try {
      const { messages, systemInstruction, model = 'gemini-3.8-flash' } = req.body;

      if (!messages || !Array.isArray(messages)) {
        return res.status(400).json({ error: 'messages array is required' });
      }

      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        return res.json({
          reply:
            "Thank you for reaching out! I received your message on Artistocean. As soon as the platform's API key is connected, live AI-assisted conversation will stream directly.",
        });
      }

      const { GoogleGenAI } = await import('@google/genai');
      const ai = new GoogleGenAI({ apiKey });

      const contents = messages.map((m: { role: string; text: string }) => ({
        role: m.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: m.text }],
      }));

      const response = await ai.models.generateContent({
        model: model || 'gemini-3.8-flash',
        contents,
        config: {
          systemInstruction: systemInstruction || undefined,
        },
      });

      const replyText = response.text || 'Message received.';
      return res.json({ reply: replyText });
    } catch (error: any) {
      console.error('Error generating chat response:', error);
      return res.status(500).json({
        error: 'Failed to generate chat response',
        details: error?.message || String(error),
      });
    }
  });

  // Gemini AI Band Description Generator Endpoint (gemini-3.8-flash)
  app.post('/api/generate-band-bio', async (req, res) => {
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
      } = req.body;

      const prompt = `Write an authentic, compelling, professional band press biography and creative story for the music group:
Band/Ensemble Name: ${bandName || 'The Deccan Resonance Collective'}
Band Type: ${bandType || 'Band'}
Primary Genre: ${primaryGenre || 'Progressive Fusion'}
Subgenre: ${subgenre || 'Carnatic Contemporary Rock'}
Languages: ${Array.isArray(languagesPerformed) ? languagesPerformed.join(', ') : languagesPerformed || 'Kannada, Hindi, English'}
Music Styles & Specialties: ${Array.isArray(musicStyles) ? musicStyles.join(', ') : musicStyles || 'Acoustic instrumentation, progressive rhythm, vocal harmonies'}
Year Established: ${yearEstablished || '2021'}
Origin / Location: ${city || 'Bengaluru'}, ${state || 'Karnataka'}, India
Current notes: ${currentIntro || 'Passionate collective pushing musical frontiers'}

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
        const bioFallback = `${bandName || 'The Deccan Resonance Collective'} is a vanguard ${bandType || 'musical ensemble'} founded in ${yearEstablished || '2021'} in the cultural heartland of ${city || 'Bengaluru'}, ${state || 'Karnataka'}. Bridging heritage traditions with contemporary exploratory soundscapes, the group has carved a distinctive identity rooted in ${primaryGenre || 'Progressive Fusion'}${subgenre ? ` and ${subgenre}` : ''}. Their sonic architecture draws deeply upon rich rhythmic complexities, melodic ragas, and dynamic acoustic arrangements that resonate across diverse audiences and generational sensibilities.\n\nPerforming across ${Array.isArray(languagesPerformed) ? languagesPerformed.join(', ') : languagesPerformed || 'multiple languages including Kannada, Hindi, and English'}, the ensemble treats multilingual expression as a bridge of unity. Their musicality interweaves traditional acoustic timbres with electrifying modern arrangements, crafting an immersive sonic journey where classical discipline meets unrestrained improvisational vigor. Each performance reflects a meticulous dedication to nuance—from intimate unplugged acoustic moments to thunderous, full-spectrum climaxes that electrify live festival grounds and historic amphitheaters alike.\n\nBeyond technical virtuosity, ${bandName || 'the collective'} is driven by a profound cultural purpose: to create enduring musical art that honors its regional roots while engaging in fearless dialogue with contemporary global music. Through their platform on Artistocean, the band collaborates closely with classical soloists, percussion virtuosos, and contemporary instrumentalists, forging a dynamic community of Art Explorers and patrons. Whether headlining packed auditorium concerts or holding intimate acoustic courtyard sessions, ${bandName || 'they'} continue to push the horizon of live performance and recorded sound.`;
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
        error: 'Failed to generate band biography',
        details: error?.message || String(error),
      });
    }
  });

  // Mount Vite middleware in development (serve built dist in production or npm start)
  if (process.env.NODE_ENV !== 'production' && process.env.npm_lifecycle_event !== 'start') {
    const isHmrDisabled = process.env.DISABLE_HMR === 'true';
    const vitePromise = import('vite').then(({ createServer: createViteServer }) =>
      createViteServer({
        server: {
          middlewareMode: true,
          hmr: isHmrDisabled ? false : true,
          watch: isHmrDisabled ? null : {},
          allowedHosts: true,
        },
        appType: 'spa',
      })
    );

    app.use(async (req, res, next) => {
      try {
        const vite = await vitePromise;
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

  const shutdown = () => {
    server.close(() => {
      process.exit(0);
    });
  };

  process.on('SIGTERM', shutdown);
  process.on('SIGINT', shutdown);
}

startServer();
