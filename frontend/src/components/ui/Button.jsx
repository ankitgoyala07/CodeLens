const variants = {
  primary:
    "bg-brand-400 text-slate-950 hover:bg-brand-500",
  outline:
    "border border-slate-700 bg-surface-900 text-slate-100 hover:border-brand-400/60 hover:text-brand-400",
  ghost: "text-slate-300 hover:bg-slate-800/80 hover:text-white",
  light: "bg-white text-slate-950 hover:bg-slate-100",
  danger: "bg-red-500 text-white hover:bg-red-600",
};

export default function Button({
  as: Component = "button",
  variant = "primary",
  className = "",
  children,
  ...props
}) {
  return (
    <Component
      className={`inline-flex min-h-10 items-center justify-center rounded px-5 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${variants[variant]} ${className}`}
      {...props}
    >
      {children}
    </Component>
  );
}
