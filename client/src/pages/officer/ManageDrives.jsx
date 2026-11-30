import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Pencil, Trash2, Users } from 'lucide-react';
import useApi from '../../hooks/useApi';
import { api } from '../../api';
import { useToast } from '../../context/ToastContext';
import DriveForm from '../../components/DriveForm';
import StatusBadge from '../../components/StatusBadge';
import { Empty, ErrorBox, Loading } from '../../components/States';
import { fmtDate, deadlineText } from '../../utils/helpers';

export default function ManageDrives() {
  const toast = useToast();
  const { data, loading, error, reload } = useApi('/drives');
  const [editing, setEditing] = useState(null); // null | 'new' | drive

  const remove = async (d) => {
    if (!window.confirm(`Delete ${d.company} and all its applications?`)) return;
    try { await api(`/drives/${d._id}`, { method: 'DELETE' }); toast.success('Drive deleted'); reload(); } catch (e) { toast.error(e.message); }
  };

  if (loading) return <Loading />;
  const drives = data?.drives || [];

  return (
    <>
      <div className="page-head">
        <div><h1>Manage drives</h1><p>Post a drive and every eligible student is notified automatically.</p></div>
        <button className="btn btn-gold" onClick={() => setEditing('new')}><Plus size={16} />Post a drive</button>
      </div>
      {error && <ErrorBox message={error} />}
      {!drives.length ? <Empty title="No drives yet" hint="Post the first drive to get started." /> : (
        <div className="card table-wrap">
          <table>
            <thead><tr><th>Company</th><th>Tier</th><th>Eligibility rule</th><th>Last date</th><th>Applicants</th><th>Status</th><th /></tr></thead>
            <tbody>
              {drives.map((d) => (
                <tr key={d._id}>
                  <td><b>{d.company}</b><div className="small muted">{d.role} · {d.ctc} LPA</div></td>
                  <td><StatusBadge status={d.tier} /></td>
                  <td className="small">CGPA {d.minCgpa}+<br />{d.maxBacklogs === 0 ? 'No backlogs' : `≤ ${d.maxBacklogs} backlogs`}<br /><span className="muted">{d.allowedBranches.length === 7 ? 'All branches' : d.allowedBranches.join(', ')}</span></td>
                  <td className="small">{fmtDate(d.lastDate)}<br /><span className="muted">{deadlineText(d.lastDate)}</span></td>
                  <td><b>{d.applicants}</b></td>
                  <td><StatusBadge status={d.open ? 'open' : 'closed'} label={d.open ? 'Open' : 'Closed'} /></td>
                  <td><div className="row">
                    <Link className="btn btn-sm" to={`/officer/drives/${d._id}`}><Users size={14} />Applicants</Link>
                    <button className="icon-btn" style={{ width: 32, height: 32 }} onClick={() => setEditing(d)} aria-label="Edit"><Pencil size={14} /></button>
                    <button className="icon-btn btn-danger" style={{ width: 32, height: 32 }} onClick={() => remove(d)} aria-label="Delete"><Trash2 size={14} /></button>
                  </div></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {editing && <DriveForm drive={editing === 'new' ? null : editing} onClose={() => setEditing(null)} onSaved={() => { setEditing(null); reload(); }} />}
    </>
  );
}
