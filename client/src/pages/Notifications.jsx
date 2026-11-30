import { Link } from 'react-router-dom';
import { CheckCheck } from 'lucide-react';
import useApi from '../hooks/useApi';
import { api } from '../api';
import { Empty, Loading } from '../components/States';
import { fmtDateTime } from '../utils/helpers';

export default function Notifications() {
  const { data, loading, reload } = useApi('/notifications');
  if (loading) return <Loading n={2} />;
  const list = data?.notifications || [];

  const readAll = async () => { await api('/notifications/read-all', { method: 'PATCH' }); reload(); };
  const readOne = async (n) => { if (!n.read) { await api(`/notifications/${n._id}/read`, { method: 'PATCH' }); reload(); } };

  return (
    <>
      <div className="page-head">
        <div><h1>Notifications</h1><p>{data.unread} unread</p></div>
        {data.unread > 0 && <button className="btn" onClick={readAll}><CheckCheck size={16} />Mark all as read</button>}
      </div>
      {!list.length ? <Empty title="You are all caught up" hint="New drives, deadlines and status changes show up here." /> : (
        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
          {list.map((n) => (
            <div key={n._id} className={`notif ${n.read ? '' : 'unread'}`} onClick={() => readOne(n)}>
              <div className="grow"><b>{n.title}</b><span className="muted">{n.message}</span><div className="small muted">{fmtDateTime(n.createdAt)}</div></div>
              {n.link && <Link className="btn btn-sm" to={n.link}>Open</Link>}
            </div>
          ))}
        </div>
      )}
    </>
  );
}
