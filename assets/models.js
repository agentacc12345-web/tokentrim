/* TokenTrim model price table.
 * Standard-tier list prices in USD per 1M tokens.
 * Source: provider pricing pages, read 2026-12-17.
 * Edit freely — the UI also lets a visitor override prices (stored in localStorage).
 */
window.TT_MODELS = [
  // --- OpenAI ---
  { id: 'gpt-6.2-sol',   vendor: 'OpenAI',    name: 'GPT-6.2 Sol',      in: 2.00,  out: 10.00, cached: 0.10,  status: 'current', note: 'flagship' },
  { id: 'gpt-6.1-terra', vendor: 'OpenAI',    name: 'GPT-6.1 Terra',    in: 1.00,  out: 5.00,  cached: 0.05,  status: 'current', note: 'mid tier' },
  { id: 'gpt-6-luna',    vendor: 'OpenAI',    name: 'GPT-6 Luna',       in: 0.10,  out: 0.50,  cached: 0.01,  status: 'current', note: 'cheapest tier' },
  { id: 'gpt-4o',        vendor: 'OpenAI',    name: 'GPT-4o',           in: 2.50,  out: 10.00, cached: 1.25,  status: 'current', note: 'older flagship' },
  { id: 'gpt-4o-mini',   vendor: 'OpenAI',    name: 'GPT-4o mini',      in: 0.15,  out: 0.60,  cached: 0.075, status: 'current', note: 'older cheap tier' },
  { id: 'o3-mini',       vendor: 'OpenAI',    name: 'o3-mini',          in: 1.10,  out: 4.40,  cached: 0.55,  status: 'legacy',  note: 'retired 2026-10-23' },

  // --- Anthropic ---
  { id: 'claude-sonnet-5.5', vendor: 'Anthropic', name: 'Claude Sonnet 5.5', in: 2.00, out: 10.00, cached: 0.10, status: 'current', note: 'mid tier' },
  { id: 'claude-haiku-5.5',  vendor: 'Anthropic', name: 'Claude Haiku 5.5',  in: 0.10, out: 0.50,  cached: 0.01, status: 'current', note: 'cheapest tier' },
  { id: 'claude-opus-5.5',   vendor: 'Anthropic', name: 'Claude Opus 5.5',   in: 4.00, out: 20.00, cached: 0.20, status: 'current', note: 'flagship' },
  { id: 'claude-3.7-sonnet', vendor: 'Anthropic', name: 'Claude 3.7 Sonnet', in: 3.00, out: 15.00, cached: 0.30, status: 'legacy',  note: 'retired 2026-02-19' },
  { id: 'claude-3.5-haiku',  vendor: 'Anthropic', name: 'Claude 3.5 Haiku',  in: 0.80, out: 4.00,  cached: 0.08, status: 'legacy',  note: 'superseded by Haiku 5.5' },

  // --- Google ---
  { id: 'gemini-3.8-flash',  vendor: 'Google', name: 'Gemini 3.8 Flash',  in: 0.75, out: 3.75, cached: 0.075, status: 'current', note: 'price doubles 2027-01-01' },
  { id: 'gemini-4-hydrogen', vendor: 'Google', name: 'Gemini 4 Hydrogen', in: 1.50, out: 7.50, cached: 0.075, status: 'current', note: 'mid tier' },
  { id: 'gemini-4-neon',     vendor: 'Google', name: 'Gemini 4 Neon',     in: 3.00, out: 15.00, cached: 0.15, status: 'current', note: 'flagship' },
  { id: 'gemini-2.5-flash',  vendor: 'Google', name: 'Gemini 2.5 Flash',  in: 0.30, out: 2.50, cached: 0.03, status: 'legacy',  note: 'superseded by 3.8 Flash' }
];
window.TT_PRICE_DATE = '2026-12-17';
