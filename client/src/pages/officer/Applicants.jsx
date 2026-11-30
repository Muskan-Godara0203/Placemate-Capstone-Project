import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Download, BellRing, ChevronsRight, X } from 'lucide-react';
import useApi from '../../hooks/useApi';
import { api } from '../../api';
import { useToast } from '../../context/ToastContext';
import StatusBadge from '../../components/StatusBadge';
import { Empty, Loading } from '../../components/States';
import { STAGES } from '../../utils/helpers';

export default function Applicants() {
  const { id } = useParams();
  const toast = useToast();
  const drive = useApi(`/drives/${id}`);
  const apps = useApi(`/drives/${id}/applicants`);
  const missing = useApi(`/drives/${id}/not-applied`);
  const [tab, setTab] = useState('applicants');
  const [status, setStatus] = useState('');
  const [q, setQ] = useState('');
  const [sort, setSort] = useState('cgpa');
  const [picked, setPicked] = useState([]);
  const [bulk, setBulk] = useState({ status: 'test', remark: '' });

  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    return (apps.data?.applicants || [])
      .filter((a) => !status || a.status === status)
      .filter((a) => !s || `${a.student.name} ${a.profile.rollNo || ''}`.toLowerCase().includes(s))
      .sort((a, b) => (sort === 'cgpa' ? (b.profile.cgpa || 0) - (a.profile.cgpa || 0) : a.student.name.localeCompare(b.student.name)));
  }, [apps.data, status, q, sort]);

  if (drive.loading || apps.loading) return <Loading />;
  const d = drive.data.drive;
  const all = apps.data.applicants;
  const actionable = (a) => !['selected', 'rejected'].includes(a.status);

  const refresh = () => { apps.reload(); missing.reload(); setPicked([]); };
  const move = async (a, to) => {
    try { await api(`/applications/${a._id}/status`, { method: 'PATCH', body: { status: to } }); toast.success(`${a.student.name} moved to ${to}`); refresh(); } catch (e) { toast.error(e.message); }
  };
  const applyBulk = async () => {
    try {
      const r = await api('/applications/bulk-status', { method: 'PATCH', body: { ids: picked, ...bulk } });
      toast.success(`${r.updated} updated${r.skipped ? `, ${r.skipped} skipped` : ''}`); refresh();
    } catch (e) { toast.error(e.message); }
  };
  const exportCsv = async () => {
    try {
      const blob = await api(`/drives/${id}/applicants?format=csv`, { blob: true });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob); a.download = `${d.company}-applicants.csv`; a.click(); URL.revokeObjectURL(a.href);
    } catch (e) { toast.error(e.message); }
  };
  const remind = async () => {
    try { const r = await api(`/drives/${id}/remind`, { method: 'POST' }); toast.success(`Reminder sent to ${r.reminded} students`); } catch (e) { toast.error(e.message); }
  };
  const toggle = (aid) => setPicked((p) => (p.includes(aid) ? p.filter((x) => x !== aid) : [...p, aid]));
  const toggleAll = () => setPicked(picked.length === list.filter(actionable).length ? [] : list.filter(actionable).map((a) => a._id));
  const nextOf = (a) => STAGES[STAGES.indexOf(a.status) + 1];

  return (
    <>
      <Link to="/officer/drives" className="row small" style={{ marginBottom: '.8rem' }}><ArrowLeft size={14} />Back to drives</Link>
      <div className="page-head">
        <div><h1>{d.company}</h1><p>{d.role} · CGPA {d.minCgpa}+ · {d.maxBacklogs === 0 ? 'no backlogs' : `≤ ${d.maxBacklogs} backlogs`} · {all.length} applicants</p></div>
        <button className="btn" onClick={exportCsv} disabled={!all.length}><Download size={16} />Export CSV</button>
      </div>

      <div className="tabs" style={{ marginBottom: '1rem' }}>
        <button className={`tab ${tab === 'applicants' ? 'on' : ''}`} onClick={() => setTab('applicants')}>Applicants<small>{all.length}</small></button>
        <button className={`tab ${tab === 'missing' ? 'on' : ''}`} onClick={() => setTab('missing')}>Eligible, not applied<small>{missing.data?.students.length ?? '…'}</small></button>
      </div>

      {tab === 'applicants' && (
        <>
          <div className="row wrap" style={{ marginBottom: '1rem' }}>
            <input className="input" style={{ maxWidth: 240 }} placeholder="Search name or roll no" value={q} onChange={(e) => setQ(e.target.value)} />
            <select className="input" style={{ maxWidth: 170 }} value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="">All rounds</option>{[...STAGES, 'rejected'].map((s) => <option key={s}>{s}</option>)}
            </select>
            <select className="input" style={{ maxWidth: 170 }} value={sort} onChange={(e) => setSort(e.target.value)}><option value="cgpa">Highest CGPA</option><option value="name">Name</option></select>
          </div>

          {picked.length > 0 && (
            <div className="bulkbar">
              <b>{picked.length} selected</b>
              <select className="input" style={{ maxWidth: 150 }} value={bulk.status} onChange={(e) => setBulk({ ...bulk, status: e.target.value })}>{['test', 'interview', 'selected', 'rejected'].map((s) => <option key={s}>{s}</option>)}</select>
              <input className="input" placeholder="Remark (optional)" value={bulk.remark} onChange={(e) => setBulk({ ...bulk, remark: e.target.value })} />
              <button className="btn btn-gold" onClick={applyBulk}>Move selected</button>
            </div>
          )}

          {!list.length ? <Empty title="No applicants to show" hint="Applicants appear here as eligible students apply." /> : (
            <div className="card table-wrap">
              <table>
                <thead><tr><th><input type="checkbox" aria-label="Select all" checked={picked.length > 0 && picked.length === list.filter(actionable).length} onChange={toggleAll} /></th><th>Student</th><th>Branch</th><th>CGPA</th><th>Backlogs</th><th>Round</th><th>Action</th></tr></thead>
                <tbody>
                  {list.map((a) => (
                    <tr key={a._id}>
                      <td>{actionable(a) && <input type="checkbox" aria-label={`Select ${a.student.name}`} checked={picked.includes(a._id)} onChange={() => toggle(a._id)} />}</td>
                      <td><b>{a.student.name}</b><div className="small muted">{a.profile.rollNo || a.student.email}</div></td>
                      <td>{a.profile.branch}</td><td>{a.profile.cgpa}</td><td>{a.profile.backlogs}</td>
                      <td><StatusBadge status={a.status} /></td>
                      <td>{actionable(a) ? (
                        <div className="row">
                          <button className="btn btn-sm" onClick={() => move(a, nextOf(a))}><ChevronsRight size={14} />{nextOf(a)}</button>
                          <button className="btn btn-sm btn-danger" onClick={() => move(a, 'rejected')}><X size={14} />Reject</button>
                        </div>
                      ) : <span className="muted small">Final</span>}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}

      {tab === 'missing' && (
        missing.loading ? <Loading n={2} /> : (
          <>
            <div className="card row between wrap" style={{ marginBottom: '1rem' }}>
              <div><b>{missing.data.students.length} students meet the criteria but have not applied.</b><div className="small muted">Found with a query on CGPA, branch and backlogs.</div></div>
              <button className="btn btn-gold" disabled={!missing.data.students.length || !d.open} onClick={remind}><BellRing size={16} />Send reminder to all</button>
            </div>
            {!missing.data.students.length ? <Empty title="Everyone eligible has applied" /> : (
              <div className="card table-wrap">
                <table>
                  <thead><tr><th>Student</th><th>Roll no</th><th>Branch</th><th>CGPA</th><th>Backlogs</th></tr></thead>
                  <tbody>{missing.data.students.map((p) => <tr key={p._id}><td><b>{p.user.name}</b><div className="small muted">{p.user.email}</div></td><td>{p.rollNo}</td><td>{p.branch}</td><td>{p.cgpa}</td><td>{p.backlogs}</td></tr>)}</tbody>
                </table>
              </div>
            )}
          </>
        )
      )}
    </>
  );
}
