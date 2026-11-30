import { useEffect, useState } from 'react';
import useApi from '../hooks/useApi';
import { api } from '../api';
import { useToast } from '../context/ToastContext';
import { Loading } from '../components/States';
import { BRANCHES, profileCompleteness } from '../utils/helpers';

export default function Profile() {
  const toast = useToast();
  const { data, loading, reload } = useApi('/profile');
  const [f, setF] = useState({ rollNo: '', branch: '', cgpa: '', backlogs: 0, graduationYear: 2026, phone: '', skills: '' });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const p = data?.profile;
    if (p) setF({ rollNo: p.rollNo || '', branch: p.branch || '', cgpa: p.cgpa ?? '', backlogs: p.backlogs ?? 0, graduationYear: p.graduationYear || 2026, phone: p.phone || '', skills: (p.skills || []).join(', ') });
  }, [data]);

  if (loading) return <Loading n={2} />;
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const { percent } = profileCompleteness({ ...data.profile, ...f, cgpa: f.cgpa === '' ? undefined : f.cgpa, skills: f.skills ? [1] : [] });

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    try { await api('/profile', { method: 'PUT', body: f }); toast.success('Profile saved. Eligibility updated'); reload(); }
    catch (err) { toast.error(err.details?.join(', ') || err.message); } finally { setSaving(false); }
  };

  return (
    <>
      <div className="page-head"><div><h1>My profile</h1><p>Your branch, CGPA and backlogs decide which drives you can apply to.</p></div></div>
      <form className="card stack" onSubmit={save} style={{ maxWidth: 720 }}>
        <div><div className="row between small"><b>Profile completeness</b><span className="muted">{percent}%</span></div><div className="progress" style={{ marginTop: '.4rem' }}><i style={{ width: `${percent}%` }} /></div></div>
        <div className="grid-2">
          <label className="field"><span>Roll number</span><input className="input" value={f.rollNo} onChange={set('rollNo')} /></label>
          <label className="field"><span>Branch</span>
            <select className="input" required value={f.branch} onChange={set('branch')}><option value="">Select branch</option>{BRANCHES.map((b) => <option key={b}>{b}</option>)}</select>
          </label>
        </div>
        <div className="grid-3">
          <label className="field"><span>CGPA</span><input className="input" type="number" step="0.01" min="0" max="10" required value={f.cgpa} onChange={set('cgpa')} /></label>
          <label className="field"><span>Active backlogs</span><input className="input" type="number" min="0" value={f.backlogs} onChange={set('backlogs')} /></label>
          <label className="field"><span>Graduation year</span><input className="input" type="number" value={f.graduationYear} onChange={set('graduationYear')} /></label>
        </div>
        <label className="field"><span>Phone</span><input className="input" value={f.phone} onChange={set('phone')} /></label>
        <label className="field"><span>Skills (comma separated)</span><input className="input" value={f.skills} onChange={set('skills')} placeholder="React, SQL, Python" /></label>
        <div><button className="btn btn-primary" disabled={saving}>{saving ? 'Saving…' : 'Save profile'}</button></div>
      </form>
    </>
  );
}
