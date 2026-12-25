import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import Card from "../ui/Card";
import Button from "../ui/Button";
import { apiUrl } from "../../utils/urls";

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
  onUploadGuide,
  onDeleteGuide,
}) {
  const [confirming, setConfirming] = useState(false);
  const [uploadingGuide, setUploadingGuide] = useState(false);
  const fileRef = useRef(null);

  async function handleGuideSelect(event) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file || !onUploadGuide) return;
    setUploadingGuide(true);
    try {
      await onUploadGuide(challenge.challenge_id, file);
    } finally {
      setUploadingGuide(false);
    }
  }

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

        <div className="mt-4 flex flex-wrap items-center gap-3 text-xs">
          <Link
            to={`/editor?challengeId=${challenge.challenge_id}`}
            className="font-semibold text-brand-400 hover:underline"
          >
            Solve in Editor &rarr;
          </Link>

          {challenge.has_guide && (
            <a
              href={apiUrl(`/challenges/${challenge.challenge_id}/guide`)}
              target="_blank"
              rel="noreferrer"
              className="font-medium text-slate-300 hover:text-brand-400 hover:underline"
            >
              Open Guide (PDF)
            </a>
          )}
        </div>
      </div>

      {canManage && (
        <div className="mt-5 flex flex-col gap-3 border-t border-slate-800 pt-4">
          <input
            ref={fileRef}
            type="file"
            accept="application/pdf,.pdf"
            className="sr-only"
            onChange={handleGuideSelect}
          />

          <div className="flex flex-wrap gap-2">
            <Button
              variant="outline"
              disabled={uploadingGuide}
              onClick={() => fileRef.current?.click()}
            >
              {uploadingGuide
                ? "Uploading..."
                : challenge.has_guide
                  ? "Replace Guide PDF"
                  : "Upload Guide PDF"}
            </Button>
            {challenge.has_guide && (
              <Button
                variant="ghost"
                onClick={() => onDeleteGuide?.(challenge.challenge_id)}
              >
                Remove PDF
              </Button>
            )}
          </div>

          <div className="flex flex-wrap gap-2">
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
        </div>
      )}
    </Card>
  );
}
