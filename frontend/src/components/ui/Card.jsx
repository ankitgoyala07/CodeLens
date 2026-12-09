export default function Card({ children, className = "" }) {
  return (
    <div
      className={`rounded-2xl border border-slate-800 bg-surface-900 p-6 shadow-sm ${className}`}
    >
      {children}
    </div>
  );
}
