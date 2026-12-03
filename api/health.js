export default function handler(req, res) {
  const provider = process.env.OPENAI_API_KEY
    ? 'openai'
    : process.env.ANTHROPIC_API_KEY
      ? 'anthropic'
      : process.env.GEMINI_API_KEY
        ? 'gemini'
        : 'editorial-guide';
  res.status(200).json({ ok: true, aiConfigured: provider !== 'editorial-guide', provider });
}
