import Card from "../ui/Card";

export default function FeatureCard({ number, title, description }) {
  return (
    <Card className="transition-colors hover:border-brand-400/40">
      <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-brand-400/30 bg-brand-400/10 text-sm font-bold text-brand-400">
        {number}
      </div>
      <h3 className="mt-4 text-lg font-semibold text-white">{title}</h3>
      <p className="mt-2 text-sm leading-relaxed text-slate-400">
        {description}
      </p>
    </Card>
  );
}
