export default function StatusBadge({ status, label }) {
  return <span className={`badge b-${status}`}>{label || status}</span>;
}
