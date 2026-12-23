import { useState } from "react";
import Card from "../ui/Card";
import Button from "../ui/Button";

const difficultyStyles = {
  Easy: "border-emerald-500/30 bg-emerald-500/10 text-emerald-300",
  Medium: "border-amber-500/30 bg-amber-500/10 text-amber-300",
  Hard: "border-rose-500/30 bg-rose-500/10 text-rose-300",
};

export default function ChallengeCard({
  challenge,
  canManage,
  onEdit,
  onDelete,
}) {
  const [confirming, setConfirming] = useState(false);

  return (
    <Card className="flex flex-col justify-between bg-surface-900">
      <div>
        <div className="flex items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`rounded border px-2 py-0.5 text-xs font-semibold uppercase ${
                difficultyStyles[challenge.difficulty] ||
                "border-slate-700 bg-slate-800 text-slate-300"
              }`}
            >
              {challenge.difficulty}
            </span>
            <span className="text-xs text-slate-400">{challenge.category}</span>
          </div>
          <span className="text-xs font-semibold text-amber-300">
            +{challenge.points} XP
          </span>
        </div>

        <h3 className="mt-4 text-lg font-semibold text-white">
          {challenge.title}
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-slate-400">
          {challenge.description}
        </p>
      </div>

      {canManage && (
        <div className="mt-5 flex flex-wrap gap-2 border-t border-slate-800/80 pt-4">
          {confirming ? (
            <>
              <Button variant="danger" onClick={() => onDelete(challenge)}>
                Yes, delete
              </Button>
              <Button variant="outline" onClick={() => setConfirming(false)}>
                Cancel
              </Button>
            </>
          ) : (
            <>
              <Button variant="outline" onClick={() => onEdit(challenge)}>
                Edit
              </Button>
              <Button variant="ghost" onClick={() => setConfirming(true)}>
                Delete
              </Button>
            </>
          )}
        </div>
      )}
    </Card>
  );
}
