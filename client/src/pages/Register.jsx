import { useState } from 'react';
import { Link } from 'react-router-dom';
import { GraduationCap } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Register() {
  const { register } = useAuth();
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'student' });
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true); setError('');
    try {
      const d = await register(form);
      if (d.pending) setNotice(d.message);
    } catch (err) {
      setError(err.details?.join(', ') || err.message);
    } finally { setBusy(false); }
  };

  return (
    <div className="auth">
      <section className="auth-hero">
        <div className="brand"><span className="brand-mark"><GraduationCap size={18} /></span>PlaceMate</div>
        <div className="stack">
          <h1>Your placement season, in one place.</h1>
          <p>Students build a profile once and get matched to drives automatically. Officers post drives and move candidates through each round.</p>
        </div>
        <span className="small">Officer accounts are approved by an admin before first login.</span>
      </section>
      <section className="auth-form">
        <form onSubmit={submit}>
          <div><h2>Create your account</h2><p className="muted">It takes under a minute.</p></div>
          <div className="seg" role="tablist">
            <button type="button" className={form.role === 'student' ? 'on' : ''} onClick={() => setForm({ ...form, role: 'student' })}>I am a student</button>
            <button type="button" className={form.role === 'officer' ? 'on' : ''} onClick={() => setForm({ ...form, role: 'officer' })}>I am an officer</button>
          </div>
          {error && <div className="alert">{error}</div>}
          {notice && <div className="alert ok">{notice}</div>}
          <label className="field"><span>Full name</span><input className="input" required value={form.name} onChange={set('name')} /></label>
          <label className="field"><span>Email</span><input className="input" type="email" required value={form.email} onChange={set('email')} /></label>
          <label className="field"><span>Password</span><input className="input" type="password" required minLength={6} value={form.password} onChange={set('password')} /></label>
          <button className="btn btn-primary" disabled={busy}>{busy ? 'Creating…' : 'Create account'}</button>
          <p className="muted small">Already registered? <Link to="/login">Log in</Link></p>
        </form>
      </section>
    </div>
  );
}
