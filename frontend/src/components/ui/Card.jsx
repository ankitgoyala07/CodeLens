export default function Card({ children, className = "" }) {
  return (
    <div
      className={`border border-slate-800 bg-surface-900 p-6 ${className}`}
    >
      {children}
    </div>
  );
}
