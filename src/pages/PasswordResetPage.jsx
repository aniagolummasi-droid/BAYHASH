import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import api from '../services/api.js';

export default function PasswordResetPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') || '';
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  async function submit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    setBusy(true);
    setError('');
    setMessage('');
    const data = Object.fromEntries(new FormData(form));

    try {
      if (token) {
        if (data.password !== data.confirmPassword) {
          setError('The passwords do not match.');
          return;
        }
        const response = await api.post('/auth/reset-password', { token, password: data.password });
        setMessage(response.data.message);
        form.reset();
      } else {
        const response = await api.post('/auth/forgot-password', { email: data.email });
        setMessage(response.data.message);
      }
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Could not complete the request. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="auth-page">
      <Link to="/" className="brand"><span className="brand-icon">◈</span>BAYHASH</Link>
      <form className="auth-card" onSubmit={submit}>
        <div className="eyebrow">ACCOUNT RECOVERY</div>
        <h1>{token ? 'Choose a new password' : 'Forgot your password?'}</h1>
        <p>{token ? 'Enter a new password for your account.' : 'Enter your account email and we will send a one-time reset link if it matches an active account.'}</p>
        {token ? <>
          <input type="password" name="password" placeholder="New password (8–72 characters)" minLength="8" maxLength="72" autoComplete="new-password" required/>
          <input type="password" name="confirmPassword" placeholder="Confirm new password" minLength="8" maxLength="72" autoComplete="new-password" required/>
        </> : <input type="email" name="email" placeholder="Email address" autoComplete="email" required/>}
        {error && <div className="error" role="alert">{error}</div>}
        {message && <div className="notice" role="status">{message}</div>}
        {!message && <button className="btn gold full" disabled={busy}>{busy ? 'Please wait…' : token ? 'Change password' : 'Send reset link'}</button>}
        <p className="auth-switch"><Link to="/login">Back to login</Link></p>
      </form>
    </div>
  );
}
