import { useState } from 'react';
import { Search } from 'lucide-react';
import useApi from '../../hooks/useApi';
import { api } from '../../api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import StatusBadge from '../../components/StatusBadge';
import { Empty, Loading } from '../../components/States';
import { fmtDate } from '../../utils/helpers';

export default function Users() {
  const { user: me } = useAuth();
  const toast = useToast();
  const [role, setRole] = useState('');
  const [q, setQ] = useState('');
  const [query, setQuery] = useState('');
  const { data, loading, reload } = useApi(`/admin/users?role=${role}&q=${encodeURIComponent(query)}`);

  const patch = async (u, body, msg) => {
    try { await api(`/admin/users/${u._id}`, { method: 'PATCH', body }); toast.success(msg); reload(); } catch (e) { toast.error(e.message); }
  };
  const users = data?.users || [];
  const pending = users.filter((u) => u.role === 'officer' && !u.isApproved).length;

  return (
    <>
      <div className="page-head">
        <div><h1>Users</h1><p>{pending ? `${pending} placement officer${pending > 1 ? 's are' : ' is'} waiting for approval.` : 'Approve officers and deactivate accounts.'}</p></div>
        <form className="search" onSubmit={(e) => { e.preventDefault(); setQuery(q); }} style={{ minWidth: 240 }}><Search size={16} /><input className="input" placeholder="Search name or email" value={q} onChange={(e) => setQ(e.target.value)} /></form>
      </div>
      <div className="tabs" style={{ marginBottom: '1rem' }}>
        {[['', 'Everyone'], ['student', 'Students'], ['officer', 'Officers'], ['admin', 'Admins']].map(([k, l]) => <button key={k} className={`tab ${role === k ? 'on' : ''}`} onClick={() => setRole(k)}>{l}</button>)}
      </div>
      {loading ? <Loading n={2} /> : !users.length ? <Empty title="No users found" /> : (
        <div className="card table-wrap">
          <table>
            <thead><tr><th>Name</th><th>Role</th><th>Joined</th><th>Status</th><th /></tr></thead>
            <tbody>
              {users.map((u) => (
                <tr key={u._id}>
                  <td><b>{u.name}</b><div className="small muted">{u.email}</div></td>
                  <td style={{ textTransform: 'capitalize' }}>{u.role}</td>
                  <td className="small">{fmtDate(u.createdAt)}</td>
                  <td>{!u.isApproved ? <StatusBadge status="warn" label="Pending approval" /> : u.isActive ? <StatusBadge status="good" label="Active" /> : <StatusBadge status="bad" label="Deactivated" />}</td>
                  <td>{u._id !== me.id && (
                    <div className="row">
                      {!u.isApproved && <button className="btn btn-sm btn-primary" onClick={() => patch(u, { isApproved: true }, `${u.name} approved`)}>Approve</button>}
                      <button className={`btn btn-sm ${u.isActive ? 'btn-danger' : ''}`} onClick={() => patch(u, { isActive: !u.isActive }, u.isActive ? 'Account deactivated' : 'Account activated')}>{u.isActive ? 'Deactivate' : 'Activate'}</button>
                    </div>
                  )}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
