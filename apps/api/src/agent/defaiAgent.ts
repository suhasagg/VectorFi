import OpenAI from 'openai';
import { config } from '../config.js';
import { listVaults, saveRiskReport } from '../db/vaultRepo.js';
import { deterministicRiskScore } from '../risk/scorer.js';
import { searchDocs } from '../vector/qdrant.js';

const openai = new OpenAI({ apiKey: config.OPENAI_API_KEY });

export async function answerYieldQuestion(question: string) {
  const maxApy = /under\s+(\d+(\.\d+)?)\s*%/i.exec(question)?.[1];
  const vaults = await listVaults(maxApy ? Number(maxApy) : undefined);
  const docs = await searchDocs(question, 6);

  const candidates = vaults.map(v => ({ vault: v, risk: deterministicRiskScore(v) }));
  for (const c of candidates) {
    await saveRiskReport(c.vault.id, c.risk.score, c.risk.reasons.join(' '), docs.map(d => d.payload));
  }

  const prompt = `You are a DeFi risk analyst. Answer conservatively. Never promise returns.\n\nQuestion: ${question}\n\nVault candidates:\n${JSON.stringify(candidates, null, 2)}\n\nRetrieved evidence:\n${JSON.stringify(docs.map(d => d.payload), null, 2)}\n\nReturn JSON with recommendation, rankedVaults, risks, transactionPlan.`;

  const completion = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    temperature: 0.2,
    messages: [{ role: 'user', content: prompt }],
    response_format: { type: 'json_object' }
  });

  return JSON.parse(completion.choices[0].message.content ?? '{}');
}
