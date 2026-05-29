import type { Vault } from '../db/vaultRepo.js';

export function deterministicRiskScore(v: Vault): { score: number; reasons: string[] } {
  let risk = 20;
  const reasons: string[] = [];
  if (v.apy > 10) { risk += 30; reasons.push('Very high APY may indicate elevated risk.'); }
  if (v.tvl_usd < 10_000_000) { risk += 25; reasons.push('Low TVL increases liquidity and exit risk.'); }
  if (v.audit_status !== 'audited') { risk += 25; reasons.push('Audit status is not confirmed.'); }
  if (!['Aave', 'Compound', 'Maker'].includes(v.protocol)) { risk += 10; reasons.push('Protocol is not in the conservative allowlist.'); }
  return { score: Math.min(100, risk), reasons };
}
