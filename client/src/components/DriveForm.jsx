import { useState } from 'react';
import Modal from './Modal';
import { api } from '../api';
import { useToast } from '../context/ToastContext';
import { BRANCHES, TIERS } from '../utils/helpers';

const blank = { company: '', role: '', description: '', ctc: '', location: '', tier: 'regular', minCgpa: 6, maxBacklogs: 0, allowedBranches: [...BRANCHES], skills: '', lastDate: '', status: 'open' };

export default function DriveForm({ drive, onClose, onSaved }) {
  const toast = useToast();
  const [f, setF] = useState(
    drive ? { ...drive, skills: (drive.skills || []).join(', '), lastDate: new Date(drive.lastDate).toISOString().slice(0, 10) } : blank
  );
  const [saving, setSaving] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const toggle = (b) => setF({ ...f, allowedBranches: f.allowedBranches.includes(b) ? f.allowedBranches.filter((x) => x !== b) : [...f.allowedBranches, b] });

  const submit = async (e) => {
    e.preventDefault();
    if (!f.allowedBranches.length) return toast.error('Select at least one branch');
    setSaving(true);
    try {
      const res = await api(drive ? `/drives/${drive._id}` : '/drives', { method: drive ? 'PUT' : 'POST', body: f });
      toast.success(drive ? 'Drive updated' : `Drive posted. ${res.notified} eligible students notified`);
      onSaved();
    } catch (err) {
      toast.error(err.details?.join(', ') || err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal title={drive ? 'Edit drive' : 'Post a new drive'} onClose={onClose}>
      <form className="stack" onSubmit={submit}>
        <div className="grid-2">
          <label className="field"><span>Company</span><input className="input" required value={f.company} onChange={set('company')} /></label>
          <label className="field"><span>Role</span><input className="input" required value={f.role} onChange={set('role')} /></label>
        </div>
        <div className="grid-3">
          <label className="field"><span>Package (LPA)</span><input className="input" type="number" step="0.1" min="0" value={f.ctc} onChange={set('ctc')} /></label>
          <label className="field"><span>Location</span><input className="input" value={f.location || ''} onChange={set('location')} /></label>
          <label className="field"><span>Tier</span>
            <select className="input" value={f.tier} onChange={set('tier')}>{TIERS.map((t) => <option key={t} value={t}>{t}</option>)}</select>
          </label>
        </div>
        <div className="grid-3">
          <label className="field"><span>Minimum CGPA</span><input className="input" type="number" step="0.1" min="0" max="10" value={f.minCgpa} onChange={set('minCgpa')} /></label>
          <label className="field"><span>Max backlogs allowed</span><input className="input" type="number" min="0" value={f.maxBacklogs} onChange={set('maxBacklogs')} /></label>
          <label className="field"><span>Last date to apply</span><input className="input" type="date" required value={f.lastDate} onChange={set('lastDate')} /></label>
        </div>
        <div className="field">
          <span>Allowed branches</span>
          <div className="chips">
            {BRANCHES.map((b) => <button type="button" key={b} className={`chip ${f.allowedBranches.includes(b) ? 'on' : ''}`} onClick={() => toggle(b)}>{b}</button>)}
          </div>
        </div>
        <label className="field"><span>Skills (comma separated)</span><input className="input" value={f.skills} onChange={set('skills')} placeholder="DSA, SQL, Java" /></label>
        <label className="field"><span>Description</span><textarea className="input" value={f.description || ''} onChange={set('description')} /></label>
        {drive && (
          <label className="field"><span>Status</span>
            <select className="input" value={f.status} onChange={set('status')}><option value="open">Open</option><option value="closed">Closed</option></select>
          </label>
        )}
        <div className="row" style={{ justifyContent: 'flex-end' }}>
          <button type="button" className="btn" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" disabled={saving}>{saving ? 'Saving…' : drive ? 'Save changes' : 'Post drive'}</button>
        </div>
      </form>
    </Modal>
  );
}
