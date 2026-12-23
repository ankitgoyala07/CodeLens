export default function Input({
  label,
  labelRight,
  id,
  error,
  hint,
  className = "",
  ...props
}) {
  return (
    <div className="flex flex-col gap-1.5">
      {(label || labelRight) && (
        <div className="flex items-center justify-between gap-2">
          {label && (
            <label htmlFor={id} className="text-sm font-medium text-slate-300">
              {label}
            </label>
          )}
          {labelRight}
        </div>
      )}
      <input
        id={id}
        aria-invalid={error ? "true" : "false"}
        aria-describedby={id && (error || hint) ? `${id}-message` : undefined}
        className={`min-h-11 w-full rounded border bg-surface-950 px-3.5 text-sm text-slate-100 outline-none placeholder:text-slate-500 focus:border-brand-400 focus:ring-2 focus:ring-brand-400/30 ${
          error ? "border-red-500" : "border-slate-700"
        } ${className}`}
        {...props}
      />
      {hint && !error && <p id={`${id}-message`} className="text-xs text-slate-400">{hint}</p>}
      {error && <p id={`${id}-message`} className="text-xs text-red-400">{error}</p>}
    </div>
  );
}
