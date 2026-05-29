import 'dotenv/config';
import { z } from 'zod';

const Env = z.object({
  PORT: z.coerce.number().default(8080),
  DATABASE_URL: z.string(),
  QDRANT_URL: z.string().default('http://localhost:6333'),
  QDRANT_COLLECTION: z.string().default('defai_docs'),
  OPENAI_API_KEY: z.string(),
  RPC_URL: z.string(),
});

export const config = Env.parse(process.env);
