CREATE TABLE IF NOT EXISTS vaults (
  id TEXT PRIMARY KEY,
  protocol TEXT NOT NULL,
  chain TEXT NOT NULL,
  asset TEXT NOT NULL,
  apy NUMERIC NOT NULL,
  tvl_usd NUMERIC NOT NULL,
  contract_address TEXT NOT NULL,
  audit_status TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT now()
);

CREATE TABLE IF NOT EXISTS risk_reports (
  id BIGSERIAL PRIMARY KEY,
  vault_id TEXT REFERENCES vaults(id),
  score INT NOT NULL,
  summary TEXT NOT NULL,
  evidence JSONB NOT NULL,
  created_at TIMESTAMP DEFAULT now()
);

INSERT INTO vaults(id, protocol, chain, asset, apy, tvl_usd, contract_address, audit_status) VALUES
('aave-usdc-arb','Aave','Arbitrum','USDC',5.2,800000000,'0x0000000000000000000000000000000000000001','audited'),
('compound-usdc-base','Compound','Base','USDC',4.8,300000000,'0x0000000000000000000000000000000000000002','audited'),
('experimental-usdt-arb','ExperimentalVault','Arbitrum','USDT',14.5,1500000,'0x0000000000000000000000000000000000000003','unknown')
ON CONFLICT DO NOTHING;
