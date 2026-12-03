import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(fileURLToPath(new URL('.', import.meta.url)));
const port = Number(process.env.KANTOR_PORT || 8765);
const host = process.env.KANTOR_HOST || '127.0.0.1';
const hermesUrl = (
  process.env.HERMES_API_URL ||
  `http://127.0.0.1:${process.env.API_SERVER_PORT || 8642}`
).replace(/\/+$/, '');
const hermesApiKey = process.env.API_SERVER_KEY || '';
const maxBodyBytes = 1024 * 1024;

const contentTypes = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8'
};

const server = createServer(async (req, res) => {
  try {
    const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);

    if (req.method === 'GET' && url.pathname === '/api/health') {
      await handleHealth(res);
      return;
    }

    if (req.method === 'POST' && url.pathname === '/api/agent') {
      await handleAgent(req, res);
      return;
    }

    if (req.method !== 'GET' && req.method !== 'HEAD') {
      sendJson(res, 405, { error: 'Method not allowed' });
      return;
    }

    await serveStatic(url.pathname, req.method === 'HEAD', res);
  } catch (error) {
    console.error(error);
    sendJson(res, 500, { error: 'Internal server error' });
  }
});

async function handleHealth(res) {
  let hermes = { status: 'unknown' };
  try {
    const response = await fetch(`${hermesUrl}/health`, { signal: AbortSignal.timeout(3000) });
    hermes = await response.json().catch(() => ({ status: response.ok ? 'ok' : 'error' }));
    if (!response.ok) {
      sendJson(res, 200, { ok: false, hermes, agentConfigured: Boolean(hermesApiKey), hermesUrl });
      return;
    }
  } catch (error) {
    sendJson(res, 200, { ok: false, hermes: { status: 'unreachable' }, agentConfigured: Boolean(hermesApiKey), hermesUrl });
    return;
  }

  sendJson(res, 200, { ok: Boolean(hermesApiKey), hermes, agentConfigured: Boolean(hermesApiKey), hermesUrl });
}

async function handleAgent(req, res) {
  if (!hermesApiKey) {
    sendJson(res, 500, { error: 'API_SERVER_KEY belum dikonfigurasi' });
    return;
  }

  let body;
  try {
    body = await readJsonBody(req);
  } catch (error) {
    sendJson(res, 400, { error: error.message || 'Body JSON tidak valid' });
    return;
  }

  const messages = Array.isArray(body.messages) ? body.messages : [];
  if (!messages.length) {
    sendJson(res, 400, { error: 'messages wajib diisi' });
    return;
  }

  const sessionId = String(body.sessionId || 'kantor-3d-web').slice(0, 256);
  const hermesMessages = [
    {
      role: 'system',
      content:
        'Kamu agen Kantor 3D. Jawab bahasa Indonesia. Bantu sesuai workflow 7 tahap: Brief → Riset → Rencana → Desain → Ngoding → Uji / QA → Rilis. Satu tugas satu penanggung jawab, selesai harus bisa dicek, tidak rilis tanpa uji dan checklist.'
    },
    ...messages
      .filter((message) => message && typeof message.content === 'string')
      .slice(-30)
      .map((message) => ({
        role: ['system', 'user', 'assistant'].includes(message.role) ? message.role : 'user',
        content: message.content
      }))
  ];

  let hermesResponse;
  try {
    hermesResponse = await fetch(`${hermesUrl}/v1/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${hermesApiKey}`,
        'X-Hermes-Session-Id': sessionId
      },
      body: JSON.stringify({
        model: 'hermes-agent',
        messages: hermesMessages,
        stream: false
      }),
      signal: AbortSignal.timeout(120000)
    });
  } catch (error) {
    sendJson(res, 502, { error: 'Hermes API Server tidak bisa dihubungi', detail: String(error.message || error) });
    return;
  }

  const raw = await hermesResponse.text();
  let data;
  try {
    data = raw ? JSON.parse(raw) : {};
  } catch {
    data = { raw };
  }

  if (!hermesResponse.ok) {
    sendJson(res, 502, { error: 'Hermes mengembalikan error', status: hermesResponse.status, detail: data });
    return;
  }

  const answer = data?.choices?.[0]?.message?.content ?? data?.output ?? data?.raw ?? '';
  sendJson(res, 200, { answer, sessionId, raw: data });
}

async function readJsonBody(req) {
  let size = 0;
  const chunks = [];
  for await (const chunk of req) {
    size += chunk.length;
    if (size > maxBodyBytes) throw new Error('Body terlalu besar');
    chunks.push(chunk);
  }
  const text = Buffer.concat(chunks).toString('utf8');
  if (!text.trim()) return {};
  return JSON.parse(text);
}

async function serveStatic(pathname, headOnly, res) {
  let decoded;
  try {
    decoded = decodeURIComponent(pathname);
  } catch {
    sendJson(res, 400, { error: 'Path tidak valid' });
    return;
  }

  const relativePath = decoded === '/' ? '/index.html' : decoded;
  const filePath = resolve(root, `.${relativePath}`);
  const insideRoot = filePath === root || filePath.startsWith(root + sep);
  const hidden = relativePath.split(/[\\/]+/).some((part) => part.startsWith('.'));

  if (!insideRoot || hidden) {
    sendJson(res, 403, { error: 'Forbidden' });
    return;
  }

  try {
    const info = await stat(filePath);
    if (!info.isFile()) throw new Error('Not a file');
    res.writeHead(200, {
      'Content-Type': contentTypes[extname(filePath).toLowerCase()] || 'application/octet-stream',
      'Content-Length': info.size,
      'Cache-Control': 'no-cache'
    });
    if (headOnly) {
      res.end();
      return;
    }
    createReadStream(filePath).pipe(res);
  } catch {
    sendJson(res, 404, { error: 'Not found' });
  }
}

function sendJson(res, status, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(body)
  });
  res.end(body);
}

server.listen(port, host, () => {
  console.log(`Kantor 3D: http://${host}:${port}`);
  console.log(`Hermes API Server: ${hermesUrl}`);
  if (!hermesApiKey) console.warn('API_SERVER_KEY belum ditemukan; panel Hermes tidak akan bekerja.');
});
