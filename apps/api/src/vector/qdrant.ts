import { QdrantClient } from '@qdrant/js-client-rest';
import OpenAI from 'openai';
import { config } from '../config.js';

export const qdrant = new QdrantClient({ url: config.QDRANT_URL });
const openai = new OpenAI({ apiKey: config.OPENAI_API_KEY });

export async function ensureCollection() {
  const collections = await qdrant.getCollections();
  if (!collections.collections.some(c => c.name === config.QDRANT_COLLECTION)) {
    await qdrant.createCollection(config.QDRANT_COLLECTION, { vectors: { size: 1536, distance: 'Cosine' } });
  }
}

export async function embed(text: string): Promise<number[]> {
  const res = await openai.embeddings.create({ model: 'text-embedding-3-small', input: text.slice(0, 8000) });
  return res.data[0].embedding;
}

export async function upsertDoc(id: number, text: string, payload: Record<string, unknown>) {
  await ensureCollection();
  await qdrant.upsert(config.QDRANT_COLLECTION, {
    points: [{ id, vector: await embed(text), payload: { ...payload, text } }]
  });
}

export async function searchDocs(query: string, limit = 5) {
  await ensureCollection();
  return qdrant.search(config.QDRANT_COLLECTION, {
    vector: await embed(query),
    limit,
    with_payload: true
  });
}
