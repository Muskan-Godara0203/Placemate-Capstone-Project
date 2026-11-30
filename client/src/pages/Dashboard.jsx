import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Briefcase, Send, Hourglass, Trophy } from 'lucide-react';
import useApi from '../hooks/useApi';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import StatusBadge from '../components/StatusBadge';
import { Empty, Loading } from '../components/States';
import { daysLeft, deadlineText, profileCompleteness, isProfileReady } from '../utils/helpers';

export default function Dashboard() {
  const { user } = useAuth();
  const toast = useToast();
  const drives = useApi('/drives');
  const apps = useApi('/applications/mine');
  const prof = useApi('/profile');
  const [busy, setBusy] = useState(null);

  if (drives.loading || apps.loading || prof.loading) return <Loading />;

  const profile = prof.data?.profile || {};
  const ready = isProfileReady(profile);
  const { percent } = profileCompleteness(profile);
  const all = drives.data?.drives || [];
  const mine = apps.data?.applications || [];

  // eligible but not applied yet, closest deadline first
  const pending = all.filter((d) => d.open && d.eligibility.eligible && !d.applied);
  const inProcess = mine.filter((a) => ['test', 'interview'].includes(a.status)).length;
  const offers = mine.filter((a) => a.status === 'selected').length;

  const apply = async (d) => {
    setBusy(d._id);
    try { await api(`/applications/${d._id}/apply`, { method: 'POST' }); toast.success(`Applied to ${d.company}`); drives.reload(); apps.reload(); }
    catch (e) { toast.error(e.message); } finally { setBusy(null); }
  };

  return (
    <>
      <div className="page-head">
        <div><h1>Hi {user.name.split(' ')[0]}</h1><p>Here is where your placement season stands today.</p></div>
      </div>

      {!ready && (
        <div className="card" style={{ marginBottom: '1.2rem', borderColor: 'var(--gold)' }}>
          <div className="row between wrap">
            <div><h3>Finish your profile to unlock eligibility checks</h3><p className="muted small">Add your branch, CGPA and backlogs. Until then every drive shows as not eligible.</p></div>
            <Link className="btn btn-gold" to="/profile">Complete profile</Link>
          </div>
        </div>
      )}

      <div className="stats">
        <div className="stat hero"><div className="k"><Briefcase size={15} />Eligible and open</div><div className="v">{all.filter((d) => d.open && d.eligibility.eligible).length}</div></div>
        <div className="stat"><div className="k"><Send size={15} />Applications</div><div className="v">{mine.length}</div></div>
        <div className="stat"><div className="k"><Hourglass size={15} />In test or interview</div><div className="v">{inProcess}</div></div>
        <div className="stat"><div className="k"><Trophy size={15} />Offers</div><div className="v">{offers}</div></div>
      </div>

      <div className="two-col">
        <section className="card">
          <div className="card-head"><h2>Eligible, not applied yet</h2><Link to="/drives" className="small">All drives</Link></div>
          {!pending.length ? (
            <p className="muted">{ready ? 'You have applied to every drive you are eligible for.' : 'Complete your profile to see drives matched to you.'}</p>
          ) : pending.map((d) => (
            <div key={d._id} className="list-item">
              <div className="avatar">{d.company[0]}</div>
              <div className="grow"><b>{d.company}</b><div className="small muted">{d.role} · {d.ctc} LPA</div></div>
              <span className={`small ${daysLeft(d.lastDate) <= 2 ? 'urgent' : 'muted'}`}>{deadlineText(d.lastDate)}</span>
              <button className="btn btn-primary btn-sm" disabled={busy === d._id} onClick={() => apply(d)}>Apply</button>
            </div>
          ))}
        </section>

        <div className="stack">
          <section className="card">
            <div className="card-head"><h2>Profile</h2><span className="small muted">{percent}% complete</span></div>
            <div className="progress"><i style={{ width: `${percent}%` }} /></div>
            <div className="row wrap" style={{ marginTop: '.8rem' }}>
              {profile.branch && <span className="chip">{profile.branch}</span>}
              {profile.cgpa != null && <span className="chip">CGPA {profile.cgpa}</span>}
              {profile.backlogs != null && <span className="chip">{profile.backlogs} backlogs</span>}
            </div>
          </section>
          <section className="card">
            <div className="card-head"><h2>Latest activity</h2><Link to="/applications" className="small">View all</Link></div>
            {!mine.length ? <p className="muted">No applications yet.</p> : mine.slice(0, 4).map((a) => (
              <div key={a._id} className="list-item"><div className="grow"><b>{a.drive.company}</b><div className="small muted">{a.drive.role}</div></div><StatusBadge status={a.status} /></div>
            ))}
          </section>
        </div>
      </div>
      {!all.length && <Empty title="No drives posted yet" hint="New drives that match your profile will appear here." />}
    </>
  );
}
