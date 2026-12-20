import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../services/api.js';
import { useAuth } from '../hooks/useAuth.js';

export default function AuthPage({ register = false }) {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError('');
    const data = Object.fromEntries(new FormData(event.currentTarget));
    try {
      const response = await api.post(`/auth/${register ? 'register' : 'login'}`, data);
      login(response.data);
      navigate('/dashboard');
    } catch (error) {
      setError(error.response?.data?.message || 'Could not connect to the account server');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="auth-page">
      <Link to="/" className="brand"><span className="brand-icon">◈</span>BAYHASH</Link>
      <form className="auth-card" onSubmit={submit}>
        <div className="eyebrow">BAYHASH ACCOUNT</div>
        <h1>{register ? 'Create your account' : 'Welcome back'}</h1>
        <p>Sign in to manage your account, deposits, and transaction history.</p>
        {register && <input name="name" placeholder="Full name" required/>}
        <input type="email" name="email" placeholder="Email address" required/>
        <input type="password" name="password" placeholder="Password (8+ characters)" minLength="8" required/>
        {!register && <Link to="/forgot-password" className="muted">Forgot password?</Link>}
        {register && <input name="referralCode" placeholder="Referral code (optional)"/>}
        {error && <div className="error">{error}</div>}
        <button className="btn gold full" disabled={busy}>{busy ? 'Please wait…' : register ? 'Create account' : 'Login'}</button>
        <p className="auth-switch">{register ? 'Already have an account?' : 'New to BAYHASH?'} <Link to={register ? '/login' : '/register'}>{register ? 'Login' : 'Create account'}</Link></p>
        <Link to="/" className="muted">← Back home</Link>
      </form>
    </div>
  );
}
