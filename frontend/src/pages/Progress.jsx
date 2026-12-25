import { useEffect, useState } from "react";
import Alert from "../components/ui/Alert";
import Button from "../components/ui/Button";
import Card from "../components/ui/Card";
import { deleteSubmission, getSubmissions } from "../api/submissions";

export default function Progress() {
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    let ignore = false;
    getSubmissions()
      .then((data) => {
        if (!ignore) setSubmissions(data);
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
  }, []);

  async function handleDelete(id) {
    setError("");
    setNotice("");
    try {
      await deleteSubmission(id);
      setSubmissions((prev) => prev.filter((s) => s.submission_id !== id));
      setNotice("Submission removed");
    } catch (err) {
      setError(err.message);
    }
  }

  const passedIds = new Set(
    submissions
      .filter((s) => s.status === "passed")
      .map((s) => s.challenge_id),
  );
  const totalXp = submissions.reduce(
    (sum, s) => (s.status === "passed" ? sum + (s.points || 0) : sum),
    0,
  );

  return (
    <div className="mx-auto max-w-6xl">
      <div>
        <p className="text-xs font-semibold tracking-wider text-brand-400 uppercase">
          Learning Metrics
        </p>
        <h1 className="mt-1 text-2xl font-bold text-white sm:text-3xl">
          Developer Progress
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          Track your solved coding challenges, earned XP, and submission
          history.
        </p>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <Card className="bg-surface-900">
          <p className="text-sm font-medium text-slate-400">
            Challenges Solved
          </p>
          <p className="mt-3 text-3xl font-bold text-white">{passedIds.size}</p>
        </Card>
        <Card className="bg-surface-900">
          <p className="text-sm font-medium text-slate-400">
            Total Submissions
          </p>
          <p className="mt-3 text-3xl font-bold text-white">
            {submissions.length}
          </p>
        </Card>
        <Card className="bg-surface-900">
          <p className="text-sm font-medium text-slate-400">Total XP</p>
          <p className="mt-3 text-3xl font-bold text-brand-400">{totalXp} XP</p>
        </Card>
      </div>

      <div className="mt-6 flex flex-col gap-3">
        <Alert type="success">{notice}</Alert>
        <Alert>{error}</Alert>
      </div>

      <Card className="mt-4 overflow-x-auto bg-surface-900 p-0">
        {loading ? (
          <p className="p-6 text-sm text-slate-400">Loading submissions...</p>
        ) : submissions.length === 0 ? (
          <p className="p-6 text-sm text-slate-400">
            No challenge submissions yet. Open a challenge in the Editor to
            submit your solution.
          </p>
        ) : (
          <table className="w-full min-w-[600px] text-left text-sm">
            <thead className="border-b border-slate-800 text-xs text-slate-400 uppercase">
              <tr>
                <th className="px-5 py-3.5">Challenge</th>
                <th className="px-5 py-3.5">Difficulty</th>
                <th className="px-5 py-3.5">Score</th>
                <th className="px-5 py-3.5">Submitted</th>
                <th className="px-5 py-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {submissions.map((s) => (
                <tr key={s.submission_id}>
                  <td className="px-5 py-4 font-semibold text-white">
                    {s.challenge_title}
                  </td>
                  <td className="px-5 py-4 text-slate-300">{s.difficulty}</td>
                  <td className="px-5 py-4 text-emerald-300">
                    {s.score}% (+{s.points} XP)
                  </td>
                  <td className="px-5 py-4 text-xs text-slate-400">
                    {new Date(s.submitted_at).toLocaleDateString()}
                  </td>
                  <td className="px-5 py-4 text-right">
                    <Button
                      variant="ghost"
                      onClick={() => handleDelete(s.submission_id)}
                    >
                      Delete
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>
    </div>
  );
}
