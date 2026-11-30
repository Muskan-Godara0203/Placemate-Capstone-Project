import { MapPin, IndianRupee, CalendarClock, Gauge } from 'lucide-react';
import StatusBadge from './StatusBadge';
import { fmtDate, daysLeft, deadlineText } from '../utils/helpers';

// A drive rendered as a ticket. The stub on the right is the eligibility verdict.
export default function DriveTicket({ drive, onApply, busy }) {
  const { eligibility, applied, open } = drive;
  const left = daysLeft(drive.lastDate);

  let stubClass = '';
  let stub;
  if (applied) {
    stub = (
      <>
        <div className="stub-title">Applied</div>
        <StatusBadge status={applied} />
        <span className="small muted">Track it under My applications</span>
      </>
    );
  } else if (!open) {
    stub = <><div className="stub-title">Closed</div><span className="small muted">Applications ended {fmtDate(drive.lastDate)}</span></>;
  } else if (!eligibility.eligible) {
    stubClass = 'stub-bad';
    stub = (
      <>
        <div className="stub-title">Not eligible</div>
        <ul className="reasons">{eligibility.reasons.map((r) => <li key={r}>{r}</li>)}</ul>
      </>
    );
  } else {
    stubClass = 'stub-good';
    stub = (
      <>
        <div className="stub-title">You are eligible</div>
        <span className={`small ${left <= 2 ? 'urgent' : 'muted'}`}>{deadlineText(drive.lastDate)}</span>
        <button className="btn btn-primary" disabled={busy} onClick={() => onApply(drive)}>{busy ? 'Applying…' : 'Apply now'}</button>
      </>
    );
  }

  return (
    <article className="ticket">
      <div className="ticket-main">
        <div className="row" style={{ alignItems: 'flex-start' }}>
          <div className="avatar">{drive.company[0]}</div>
          <div className="grow">
            <h3>{drive.company}</h3>
            <span className="muted">{drive.role}</span>
          </div>
          <StatusBadge status={drive.tier} label={drive.tier === 'superdream' ? 'Super dream' : drive.tier} />
        </div>
        <div className="facts">
          <span><IndianRupee size={14} /><b>{drive.ctc}</b> LPA</span>
          {drive.location && <span><MapPin size={14} />{drive.location}</span>}
          <span><CalendarClock size={14} />{fmtDate(drive.lastDate)}</span>
          <span><Gauge size={14} />CGPA {drive.minCgpa}+, {drive.maxBacklogs === 0 ? 'no backlogs' : `up to ${drive.maxBacklogs} backlog${drive.maxBacklogs > 1 ? 's' : ''}`}</span>
        </div>
        <div className="chips">
          {drive.allowedBranches.map((b) => <span key={b} className="chip">{b}</span>)}
        </div>
        {drive.description && <p className="muted small">{drive.description}</p>}
      </div>
      <div className={`ticket-stub ${stubClass}`}>{stub}</div>
    </article>
  );
}
