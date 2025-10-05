import React, { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import config from '../../config/environment';

const mask = (s) => {
  if (!s) return '';
  return s.slice(0, 6) + '...' + s.slice(-4);
};

const DebugAuth = () => {
  const { signIn } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleTest = async (e) => {
    e?.preventDefault();
    setLoading(true);
    setResult(null);
    try {
      const res = await signIn(email, password);
      setResult(res);
    } catch (err) {
      setResult({ error: err?.message || String(err), raw: err });
    } finally {
      setLoading(false);
    }
  };

  // Direct REST call to Supabase Auth endpoint to capture raw response
  const runDirectSupabaseAuth = async () => {
    if (!email || !password) {
      setResult({ error: 'Please enter both email and password to run direct auth.' });
      return;
    }

    setLoading(true);
    setResult(null);
    try {
      const url = `${config.supabase.url.replace(/\/$/, '')}/auth/v1/token?grant_type=password`;
      const res = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'apikey': config.supabase.anonKey || '',
          'Authorization': `Bearer ${config.supabase.anonKey || ''}`
        },
        body: JSON.stringify({ email, password })
      });

      const text = await res.text();
      let json;
      try { json = JSON.parse(text); } catch (e) { json = { raw: text }; }

      setResult({ status: res.status, ok: res.ok, headers: Object.fromEntries(res.headers.entries()), body: json });
    } catch (error) {
      setResult({ error: error.message || String(error) });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: 24 }}>
      <h2>Auth Debug (dev only)</h2>
      <p>Supabase URL: <strong>{config.supabase.url}</strong></p>
      <p>Anon Key (masked): <strong>{mask(config.supabase.anonKey)}</strong></p>

      <form onSubmit={handleTest} style={{ marginTop: 12 }}>
        <div style={{ marginBottom: 8 }}>
          <input placeholder="email" value={email} onChange={e => setEmail(e.target.value)} />
        </div>
        <div style={{ marginBottom: 8 }}>
          <input placeholder="password" type="password" value={password} onChange={e => setPassword(e.target.value)} />
        </div>
        <button disabled={loading} type="submit">Run Sign-in (via app)</button>
        <button type="button" onClick={runDirectSupabaseAuth} disabled={loading} style={{ marginLeft: 8 }}>Run direct /auth/v1/token POST</button>
      </form>

      <div style={{ marginTop: 16 }}>
        <h3>Result</h3>
        <pre style={{ maxHeight: 400, overflow: 'auto', background: '#f3f4f6', padding: 12 }}>{JSON.stringify(result, null, 2)}</pre>
      </div>
    </div>
  );
};

export default DebugAuth;
