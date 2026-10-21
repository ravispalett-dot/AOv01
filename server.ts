import http from 'http';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';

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

  app.use(express.json());

  // Anti-cache headers to ensure browsers and reverse proxies always fetch fresh updates
  app.use((req, res, next) => {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate, max-age=0');
    res.setHeader('Pragma', 'no-cache');
    res.setHeader('Expires', '0');
    res.setHeader('Surrogate-Control', 'no-store');
    next();
  });

  // Gemini Chat Proxy Endpoint
  app.post('/api/chat', async (req, res) => {
    try {
      const { messages, systemInstruction, model = 'gemini-3.8-flash' } = req.body;

      if (!messages || !Array.isArray(messages)) {
        return res.status(400).json({ error: 'messages array is required' });
      }

      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        // Fallback response if GEMINI_API_KEY is not configured
        return res.json({
          reply:
            "Thank you for reaching out! I received your message on Artistocean. As soon as the platform's API key is connected, live AI-assisted conversation will stream directly.",
        });
      }

      const ai = new GoogleGenAI({ apiKey });

      // Transform messages to Gemini format: { role: 'user' | 'model', parts: [{ text }] }
      const contents = messages.map((m: { role: string; text: string }) => ({
        role: m.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: m.text }],
      }));

      // Call Gemini model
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

  // Mount Vite middleware in development
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const isHmrDisabled = process.env.DISABLE_HMR === 'true';
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: isHmrDisabled ? false : true,
        watch: isHmrDisabled ? null : {},
        allowedHosts: true,
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    // Serve production static assets
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
    });
  }

  server.listen(PORT, HOST, () => {
    console.log(`Artistocean server listening on http://${HOST}:${PORT}`);
  });

  const shutdown = () => {
    server.close(() => {
      process.exit(0);
    });
  };

  process.on('SIGTERM', shutdown);
  process.on('SIGINT', shutdown);
}

startServer();
