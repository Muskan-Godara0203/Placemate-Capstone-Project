import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import useApi from '../hooks/useApi';
import { api } from '../api';
import { useToast } from '../context/ToastContext';
import DriveTicket from '../components/DriveTicket';
import { Empty, ErrorBox, Loading } from '../components/States';

const TABS = [
  ['eligible', 'Eligible', (d) => d.open && d.eligibility.eligible && !d.applied],
  ['all', 'All drives', () => true],
  ['applied', 'Applied', (d) => !!d.applied],
  ['not', 'Not eligible', (d) => d.open && !d.eligibility.eligible && !d.applied],
  ['closed', 'Closed', (d) => !d.open && !d.applied],
];

export default function Drives() {
  const toast = useToast();
  const { data, loading, error, reload } = useApi('/drives');
  const [tab, setTab] = useState('eligible');
  const [q, setQ] = useState('');
  const [busy, setBusy] = useState(null);

  const drives = data?.drives || [];
  const visible = useMemo(() => {
    const f = TABS.find((t) => t[0] === tab)[2];
    const s = q.trim().toLowerCase();
    return drives.filter(f).filter((d) => !s || `${d.company} ${d.role}`.toLowerCase().includes(s))
      .sort((a, b) => new Date(a.lastDate) - new Date(b.lastDate));
  }, [drives, tab, q]);

  const apply = async (d) => {
    setBusy(d._id);
    try { await api(`/applications/${d._id}/apply`, { method: 'POST' }); toast.success(`Applied to ${d.company}`); await reload(); }
    catch (e) { toast.error(e.details?.[0] || e.message); } finally { setBusy(null); }
  };

  return (
    <>
      <div className="page-head">
        <div><h1>Company drives</h1><p>Every drive is checked against your profile, and the ticket stub says why.</p></div>
        <div className="search" style={{ minWidth: 240 }}><Search size={16} /><input className="input" placeholder="Search company or role" value={q} onChange={(e) => setQ(e.target.value)} /></div>
      </div>
      <div className="tabs" style={{ marginBottom: '1.2rem' }}>
        {TABS.map(([k, label, f]) => (
          <button key={k} className={`tab ${tab === k ? 'on' : ''}`} onClick={() => setTab(k)}>{label}<small>{drives.filter(f).length}</small></button>
        ))}
      </div>
      {error && <ErrorBox message={error} />}
      {loading ? <Loading /> : !visible.length ? (
        <Empty title="Nothing here" hint={tab === 'eligible' ? 'No open drives match your profile right now. Check All drives to see what you are missing.' : 'No drives in this view.'} />
      ) : (
        <div className="tickets">{visible.map((d) => <DriveTicket key={d._id} drive={d} onApply={apply} busy={busy === d._id} />)}</div>
      )}
    </>
  );
}
