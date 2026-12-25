import { useEffect, useState } from "react";
import Alert from "../components/ui/Alert";
import Button from "../components/ui/Button";
import Input from "../components/ui/Input";
import ChallengeCard from "../components/challenges/ChallengeCard";
import ChallengeForm from "../components/challenges/ChallengeForm";
import { useDebounce } from "../hooks/useDebounce";
import { useAuth } from "../hooks/useAuth";
import {
  createChallenge,
  deleteChallenge,
  deleteChallengeGuide,
  getChallenges,
  updateChallenge,
  uploadChallengeGuide,
} from "../api/challenges";

const DIFFICULTIES = ["All", "Easy", "Medium", "Hard"];

export default function Challenges() {
  const { isAdmin } = useAuth();
  const [challenges, setChallenges] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [search, setSearch] = useState("");
  const [difficulty, setDifficulty] = useState("All");
  const [editing, setEditing] = useState(null);
  const debouncedSearch = useDebounce(search);

  useEffect(() => {
    let ignore = false;
    getChallenges({
      search: debouncedSearch.trim(),
      difficulty: difficulty === "All" ? "" : difficulty,
    })
      .then((data) => {
        if (ignore) return;
        setChallenges(data);
        setError("");
      })
      .catch((err) => {
        if (!ignore) setError(err.message);
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, [debouncedSearch, difficulty]);

  function openForm(challenge = {}) {
    setNotice("");
    setError("");
    setEditing(challenge);
  }

  async function handleCreate(data) {
    const created = await createChallenge(data);
    setChallenges((prev) => [...prev, created]);
    setEditing(null);
    setNotice("Challenge added");
  }

  async function handleUpdate(data) {
    const updated = await updateChallenge(editing.challenge_id, data);
    setChallenges((prev) =>
      prev.map((c) => (c.challenge_id === updated.challenge_id ? updated : c)),
    );
    setEditing(null);
    setNotice("Challenge updated");
  }

  async function handleDelete(challenge) {
    setNotice("");
    setError("");
    try {
      await deleteChallenge(challenge.challenge_id);
      setChallenges((prev) =>
        prev.filter((c) => c.challenge_id !== challenge.challenge_id),
      );
      setNotice("Challenge deleted");
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleUploadGuide(challengeId, file) {
    setNotice("");
    setError("");
    try {
      const data = await uploadChallengeGuide(challengeId, file);
      setChallenges((prev) =>
        prev.map((c) =>
          c.challenge_id === data.challenge.challenge_id ? data.challenge : c,
        ),
      );
      setNotice("Challenge guide PDF uploaded");
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDeleteGuide(challengeId) {
    setNotice("");
    setError("");
    try {
      const data = await deleteChallengeGuide(challengeId);
      setChallenges((prev) =>
        prev.map((c) =>
          c.challenge_id === data.challenge.challenge_id ? data.challenge : c,
        ),
      );
      setNotice("Challenge guide PDF removed");
    } catch (err) {
      setError(err.message);
    }
  }

  const isEditingExisting = Boolean(editing && editing.challenge_id);

  return (
    <div className="mx-auto max-w-6xl">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white sm:text-3xl">
            Coding Challenges
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            {isAdmin
              ? `Manage platform challenges and PDF guides (${challenges.length} shown)`
              : `Sharpen your HTML, CSS, and JavaScript skills (${challenges.length} available)`}
          </p>
        </div>

        {isAdmin && (
          <Button className="w-full sm:w-auto" onClick={() => openForm()}>
            + Add Challenge
          </Button>
        )}
      </div>

      <div className="mt-6 flex flex-col gap-4">
        <Alert type="success">{notice}</Alert>
        <Alert>{error}</Alert>

        {isAdmin && editing && (
          <ChallengeForm
            key={editing.challenge_id ?? "new"}
            initial={isEditingExisting ? editing : null}
            title={isEditingExisting ? "Edit challenge" : "Add a challenge"}
            submitLabel={isEditingExisting ? "Save changes" : "Add challenge"}
            onSubmit={isEditingExisting ? handleUpdate : handleCreate}
            onCancel={() => setEditing(null)}
          />
        )}

        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex-1 sm:max-w-sm">
            <Input
              id="challenge-search"
              type="search"
              label="Search challenges"
              placeholder="Search by title or category..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {DIFFICULTIES.map((level) => (
              <button
                key={level}
                type="button"
                onClick={() => setDifficulty(level)}
                className={`rounded border px-3.5 py-2 text-xs font-semibold transition-colors ${
                  difficulty === level
                    ? "border-brand-400 bg-brand-400/15 text-brand-400"
                    : "border-slate-800 bg-surface-900 text-slate-400 hover:border-slate-700 hover:text-slate-200"
                }`}
              >
                {level}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-6">
        {loading && (
          <p className="text-sm text-slate-400">Loading challenges...</p>
        )}
        {!loading && challenges.length === 0 && (
          <p className="text-sm text-slate-400">No challenges found.</p>
        )}

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {challenges.map((challenge) => (
            <ChallengeCard
              key={challenge.challenge_id}
              challenge={challenge}
              canManage={isAdmin}
              onEdit={openForm}
              onDelete={handleDelete}
              onUploadGuide={handleUploadGuide}
              onDeleteGuide={handleDeleteGuide}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
