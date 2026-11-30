import { Bar, BarChart, CartesianGrid, Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Users, Trophy, Briefcase, IndianRupee } from 'lucide-react';
import useApi from '../../hooks/useApi';
import { Empty, ErrorBox, Loading } from '../../components/States';

const COLORS = { applied: '#8793ff', test: '#f5b82e', interview: '#f08a24', selected: '#0b8f7e', rejected: '#d63e45' };

export default function OfficerDashboard() {
  const { data, loading, error } = useApi('/stats/overview');
  if (loading) return <Loading />;
  if (error) return <ErrorBox message={error} />;
  const { totals, byBranch, topCompanies, funnel } = data;

  return (
    <>
      <div className="page-head"><div><h1>Placement statistics</h1><p>Live numbers from the aggregation pipelines, grouped by branch.</p></div></div>

      <div className="stats">
        <div className="stat hero"><div className="k"><Trophy size={15} />Placement rate</div><div className="v">{totals.percent}<small>%</small></div><span className="small">{totals.placed} of {totals.students} students</span></div>
        <div className="stat"><div className="k"><Users size={15} />Students</div><div className="v">{totals.students}</div></div>
        <div className="stat"><div className="k"><Briefcase size={15} />Drives</div><div className="v">{totals.drives}<small> ({totals.openDrives} open)</small></div></div>
        <div className="stat"><div className="k"><IndianRupee size={15} />Avg / highest LPA</div><div className="v">{totals.avgCtc}<small> / {totals.maxCtc}</small></div></div>
      </div>

      {!byBranch.length ? <Empty title="No data yet" hint="Statistics appear once students complete their profiles." /> : (
        <div className="stack">
          <div className="two-col">
            <section className="card">
              <div className="card-head"><h2>Placement % by branch</h2></div>
              <div style={{ height: 280 }}>
                <ResponsiveContainer>
                  <BarChart data={byBranch}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--line)" />
                    <XAxis dataKey="branch" tick={{ fill: 'var(--muted)', fontSize: 12 }} />
                    <YAxis unit="%" domain={[0, 100]} tick={{ fill: 'var(--muted)', fontSize: 12 }} />
                    <Tooltip formatter={(v, n) => (n === 'percent' ? [`${v}%`, 'Placed'] : v)} />
                    <Bar dataKey="percent" fill="#3a4bd1" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </section>
            <section className="card">
              <div className="card-head"><h2>Application funnel</h2></div>
              <div style={{ height: 280 }}>
                <ResponsiveContainer>
                  <PieChart>
                    <Pie data={funnel} dataKey="count" nameKey="status" innerRadius={55} outerRadius={95} paddingAngle={2}>
                      {funnel.map((f) => <Cell key={f.status} fill={COLORS[f.status]} />)}
                    </Pie>
                    <Tooltip /><Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </section>
          </div>

          <div className="two-col">
            <section className="card">
              <div className="card-head"><h2>Packages by branch (LPA)</h2></div>
              <div style={{ height: 260 }}>
                <ResponsiveContainer>
                  <BarChart data={byBranch}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--line)" />
                    <XAxis dataKey="branch" tick={{ fill: 'var(--muted)', fontSize: 12 }} />
                    <YAxis tick={{ fill: 'var(--muted)', fontSize: 12 }} />
                    <Tooltip /><Legend />
                    <Bar dataKey="avgCtc" name="Average" fill="#f5b82e" radius={[6, 6, 0, 0]} />
                    <Bar dataKey="maxCtc" name="Highest" fill="#0b8f7e" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </section>
            <section className="card">
              <div className="card-head"><h2>Top recruiters</h2></div>
              {!topCompanies.length ? <p className="muted">No offers recorded yet.</p> : topCompanies.map((c) => (
                <div key={c.company} className="list-item"><div className="avatar">{c.company[0]}</div><div className="grow"><b>{c.company}</b><div className="small muted">{c.ctc} LPA</div></div><span className="badge b-selected">{c.selected} selected</span></div>
              ))}
            </section>
          </div>

          <section className="card">
            <div className="card-head"><h2>Branch breakdown</h2></div>
            <div className="table-wrap">
              <table>
                <thead><tr><th>Branch</th><th>Students</th><th>Placed</th><th>Placed %</th><th>Applications</th><th>Offers</th><th>Avg LPA</th><th>Highest LPA</th></tr></thead>
                <tbody>{byBranch.map((b) => <tr key={b.branch}><td><b>{b.branch}</b></td><td>{b.students}</td><td>{b.placed}</td><td>{b.percent}%</td><td>{b.applications}</td><td>{b.offers}</td><td>{b.avgCtc}</td><td>{b.maxCtc}</td></tr>)}</tbody>
              </table>
            </div>
          </section>
        </div>
      )}
    </>
  );
}
