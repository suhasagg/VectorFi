import { pool } from './pool.js';

export type Vault = {
  id: string; protocol: string; chain: string; asset: string;
  apy: number; tvl_usd: number; contract_address: string; audit_status: string;
};

export async function listVaults(maxApy?: number): Promise<Vault[]> {
  const { rows } = await pool.query(
    `SELECT * FROM vaults WHERE ($1::numeric IS NULL OR apy <= $1) ORDER BY tvl_usd DESC`,
    [maxApy ?? null]
  );
  return rows.map(r => ({...r, apy: Number(r.apy), tvl_usd: Number(r.tvl_usd)}));
}

export async function saveRiskReport(vaultId: string, score: number, summary: string, evidence: unknown) {
  await pool.query(
    `INSERT INTO risk_reports(vault_id, score, summary, evidence) VALUES ($1,$2,$3,$4)`,
    [vaultId, score, summary, JSON.stringify(evidence)]
  );
}
