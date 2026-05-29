#!/usr/bin/env bash
set -euo pipefail
curl -X POST http://localhost:8080/ingest \
  -H 'Content-Type: application/json' \
  -d '{"id":1,"protocol":"Aave","source":"sample-risk-doc","text":"Aave is a mature lending protocol with extensive audits, high TVL, governance controls, and historical smart contract risk mitigations. Key risks include oracle risk, market liquidity risk, liquidation cascades, and governance/admin risk."}'
