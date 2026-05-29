import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { z } from 'zod';
import { config } from './config.js';
import { listVaults } from './db/vaultRepo.js';
import { answerYieldQuestion } from './agent/defaiAgent.js';
import { getNativeBalance } from './chains/wallet.js';
import { ensureCollection, upsertDoc } from './vector/qdrant.js';

const app = express();
app.use(helmet());
app.use(cors());
app.use(express.json({ limit: '2mb' }));

app.get('/health', (_, res) => res.json({ status: 'UP' }));
app.get('/vaults', async (req, res, next) => {
  try { res.json(await listVaults(req.query.maxApy ? Number(req.query.maxApy) : undefined)); }
  catch (e) { next(e); }
});
app.get('/wallet/:address/balance', async (req, res, next) => {
  try { res.json(await getNativeBalance(req.params.address)); }
  catch (e) { next(e); }
});
app.post('/agent/query', async (req, res, next) => {
  try {
    const body = z.object({ question: z.string().min(5) }).parse(req.body);
    res.json(await answerYieldQuestion(body.question));
  } catch (e) { next(e); }
});
app.post('/ingest', async (req, res, next) => {
  try {
    const body = z.object({ id: z.number(), text: z.string(), source: z.string(), protocol: z.string().optional() }).parse(req.body);
    await upsertDoc(body.id, body.text, body);
    res.json({ ok: true });
  } catch (e) { next(e); }
});
app.use((err: any, _: any, res: any, __: any) => res.status(400).json({ error: err.message ?? 'Unknown error' }));

await ensureCollection();
app.listen(config.PORT, () => console.log(`DeFAI API running on :${config.PORT}`));
