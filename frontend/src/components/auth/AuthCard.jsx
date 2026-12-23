export default function AuthCard({ title, subtitle, children, footer }) {
  return (
    <div className="flex min-h-[calc(100vh-8.5rem)] items-center justify-center px-4 py-10">
      <div className="w-full max-w-md border border-slate-800 bg-surface-900 p-6 sm:p-8">
        <h1 className="text-2xl font-bold text-white">{title}</h1>
        <p className="mt-1 text-sm text-slate-400">{subtitle}</p>
        <div className="mt-6">{children}</div>
        {footer && <p className="mt-6 border-t border-slate-800 pt-4 text-sm text-slate-400">{footer}</p>}
      </div>
    </div>
  );
}
