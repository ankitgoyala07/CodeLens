export default function AuthCard({ title, subtitle, children, footer }) {
  return (
    <div className="flex min-h-[calc(100vh-8.5rem)] items-center justify-center bg-surface-950 px-4 py-10">
      <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-surface-900 p-6 shadow-xl shadow-black/40 sm:p-8">
        <div className="flex flex-col items-center text-center">
          <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl border border-brand-400/30 bg-surface-800">
            <svg viewBox="0 0 24 24" className="h-5 w-5 text-brand-400" fill="none">
              <path
                d="M8.5 7.5L4 12l4.5 4.5M15.5 7.5L20 12l-4.5 4.5"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <circle cx="12" cy="12" r="2" fill="currentColor" />
            </svg>
          </div>
          <h1 className="text-2xl font-bold text-white">{title}</h1>
          <p className="mt-1 text-sm text-slate-400">{subtitle}</p>
        </div>

        <div className="mt-6">{children}</div>

        {footer && (
          <p className="mt-6 text-center text-sm text-slate-400">{footer}</p>
        )}
      </div>
    </div>
  );
}
