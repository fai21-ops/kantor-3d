const defaultSessionId = `kantor-3d-${crypto.randomUUID()}`;

export async function askHermes(content, { sessionId = defaultSessionId, history = [] } = {}) {
  const messages = [
    ...history.filter((message) => message && typeof message.content === 'string'),
    { role: 'user', content }
  ];

  const response = await fetch('/api/agent', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ sessionId, messages })
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.error || `Hermes error ${response.status}`);
  }

  return data.answer;
}

export async function hermesHealth() {
  const response = await fetch('/api/health');
  return response.json().catch(() => ({ ok: false }));
}
