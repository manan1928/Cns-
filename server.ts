import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json({ limit: '1mb' }));

function getWebhookConfig() {
  const webhookUrl = (process.env.WHATSAPP_WEBHOOK_URL || '').trim();
  const apiToken = (process.env.WHATSAPP_API_TOKEN || '').trim();
  const groupId = (process.env.WHATSAPP_GROUP_ID || '').trim();
  const groupName = (process.env.WHATSAPP_GROUP_NAME || '').trim();

  let validUrl = false;
  if (webhookUrl) {
    try {
      const parsed = new URL(webhookUrl);
      validUrl = parsed.protocol === 'https:' || parsed.protocol === 'http:';
    } catch {
      validUrl = false;
    }
  }

  return {
    configured: validUrl,
    webhookUrl,
    apiToken,
    groupId,
    groupName,
  };
}

app.get('/api/whatsapp/status', (_req, res) => {
  const config = getWebhookConfig();
  res.json({
    configured: config.configured,
    hasGroupId: Boolean(config.groupId),
    groupName: config.groupName || null,
  });
});

app.post('/api/whatsapp/send', async (req, res) => {
  const config = getWebhookConfig();
  if (!config.configured) {
    res.status(503).json({
      ok: false,
      configured: false,
      error: 'Webhook WhatsApp server belum dikonfigurasi di environment.',
    });
    return;
  }

  const body = req.body as {
    message?: string;
    platNomor?: string;
    jenisWarnaMobil?: string;
    namaWali?: string;
    waktuDipanggil?: string;
    students?: Array<{ namaSiswa: string; kelas: string }>;
  };

  const message = typeof body?.message === 'string' ? body.message.trim() : '';
  if (!message) {
    res.status(400).json({ ok: false, error: 'Pesan tidak boleh kosong.' });
    return;
  }

  try {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    if (config.apiToken) {
      headers.Authorization = config.apiToken;
    }

    const payload = {
      target: config.groupId || undefined,
      groupId: config.groupId || undefined,
      message,
      platNomor: body.platNomor || '',
      jenisWarnaMobil: body.jenisWarnaMobil || '',
      namaWali: body.namaWali || '',
      waktuDipanggil: body.waktuDipanggil || new Date().toISOString(),
      students: Array.isArray(body.students) ? body.students : [],
    };

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8000);

    const upstream = await fetch(config.webhookUrl, {
      method: 'POST',
      headers,
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
    clearTimeout(timeout);

    if (!upstream.ok) {
      const errorText = await upstream.text().catch(() => '');
      res.status(502).json({
        ok: false,
        error: `Gateway WhatsApp merespons status ${upstream.status}${errorText ? `: ${errorText.slice(0, 140)}` : ''}`,
      });
      return;
    }

    res.json({ ok: true, status: upstream.status });
  } catch (err) {
    const messageErr =
      err instanceof Error ? err.message : 'Gagal menghubungi gateway WhatsApp.';
    res.status(502).json({ ok: false, error: messageErr });
  }
});

async function startServer() {
  const port = Number(process.env.PORT) || 3000;
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexHtml = path.join(distDir, 'index.html');
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send('Build belum tersedia.');
      }
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`Server berjalan di http://0.0.0.0:${port}`);
  });
}

startServer();
