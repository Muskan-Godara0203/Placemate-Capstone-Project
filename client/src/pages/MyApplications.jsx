import { useState } from 'react';
import { Link } from 'react-router-dom';
import useApi from '../hooks/useApi';
import Stepper from '../components/Stepper';
import StatusBadge from '../components/StatusBadge';
import { Empty, Loading } from '../components/States';
import { fmtDate, fmtDateTime } from '../utils/helpers';

export default function MyApplications() {
  const { data, loading } = useApi('/applications/mine');
  const [openId, setOpenId] = useState(null);
  if (loading) return <Loading />;
  const apps = data?.applications || [];

  return (
    <>
      <div className="page-head"><div><h1>My applications</h1><p>Follow each company through its rounds.</p></div></div>
      {!apps.length ? (
        <Empty title="You have not applied anywhere yet" hint="Eligible drives are waiting for you."><Link className="btn btn-primary" to="/drives" style={{ marginTop: '.8rem' }}>Browse drives</Link></Empty>
      ) : (
        <div className="stack">
          {apps.map((a) => (
            <article key={a._id} className="card">
              <div className="row">
                <div className="avatar">{a.drive.company[0]}</div>
                <div className="grow"><h3>{a.drive.company}</h3><span className="muted small">{a.drive.role} · {a.drive.ctc} LPA · applied {fmtDate(a.createdAt)}</span></div>
                <StatusBadge status={a.status} />
              </div>
              <Stepper status={a.status} history={a.history} />
              <button className="btn btn-sm" onClick={() => setOpenId(openId === a._id ? null : a._id)}>{openId === a._id ? 'Hide history' : 'Show history'}</button>
              {openId === a._id && (
                <ul className="timeline" style={{ marginTop: '1rem', paddingLeft: '1rem' }}>
                  {a.history.map((h, i) => (
                    <li key={i}><b style={{ textTransform: 'capitalize' }}>{h.status}</b> <span className="muted small">{fmtDateTime(h.at)}</span>{h.remark && <div className="muted">{h.remark}</div>}</li>
                  ))}
                </ul>
              )}
            </article>
          ))}
        </div>
      )}
    </>
  );
}
