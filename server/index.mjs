import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DIST_DIR = path.resolve(__dirname, '../dist');
const PORT = Number(process.env.FLOWWORKS_PORT || process.env.PORT || 3001);

function getProvider() {
  if (process.env.OPENAI_API_KEY) return 'openai';
  if (process.env.ANTHROPIC_API_KEY) return 'anthropic';
  if (process.env.GEMINI_API_KEY) return 'gemini';
  return null;
}

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
};

function sendJson(res, status, data) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  });
  res.end(JSON.stringify(data));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
      if (raw.length > 100_000) {
        reject(new Error('Payload too large'));
      }
    });
    req.on('end', () => {
      try {
        resolve(raw ? JSON.parse(raw) : {});
      } catch {
        reject(new Error('Invalid JSON'));
      }
    });
    req.on('error', reject);
  });
}

/**
 * Editorial fallback when no external AI key is configured.
 * Produces thoughtful, structured suggestions that remain visibly unconfirmed.
 */
function editorialFallback(job, payload = {}) {
  const rough = String(payload.roughDescription || payload.title || 'this aspiration').trim();
  const cleanTopic = rough
    .replace(/^i want to\s+/i, '')
    .replace(/^i['’]?d like to\s+/i, '')
    .replace(/\.$/, '')
    .trim();

  if (job === 'interpret') {
    return {
      source: 'editorial-guide',
      job,
      note: 'Editorial guide active (no AI key configured on server). All options remain unconfirmed until you choose.',
      interpretations: [
        {
          id: 'interp-outcome',
          label: 'Reach a tangible milestone',
          summary: `Turn "${cleanTopic}" into one concrete, finished artifact or visible result you can point to.`,
          suggestedStatement: `Complete one well-scoped milestone for ${cleanTopic} that I can share or verify.`,
          mode: 'concrete',
        },
        {
          id: 'interp-practice',
          label: 'Build a steady personal practice',
          summary: `Focus on showing up regularly for ${cleanTopic} without tying your worth to a single performance.`,
          suggestedStatement: `Maintain a sustainable weekly practice around ${cleanTopic} that genuinely restores my energy.`,
          mode: 'concrete',
        },
        {
          id: 'interp-explore',
          label: 'Keep it intentionally exploratory',
          summary: `Treat ${cleanTopic} as a low-pressure experiment to discover what actually fits before committing.`,
          suggestedStatement: `Explore ${cleanTopic} through three small experiments to learn whether I want to go deeper.`,
          mode: 'exploratory',
        },
      ],
    };
  }

  if (job === 'clarify') {
    const unresolved = Array.isArray(payload.unresolved) ? payload.unresolved : [];
    let question = `If "${cleanTopic}" went well over the next few months, what would feel noticeably different in an ordinary week?`;
    let focusField = 'outcome';

    if (unresolved.includes('timeframe')) {
      question = 'Does this belong to a short 6-week experiment, a seasonal chapter (3 months), or an open-ended practice across the year?';
      focusField = 'timeframe';
    } else if (unresolved.includes('signals')) {
      question = 'What is one small, observable sign—not a perfectionist benchmark—that would tell you this is genuinely working?';
      focusField = 'signals';
    } else if (unresolved.includes('constraints')) {
      question = 'What else in your week competes for the same time or energy, and what are you unwilling to sacrifice for this?';
      focusField = 'constraints';
    }

    return {
      source: 'editorial-guide',
      job,
      focusField,
      question,
      prompts: [
        'Describe a concrete moment where you would notice the change.',
        'Name one thing this goal explicitly does NOT need to become.',
      ],
    };
  }

  if (job === 'suggest_wording') {
    const mode = payload.isExploratory ? 'exploratory' : 'concrete';
    const horizon = payload.horizon || 'This quarter (3 months)';
    const suggestedStatement = payload.isExploratory
      ? `Run a gentle, time-boxed exploration of ${cleanTopic} across ${horizon.toLowerCase()}, noticing what sparks energy before setting a fixed target.`
      : `Make steady, visible progress on ${cleanTopic} over ${horizon.toLowerCase()}, protected by a realistic rhythm that respects my current constraints.`;

    return {
      source: 'editorial-guide',
      job,
      confirmed: false,
      suggestedStatement,
      suggestedHorizon: horizon,
      recommendedApproach: payload.isExploratory ? 'flexible' : 'anchored',
      rationale: payload.isExploratory
        ? 'An exploratory goal works best with a flexible menu of next moves and a light review point.'
        : 'An anchored weekly rhythm protects momentum without turning the goal into a rigid schedule.',
      mode,
    };
  }

  if (job === 'surface_connections') {
    const patterns = Array.isArray(payload.patterns) ? payload.patterns : [];
    const approach = payload.approach || 'anchored';
    const connections = patterns.slice(0, 3).map((p) => ({
      patternId: p.id,
      patternTitle: p.title,
      observation:
        approach === 'structured'
          ? `"${p.title}" may interact strongly with a structured schedule—check whether checkpoints feel supportive or confining.`
          : approach === 'flexible'
            ? `"${p.title}" may shape how easily you return to this goal between bursts—consider a gentle cue to restart.`
            : `"${p.title}" can inform how you protect your weekly anchor without over-committing.`,
      confirmed: false,
    }));

    return {
      source: 'editorial-guide',
      job,
      connections,
      conflictHint:
        payload.constraintsCount > 0
          ? 'You noted real constraints on time or energy—double-check that your first experiment fits inside an ordinary, imperfect week.'
          : 'Consider naming at least one boundary or constraint so this goal does not quietly expand.',
    };
  }

  return { source: 'editorial-guide', job, error: 'Unsupported job' };
}

async function callExternalAI(provider, job, payload) {
  const systemPrompt = `You are a bounded editorial assistant inside Flowworks, a calm personal goal-design studio.
Rules:
- Never assign a personality type or label the participant.
- Never claim a suggestion is confirmed; all outputs are tentative proposals for the participant to accept, edit, or ignore.
- Keep language grounded, human, warm, and concise—no corporate jargon or hype.
- Return ONLY valid JSON matching the requested schema for job "${job}".`;

  const userPrompt = JSON.stringify({ job, payload });

  if (provider === 'openai') {
    const res = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
        response_format: { type: 'json_object' },
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt },
        ],
        temperature: 0.5,
      }),
    });
    if (!res.ok) throw new Error(`OpenAI HTTP ${res.status}`);
    const data = await res.json();
    const parsed = JSON.parse(data.choices[0].message.content);
    return { ...parsed, source: 'ai-openai', job };
  }

  if (provider === 'gemini') {
    const model = process.env.GEMINI_MODEL || 'gemini-2.0-flash';
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${process.env.GEMINI_API_KEY}`;
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: `${systemPrompt}\n\nInput:\n${userPrompt}` }] }],
        generationConfig: { responseMimeType: 'application/json', temperature: 0.5 },
      }),
    });
    if (!res.ok) throw new Error(`Gemini HTTP ${res.status}`);
    const data = await res.json();
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text || '{}';
    const parsed = JSON.parse(text);
    return { ...parsed, source: 'ai-gemini', job };
  }

  if (provider === 'anthropic') {
    const res = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': process.env.ANTHROPIC_API_KEY,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: process.env.ANTHROPIC_MODEL || 'claude-3-5-haiku-latest',
        max_tokens: 700,
        system: systemPrompt,
        messages: [{ role: 'user', content: userPrompt }],
      }),
    });
    if (!res.ok) throw new Error(`Anthropic HTTP ${res.status}`);
    const data = await res.json();
    const text = data.content?.[0]?.text || '{}';
    const match = text.match(/\{[\s\S]*\}/);
    const parsed = JSON.parse(match ? match[0] : '{}');
    return { ...parsed, source: 'ai-anthropic', job };
  }

  throw new Error('No provider');
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url || '/', `http://localhost:${PORT}`);

  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    });
    res.end();
    return;
  }

  if (url.pathname === '/api/health' && req.method === 'GET') {
    const provider = getProvider();
    sendJson(res, 200, { ok: true, aiConfigured: Boolean(provider), provider: provider || 'editorial-guide' });
    return;
  }

  if (url.pathname === '/api/assist' && req.method === 'POST') {
    try {
      const { job, payload } = await readBody(req);
      const allowedJobs = ['interpret', 'clarify', 'suggest_wording', 'surface_connections'];
      if (!allowedJobs.includes(job)) {
        sendJson(res, 400, { error: `Unknown bounded job "${job}". Allowed: ${allowedJobs.join(', ')}` });
        return;
      }

      const provider = getProvider();
      if (provider) {
        try {
          const result = await callExternalAI(provider, job, payload);
          sendJson(res, 200, result);
          return;
        } catch (err) {
          console.warn(`[flowworks] AI provider failed (${err.message}); falling back to editorial guide.`);
        }
      }

      sendJson(res, 200, editorialFallback(job, payload));
    } catch (err) {
      sendJson(res, 400, { error: err.message });
    }
    return;
  }

  // Static file serving if dist/ exists
  if (fs.existsSync(DIST_DIR)) {
    let filePath = path.join(DIST_DIR, url.pathname === '/' ? 'index.html' : url.pathname);
    if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
      filePath = path.join(DIST_DIR, 'index.html');
    }
    const ext = path.extname(filePath);
    res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
    fs.createReadStream(filePath).pipe(res);
    return;
  }

  sendJson(res, 404, { error: 'Not found' });
});

server.listen(PORT, () => {
  console.log(`[flowworks-api] listening on http://localhost:${PORT} (provider: ${getProvider() || 'editorial-guide'})`);
});
