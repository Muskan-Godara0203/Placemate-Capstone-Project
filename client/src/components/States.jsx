export const Loading = ({ n = 3 }) => (
  <div>{Array.from({ length: n }).map((_, i) => <div key={i} className="skeleton" />)}</div>
);

export const Empty = ({ title, hint, children }) => (
  <div className="card empty">
    <h3>{title}</h3>
    {hint && <p>{hint}</p>}
    {children}
  </div>
);

export const ErrorBox = ({ message }) => <div className="alert">{message}</div>;
