export const BRANCHES = ['CSE', 'IT', 'ECE', 'EEE', 'MECH', 'CIVIL', 'AIDS'];
export const TIERS = ['regular', 'dream', 'superdream'];
export const STAGES = ['applied', 'test', 'interview', 'selected'];

export const fmtDate = (d) => new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
export const fmtDateTime = (d) => new Date(d).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });
export const daysLeft = (d) => Math.ceil((new Date(d) - new Date()) / 86400000);
export const initials = (name = '') => name.split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase();

export const deadlineText = (d) => {
  const n = daysLeft(d);
  if (n < 0) return 'Closed';
  if (n === 0) return 'Closes today';
  if (n === 1) return '1 day left';
  return `${n} days left`;
};

export function profileCompleteness(p = {}) {
  const checks = [p.rollNo, p.branch, p.cgpa != null, p.backlogs != null, p.graduationYear, p.phone, p.skills?.length];
  const done = checks.filter(Boolean).length;
  return { done, total: checks.length, percent: Math.round((done / checks.length) * 100) };
}

export const isProfileReady = (p = {}) => !!(p.branch && p.cgpa != null);
