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
      interpretations: [
        {
          id: 'interp-outcome',
          label: 'Reach a tangible milestone',
          summary: `Turn "${cleanTopic}" into one concrete, finished result you can verify.`,
          suggestedStatement: `Complete one well-scoped milestone for ${cleanTopic} over the next quarter.`,
          mode: 'concrete',
        },
        {
          id: 'interp-practice',
          label: 'Build a steady personal practice',
          summary: `Focus on showing up consistently for ${cleanTopic} without tying your worth to a performance.`,
          suggestedStatement: `Maintain a sustainable weekly practice around ${cleanTopic} that genuinely supports my energy.`,
          mode: 'concrete',
        },
        {
          id: 'interp-explore',
          label: 'Keep this as a direction for now',
          summary: `Treat ${cleanTopic} as a low-pressure experiment to learn what fits before committing.`,
          suggestedStatement: `Explore ${cleanTopic} through three small experiments before setting a fixed target.`,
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
      question = 'Does this belong to a 6-week experiment, a seasonal chapter (Q1/Q2), or an open-ended direction?';
      focusField = 'timeframe';
    } else if (unresolved.includes('signals')) {
      question = 'What is one concrete or qualitative sign that would tell you this is genuinely working?';
      focusField = 'signals';
    } else if (unresolved.includes('constraints')) {
      question = 'What in your real week competes for this same energy—and what boundary do you want to protect?';
      focusField = 'constraints';
    }
    return {
      source: 'editorial-guide',
      job,
      focusField,
      question,
      prompts: [
        'Picture an ordinary Tuesday or Saturday where this is working.',
        'Name one thing this goal explicitly does NOT need to become.',
      ],
    };
  }

  if (job === 'suggest_wording') {
    const isExploratory = Boolean(payload.isExploratory);
    const horizon = payload.horizon || 'Q2 2027 (by June)';
    return {
      source: 'editorial-guide',
      job,
      confirmed: false,
      suggestedStatement: isExploratory
        ? `Keep ${cleanTopic} as a gentle direction across ${horizon.toLowerCase()}, noticing what restores energy before locking a fixed target.`
        : `Make steady, visible progress on ${cleanTopic} by ${horizon.toLowerCase()}, protected by a realistic rhythm that respects my boundaries.`,
      suggestedHorizon: horizon,
      recommendedApproach: isExploratory ? 'flexible' : 'anchored',
      mode: isExploratory ? 'exploratory' : 'concrete',
    };
  }

  const patterns = Array.isArray(payload.patterns) ? payload.patterns : [];
  const approach = payload.approach || 'anchored';
  return {
    source: 'editorial-guide',
    job,
    connections: patterns.slice(0, 3).map((p) => ({
      patternId: p.id,
      patternTitle: p.title,
      observation:
        approach === 'structured'
          ? `Check how "${p.title}" responds to scheduled sessions—supportive or confining?`
          : approach === 'flexible'
            ? `Notice how "${p.title}" affects returning between bursts.`
            : `Consider how "${p.title}" shapes your weekly anchor on busy weeks.`,
      confirmed: false,
    })),
    conflictHint:
      payload.constraintsCount > 0
        ? 'You named real constraints—verify your first experiment fits inside an ordinary, imperfect week.'
        : 'Consider naming at least one boundary so this goal does not quietly expand.',
  };
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  const { job, payload } = req.body || {};
  const allowed = ['interpret', 'clarify', 'suggest_wording', 'surface_connections'];
  if (!allowed.includes(job)) {
    res.status(400).json({ error: 'Unknown bounded job' });
    return;
  }

  const systemPrompt = `You are a bounded editorial assistant inside Flowworks. Never assign personality labels, never mark suggestions confirmed, and return ONLY valid JSON for job "${job}".`;

  try {
    if (process.env.OPENAI_API_KEY) {
      const r = await fetch('https://api.openai.com/v1/chat/completions', {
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
            { role: 'user', content: JSON.stringify({ job, payload }) },
          ],
          temperature: 0.5,
        }),
      });
      if (r.ok) {
        const d = await r.json();
        res.status(200).json({ ...JSON.parse(d.choices[0].message.content), source: 'ai-openai', job });
        return;
      }
    }
  } catch {
    // Fall back gracefully to editorial guide
  }

  res.status(200).json(editorialFallback(job, payload));
}
