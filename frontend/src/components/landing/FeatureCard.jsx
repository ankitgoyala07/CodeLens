export default function FeatureCard({ title, description }) {
  return (
    <div className="border-t border-slate-700 pt-4">
      <h3 className="text-lg font-semibold text-white">{title}</h3>
      <p className="mt-2 text-sm leading-relaxed text-slate-400">
        {description}
      </p>
    </div>
  );
}
