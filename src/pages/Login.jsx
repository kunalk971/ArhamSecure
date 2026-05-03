import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import './Login.css';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Please enter your email and password.');
      return;
    }
    setError('');
    setLoading(true);
    const { error: authError } = await login(email, password);
    setLoading(false);
    if (authError) {
      setError(authError.message || 'Invalid credentials. Please try again.');
    } else {
      navigate('/chats');
    }
  };

  return (
    <div className="login-root">
      <div className="login-bg">
        <div className="login-orb orb-1" />
        <div className="login-orb orb-2" />
        <div className="login-grid" />
      </div>

      <div className="login-card animate-fade-up">
        <div className="login-logo">
          <div className="logo-icon">
            <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
              <path d="M4 20L4 8C4 5.79086 5.79086 4 8 4H20C22.2091 4 24 5.79086 24 8V16C24 18.2091 22.2091 20 20 20H12L6 24L7 20H4Z" fill="var(--accent)" fillOpacity="0.2" stroke="var(--accent)" strokeWidth="1.5" strokeLinejoin="round"/>
              <circle cx="10" cy="12" r="1.5" fill="var(--accent)"/>
              <circle cx="14" cy="12" r="1.5" fill="var(--accent)"/>
              <circle cx="18" cy="12" r="1.5" fill="var(--accent)"/>
            </svg>
          </div>
          <div className="logo-text">
            <span className="logo-name">Arham</span>
            <span className="logo-tag">FINTECH</span>
          </div>
        </div>

        <div className="login-header">
          <h1 className="login-title">Welcome back</h1>
          <p className="login-subtitle">Sign in to continue to your workspace</p>
        </div>

        <form className="login-form" onSubmit={handleSubmit}>
          <div className="field-group">
            <label className="field-label" htmlFor="email">Email address</label>
            <div className="field-wrapper">
              <input
                id="email"
                className="field-input"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={e => setEmail(e.target.value)}
                autoComplete="email"
                disabled={loading}
              />
            </div>
          </div>

          <div className="field-group">
            <label className="field-label" htmlFor="password">Password</label>
            <div className="field-wrapper">
              <input
                id="password"
                className="field-input"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={e => setPassword(e.target.value)}
                autoComplete="current-password"
                disabled={loading}
              />
            </div>
          </div>

          {error && (
            <div className="error-banner animate-fade-in">
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                <circle cx="7" cy="7" r="6" stroke="var(--error)" strokeWidth="1.5"/>
                <path d="M7 4V7.5" stroke="var(--error)" strokeWidth="1.5" strokeLinecap="round"/>
                <circle cx="7" cy="10" r="0.75" fill="var(--error)"/>
              </svg>
              <span>{error}</span>
            </div>
          )}

          <button className="login-btn" type="submit" disabled={loading}>
            {loading ? <span className="spinner" /> : 'Sign in'}
          </button>
        </form>

        <p className="login-footer">
          Arham Fintech Pvt Ltd · Secure Workspace
        </p>
      </div>
    </div>
  );
}
