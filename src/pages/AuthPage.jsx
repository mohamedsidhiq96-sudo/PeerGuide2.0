import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const funCopy = {
  login: {
    headline: "Welcome back, legend",
    subtext: "Your tickets are waiting. Your credits are growing. Let's get you back to helping.",
    button: "Sign in →",
    switchText: "New here? ",
    switchAction: "Create an account"
  },
  signup: {
    headline: "Join the desk",
    subtext: "Post tickets. Claim tickets. Earn credits. Build a record that actually means something.",
    button: "Create account →",
    switchText: "Already have an account? ",
    switchAction: "Sign in"
  }
};

const jokes = [
  "404: Motivation not found. Try PeerGuide.",
  "Your code works on your machine? We'll believe it when we see it.",
  "\"It works on my machine\" is not a deployment strategy.",
  "Semicolons are optional. Good grades are not.",
  "Rubber duck debugging: now with actual humans.",
  "Stack Overflow copy-paste percentage: classified.",
  "Your future self will thank you. Probably."
];

const AuthPage = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { signUp, signIn } = useAuth();
  const navigate = useNavigate();

  const joke = jokes[Math.floor(Math.random() * jokes.length)];

  const handleChange = (e) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (isLogin) {
        await signIn(formData.email, formData.password);
      } else {
        if (formData.password !== formData.confirmPassword) {
          setError('Passwords do not match');
          setLoading(false);
          return;
        }
        if (formData.name.trim().length < 2) {
          setError('Name must be at least 2 characters');
          setLoading(false);
          return;
        }
        await signUp(formData.email, formData.password, formData.name.trim());
      }
      navigate('/dashboard');
    } catch (err) {
      setError(err.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  const copy = isLogin ? funCopy.login : funCopy.signup;

  return (
    <section className="auth-page" aria-labelledby="auth-title">
      <div className="auth-splash" aria-hidden="true">
        <div className="splash-paper">
          <span className="splash-tag">NEEDS A HAND</span>
          <strong>"My {['React build', 'SQL query', 'Firebase deploy', 'CSS layout', 'Git merge'][Math.floor(Math.random() * 5)]} is broken"</strong>
          <span className="splash-meta">WEB DEV · URGENT</span>
        </div>
        <div className="splash-paper claimed">
          <span className="splash-tag">CLAIMED</span>
          <strong>"I fixed this last week. I got you."</strong>
          <span className="splash-meta">MAYA R. · 12 min ago</span>
        </div>
        <div className="splash-paper resolved">
          <span className="splash-tag">RESOLVED</span>
          <strong>"It works. Thank you."</strong>
          <span className="splash-meta">+8 CREDITS</span>
        </div>
      </div>

      <div className="auth-container">
        <div className="auth-header">
          <Link to="/" className="brand" aria-label="PeerGuide home">
            Peer<span>Guide</span>
          </Link>
          <h1 id="auth-title">{copy.headline}</h1>
          <p className="auth-subtext">{copy.subtext}</p>
        </div>

        {error && <div className="auth-error" role="alert">{error}</div>}

        <form className="auth-form" onSubmit={handleSubmit} noValidate>
          {!isLogin && (
            <div className="field">
              <label htmlFor="name">What should we call you?</label>
              <input
                id="name"
                name="name"
                type="text"
                autoComplete="name"
                required={!isLogin}
                value={formData.name}
                onChange={handleChange}
                placeholder="Alex, Maya, Jordan..."
              />
            </div>
          )}

          <div className="field">
            <label htmlFor="email">Student email</label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              required
              value={formData.email}
              onChange={handleChange}
              placeholder="you@university.edu"
            />
          </div>

          <div className="field password-field">
            <label htmlFor="password">Password</label>
            <div className="password-wrapper">
              <input
                id="password"
                name="password"
                type="password"
                autoComplete={isLogin ? 'current-password' : 'new-password'}
                required
                minLength={8}
                value={formData.password}
                onChange={handleChange}
                placeholder="At least 8 characters"
              />
              <button
                type="button"
                className="password-toggle"
                aria-label="Toggle password visibility"
                onClick={() => {
                  const input = document.getElementById('password');
                  input.type = input.type === 'password' ? 'text' : 'password';
                }}
              >
                👁
              </button>
            </div>
          </div>

          {!isLogin && (
            <div className="field">
              <label htmlFor="confirmPassword">Confirm password</label>
              <input
                id="confirmPassword"
                name="confirmPassword"
                type="password"
                autoComplete="new-password"
                required
                value={formData.confirmPassword}
                onChange={handleChange}
                placeholder="Type it again"
              />
            </div>
          )}

          <button className="button button--red button--full" type="submit" disabled={loading}>
            {loading ? (
              <>
                <span className="spinner" aria-hidden="true" />
                Loading...
              </>
            ) : copy.button}
          </button>

          <p className="auth-switch">
            {copy.switchText}
            <button
              type="button"
              onClick={() => { setIsLogin(!isLogin); setError(''); }}
            >
              {copy.switchAction}
            </button>
          </p>
        </form>

        <p className="form-note">Free for students. No spam. Unsubscribe anytime.</p>

        <div className="auth-joke" aria-live="polite">
          <span className="joke-label">💭</span>
          <span>{joke}</span>
        </div>
      </div>
    </section>
  );
};

export default AuthPage;