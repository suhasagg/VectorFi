'use client';
import { useEffect, useState } from 'react';

const API = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8080';

type Vault = { id:string; protocol:string; chain:string; asset:string; apy:number; tvl_usd:number; audit_status:string };

export default function Page() {
  const [vaults, setVaults] = useState<Vault[]>([]);
  const [question, setQuestion] = useState('Find the safest stablecoin yield strategy under 8% APY on Arbitrum');
  const [answer, setAnswer] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => { fetch(`${API}/vaults`).then(r => r.json()).then(setVaults); }, []);

  async function askAgent() {
    setLoading(true);
    const res = await fetch(`${API}/agent/query`, { method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({ question }) });
    setAnswer(await res.json());
    setLoading(false);
  }

  return <main className="container">
    <h1>DeFAI Risk & Yield Optimizer Agent</h1>
    <p>AI agent + vector DB + DeFi vault scoring + transaction planning.</p>

    <section className="card">
      <h2>Ask Agent</h2>
      <textarea style={{width:'100%',height:90}} value={question} onChange={e=>setQuestion(e.target.value)} />
      <br/><br/>
      <button onClick={askAgent}>{loading ? 'Analyzing...' : 'Ask AI Agent'}</button>
      {answer && <pre>{JSON.stringify(answer, null, 2)}</pre>}
    </section>

    <section className="grid">
      {vaults.map(v => <div className="card" key={v.id}>
        <h3>{v.protocol} {v.asset}</h3>
        <p>Chain: {v.chain}</p><p>APY: {v.apy}%</p><p>TVL: ${Number(v.tvl_usd).toLocaleString()}</p><p>Audit: {v.audit_status}</p>
      </div>)}
    </section>
  </main>;
}
