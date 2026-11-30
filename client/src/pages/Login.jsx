import { useState } from 'react';
import { Link } from 'react-router-dom';
import { GraduationCap } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const { login } = useAuth();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true); setError('');
    try { await login(form.email, form.password); } catch (err) { setError(err.message); setBusy(false); }
  };

  return (
    <div className="auth">
      <section className="auth-hero">
        <div className="brand"><span className="brand-mark"><GraduationCap size={18} /></span>PlaceMate</div>
        <div className="stack">
          <h1>See only the drives you can actually get into.</h1>
          <p>PlaceMate checks your CGPA, branch and backlogs against every company drive, and tells you exactly why you do or do not qualify.</p>
          <div className="mini-ticket">
            <b>Zoho · Member Technical Staff</b>
            <span className="ok">You are eligible</span>
            <span className="no">CGPA 6.8 is below the required 7.5 (for another drive)</span>
          </div>
        </div>
        <span className="small">Student · Placement officer · Admin</span>
      </section>
      <section className="auth-form">
        <form onSubmit={submit}>
          <div><h2>Welcome back</h2><p className="muted">Log in to continue to your placement board.</p></div>
          {error && <div className="alert">{error}</div>}
          <label className="field"><span>Email</span><input className="input" type="email" required autoComplete="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></label>
          <label className="field"><span>Password</span><input className="input" type="password" required autoComplete="current-password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} /></label>
          <button className="btn btn-primary" disabled={busy}>{busy ? 'Logging in…' : 'Log in'}</button>
          <p className="muted small">New here? <Link to="/register">Create an account</Link></p>
          <p className="muted small">Demo: student1@placemate.dev / Student@123 · officer@placemate.dev / Officer@123 · admin@placemate.dev / Admin@123</p>
        </form>
      </section>
    </div>
  );
}
